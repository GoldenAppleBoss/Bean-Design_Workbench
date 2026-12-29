// Run from a built source checkout with the Play dependencies installed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {mountedMatch} from './intake-rig.mjs'
const base=new URL('../../dist/play/',import.meta.url)
const saved=globalThis.fetch
globalThis.fetch=async file=>{
 const url=new URL(file,base)
 assert.equal(url.protocol,'file:')
 url.search=''
 return new Response(readFileSync(url))
}
try{
 for(const [id,count,installed] of [['summit',1237,391],['biobean',2171,445]]){
  const state={team:1,m:{id},bioRevision:6.7,mouth:0,deploy:0}
  const root=await mountedMatch(state,base)
  const records=[],moving=[]
  let occurrences=0
  root.traverseVisible(o=>{
   if(!o.isMesh||o.userData.decal||o.userData.serviceTool)return
   occurrences++
   const row=o.userData.records?.[0]
   if(row?.installedIntake){
    records.push(row)
    if(row.link==='input')moving.push(o)
    assert(o.geometry.attributes.position.count>=3)
   }
  })
  assert.equal(occurrences,count,id+' cover count drift')
  assert.equal(records.length,installed,id+' installed mesh count')
  assert(moving.length)
  if(id==='summit'){
   const vendor=records.filter(r=>r.review?.[2])
   assert.equal(vendor.filter(r=>r.sku==='WCP-0941').length,2)
   assert.equal(vendor.filter(r=>r.sku==='REV-41-3336').length,4)
   assert(vendor.every(r=>r.sha256?.length===64))
   assert(records.some(r=>r.label==='Keeper stepped front rib'))
  }
  let previous
  for(const f of [0,.5,1]){
   root.tick({...state,deploy:f,mouth:f})
   root.updateMatrixWorld(true)
   const bounds=new Box3().setFromObject(root)
   assert([...bounds.min,...bounds.max].every(Number.isFinite))
   if(previous)assert(!previous.equals(moving[0].matrixWorld))
   previous=moving[0].matrixWorld.clone()
  }
  console.log(id,occurrences,'rendered components,',installed,'intake records, three poses OK')
 }
}finally{globalThis.fetch=saved}
