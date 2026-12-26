'use strict'
// Full independent ram stroke at small intake angles. The moving wall
// stages only translate in X. Unioning endpoint boxes therefore encloses
// every intermediate position, including the 1/2-speed middle stage.
const assert=require('node:assert/strict')
const T=require(require.resolve('three',{paths:[require('node:path').resolve(__dirname,'../play')]}))
const m=require('../play/pack-dumper-f3.cjs').readModel()
const DF=require('./motion.js')
function bounds(p,place){
 const {pos,angle,scale}=place(p),v=m.mesh[p.mesh][0]
 const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(...angle))
   .setPosition(...pos).scale(new T.Vector3(scale,1,1))
 const box=new T.Box3(),pt=new T.Vector3()
 for(let i=0;i<v.length;i+=3)box.expandByPoint(pt.fromArray(v,i).multiplyScalar(.001).applyMatrix4(transform))
 return box
}
const arms=m.parts.filter(p=>p.motion==='arm'||p.fourbar||p.shoe)
const a=DF.placement(m,{wall:13.34}),b=DF.placement(m,{wall:24.94})
const carriage=m.parts.filter(p=>p.group==='Hopper'&&p.slide)
 .map(p=>({id:p.id,box:bounds(p,a).union(bounds(p,b))}))
let minimum=Infinity,vertical=Infinity
for(let k=0;k<=40;k++){
 const fold=k/20,place=DF.placement(m,{fold}),gaps={hem:Infinity,tip:Infinity,leaf:Infinity}
 for(const p of arms){
  const box=bounds(p,place)
  for(const w of carriage){
   const {min:l,max:h}=box,{min:L,max:H}=w.box
   const clearance=Math.max(l.x-H.x,L.x-h.x,l.y-H.y,L.y-h.y,l.z-H.z,L.z-h.z)
   assert(clearance>0,fold+'° possible contact '+p.id+' and '+w.id)
   minimum=Math.min(minimum,clearance)
   const key=w.id==='front_hem'?'hem':w.id.endsWith('_track_1_tip')?'tip':w.id.endsWith('.wall.leaf')?'leaf':null
   if(key)gaps[key]=Math.min(gaps[key],clearance)
  }
 }
 if(fold<=1.5)vertical=Math.min(vertical,gaps.hem,gaps.tip)
 if(k%10===0)console.log(fold+'° lower bounds in mm, hem / return / side leaf',
  ...[gaps.hem,gaps.tip,gaps.leaf].map(n=>(25.4*n).toFixed(3)))
}
assert(minimum>.047&&vertical>.17)
console.log(arms.length,'collector parts versus',carriage.length,'wall parts in 41 poses. Rigid clearances exclude flex and manufacturing variation.')
