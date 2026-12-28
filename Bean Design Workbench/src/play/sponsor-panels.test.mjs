import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import '../crystal/stickers.js'
import '../sponsor-panels.js'
import '../sponsor-biobean.js'
import '../sponsor-dumper.js'
import '../sponsor-lowline.js'
import '../lowline/climb.js'
import fs from 'node:fs'

const {layout,mark,install}=globalThis.BeanPanels
const kits={BioBean:BeanBioPanels,Summit:BeanLowlinePanels,match:BeanLowlineMatchPanels,Dumper:BeanDumperPanels}
for(const [name,panels] of Object.entries(kits)){
 test(name+' carries the Onyx split, clear of holes and hardware, facing out',()=>{
  const tiers=new Map(['Platinum','Gold','Silver','Bronze','Supporter'].map(t=>[t,[]]))
  for(const p of panels){
   const art=layout(p),used=[]
   assert.equal(art.length,12)
   assert.deepEqual(new Set(art.map(a=>a.name)),new Set(BeanStickers.onyx(p.side).map(a=>a.name)))
   for(const {x,z,w,h,name,tier} of art){
    assert.ok(h<0&&w*p.side<0)
    const l=Math.min(x,x+w),r=Math.max(x,x+w),b=z+h,t=z
    tiers.get(tier).push(Math.abs(w*h))
    assert.ok([p.art,p.art2].filter(Boolean).some(([a,y,W,H])=>l>=a-1e-6&&r<=a+W+1e-6&&b>=y-1e-6&&t<=y+H+1e-6),name)
    for(const [u,v,R] of p.holes||[])assert.ok(Math.hypot(Math.max(0,l-u,u-r),Math.max(0,b-v,v-t))>Math.max(7,R),name)
    for(const prev of used)assert.ok(l>prev.r||r<prev.l||b>prev.t||t<prev.b,name)
    used.push({l,r,b,t})
   }
   const mesh=mark(T,p,1),g=mesh.geometry,u=g.attributes.position,t=g.index.array
   assert.equal(mesh.material.side,T.FrontSide)
   assert.ok(t.length>300)
   for(let i=0;i<t.length;i+=3){
    const [a,b,c]=[t[i],t[i+1],t[i+2]]
    const ny=(u.getZ(b)-u.getZ(a))*(u.getX(c)-u.getX(a))-(u.getX(b)-u.getX(a))*(u.getZ(c)-u.getZ(a))
    assert.ok(ny*p.side>=-1e-6,'Reversed face')
    assert.ok(Math.abs(u.getY(a)-(p.side>0?p.to:p.from))<.0001)
   }
  }
  let max=Infinity
  for(const [tier,areas] of tiers){
   assert.ok(Math.max(...areas)<max,tier)
   max=Math.min(...areas)
  }
 })
}
test('Summit high and medium climb include installed panel mass and moments',()=>{
 const model=JSON.parse(fs.readFileSync(new URL('../../dist/assets/lowline/summit-h.json',import.meta.url)))
 const root=new T.Group()
 for(const panel of BeanLowlinePanels)install(T,root,panel,.001)
 const extra=root.children.map(o=>o.userData.records[0]).map(r=>({kg:r.g/1000,center:r.centerMM,id:r.studyId}))
 const parts=model.parts.concat(extra)
 const delta=LowClimb.masses(parts).kg-LowClimb.masses(model.parts).kg
 assert.ok(Math.abs(delta-.68017)<.0001)
 for(const level of ['medium','high']){
  const run=LowClimb.run({parts,level,ratio:16,voltage:12,deployment:model.deployment})
  assert.ok(run.frames.length>20)
  console.log(level,run.metrics.outcome,run.metrics.cadKg,run.metrics.success,run.metrics.liftIn)
  assert.ok(run.metrics.success,level)
  assert.ok(Number.isFinite(run.frames.at(-1).up))
 }
})
