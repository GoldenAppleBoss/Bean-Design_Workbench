// Lower the existing closed bash section, preserving the plug stack and
// two bolted connections per cheek. Inches in the deployed cutting plane.
'use strict'
module.exports=function shield(m){
 const by=new Map(m.parts.map(p=>[p.id,p])),get=id=>{
  if(!by.has(id))throw Error('Missing '+id)
  return by.get(id)
 }
 const U=25.4,tube=get('Guard-tube')
 const [x,z,A]=tube.pivot,c=Math.cos(A*Math.PI/180),s=Math.sin(A*Math.PI/180)
 const [ox,,oz]=tube.work_center.map(v=>v/U),dx=25.85-ox,dz=6.36+tube.size[2]/(2*U)-oz
 const group=m.parts.filter(p=>/^Guard-(?:tube|lug|bolt|washer)/.test(p.id))
 for(const p of group){
  p.work_center[0]+=U*dx;p.work_center[2]+=U*dz
  p.center[0]+=U*(c*dx-s*dz);p.center[2]+=U*(s*dx+c*dz)
  delete p.cg
 }
 for(const id of ['cheekL','cheekR']){
  const p=get(id)
  // Widen the vertical back edge of the low boss beyond the kicker OD.
  // Retain the measured underside of the 2910 plate toward the nose.
  const rear=get('kick-tread').work_center[0]/U-.9-x
  let edges=0
  p.web=p.web.map(([u,v])=>{
   if(Math.abs(u-rear)>.00001)return [u,v]
   edges++
   return [u-.2,v]
  })
  if(edges!==2)throw Error('Recheck kicker trailing edge on '+id)
  for(const side of [-1,1]){
   const u=ox+.35*side-x,v=oz-z
   const seat=p.holesY.find(([a,b])=>Math.hypot(a-u,b-v)<.00001)
   if(!seat)throw Error('No guard mounting hole on '+id)
   seat[0]+=dx;seat[1]+=dz
  }
 }
 // Raw model coordinates move with the actual tube. drive-load derives
 // working contact from its folded location instead of using this copy.
 m.transport.guard=[-1,1].map(h=>ox+dx+h*tube.size[0]/(2*U))
    .concat([-1,1].map(h=>oz+dz+h*tube.size[2]/(2*U)))
 m.transport.foldPivot=[...tube.pivot]
 m.transport.apronPivot=[...get('apron').pivot]
}
