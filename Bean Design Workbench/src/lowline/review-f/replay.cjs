// Usage: node replay.cjs src/lowline summit-f.json (after measure.py and native.py).
// Read the solver's numerical trajectory, not its summary, for crossings.
// Compare cylinder indentation and instantaneous normal force independently.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const [src,register]=process.argv.slice(2)
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const m=read(register),r=read('selected.json')
if(r.model_sha256!==hash(register))throw Error('Measurement/register mismatch')
const code=f=>path.resolve(src,f),derive=require(code('drive-load.cjs'))
require(code('transport.js'))
r.code=Object.fromEntries(['transport.js','drive-load.cjs'].map(s=>[s,hash(code(s))]))
r.samples={}
const check=(p,msg)=>{if(!p)r.open.push(msg)}
const initial=derive(m),pi=Math.PI
// About Y, dU/dtheta = -mg*x, where x is relative to the fixed pin.
let max=0,peak=0
for(let i=0;i<initial.table.length;i++){
 let tau=0
 for(const p of m.parts)if(p.pivot){
  const [X,Z,degrees]=p.pivot,a=degrees*pi/180,iangle=a*i/(initial.table.length-1)
  const [x,,z]=p.cg||p.center
  const radiusX=(x/1000-X*.0254)*Math.cos(iangle)+(z/1000-Z*.0254)*Math.sin(iangle)
  tau+=p.kg*9.80665*radiusX*a/initial.th
 }
 max=Math.max(max,Math.abs(initial.table[i][1]-tau))
 peak=Math.max(peak,Math.abs(tau))
}
r.gravity={max_table_error_Nm:max,peak_Nm:peak,holding_limit_Nm:30*4.11/279*initial.gear*.79,ratio:initial.gear}
check(max<1e-6,'gravity mismatch')
check(peak<r.gravity.holding_limit_Nm,'estimated folding drive capacity below static gravity')
const ids=['nose','kicker','bend','crest','bridge']
for(const [id,opt] of [['baseline',{}],...Object.keys(r.challenges).map(id=>[id,{}]),['friction',{mu:.23}],['refinement',{dt:1/3600}],['return',{stowAt:3}],['offset',{offset:.75}]]){
 const clone=structuredClone(m)
 if(r.challenges[id]){
  const p=clone.parts.find(b=>b.id===r.challenges[id].occurrence)
  const change=r.challenges[id].stowed_delta
  for(const key of ['center','cg'])if(p[key])p[key]=p[key].map((x,i)=>x+change[i])
 }
 const d=derive(clone),a=d.contact, [gx,gz,half]=a.target
 const prev=new Map(),cross={},held=new Set(),released=new Set(),radius=3.5
 const force=Object.fromEntries([...ids,'bash','lower','upper','meter'].map(s=>[s,0]))
 const maxCompression={},first={},count={},error={normal_N:0,penetration_mm:0}
 const trace=(h,t,b)=>{
  const p=prev.get(b.id)
  for(const [type,N,mm] of b.contacts){
   if(!(type in force))continue
   force[type]=Math.max(force[type],N)
   maxCompression[type]=Math.max(maxCompression[type]??0,mm)
   if(!p||!ids.includes(type))continue
   first[type]??=t
   const [x,z,rad]=a[type],[left,right]=a.bands[type]
   const dx=p.x-x,dz=p.z-z,dy=Math.min(0,p.y-left)+Math.max(0,p.y-right)
   const radial=Math.hypot(dx,dz)
   if(radial<=rad)continue
   const rho=radial-rad,dist=Math.hypot(rho,dy)
   // For an axisymmetric sleeve, spin has zero speed along the normal.
   const vn=((p.vx*dx+p.vz*dz)*rho/radial+p.vy*dy)/dist*.0254
   const depth=(radius-dist)*.0254
   const F=Math.max(0,5200*depth-17*vn)
   error.normal_N=Math.max(error.normal_N,Math.abs(N-F))
   error.penetration_mm=Math.max(error.penetration_mm,Math.abs(depth*1000-mm))
   count[type]=(count[type]??0)+1
  }
  if(p){
   if(p.x>=8.62&&b.x<8.62&&b.z>12&&b.z<15.5&&Math.abs(b.y)<5.1)held.add(b.id)
   if(p.x>=-13.18&&b.x< -13.18&&b.z>14&&held.has(b.id))released.add(b.id)
   if(p.x>gx&&b.x<=gx&&released.has(b.id)){
    const u=(gx-p.x)/(b.x-p.x),Y=p.y+(b.y-p.y)*u,Z=p.z+(b.z-p.z)*u
    cross[b.id]=[Y,Z,Math.max(Math.abs(Y),Math.abs(Z-gz))<=half-radius]
   }
  }
  prev.set(b.id,{x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz})
 }
 const result=LowFeed.run({deployment:d,trace,...opt})
 const rec=Object.values(cross).filter(q=>q[2]).length
 const row=r.samples[id]={force_N:force,compression_mm:maxCompression,first_s:first,compared_samples:count,error,
   captured:held.size,exited:released.size,rec,reported:result.metrics.hits,cross,
   gravityNm:d.table.at(-1)[1],time_s:result.metrics.duration,
   open_s:result.frames.find(b=>b.arm>.985)?.t,stowed_s:result.frames.find(b=>b.folding&&b.arm<.002)?.t}
 check(rec===result.metrics.hits&&held.size===result.metrics.taken&&released.size===result.metrics.exits,id+' count mismatch')
 check(error.normal_N<.001&&error.penetration_mm<.001,id+' contact error')
 console.log(id,row.captured,row.exited,rec,force.kicker,error.normal_N)
}
const s=r.samples
check(s.baseline.rec===6&&s.refinement.rec===6&&s.offset.rec===6,'unresolved nominal transport')
check(Math.abs(s.baseline.time_s-s.refinement.time_s)<.05,'time convergence')
check(s.return.stowed_s>s.return.open_s,'failed fold return')
for(const id of ids)check(s.baseline.compared_samples[id]>0,'no nominal contact on '+id)
for(const [id,force] of [['kick-tread','kicker'],['nose-tread','nose'],['bridge-tread','bridge'],['Guard-tube','bash'],['Lowerdrum','lower']]){
 check(Math.abs(s[id].force_N[force]-s.baseline.force_N[force])>.1,id+' force did not respond')
}
const prediction=.05*9.80665*m.parts.find(p=>p.id==='cheekL').kg
check(Math.abs(s.cheekL.gravityNm-s.baseline.gravityNm-prediction)<1e-5,'cheek moment did not respond to longitudinal translation')
check(Math.abs(s['cheekL-vertical'].gravityNm-s.baseline.gravityNm)<1e-5,'vertical control changed the gravity lever')
check(s['kick-tread-jam'].captured<s.baseline.captured,'excessively raised kicker did not disrupt pickup')
r.limits=[
 'All measurement distances are millimetres. Position traces and opening-plane crossings are in inches. Contact reports are from the same numerical model, instrumented and recomputed from ball velocities and installed cylinder dimensions. Normal comparisons use nominal 5200 N/m stiffness and 17 N s/m damping. These are assumed parameters.',
 'Only selected STEP solids and contacts were checked. Gear teeth use nominal angular registration. Validate tooth contact, belt tension, shaft locking, joint strength, deflections, impact protection and tolerances on hardware.',
 'Each geometric trial translates one isolated solid from the installed assembly, reopens STEP and transfers its measured displacement to the register for a new run. This is a model sensitivity test. Forward motion uses a reduced synchronized drive. Gear reduction and efficiency still require physical qualification.',
 'Prototype review only. The sweep samples, applied shifts and reduced ball solver do not certify all contacts, field legality or climb safety.'
]
fs.writeFileSync('audit-f.json',JSON.stringify(r,null,1)+'\n')
console.log('Open findings',r.open)
