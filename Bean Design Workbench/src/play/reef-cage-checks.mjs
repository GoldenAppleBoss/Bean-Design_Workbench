import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Match,lineup,library} from './engine.mjs'
import {robot,cad} from './models.mjs'
import {dockControl,climbOrigin} from './climbing.mjs'
import {fieldVolume} from './chase.mjs'
import {home,frameCamera} from './cameras.mjs'
import {cageLanes,cagePose,bargePark,settleBarge,carpet,mounts,pipe} from './reef-cage.mjs'

globalThis.fetch=async url=>new Response(readFileSync(new URL('../../dist/play/'+url,import.meta.url)))
const V=T.Vector3
const ids=Object.keys(library).filter(id=>library[id].game==='reef')
assert.deepEqual(ids.toSorted(),Object.keys(mounts).toSorted())
const field=await cad('reef')
const close=(a,b,why,tol=.00001)=>assert(Math.abs(a-b)<tol,why+' '+a+' / '+b)
function inspect(root,b){
 const pivot=cagePose(b),id=b.m.id
 root.tick(b)
 const [x,y,z]=climbOrigin(b)
 root.position.set(x,y,z+carpet)
 root.rotation.set(b.hang.roll,b.hang.pitch,b.a,'ZYX')
 root.updateMatrixWorld(true)
 // Compare the modeled grip to the moving pipe, including chassis tilt.
 const frame=field.getObjectByName('Cage '+(b.i+1))
 const bar=new V(b.s*pipe,-b.s*b.dock.post,b.dock.z-pivot.z).applyMatrix4(frame.matrixWorld)
 const grip=new V(...b.hang.grip).applyMatrix4(root.matrixWorld)
 close(grip.distanceTo(bar),0,id+' grip')
 const col=b.body.rotation()
 close(Math.abs(root.quaternion.dot(new T.Quaternion(col.x,col.y,col.z,col.w))),1,id+' collider rotation')
 // Test the visible triangles against the chain, not just a bumper box.
 const chain=new T.Box3(new V(-.019,pivot.y-.019,pivot.z),new V(.019,pivot.y+.019,1.5))
 const tri=new T.Triangle(),nearest=new V()
 let gap=Infinity,bottom=Infinity
 root.traverseVisible(node=>{
  if(!node.isMesh)return
  const p=node.geometry.attributes.position,idx=node.geometry.index?.array
  assert(node.matrixWorld.elements.every(Number.isFinite),id)
  for(let i=0;i<(idx?.length??p.count);i+=3){
   const {a,b,c}=tri
   a.fromBufferAttribute(p,idx?.[i]??i).applyMatrix4(node.matrixWorld)
   b.fromBufferAttribute(p,idx?.[i+1]??i+1).applyMatrix4(node.matrixWorld)
   c.fromBufferAttribute(p,idx?.[i+2]??i+2).applyMatrix4(node.matrixWorld)
   bottom=Math.min(bottom,a.z,b.z,c.z)
   if(Math.max(a.z,b.z,c.z)>=pivot.z)assert(!chain.intersectsTriangle(tri),id+' intersects chain')
   if(Math.max(a.z,b.z,c.z)>bar.z-.1&&Math.min(a.z,b.z,c.z)<bar.z+.1){
    const d=bar.distanceTo(tri.closestPointToPoint(bar,nearest))
    if(Number.isFinite(d))gap=Math.min(gap,d)
   }
  }
 })
 // Two-prong grippers center between pipes. A single pipe has a 16.7 mm radius.
 assert(gap<(b.dock.post?.020:.094),id+' no visible gripper at contact '+gap)
 if(b.lift===1)assert(bottom>.02,id+' grounded '+bottom)
}
for(const id of ids){
 const slots=lineup('reef')
 slots[0].id=id
 const m=new Match('reef',slots),b=m.bots[0],root=await robot(b)
 field.tick(m)
 m.previewClimb(0)
 if(!b.m.climb){assert.equal(id,'kit25');assert(!m.demo);m.dispose();continue}
 assert(!dockControl(b),id+' must first align')
 let n=0
 while(!m.done&&m.ticks<550){
  m.step()
  if(!b.hang?.clamped){assert(!b.lift&&!b.hang?.up&&!b.hang?.tilt);continue}
  if(b.lift>0)assert(n>=1,id+' latched before hoist')
  if(b.lift>=[0,.5,.8,1][n]){
   field.tick(m);field.updateMatrixWorld(true)
   inspect(root,b);n++
  }
 }
 assert.equal(n,4,id)
 assert.equal(b.end,b.m.climb*6,id)
 assert.equal(m.total(0),0,id+' preview')
 m.dispose()
}
// Rehearse all six approaches together. Start with a yaw error large
// enough to force the alignment controller, plus an off-centre bumper.
for(let start=0;start<ids.length;start+=3){
 const slots=lineup('reef')
 slots.forEach((q,i)=>q.id=ids[(start+i%3)%ids.length])
 const m=new Match('reef',slots)
 m.t=136;m.ticks=(136+3)*60
 field.tick(m);field.updateMatrixWorld(true)
 for(const b of m.bots){
  const {x,y,a,cy,seat}=b.dock
  close(cy,-b.s*cageLanes[b.i%3],'lane')
  const floor=new T.Box3().setFromObject(field.getObjectByName('Cage '+(b.i+1)),true).min.z
  close(floor,seat===1?.765:.0794,'cage staging',.002)
  Object.assign(b,{x:x+b.s*1.45,y:y+b.s*.072,a:a+1.2,load:0,cargo:[],seek:null,goal:null})
  b.body.setTranslation({x:b.x,y:b.y,z:.134},true)
  b.body.setRotation({x:0,y:0,z:Math.sin(b.a/2),w:Math.cos(b.a/2)},true)
 }
 while(!m.done&&m.ticks<9500)m.step(0,{climb:true})
 assert(m.done)
 for(const b of m.bots){
  assert.equal(b.end,b.m.climb*6||2,b.m.id+' station '+b.i)
  if(b.m.climb)assert(b.hang.clamped&&b.lift===1)
  else assert(!b.hang&&bargePark(b))
  close(b.dock.seat,b.m.climb,'assignment')
 }
 const pts=m.points.slice()
 settleBarge(m);assert.deepEqual(m.points,pts,'duplicate end points')
 m.dispose()
}
{
 const m=new Match('reef'),b=m.bots[0]
 m.previewClimb(0)
 while(b.lift<.6&&!m.done)m.step()
 assert(!b.end&&b.hang.clamped)
 settleBarge(m)
 assert.equal(b.end,12,'suspended at settlement')
 m.dispose()
}
// The inspection camera must remain below the truss. A stale obstacle at
// the focus previously triggered the overhead fallback right at capture.
const volume=fieldVolume(field)
for(let i=0;i<6;i++){
 const slots=lineup('reef')
 slots[i].id='manta'
 const sim=new Match('reef',slots),camera=new T.PerspectiveCamera(37,1280/720,.033,360)
 const v={camera,el:{clientHeight:720},sim,seat:i,focus:new V(),mode:'Mechanism',volume}
 camera.up.set(0,0,1);home(v);sim.previewClimb(i)
 while(!sim.done){
  sim.step()
  if(sim.ticks%16&&!sim.done)continue
  frameCamera(v,-1,false)
  assert(camera.position.z<1.5,'inspection camera above truss at '+i)
  const b=sim.bots[i],grip=new V(0,b.dock.cy,b.dock.z).project(camera)
  assert(Math.abs(grip.x)<.8&&Math.abs(grip.y)<.8,'capture out of frame at '+i)
 }
 sim.dispose()
}
console.log('REEFSCAPE',ids.length,'roster profiles, both alliances, physical grips, cage heights, clearance, parking, scoring and pose cameras passed')
