// Refresh only the library assets. No CAD, client build or network access required.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {gunzipSync,gzipSync} from 'node:zlib'
import {vault} from './vault.mjs'

const read = path => fs.readFileSync(path,'utf8').replaceAll('\r\n','\n')
const source = name => read('src/'+name)
const load = name => JSON.parse(source(name))
const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,12)
const unique = rows => [...new Set(rows)]
const json = data => Buffer.from(JSON.stringify(data))
const files = load('assets.json')
const html = read('dist/index.html')
const marker = html.match(/^const beanFiles=(\{.*\});$/m)
const web = JSON.parse(marker[1])
const {zipSync,unzipSync} = createRequire(import.meta.url)('./dist/'+files.fflate)
const replacements = new Map()
function check(name) {
  assert(/^(assets\/(library|research)|vault|agent-map)-[a-f0-9]{12}\.(bin|zip|md)$/.test(name))
  const bytes = fs.readFileSync('dist/'+name)
  assert(name.includes('-'+hash(bytes)+'.'), 'Content hash mismatch '+name)
  return bytes
}
function emit(key,data) {
  const old = web[key]
  check(old)
  const name = old.replace(/-[a-f0-9]{12}\./,'-'+hash(data)+'.')
  if (old===name) return
  const target = 'dist/'+name
  if (fs.existsSync(target)) assert.deepEqual(check(name),Buffer.from(data))
  else fs.writeFileSync(target,data,{flag:'wx'})
  replacements.set(old,name)
  if (key in files) files[key] = name
  web[key] = name
}
for(const k of ['database','corpus']) assert.equal(files[k],web[k])
const db = JSON.parse(gunzipSync(check(files.database)))
const tree = unzipSync(check(files.corpus))
const text = path => Buffer.from(tree[path]).toString('utf8')
const lines = path => text(path).trimEnd().split('\n').map(line=>JSON.parse(line))
const save = (path,rows) => {
  tree[path] = Buffer.from(rows.map(row=>JSON.stringify(row)).join('\n')+'\n')
}
const mirrors = {technicalNotes:'technical_mechanisms',robots:'robot_dossiers',
  binderAudit:'binder_audit',dossierReviews:'dossier_research_reviews'}
for (const [key,file] of Object.entries(mirrors))
  assert.deepEqual(db[key],lines('data/'+file+'.jsonl'),file)
assert.deepEqual(db.agentManifest,JSON.parse(text('agent/manifest.json')))
const claims = lines('agent/claims.jsonl'), units = lines('agent/retrieval_units.jsonl')
const versions = lines('agent/publication_versions.jsonl')
const notes = load('hightide-notes.json')
const ids = new Set(notes.map(n=>n.id))
assert(notes.length && notes.length===ids.size,'Each note needs a unique ID')
const fields = ['construction','team_stated_reason','engineering_analysis','recommended_validation','limitations']
const prior = db.technicalNotes.filter(n=>ids.has(n.id))
const reviewTag = 'HighTide thread review · '
for (const n of notes) {
  assert.match(n.id,/^4414-202[456]-[a-z0-9-]+$/)
  assert.equal(n.robot_id,n.year+'-4414')
  assert(n.id.startsWith('4414-'+n.year+'-'))
  assert.equal(n.binder_id,null)
  for(const k of [...fields,'version_label','title','subsystem','evidence_type','source_url']) assert(n[k]?.trim(),n.id+' '+k)
  for(const k of ['image_ids','pdf_pages','page_references']) assert.deepEqual(n[k],[])
  assert(Array.isArray(n.additional_sources))
  for(const url of [n.source_url,...n.additional_sources]) assert.match(url,/^https:\/\//)
}
// An update may revise the same source snapshot. Never repurpose a foreign ID.
for(const n of prior) {
  const next = notes.find(x=>x.id===n.id)
  assert.equal(n.robot_id,next.robot_id)
  assert.equal(n.version_label,next.version_label,'Keep stable labels, assign a new ID to another revision.')
}
function upsert(rows,value) {
  const i = rows.findIndex(row=>row.id===value.id)
  if(i<0) rows.push(value)
  else rows[i]=value
}
for(const robot of unique(notes.map(n=>n.robot_id))) {
  const path = 'agent/robot_packets/'+robot+'.json'
  const p = JSON.parse(text(path))
  const r = db.robots.find(x=>x.id===robot)
  const audit = db.binderAudit.find(x=>x.robot_id===robot)
  const review = db.dossierReviews.find(x=>x.robot_id===robot)
  assert.deepEqual(p.dossier,r)
  assert.deepEqual(p.source_review,review)
  assert.deepEqual(p.binder_audit,audit)
  const template = p.technical_notes[0].id
  const additions = notes.filter(n=>n.robot_id===robot)
  for(const n of additions) {
    const {id,robot_id,year,subsystem,version_label,source_url,additional_sources,
      page_references,image_ids,binder_id,limitations} = n
    const urls = unique([source_url,...additional_sources])
    upsert(db.technicalNotes,n)
    upsert(p.technical_notes,n)
    r.technical_note_ids=unique([...r.technical_note_ids,id])
    audit.technical_note_ids=unique([...audit.technical_note_ids,id])
    const s = {url:source_url,title:reviewTag+n.title,locator:version_label,
      review_basis:n.review_scope||n.evidence_type,facts:[n.construction],limitations}
    const current = review.source_reviews.findIndex(x=>x.title.startsWith(reviewTag)&&x.note_id===id)
    if(current<0) review.source_reviews.push({...s,note_id:id})
    else review.source_reviews[current]={...s,note_id:id}
    for(const field of fields) {
      const key = template+':'+field
      const c = claims.find(x=>x.id===key), u = units.find(x=>x.id===key)
      assert(c?.robot_id===robot && u?.robot===robot && c.field===field,key)
      const shared = {id:id+':'+field,year,subsystem,version_label,page_references,image_ids,
        text:n[field],limitations}
      upsert(claims,{...c,...shared,robot_id,technical_note_id:id,binder_id,source_url,
        additional_sources,source_evidence_type:n.evidence_type,
        source_attribution_scope:'Read the cited posts and version limits together. Team accounts, analyst interpretation and proposed tests are separate.',
        review_scope:n.review_scope||n.evidence_type})
      upsert(units,{...u,...shared,title:n.title+' · '+field.replaceAll('_',' '),
        source_locator:{...u.source_locator,id,field},source_urls:urls,related_note_id:id})
      p.claim_ids=unique([...p.claim_ids,shared.id])
    }
    let v = p.publication_version_groups.find(x=>x.label===version_label)
    if(!v) {
      const index = 1+Math.max(...p.publication_version_groups.map(x=>Number(x.id.split(':').at(-1))))
      v = {...p.publication_version_groups[0],id:robot+':publication-version:'+index,
        label:version_label,technical_note_ids:[],source_urls:[]}
      p.publication_version_groups.push(v)
    }
    v.technical_note_ids=unique([...v.technical_note_ids,id])
    assert(v.technical_note_ids.every(k=>ids.has(k)),'Choose a label distinct from historical versions')
    v.source_urls=unique(p.technical_notes.filter(x=>v.technical_note_ids.includes(x.id))
      .flatMap(x=>[x.source_url,...x.additional_sources]))
    upsert(versions,v)
  }
  r.binder_audit = p.binder_audit = audit
  p.dossier = r
  p.source_review = review
  tree[path] = json(p)
}
for(const [key,file] of Object.entries(mirrors)) save('data/'+file+'.jsonl',db[key])
for(const [name,rows] of Object.entries({claims,retrieval_units:units,publication_versions:versions})) {
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,'Duplicate ID '+name)
  save('agent/'+name+'.jsonl',rows)
}
Object.assign(db.agentManifest.counts,{technical_notes:db.technicalNotes.length,
  claims:claims.length,retrieval_units:units.length})
tree['agent/manifest.json']=json(db.agentManifest)
const zipped = zipSync(tree,{level:6,mtime:new Date(2026,11,20)})
const unpacked = unzipSync(zipped)
assert.deepEqual(Object.keys(unpacked),Object.keys(tree))
for(const key of Object.keys(tree)) assert(Buffer.from(tree[key]).equals(unpacked[key]),key)
emit('corpus',zipped)
emit('database',gzipSync(json(db),{level:9}))
const archive = vault(db,files,source)
emit('vault',archive.data)
emit('agentMap',archive.guide)
if(replacements.size) {
  fs.writeFileSync('src/assets.json',JSON.stringify(files,null,2)+'\n')
  fs.writeFileSync('dist/index.html',html.replace(marker[1],()=>JSON.stringify(web)))
  for(const old of replacements.keys()) {
    assert(!Object.values(web).includes(old))
    check(old)
    fs.unlinkSync('dist/'+old)
  }
}
console.log('Verified',notes.length,'HighTide notes.',Object.fromEntries(replacements))
