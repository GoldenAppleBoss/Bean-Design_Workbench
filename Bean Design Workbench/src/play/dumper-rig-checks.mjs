// Run directly in the integration tree. No installed assets or browser needed.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {createRequire} from 'node:module'
import * as T from 'three'
import {chassis,colors,robot} from './models.mjs'
import {lineup,Match} from './engine.mjs'
import {manualPose,applyPose,profile,prepare} from './review.mjs'
import {drum} from './mechanisms.mjs'
import {f3} from './dumper-f3.mjs'
import {packDumper,readModel,source} from './pack-dumper-f3.cjs'

const DF=createRequire(import.meta.url)(join(dirname(source),'motion.js'))
const master=readModel(),asset=packDumper(),stowed=join(dirname(source),'stowed.json')
globalThis.fetch=async url=>{
 assert.equal(url,'dumper-f3.bin')
 return new Response(asset)
}
const slots=lineup('rebuilt')
slots[0].id='dumper'
const sim=new Match('rebuilt',slots),b=sim.bots[0]
chassis.inspect=true
const root=await robot(b),parts=new Map()
root.traverse(obj=>{
 for(const record of obj.userData.records||[])parts.set(record.studyId,{obj,start:record.start/3,record})
})
assert.equal(parts.size,master.parts.length)
const inch=.0254,home={intake:100,drive:0,hood:60}
function compare(label,ref,poses=ref.parts,include=()=>true){
 applyPose(root,b)
 const point=new T.Vector3(),target=new T.Vector3(),matrix=new T.Matrix4()
 let worst=0,body
 for(const [i,p] of ref.parts.entries()){
  if(!include(p))continue
  const {obj,start}=parts.get(p.id),{pos,angle,scale}=poses[i]
  const [v,t]=ref.mesh[p.mesh]
  const xyz=obj.geometry.attributes.position
  matrix.makeRotationFromEuler(new T.Euler(...angle)).setPosition(...pos.map(n=>n*inch))
  // The stowed export has the elastic cord length baked into its mesh.
  if(ref===master&&scale)matrix.scale(new T.Vector3(scale,1,1))
  for(let j=0;j<t.length;j++){
   point.fromBufferAttribute(xyz,start+j).applyMatrix4(obj.matrixWorld)
   target.fromArray(v,3*t[j]).multiplyScalar(inch/1000).applyMatrix4(matrix)
   const err=target.distanceTo(point)
   if(!Number.isFinite(err))assert.fail(p.id+' non-finite transform')
   if(err>worst){worst=err;body=p.id}
  }
 }
 assert(worst<1e-6,label+' '+body+' max error '+worst+' m')
 console.log(label,ref.parts.filter(include).length,'bodies, max error',worst.toExponential(2),'m')
}
manualPose(b,home)
compare('deployed',master)
// The SDS wheel and azimuth have separate bearings. Inspect their actual
// mounted transforms, including offsets from individual part origins.
const swerve=master.parts.filter(p=>Number.isInteger(p.module))
assert.equal(swerve.filter(p=>p.joint==='wheel').length,4,'Expected four tagged SDS wheels')
assert.equal(swerve.filter(p=>p.joint==='steer').length,4,'Expected four SDS azimuth assemblies')
manualPose(b,{...home,steer:-35,wheel:126})
applyPose(root,b)
for(let i=0;i<4;i++){
 assert(Math.abs(root.getObjectByName('Swerve '+i).rotation.z+35*Math.PI/180)<1e-8)
 assert(Math.abs(root.getObjectByName('Wheel '+i).rotation.y-126*Math.PI/180)<1e-8)
 const rows=swerve.filter(p=>p.module===i)
 const wheel=rows.find(p=>p.joint==='wheel'),fork=rows.find(p=>p.joint==='steer')
 assert.match(wheel.source,/SDS.*MK5[ni]/i)
 assert.equal(fork.source,wheel.source)
 assert(rows.some(p=>p.spin==='drive')&&rows.some(p=>p.spin==='steer'),'SDS shafts '+i)
 const axle=wheel.axle
 assert.equal(axle.length,3,'SDS axle '+i)
 const pivot=new T.Vector3(...axle).multiplyScalar(inch)
 assert(pivot.distanceTo(new T.Vector3((i<2?-1:1)*b.axleX,(i%2?1:-1)*b.axleY,.0508))<1e-5,'SDS mount vs physics '+i)
 for(const p of rows){
  if(p.spin)continue
  const {obj,start}=parts.get(p.id),position=obj.geometry.attributes.position
  for(const index of [start,start+1,start+2]){
   const rest=new T.Vector3().fromBufferAttribute(position,index)
   const actual=rest.clone().applyMatrix4(obj.matrixWorld)
   if(p.joint){
    rest.sub(pivot)
    if(p.joint==='wheel')rest.applyAxisAngle(new T.Vector3(0,1,0),126*Math.PI/180)
    rest.applyAxisAngle(new T.Vector3(0,0,1),-35*Math.PI/180).add(pivot)
   }
   assert(actual.distanceTo(rest)<1e-6,p.id+' swivel and wheel roll')
  }
 }
}
manualPose(b,{...home,intake:0})
if(existsSync(stowed))compare('stowed',readModel(stowed))
else compare('stowed',master,DF.pose(master,{fold:108}))
manualPose(b,{...home,intake:50,hood:50})
const spin=.371
Object.assign(b,{roller:spin*f3.pickup,belt:spin*f3.bank1,rearBelt:spin*f3.bank2,primer:spin*f3.primer,rotor:spin*f3.rpm*Math.PI/30})
const poses=DF.pose(master,{fold:54,pitch:10,spin})
const vertical=p=>p.spin==='drive'||p.spin==='steer'
compare('fold + pass + spin',master,poses,p=>!vertical(p))
for(const p of master.parts.filter(p=>p.source?.includes('Generic Belt'))){
 const {record}=parts.get(p.id)
 assert(record.beltPath.length>=4&&record.beltPath.flat().every(Number.isFinite),p.id+' path')
 assert(Number.isFinite(record.beltTravel(b))&&record.beltTravel(b)!==0,p.id+' belt travel')
}
if(master.parts.some(vertical)){
 b.pods=Array.from({length:4},()=>({roll:spin*f3.speed/.0508,angle:spin}))
 compare('drive and steering motor shafts',master,poses,vertical)
 // A stationary swerve module retains its most recent steering angle.
 b.pods=Array.from({length:4},()=>({roll:0,angle:0}))
 applyPose(root,b)
 b.pods=undefined
}
manualPose(b,home)
b.hopper.crown=f3.rim+f3.stroke
compare('full crown',master,DF.pose(master,{crown:f3.stroke/inch}))
manualPose(b,{...home,intake:0})
assert(Math.abs(b.hopper.front-f3.stow)<1e-6&&b.hopper.angle===f3.fold)
const runs=profile(b).runs
assert.deepEqual(runs.map(r=>r.id),['fuel','ferry','check','hopper'])
for(const run of runs){
 const opt={count:4},{length,capture,release}=prepare(run,opt)
 if(run.id==='check'){
  const span=run.steps.at(-1).duration
  run.sample(length-span*.75)
  assert(b.pods.every(pod=>pod.roll>0&&pod.angle>0))
  run.sample(length-span*.25)
  assert(b.pods.every(pod=>pod.roll>Math.PI&&pod.angle<0))
 }
 if(run.id==='hopper'){
  assert.equal(run.sample(0).length,f3.capacity)
  assert.equal(run.sample(capture).filter(p=>p.held).length,f3.capacity)
  assert.equal(run.sample(release).filter(p=>p.held).length,0)
  assert.equal(run.sample(length).length,0)
 }else if(run.id!=='check'){
  assert.equal(run.sample(capture,opt).filter(p=>p.held).length,4)
  run.sample(release,opt)
  const pitch=drum(0,b).pitch*180/Math.PI
  assert(Math.abs(pitch-(run.id==='fuel'?60:50))<.1,run.id+' launch '+pitch)
  assert(Math.abs(b.rpm-f3.rpm)<2)
 }
 for(let i=0;i<=100;i++){
  const pieces=run.sample(length*i/100,opt)
  applyPose(root,b)
  assert(b.hopper.front>=f3.stow-1e-5&&b.hopper.front<=f3.deploy+1e-5)
  assert(b.hoodAngle>=0&&b.hoodAngle<=f3.pass+1e-6)
  assert(pieces.every(p=>p.pos.every(Number.isFinite)))
  root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 assert(Math.abs(b.hopper.angle-f3.fold)<1e-5&&Math.abs(b.rpm)<.1)
}
chassis.inspect=false
for(const team of [0,1]){
 const field=await robot({...b,team}),alliance=new T.Color(colors[team]),c=new T.Color()
 let triangles=0,tinted=false
 field.traverse(o=>{
  if(!o.isMesh)return
  triangles+=o.geometry.index.count/3
  c.fromBufferAttribute(o.geometry.attributes.color,0)
  if(c.getHex()===alliance.getHex())tinted=true
 })
 assert(tinted)
 assert.equal(triangles,master.parts.reduce((n,p)=>n+master.mesh[p.mesh][1].length/3,0))
 field.tick({...b,pods:Array.from({length:4},(_,i)=>({roll:1+i,angle:.1*i}))})
 for(let i=0;i<4;i++){
  assert.equal(field.getObjectByName('Wheel '+i).rotation.y,1+i)
  assert.equal(field.getObjectByName('Swerve '+i).rotation.z,.1*i)
 }
}
sim.dispose()
console.log('F3 rig, 404 review samples, alliance colours and four swerve modules passed')
