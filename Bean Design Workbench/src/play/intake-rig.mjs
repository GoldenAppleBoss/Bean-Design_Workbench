import * as T from 'three'
import '../intake-2910.js'
import {loadSummit} from './summit-c.mjs'
import {robot,colors as matchColors} from './models.mjs'

export async function mountIntake(root,bio){
 const file=bio?'2910/biobean.bin':'2910/lowline.bin?v=lowline-r2'
 const {set}=await globalThis.BeanIntake.mount(T,root,bio,file)
 return set
}

export async function mountedMatch(b,baseURI){
 const bio=b.m.id==='biobean'
 const body=bio?await robot({...b,fullCAD:true}):await loadSummit(baseURI)
 const mount=await mountIntake(body,bio)
 // Use the same alliance bumper paint as the normal match viewport.
 const tint=new T.Color(matchColors[b.team])
 body.traverse(o=>{
  if(!o.isMesh||!/bumper (?:foam and )?cover|energy absorber|welt/i.test(o.name))return
  o.material=o.material.clone()
  o.material.vertexColors=false
  o.material.color.copy(tint)
 })
 const originalTick=body.tick
 const axis=new T.Vector3(0,1,0),turn=new T.Quaternion(),pt=new T.Vector3()
 const joints=[]
 if(!bio){
  const model=body.userData.summit
  const ids=new Map(model.parts.map(p=>[p.id,p]))
  body.traverse(o=>{
   const p=ids.get(o.userData.records?.[0]?.studyId)
   if(!p||!o.isMesh)return
   if(p.spin||p.stage||p.hinge||p.face||p.line||p.tape||p.spool||p.screw||p.gate||p.rack)
    joints.push({o,p,home:o.position.clone(),angle:o.quaternion.clone()})
  })
 }
 body.tick=q=>{
  const f=bio?q.mouth||0:q.deploy||0
  if(bio)originalTick(q)
  else{
   const hang=q.hang||{},travel=(hang.reach||0)-(hang.up||0)
   const belt=q.belt||0,fly=q.rotor||0,angle={grip:q.roller||0,right:belt,left:belt,meter:belt,upper:fly,lower:-fly}
   for(const {p,o,home,angle:rest} of joints){
    o.position.copy(home);o.quaternion.copy(rest)
    if(p.spin)o.quaternion.premultiply(turn.setFromAxisAngle(axis,(angle[p.spin]||0)*(p.spinRatio||1)))
    if(p.stage)o.position.z+=travel*p.stage/7
    if(p.hinge){
     pt.set(p.hinge[0]*.0254,0,p.hinge[1]*.0254)
     turn.setFromAxisAngle(axis,(p.face||0)*(hang.unfold||0)*Math.PI/2)
     o.position.sub(pt).applyQuaternion(turn).add(pt)
     o.quaternion.premultiply(turn)
    }
    if(p.face)o.position.x+=p.face*(hang.jaw||0)
    if(p.line||p.tape){o.scale.z=1+travel/(p.size[2]*.001);o.position.z+=travel/2}
    if(p.spool)o.rotation.y=travel/.01397
    if(p.screw)o.rotation.x=2*Math.PI*(hang.jaw||0)/.001
    const opening=q.gates?.[p.lane]||0
    if(p.gate)o.position.z-=.0254*4.2*opening
    if(p.rack)o.rotation.y=-4.2*opening/body.userData.summit.transport.index.radius
   }
  }
  mount(f,bio?q.rollerAngle||0:q.roller||0,bio?q.indexAngle||0:q.belt||0)
 }
 body.userData.mountedIntake=true
 body.tick(b)
 return body
}
