import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {gunzipSync} from 'node:zlib'
import {inventory,summary} from './onshape-inventory.mjs'

const read=p=>fs.readFileSync(new URL(p,import.meta.url))
const files=JSON.parse(read('src/assets.json'))
const DB=JSON.parse(gunzipSync(read('dist/'+files.database)))
const rows=inventory(DB),stats=summary(rows,DB)
const excluded='a6db8b72edf0991ef6907a18'
assert.deepEqual(rows,inventory(DB))
assert.equal(stats.documents,99)
assert.equal(stats.publications,1)
assert.equal(stats.rawLocators,124)
assert.equal(stats.candidateRobots,47)
assert.equal(stats.unassignedDocuments,11)
assert.equal(stats.relatedVariants,11)
assert.deepEqual(stats.seasons[2018],[])
assert.deepEqual(stats.seasons[2019],[])
assert.equal(new Set(rows.map(r=>r.url)).size,rows.length)
for(const r of rows){
 assert.match(r.document,/^[a-f0-9]{24}$/)
 assert.ok(r.sourceUrls.length&&r.origins.length)
 for(const path of r.origins){
  if(path.startsWith('file:')){
   assert.equal(path,'file:'+r.supplemental.source)
   assert.equal(r.url,r.supplemental.url)
   assert.equal(r.robot,r.supplemental.robot)
   continue
  }
  const ref=path.split('/').slice(1).reduce((v,s)=>v[s.replaceAll('~1','/').replaceAll('~0','~')],DB)
  assert.equal(typeof ref,'string')
  assert.ok(ref.includes(r.document),path)
 }
 assert.equal(new URL(r.url).searchParams.get('configuration'),r.configuration)
 if(r.status==='conflict'||r.status==='unassigned')assert.equal(r.robot,null)
 else assert.ok(DB.robots.some(bot=>bot.id===r.robot))
}
assert.ok(rows.every(r=>r.document!==excluded&&!r.relatedRobots.includes('2024-1746')))
const citrus=rows.find(r=>r.robot==='2024-1678'&&r.status==='reviewed')
assert.equal(citrus.document,'05760c4d8b40fba37db8fa48')
assert.equal(citrus.element,'b53dde24ab8b46d679af9944')
assert.equal(citrus.supplemental.source,'Dumper-F/Library/protect/v28/citrus/README.md')
assert.ok(citrus.flags.includes('supplemental'))
assert.equal(citrus.posts.length,0)
assert.ok(rows.some(r=>r.flags.includes('multiple-robots')&&r.candidates.includes('2025-1323')))
assert.ok(rows.some(r=>r.flags.includes('everybot')&&r.candidates.includes('2025-118')))
assert.ok(rows.some(r=>r.flags.includes('multi-team-post')&&r.candidates.includes('2023-111')))
assert.ok(rows.some(r=>r.type==='publications'&&r.candidates.includes('2023-2075')))
assert.ok(rows.some(r=>r.robot==='2026-2910'&&r.configuration?.endsWith('=Max_Hood_Angle')))

// Independently verify that all in-scope IDs in the original research ZIP
// survive DB indexing, including references in non-CAD source records.
const zip=createRequire(import.meta.url)('./dist/'+files.fflate)
const index=new Set(rows.map(r=>r.document))
const archive=zip.unzipSync(read('dist/'+files.corpus),{filter:f=>/\.(txt|md|jsonl|json|csv)$/.test(f.name)})
let matches=0
for(const [file,bytes] of Object.entries(archive)){
 const text=Buffer.from(bytes).toString()
 for(const hit of text.matchAll(/onshape\.com\/(?:documents|publications)\/([0-9a-f]{24})/gi)){
  if(hit[1].toLowerCase()===excluded)continue
  assert.ok(index.has(hit[1]),file)
  matches++
 }
}
assert.ok(matches>0)
const id='a'.repeat(24),version='b'.repeat(24),element='c'.repeat(24)
const href='https://example.onshape.com/documents/'+id+'/v/'+version+'/e/'+element+'?configuration=Drive%3DFast%26Offset%3D0.5'
const mirror=href.replace(id,excluded.toUpperCase())
assert.deepEqual(inventory({robots:[{id:'2024-1746',primary:[href]},{id:'2024-12',primary:[mirror]}],
 notes:[encodeURIComponent(mirror),mirror.replace('/v/','/w/'),mirror.replace('/documents/','/publications/')]}),[])
const example=inventory({robots:[{id:'2024-12',source_ids:['source-id']}],
 sources:[{id:'source-id',url:encodeURIComponent(encodeURIComponent(href))}],
 contextDocs:[{robot_id:'2024-12',body:'[Mechanism]('+href+'&uiState=example)'}],
 notes:[href.replace('example.onshape.com','example.onshape.com.invalid'),href.replace(id,'not-an-id'),
  href.replace('Fast','Slow'),href.replace('/v/','/m/'),'https://cad.onshape.com/help/Content/index.htm']})
assert.equal(example.length,3)
const main=example.find(r=>r.robot==='2024-12')
assert.equal(main.origins.length,2)
assert.equal(main.configuration,'Drive=Fast&Offset=0.5')
assert.ok(example.some(r=>r.microversion===version&&r.version===null))
assert.ok(example.filter(r=>!r.robot).every(r=>r.flags.includes('same-document-only')))
console.log('Verified',matches,'research references,',stats.documents,'Onshape documents and',stats.publications,'publication across',stats.candidateRobots,'candidate team-seasons. No assembly verification inferred.')
