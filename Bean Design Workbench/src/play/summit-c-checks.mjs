import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {buildSummit,studyMode} from './summit-c.mjs'
import '../../dist/assets/lowline/low-vendor.js'
import '../../dist/assets/lowline/low-fabricated-f.js'

const dist=path=>readFileSync(new URL('../../dist/'+path,import.meta.url),'utf8')
const model=JSON.parse(dist('assets/lowline/summit-f.json'))
const root=buildSummit(model,globalThis.LowFabricated,globalThis.LowVendor)
const records=root.children.map(body=>body.userData.records[0])
assert.equal(records.length,1060)
assert.equal(new Set(records.map(r=>r.studyId)).size,1060)
assert.equal(records.filter(r=>r.review[2]).length,196)
assert.equal(new Set(records.map(r=>r.assembly)).size,12)
const extent=new Box3().setFromObject(root,true).getSize(new Vector3())
assert.ok(Math.abs(extent.x-.8255)<.002&&Math.abs(extent.y-.8255)<.002&&Math.abs(extent.z-.80272)<.002,JSON.stringify(extent))
const stowed=root.children.map(o=>o.position.clone())
for(const fraction of [50,100,0,100]){
 root.pose({intake:fraction})
 for(const [i,body] of root.children.entries()){
  if(fraction===0)assert.ok(body.position.equals(stowed[i]))
  const p=model.parts[i]
  if(fraction===100&&['Guard-tube','kick-tread','nose-tread','bridge-tread','crest-tread','bend-tread'].includes(p.id))
   assert.ok(body.position.distanceTo(new Vector3(...p.work_center).multiplyScalar(.001))<1e-6,p.id)
 }
}
assert.deepEqual(['cad','intake','climb','medium','high'].map(studyMode),['cad','feed','high','medium','high'])
assert.match(dist('play/play.js'),/summit-f\.json/)
assert.match(dist('play/play.js'),/summit-legacy/)
console.log('Summit F inspector geometry, assembly groups, suppliers, intake poses and build verified.')

assert.equal(model.beltRegister.filter(b=>b.kind==='belt').length,16)
assert.equal(model.parts.filter(b=>/^Shield-.*-cover$/.test(b.id)).length,6)
assert.ok(model.massBudget.dryLb<100 && model.parts.filter(b=>b.shield).length>0)
