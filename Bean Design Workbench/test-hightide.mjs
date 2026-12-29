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
const notes = JSON.parse(read('src/hightide-notes.json'))
const claims = byId(archive,'agent/claims.jsonl'), units = byId(archive,'agent/retrieval_units.jsonl')
const groups = byId(archive,'agent/publication_versions.jsonl')
const source = byId(archive,'data/technical_mechanisms.jsonl')
const nodes = byId(vault,'map/nodes.jsonl'), edges = rows(vault,'map/edges.jsonl')
const counts = db.agentManifest.counts
assert.deepEqual(JSON.parse(Buffer.from(archive['agent/manifest.json'])),db.agentManifest)
assert.equal(source.size,counts.technical_notes)
assert.equal(claims.size,counts.claims)
assert.equal(units.size,counts.retrieval_units)
assert.equal(new Set(notes.map(n=>n.robot_id)).size,3)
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
  assert.equal(nodes.get(id).detail,n.construction)
  assert.equal(nodes.get(id).version,n.version_label)
  for(const rel of ['shares reviewed URL','subsystem review scope','source'])
    assert(edges.some(([a,r])=>a===id&&r===rel),id+' '+rel)
  assert(edges.some(([a,r,b])=>a===n.robot_id&&r==='mechanism'&&b===id))
  assert(edges.some(([a,r,b])=>a.startsWith('function/')&&r==='candidate'&&b===id))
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
console.log('Verified',notes.length,'HighTide records in web data, packets, claims, source and version links, graph and vault.')
