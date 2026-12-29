import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'

const read = name=>fs.readFileSync(name,'utf8')
const files = JSON.parse(read('src/assets.json'))
const web = JSON.parse(read('dist/index.html').match(/^const beanFiles=(\{.*\});$/m)[1])
const {unzipSync} = createRequire(import.meta.url)('./dist/'+files.fflate)
function checked(key) {
  if(key in files) assert.equal(web[key],files[key])
  const data = fs.readFileSync('dist/'+web[key])
  assert(web[key].includes('-'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'),key)
  return data
}
checked('agentMap')
const db = JSON.parse(gunzipSync(checked('database')))
const archive = unzipSync(checked('corpus')), vault = unzipSync(checked('vault'))
const rows = (zip,key)=>Buffer.from(zip[key]).toString().trim().split('\n').map(line=>JSON.parse(line))
const byId = (zip,key)=>new Map(rows(zip,key).map(r=>[r.id,r]))
const tide = JSON.parse(read('src/hightide-notes.json'))
const mad = JSON.parse(read('src/madtown-notes.json'))
const poofs = JSON.parse(read('src/team254-notes.json'))
const citrus = JSON.parse(read('src/citrus-notes.json'))
const jack = JSON.parse(read('src/jack-notes.json'))
const notes = [...tide,...mad,...poofs,...citrus,...jack]
const claims = byId(archive,'agent/claims.jsonl'), units = byId(archive,'agent/retrieval_units.jsonl')
const groups = byId(archive,'agent/publication_versions.jsonl')
const source = byId(archive,'data/technical_mechanisms.jsonl')
const nodes = byId(vault,'map/nodes.jsonl'), edges = rows(vault,'map/edges.jsonl')
const counts = db.agentManifest.counts
assert.deepEqual(JSON.parse(Buffer.from(archive['agent/manifest.json'])),db.agentManifest)
assert.equal(source.size,counts.technical_notes)
assert.equal(claims.size,counts.claims)
assert.equal(units.size,counts.retrieval_units)
assert.equal(new Set(tide.map(n=>n.robot_id)).size,3)
assert.deepEqual(new Set(mad.map(n=>n.robot_id)),new Set(['2023-1323','2024-1323','2025-1323','2026-1323']))
assert.equal(db.robots.length,counts.robot_packets)
assert.equal(Object.keys(archive).filter(k=>k.startsWith('agent/robot_packets/')&&k.endsWith('.json')).length,counts.robot_packets)
assert.deepEqual(rows(archive,'data/binder_sources.jsonl'),db.binderSources)
const team254 = ['2023-254','2024-254','2025-254','2026-254']
assert.deepEqual(new Set(poofs.map(n=>n.robot_id)),new Set(team254))
for(const id of team254)for(const section of ['intake','scoring','drivetrain'])
  assert(poofs.some(n=>n.robot_id===id&&n.subsystem===section),id+' '+section)
const official = db.binderSources.find(x=>x.robot_id==='2026-254'&&x.format==='pdf')
assert(official && official.pages===28 && official.sha256.startsWith(official.id))
assert(db.binderSources.some(x=>x.id==='discussion-2542026'))
assert.equal(db.robots.find(x=>x.id==='2026-254').robot,'OVERLOAD')
const names=['Tangerine Tumbler','Nik','SubLime','Limestone']
for(const [i,name] of names.entries()){
  const id=(2023+i)+'-1678'
  const r=db.robots.find(x=>x.id===id)
  assert.equal(r.robot,name)
  for(const key of ['intake','transfer','scoring','drivetrain']){
    const entries=citrus.filter(n=>n.robot_id===id&&n.subsystem===key)
    assert(entries.length,id+' '+key)
    const urls=units.get(id+':dossier:'+key).source_urls
    for(const n of entries)assert(urls.includes(n.source_url),n.id)
  }
  if(i===1)assert.match(r.subsystems.scoring,/CAD error/)
  if(i===2)assert.match(r.subsystems.endgame,/36:1 competition/)
  if(i===3)assert.match(r.subsystems.scoring,/aluminum.*steel-drum/)
}
assert(citrus.some(n=>n.id==='1678-2026-power'&&n.engineering_analysis.includes('21-motor')))
const jackNames=['Phantom','Typhoon','Spectre','Blitz / ReBlitz']
for(const [i,name] of jackNames.entries()){
  const id=(2023+i)+'-2910'
  const r=db.robots.find(x=>x.id===id)
  assert.equal(r.robot,name)
  for(const key of ['intake','transfer','scoring','drivetrain']){
    const entries=jack.filter(n=>n.robot_id===id&&n.subsystem===key)
    assert(entries.length,id+' '+key)
    const urls=units.get(id+':dossier:'+key).source_urls
    for(const n of entries)assert(urls.includes(n.source_url),n.id)
  }
  if(i===1)assert.match(r.subsystems.scoring,/118T.*98T/)
  if(i===2)assert.match(r.subsystems.drivetrain,/MK4i.*prototype MK5/)
  if(i===3)assert.match(r.subsystems.drivetrain,/R2 on Blitz.*R1 on ReBlitz/)
}
const hood=jack.find(n=>n.id==='2910-2026-hood')
assert.match(hood.engineering_analysis,/75 percent/)
assert.notEqual(hood.version_label,jack.find(n=>n.id==='2910-2026-rebuild').version_label)
for(const [note,family] of [['2023-cascade','Slide'],['2024-belt','Launch'],
  ['2025-carrier','Controls'],['2025-carrier','Slide'],['2025-orientation','Placement'],
  ['2026-flywheel','Launch'],['2026-drive','Mobility'],['2026-slapdown','Pickup'],
  ['2026-rebuild','Linkage'],['2026-tower','Transfer']]){
  assert(edges.some(([a,r,b])=>a==='function/'+family&&r==='candidate'&&b==='2910-'+note+':construction'),note+' '+family)
}
const references = rows(archive,'data/sources.jsonl')
assert.deepEqual(references,db.sources)
const more = db.robots.filter(r=>r.id==='2026-1323')
assert.equal(more.length,1)
assert.equal(more[0].epa_rank,null)
assert.equal(more[0].epa,null)
assert.equal(db.evidenceCoverage.filter(x=>x.robot_id===more[0].id).length,6)
assert(mad.some(n=>n.id==='1323-2025-claw' && /2.79/.test(n.engineering_analysis)))
assert(mad.some(n=>n.id==='1323-2024-launcher' && /transfer tube/.test(n.construction)))
assert(mad.some(n=>n.id==='1323-2026-wiring' && n.evidence_type.startsWith('team_')))
for(const n of notes) {
  const path = 'agent/robot_packets/'+n.robot_id+'.json'
  assert.deepEqual(archive[path],vault[path])
  const packet = JSON.parse(Buffer.from(archive[path]))
  assert.deepEqual(source.get(n.id),n)
  assert.deepEqual(db.technicalNotes.find(x=>x.id===n.id),n)
  assert.deepEqual(packet.technical_notes.find(x=>x.id===n.id),n)
  assert(packet.dossier.technical_note_ids.includes(n.id))
  assert(packet.binder_audit.technical_note_ids.includes(n.id))
  const version = packet.publication_version_groups.filter(x=>x.technical_note_ids.includes(n.id))
  assert.equal(version.length,1)
  assert.equal(version[0].label,n.version_label)
  assert.deepEqual(groups.get(version[0].id),version[0])
  const id = n.id+':construction'
  if(poofs.includes(n)&&n.binder_id){
    const pub=packet.technical_publications.find(x=>x.id===n.binder_id)
    assert.deepEqual(pub,db.binderSources.find(x=>x.id===n.binder_id))
    assert.equal(pub.robot_id,n.robot_id)
    assert(packet.binder_audit.reviewed_source_ids.includes(pub.id))
    assert(edges.some(([a,r,b])=>a==='publication/'+pub.id&&r==='documents'&&b===id))
    for(const ref of n.page_references){
      assert(pub.reviewed_pdf_pages.includes(ref.pdf_page))
      assert.equal(ref.url,pub.url+'#page='+ref.pdf_page)
    }
  }
  if(mad.includes(n)||poofs.includes(n)||citrus.includes(n)||jack.includes(n)){
    assert.deepEqual(packet.dossier,db.robots.find(r=>r.id===n.robot_id))
    for(const [sub,text] of Object.entries(packet.dossier.subsystems))
      assert.equal(units.get(n.robot_id+':dossier:'+sub).text,text)
    assert.deepEqual(JSON.parse(units.get('review:'+n.robot_id).text),packet.source_review)
    for(const url of [n.source_url,...n.additional_sources]){
      const source = references.find(x=>x.url===url)
      assert(source && packet.dossier.source_ids.includes(source.id))
      assert(edges.some(([a,r,b])=>a===id&&r==='source'&&b==='source/'+source.id),url)
    }
    if(n.robot_id==='2026-1323' && n.subsystem!=='controls'){
      for(const x of [n,claims.get(id),units.get(id)])
        assert.equal(x.evidence_type??x.evidence,'community_observation_unverified')
    }
  }
  assert.equal(nodes.get(id).detail,n.construction)
  assert.equal(nodes.get(id).version,n.version_label)
  for(const rel of ['shares reviewed URL','subsystem review scope','source'])
    assert(edges.some(([a,r])=>a===id&&r===rel),id+' '+rel)
  assert(edges.some(([a,r,b])=>a===n.robot_id&&r==='mechanism'&&b===id))
  assert(edges.some(([a,r,b])=>a.startsWith('function/')&&r==='candidate'&&b===id),id+' has no function link')
  for(const field of ['construction','team_stated_reason','engineering_analysis','recommended_validation','limitations']) {
    const key = n.id+':'+field
    assert(packet.claim_ids.includes(key))
    assert.equal(claims.get(key).text,n[field])
    assert.equal(units.get(key).text,n[field])
    assert.equal(units.get(key).robot_packet,path)
    assert.equal(units.get(key).source_locator.id,n.id)
    assert.equal(units.get(key).source_locator.field,field)
  }
}
console.log('Verified',notes.length,'team records in web data, packets, claims, source and version links, graph and vault.')
