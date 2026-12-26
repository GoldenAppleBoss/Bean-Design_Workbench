'use strict'
// Independent world-space oracle. Sample a triangle on each occurrence
// through the viewer's Three.js transform and query the collision tree.
const assert=require('node:assert/strict'),T=require(require.resolve('three',{paths:[require('node:path').resolve(__dirname,'../play')]}))
const model=require('../play/pack-dumper-f3.cjs').readModel()
const DF=require('./motion.js')
require('./contact.js')
const tree=new DF.Contacts(model)
assert.equal(tree.items.length,model.parts.length)
const checks=[{fold:0,pitch:0,crown:0},{fold:75,pitch:6,crown:3.9,spin:.045},{fold:108,pitch:10,crown:6.55,spin:.093}]
// Exercise independent ram travel at each extreme of the intake. Asymmetric
// point loads also catch stale bounds on individual cord spans.
checks.push({fold:108,wall:24.94,net:Array.from({length:81},(_,i)=>3+2*Math.sin(i*.8))},
 {fold:0,wall:13.34,net:Array.from({length:81},(_,i)=>i===40?5:0)})
let valid=0,maxError=0
for(const q of checks){
 tree.update(q,{},1/960)
 const poses=DF.pose(model,q)
 for(const [i,p] of model.parts.entries()){
  const {angle,pos,scale}=poses[i]
  const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(...angle)).setPosition(...pos).scale(new T.Vector3(scale,1,1))
  const [coords,faces]=model.mesh[p.mesh]
  const vertex=j=>new T.Vector3().fromArray(coords,faces[j]*3).multiplyScalar(.001).applyMatrix4(mat)
  let tri
  for(let j=0;j<faces.length;j+=3){
   tri=new T.Triangle(vertex(j),vertex(j+1),vertex(j+2))
   if(tri.getArea()>1e-9)break
  }
  assert(tri?.getArea()>1e-9,'Degenerate mesh '+p.id)
  const x=tri.getMidpoint(new T.Vector3()).addScaledVector(tri.getNormal(new T.Vector3()),.00001)
  const h=tree.query(x.toArray(),.00002).find(hit=>hit.part===p)
  assert(h,p.id+' missing at fold '+q.fold)
  maxError=Math.max(maxError,Math.abs(h.d-.00001))
  // Cord cap centers lie exactly on the knot. The authored display mesh
  // rounds half-lengths to millionths of an inch before stretching.
  const tolerance=p.edge?(.5e-6*Math.max(1,scale)+1e-9):1e-9
  assert(Math.abs(h.d-.00001)<=tolerance,p.id+' distance '+h.d)
  valid++
 }
}
console.log(valid,'CAD face probes passed. Maximum distance error',maxError,'in')
tree.update(checks[0],{},1/960)
// An AABB would falsely block the space just outside the pickup arc.
const probe=(dx,dz)=>tree.query([22.5193833574+dx,1.03,6.05+dz],.035).some(h=>h.part.spin==='pickup')
assert(!probe(.9,.9))
assert(probe(Math.SQRT1_2*1.01,Math.SQRT1_2*1.01))
// Validate an actual bore in the primer instead of a solid cylinder.
assert(!tree.query([-5.47,0,8.83256554],.1).some(h=>h.part.id==='primer'))
console.log('Curved tread, free corner and primer bore passed')
