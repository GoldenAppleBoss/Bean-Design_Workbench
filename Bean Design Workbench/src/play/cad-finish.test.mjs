import '../cad-finish.js'
import '../crystal/stickers.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
const {apply,swap,arcs}=globalThis.BeanFinish

test('round stock gains real radius samples while preserving cap seams and material attributes',()=>{
 for (const indexed of [true,false]){
  const tube=new T.CylinderGeometry(.5,.5,.35,20)
  const g=indexed?tube:tube.toNonIndexed(),mat=new T.MeshStandardMaterial()
  const mesh=new T.Mesh(g,mat),source=g.attributes.position.array.slice()
  const count=g.index?.count||source.length/3
  apply(mesh)
  swap(mesh,()=>{
   const dg=mesh.geometry,attr=dg.attributes.position
   assert.ok(dg.index.count>count*1.9)
   assert.equal(attr.count,dg.attributes.uv.count)
   const edges=new Map()
   const point=i=>[attr.getX(i),attr.getY(i),attr.getZ(i)].map(x=>Math.round(x*1e6)).join('/')
   for(let i=0;i<dg.index.count;i++){
    const a=point(dg.index.getX(i)),b=point(dg.index.getX(i%3===2?i-2:i+1))
    assert.notEqual(a,b)
    const key=[a,b].sort().join(':')
    edges.set(key,(edges.get(key)||0)+1)
   }
   for(const n of edges.values())assert.equal(n,2,'open or nonmanifold edge')
   for(let i=source.length/3;i<attr.count;i++)assert.ok(Math.abs(Math.hypot(attr.getX(i),attr.getZ(i))-.5)<1e-6)
  })
  assert.equal(mesh.geometry,g)
  assert.deepEqual(g.attributes.position.array,source)
  assert.throws(()=>swap(mesh,()=>{throw Error('draw failed')}))
  assert.equal(mesh.geometry,g)
  g.attributes.position.needsUpdate=true
  swap(mesh,()=>assert.equal(mesh.geometry,g,'deforming mesh must stay live'))
 }
})
test('machined hard edges and planar surfaces are left alone',()=>{
 const box=new T.BoxGeometry(.4,.4,.2)
 assert.equal(arcs(box.attributes.position.array,box.index.array),undefined)
})
test('both handed panels carry all sponsors in descending tier area, clear of hardware',()=>{
 for(const side of [-1,1]){
  const art=globalThis.BeanStickers.onyx(side)
  assert.equal(new Set(art.map(x=>x.name)).size,23)
  const boxes=[]
  for(const {x,z,w,h,tier,name,paths} of art){
   assert.ok(paths.length>0)
   const x0=Math.min(x,x+w),x1=Math.max(x,x+w),z0=z+h,z1=z
   assert.ok(x0>-12.96&&x1<18.03&&z0>6.76&&z1<26.35,name)
   const roof=x0<-10.8?14.2+(x0+12.96)*1.37/2.16:15.57+(x0+10.8)*10.78/27.05
   assert.ok(z1<roof,name)
   for(const [px,pz] of [[-10,7.32],[-12.48,11.7],[17.46,8.51],[-6.1,16.72],[5.9,21.51],[17.46,25.01]]){
    assert.ok(Math.hypot(Math.max(x0-px,px-x1,0),Math.max(z0-pz,pz-z1,0))>.21,name)
   }
   for(const b of boxes){
    assert.ok(x0>=b.x1||x1<=b.x0||z0>=b.z1||z1<=b.z0,name+' overlaps '+b.name)
    if(b.tier!==tier)assert.ok(b.area>Math.abs(w*h),name)
   }
   boxes.push({x0,x1,z0,z1,tier,name,area:Math.abs(w*h)})
  }
 }
})
