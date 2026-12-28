// Independent instrument for audit.py. The drive is decoded from installed
// profiles each run. The diagnostic pair is transferred through STEP first.
// Reconstruct the moving tread and guard normals from prior-state velocities,
// then count field crossings from positions without using the shot flags.
'use strict'
const fs=require('node:fs'), hash=require('node:crypto').createHash
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const original=read(process.argv[2]), fixture=read(0)
const derive=require('../drive-load.cjs')
require('../transport.js')
const report={open:[],trials:{},source:{}}
for(const f of ['../drive-load.cjs','../transport.js','../inboard.cjs','../fold.cjs','../hopper.cjs','../corners.cjs'])
 report.source[f]=hash('sha256').update(fs.readFileSync(require.resolve(f))).digest('hex')
function check(ok,message){if(!ok)report.open.push(message)}
const by=(m,key)=>m.parts.find(p=>p.id===key), rad=Math.PI/180
const nominal=derive(original)
check(nominal.gear===fixture.ratio,'solver gear differs from measured profile')
const [px,pz,angle]=by(original,'cheekL').pivot
// -d(mgz)/dtheta follows by analytical differentiation of the rotated
// mass center. This comparison does not use a finite-difference derivative.
let peak=0,momentError=0
for(let h=0;h<nominal.table.length;h++){
 let torque=0
 for(const p of original.parts)if(p.pivot){
  const [x,z,travel]=p.pivot
  const q=travel*rad*h/(nominal.table.length-1)
  const [u,,v]=p.cg||p.center
  const lever=((u-x*25.4)*Math.cos(q)+(v-z*25.4)*Math.sin(q))*.001
  torque+=p.kg*9.80665*lever*travel/angle
 }
 peak=Math.max(peak,Math.abs(torque))
 momentError=Math.max(momentError,Math.abs(nominal.table[h][1]-torque))
}
const capacity=(ratio,current)=>7.09*current/366*ratio*nominal.efficiency
report.gravity={peakNm:peak,tableMaxErrorNm:momentError,fullNm:capacity(fixture.ratio,30),
 halfNm:capacity(fixture.ratio/2,30),minHoldA:peak/capacity(fixture.ratio,1)}
check(report.gravity.fullNm>peak&&report.gravity.halfNm<peak,'static capacity bracket')
check(momentError<1e-5,'gravity reconstruction')
const roller={kicker:'kick',nose:'nose',bend:'bend',crest:'crest',bridge:'bridge'}
function trial(tag,options,config={}){
 const m=structuredClone(original)
 if(config.swap)
  for(const [key,geometry] of Object.entries(fixture.replacement))Object.assign(by(m,key),geometry)
 if(config.raise){
  const p=by(m,'Guard-tube')
  for(const k of ['center','cg'])if(p[k])p[k]=p[k].map((v,i)=>v+fixture.guard_shift[i])
 }
 const d=derive(m)
 if(config.current)d.maxReturnA=config.current
 const previous=new Map(),captured=new Set(),exited=new Set(),scored=new Set()
 let maxDepthError=0,maxNormalError=0,count=0
 const peakN={},samples={}
 const [gx,gz,half]=d.contact.target
 function trace(h,t,b,arm,omega){
  const before=previous.get(b.id)
  if(before){
   const a=arm*angle*rad,ca=Math.cos(a),sa=Math.sin(a)
   for(const [name,n,mm] of b.contacts){
    if(!(name in roller)&&name!=='bash')continue
    let dx,dy,dz,stiff,damp,radius=0
    // Project from the robot frame into the STEP's stowed XZ plane.
    const u=before.x-px,v=before.z-pz
    const x=px+u*ca-v*sa,z=pz+u*sa+v*ca
    if(name==='bash'){
     const center=fixture.nominal['Guard-tube'].origin.map((v,i)=>(v+(config.raise?fixture.guard_shift[i]:0))/25.4)
     const alpha=angle*rad,C=Math.cos(alpha),S=Math.sin(alpha)
     const U=x-center[0],V=z-center[2]
     const q=C*U+S*V,r=C*V-S*U
     const xx=q-Math.max(-.625,Math.min(.625,q)),zz=r-Math.max(-.5,Math.min(.5,r))
     dx=C*xx-S*zz;dz=S*xx+C*zz;dy=0
     stiff=7900;damp=29
    }else{
     const data=fixture.nominal[roller[name]+'-tread']
     const p=data.origin.map(v=>v/25.4)
     dx=x-p[0];dz=z-p[2]
     const side=b.y===undefined?0:before.y-p[1],halfLength=data.span[1]/50.8
     dy=side-Math.max(-halfLength,Math.min(halfLength,side))
     radius=data.span[0]/50.8;stiff=5200;damp=17
    }
    const r=Math.hypot(dx,dz),scale=Math.max(0,1-radius/r)
    // Vectors are normal to the actual solids at the point of contact.
    // A spinning cylinder's tangential velocity cancels from the dot product.
    const xw=(ca*dx+sa*dz)*scale,zw=(ca*dz-sa*dx)*scale
    const L=Math.hypot(xw,zw,dy),depth=.0254*(3.5-L)
    const vn=.0254*((before.vx-omega*v)*xw+before.vy*dy+(before.vz+omega*u)*zw)/L
    const normal=Math.max(0,stiff*depth-damp*vn)
    maxNormalError=Math.max(maxNormalError,Math.abs(normal-n))
    maxDepthError=Math.max(maxDepthError,Math.abs(1000*depth-mm))
    samples[name]=(samples[name]||0)+1
    peakN[name]=Math.max(peakN[name]||0,normal)
    count++
   }
   if(before.x>=8.62&&b.x<8.62&&b.z>12&&b.z<15.5&&Math.abs(b.y)<5.1)captured.add(b.id)
   if(before.x>=-13.18&&b.x< -13.18&&b.z>14&&captured.has(b.id))exited.add(b.id)
   if(before.x>gx&&b.x<=gx&&exited.has(b.id)){
    const f=(gx-before.x)/(b.x-before.x)
    const y=before.y+f*(b.y-before.y),z=before.z+f*(b.z-before.z)
    if(Math.max(Math.abs(y),Math.abs(z-gz))<=half-3.5)scored.add(b.id)
   }
  }
  previous.set(b.id,{x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz})
 }
 const result=LowFeed.run({deployment:d,trace,...options})
 const frames=result.frames,end=frames.at(-1)
 const row=report.trials[tag]={ratio:d.gear,capacityNm:capacity(d.gear,d.maxReturnA),
  samples,peakN,maxNormalError,maxDepthError,count,
  captured:captured.size,exited:exited.size,crossings:scored.size,reported:result.metrics.hits,
  duration:end.t,foldStarted:frames.find(f=>f.folding)?.t,
  maxTravel:Math.max(...frames.map(f=>f.arm)),lastPosition:end.arm}
 check(row.captured===result.metrics.taken&&row.exited===result.metrics.exits&&row.crossings===row.reported,
       tag+' count mismatch')
 // The trace rounds contacts to .001 N and .001 mm. The solver rounds
 // station positions to one microinch before integrating.
 check(maxNormalError<.002&&maxDepthError<.001,tag+' contact mismatch')
 return row
}
const base=trial('nominal',{}),up=trial('raised_guard',{}, {raise:true})
const refine=trial('half_step',{dt:1/3600})
check(base.crossings===6&&refine.crossings===6&&Math.abs(base.duration-refine.duration)<.05,'step convergence')
check((base.peakN.bash||0)-(up.peakN.bash||0)>10,'guard geometry insensitive')
check(Object.keys(roller).every(k=>base.samples[k]>0),'untested tread')
const returning={stowAt:4,approachLead:2.1,end:12}
const full=trial('normal_return',returning)
const reduced=trial('regeared',returning,{swap:true})
const starved=trial('low_current',returning,{current:12})
check(full.crossings===6&&full.foldStarted>4&&full.lastPosition<.002,'nominal return')
for(const q of [reduced,starved])check(q.foldStarted>4&&q.lastPosition>.98,'underpowered return trial')
check(reduced.ratio===fixture.ratio/2,'physical regear did not halve ratio')
process.stdout.write(JSON.stringify(report))
