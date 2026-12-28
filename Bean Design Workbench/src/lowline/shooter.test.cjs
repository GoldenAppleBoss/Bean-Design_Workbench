// Summit H. Check the axial stack, the supplier can through each spar,
// and the worst installed-profile clearance to each simulated moving piece.
// Run node src/lowline/shooter.test.cjs [alternate model JSON].
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const assets=path.join(__dirname,'../../dist/assets')
const model=JSON.parse(fs.readFileSync(process.argv[2]||path.join(assets,'lowline/summit-h.json')))
require('./transport.js')
require(path.join(assets,'lowline/low-vendor-h.js'))
const dir=path.join(assets,'robots')
const THREE=require(path.join(dir,fs.readdirSync(dir).find(n=>/^three-[a-f0-9]+\.js$/.test(n))))
const supplier=LowVendor.make(THREE,'X60')
supplier.updateMatrixWorld(true)
let maxR=0,tail=0
supplier.traverse(o=>{
 if(!o.isMesh)return
 const p=o.geometry.attributes.position,v=new THREE.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
  maxR=Math.max(maxR,Math.hypot(v.x,v.y))
  tail=Math.max(tail,-v.z)
 }
})
const pick=id=>{const p=model.parts.find(p=>p.id===id);assert.ok(p,id);return p}
const near=(a,b)=>assert(Math.abs(a-b)<.00001,a+' vs '+b)
const center=p=>Math.abs(p.center[1]/25.4)
const low=p=>center(p)-p.size[1]/50.8,high=p=>center(p)+p.size[1]/50.8
const profiles=[]
const report={units:'inch',banks:{},runs:[]}
assert.ok(!model.parts.some(p=>/^launch-.*-(wall|lid)$/.test(p.id)))
for(const s of [-1,1]){
 const name=s>0?'Upper':'Lower',key='launch-'+s+'-',motor=pick(name+'motor')
 const shaft=pick(name+'drum'),spar=pick(s>0?'bankL':'bankR'),flange=pick(s>0?'s355':'s336')
 const spider=pick(key+'guard'),saddle=pick(key+'saddle'),bridge=pick(key+'carrier')
 const bearing=pick(shaft.id+'-B'+s)
 assert.equal(motor.vendor,'X60')
 assert.equal(motor.rotation[1][2],-s)
 for(const p of [shaft,bearing,spider,saddle,bridge,flange,spar]){
  near(p.center[0],motor.center[0])
  near(p.center[2],motor.center[2])
 }
 for(const p of [saddle,bridge,flange,spar,spider]){
  assert(p.web.length>5)
  profiles.push({p,x:p.center[0]/25.4,z:p.center[2]/25.4,y0:low(p),y1:high(p),s})
 }
 near(high(saddle),center(bearing)+.0781)
 near(low(bridge),high(saddle))
 near(low(flange),high(bridge))
 near(high(flange),center(motor))
 near((shaft.size[1]/2+s*shaft.center[1])/25.4,model.shooter.shaftEndIn)
 const edge=low(spider)-center(motor)-tail
 const aperture=spar.holesY.find(([x,z])=>x===0&&z===0)[2]/2-maxR
 let stay=Infinity,reach=0
 for(let i=0;i<3;i++){
  const leg=pick(key+'leg'+i),rail=pick(key+'rail'+i),tie=pick(key+'tie'+i),head=pick(key+'cap'+i)
  near(low(leg),center(motor));near(high(leg),low(spar))
  near(high(spar),low(rail));near(high(rail),low(spider))
  near(high(spider),high(tie));near(high(tie),low(head))
  assert(low(tie)>low(saddle)&&high(saddle)-low(tie)>.33)
  const [x,z]=[0,2].map(k=>(tie.center[k]-motor.center[k])/25.4)
  for(const p of [leg,rail,head]){
   near(p.center[0],tie.center[0]);near(p.center[2],tie.center[2])
  }
  for(const p of [saddle,bridge,flange,spar,spider]){
   assert(p.holesY.some(([u,v,d])=>Math.hypot(x-u,z-v)<.00001&&d>tie.size[0]/25.4),p.id)
  }
  stay=Math.min(stay,Math.hypot(x,z)-maxR-leg.size[0]/50.8)
  reach=Math.max(reach,high(head))
 }
 assert(edge>.09&&aperture>.05&&stay>.08)
 assert(center(motor)<low(spar)&&reach<10.5)
 report.banks[name]={flange:center(motor),reach,edge,aperture,stay,canToFrame:12.875-center(motor)-tail}
}
// Distance to the extruded exterior outline. Ignoring internal cutouts
// makes this a conservative lower bound for these fixed plates.
function clearance(b,{p,x,z,y0,y1,s}){
 const y=Math.max(y0-s*b.y,s*b.y-y1,0)
 if(y>4)return Infinity
 const u=b.x-x,v=b.z-z
 if(Math.abs(u)>p.size[0]/50.8+4||Math.abs(v)>p.size[2]/50.8+4)return Infinity
 let last=p.web.at(-1),range=Infinity,inside=false
 for(const [a,c] of p.web){
  const dx=last[0]-a,dz=last[1]-c
  if((last[1]>v)!==(c>v)&&u<a+dx*(v-c)/dz)inside=!inside
  const t=Math.min(1,Math.max(0,((u-a)*dx+(v-c)*dz)/(dx*dx+dz*dz)))
  const j=u-a-t*dx,k=v-c-t*dz
  range=Math.min(range,j*j+k*k)
  last=[a,c]
 }
 return Math.sqrt(y*y+(inside?0:range))
}
for(const offset of [-.75,0,.75]){
 const worst=[{gap:Infinity},{gap:Infinity}]
 const trial=LowFeed.run({offset,deployment:model.deployment,trace(h,t,b){
  if(b.x>0||b.x<-18)return
  for(const f of profiles){
   const gap=clearance(b,f)-3.5
   if(gap<worst[b.lane].gap)worst[b.lane]={gap,id:f.p.id,t,ball:b.id}
  }
 }})
 report.runs.push({offset,hits:trial.metrics.hits,worst})
 assert.equal(trial.metrics.hits,6)
 assert(worst.every(v=>Number.isFinite(v.gap)&&v.gap>0),JSON.stringify(worst))
}
console.log(JSON.stringify(report,null,2))
