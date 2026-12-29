// Refresh only the library assets. No CAD, client build or network access required.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {gunzipSync,gzipSync} from 'node:zlib'
import {refreshJack} from './jack-summaries.mjs'
import {refreshCitrus} from './citrus-summaries.mjs'
import {refreshTeam254} from './team254-publications.mjs'
import {addMadTownPacket,refreshMadTownSummary} from './madtown-packet.mjs'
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
const mirrors = {binderSources:'binder_sources',sources:'sources',technicalNotes:'technical_mechanisms',robots:'robot_dossiers',
  binderAudit:'binder_audit',dossierReviews:'dossier_research_reviews'}
for (const [key,file] of Object.entries(mirrors))
  assert.deepEqual(db[key],lines('data/'+file+'.jsonl'),file)
assert.deepEqual(db.agentManifest,JSON.parse(text('agent/manifest.json')))
const claims = lines('agent/claims.jsonl'), units = lines('agent/retrieval_units.jsonl')
const versions = lines('agent/publication_versions.jsonl')
const tide = load('hightide-notes.json'), mad = load('madtown-notes.json')
const poofs = load('team254-notes.json')
const citrus = load('citrus-notes.json')
const jack = load('jack-notes.json')
const collections = [
  [4414,'HighTide',tide],[1323,'MadTown',mad],[254,'Team 254',poofs],
  [1678,'Citrus Circuits',citrus],[2910,'Jack in the Bot',jack]
]
const notes = collections.flatMap(([, ,entries])=>entries)
const owners = new Map(collections.flatMap(([team,,entries])=>entries.map(n=>[n,team])))
const coverage = lines('data/evidence_coverage.jsonl')
const catalog = JSON.parse(text('data/source_library.json'))
addMadTownPacket(db,tree,mad.filter(n=>n.robot_id==='2026-1323'))
const ids = new Set(notes.map(n=>n.id))
assert(notes.length && notes.length===ids.size,'Each note needs a unique ID')
const fields = ['construction','team_stated_reason','engineering_analysis','recommended_validation','limitations']
const prior = db.technicalNotes.filter(n=>ids.has(n.id))
const evidence = {construction:'team_publication_paraphrase',
  team_stated_reason:'team_reason_or_boundary_paraphrase',engineering_analysis:'analyst_inference',
  recommended_validation:'proposed_test_not_performed',limitations:'evidence_boundary'}
for (const n of notes) {
  const team = owners.get(n)
  assert.match(n.id,/^(2910-202[3456]|1678-202[3456]|254-202[3456]|1323-202[3456]|4414-202[456])-[a-z0-9-]+$/)
  assert.equal(n.robot_id,n.year+'-'+team)
  assert(n.id.startsWith(team+'-'+n.year+'-'))
  if(!poofs.includes(n))assert.equal(n.binder_id,null)
  for(const k of [...fields,'version_label','title','subsystem','evidence_type','source_url']) assert(n[k]?.trim(),n.id+' '+k)
  assert.deepEqual(n.image_ids,[])
  if(!n.binder_id)for(const k of ['pdf_pages','page_references'])assert.deepEqual(n[k],[])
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
  const [,label]=collections.find(([team])=>team===r.team)
  const reviewTag = label+' thread review · '
  const supplemental = r.team!==4414
  const additions = notes.filter(n=>n.robot_id===robot)
  for(const n of additions) {
    const {id,robot_id,year,subsystem,version_label,source_url,additional_sources,
      page_references,image_ids,binder_id,limitations} = n
    const urls = unique([source_url,...additional_sources])
    if (supplemental) {
      for (const url of urls) {
        let src = db.sources.find(row=>row.url===url)
        if (!src) {
          const key = createHash('sha256').update(url).digest('hex').slice(0,16)
          assert(!db.sources.some(row=>row.id===key))
          src = {id:key,url,title:url===source_url ? n.title : url,
            kind:new URL(url).hostname.endsWith('chiefdelphi.com')?'forum_discussion':
              (url.endsWith('.pdf')||['www.citruscircuits.org','frcteam2910.org','drive.google.com'].includes(new URL(url).hostname))?'team_release':new URL(url).hostname==='github.com'?'source_code':'technical_interview',
            review_basis:'Selected source for '+robot+'. Read the linked note for attribution and limits.',
            retrieved_on:'2026-12-29'}
          db.sources.push(src)
          catalog.push(src)
        }
        r.source_ids=unique([...r.source_ids,src.id])
      }
    }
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
      const key=id+':'+field
      const sourceType = field==='construction' && n.evidence_type==='community_observation_unverified'
        ? 'community_observation_unverified' : evidence[field]
      const c = claims.find(x=>x.id===key) ?? {field,version_scope:'Source snapshot only. Check the event and revision.'}
      const u = units.find(x=>x.id===key) ?? {kind:'technical_claim',robot,robot_packet:path,
        required_game_context:'docs/game_'+year+'.md',read_sibling_fields:true,
        source_locator:{file:'data/technical_mechanisms.jsonl'}}
      assert(u.robot===robot && c.field===field,key)
      const shared = {id:id+':'+field,year,subsystem,version_label,page_references,image_ids,
        text:n[field],limitations,evidence:sourceType}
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
      const index = 1+Math.max(0,...p.publication_version_groups.map(x=>Number(x.id.split(':').at(-1))))
      v = {robot_id:robot,label_type:'existing_technical_note_publication_label',
        event_start:null,event_end:null,date_start:null,date_end:null,
        boundary:'Source snapshot. Verify event installation independently.',id:robot+':publication-version:'+index,
        label:version_label,technical_note_ids:[],source_urls:[]}
      p.publication_version_groups.push(v)
    }
    v.technical_note_ids=unique([...v.technical_note_ids,id])
    assert(v.technical_note_ids.every(k=>ids.has(k)),'Choose a label distinct from historical versions')
    v.source_urls=unique(p.technical_notes.filter(x=>v.technical_note_ids.includes(x.id))
      .flatMap(x=>[x.source_url,...x.additional_sources]))
    upsert(versions,v)
  }
  if (supplemental) {
    if(r.team===2910)refreshJack(r,review,additions,units)
    else if(r.team===1678)refreshCitrus(r,review,additions,units)
    else if(r.team===254)refreshTeam254(db,p,r,audit,review,additions,units)
    else refreshMadTownSummary(r,review,additions,units)
    const common = {year:r.year,robot,robot_packet:path,required_game_context:'docs/game_'+r.year+'.md',
      subsystem:null,evidence:'source_review_with_separate_interpretation'}
    const locator = {file:'data/dossier_research_reviews.jsonl',robot_id:robot}
    upsert(units,{...common,id:'review:'+robot,title:robot+' '+r.robot+' source review',kind:'dossier_review',
      text:JSON.stringify(review),source_locator:locator,source_urls:unique(review.source_reviews.map(x=>x.url))})
    if(robot==='2026-1323'){
      review.subsystems.forEach((m,i)=>upsert(units,{...common,id:'review:'+robot+':mechanism:'+(i+1),
        title:robot+' '+m.name,text:JSON.stringify(m),kind:'reviewed_subsystem',
        source_locator:{...locator,subsystem_index:i},source_urls:m.source_urls}))
      for(const [key,value] of Object.entries({architecture:r.architecture,analysis:r.analysis,...r.subsystems})){
        const sub = Object.hasOwn(r.subsystems,key)
        upsert(units,{...common,id:robot+':dossier:'+key,title:robot+' '+r.team_name+' · '+key,
          text:value,kind:'dossier_synopsis',evidence:'mixed_synopsis_coarse_source_mapping',subsystem:sub?key:null,
          source_locator:{file:'data/robot_dossiers.jsonl',id:robot,field:sub?'subsystems.'+key:key},
          source_urls:r.primary,coverage:r.coverage,version_audit:r.version_audit,limits:r.limits})
      }
    }
    // Retain detailed physical-study assessments. Give new subsystem notes their own scope.
    for(const subsystem of Object.keys(r.subsystems)){
      const matches = x=>x.robot_id===robot && x.subsystem===subsystem && !x.mechanism_id
      const scoped = additions.filter(n=>n.subsystem===subsystem)
      let row = db.evidenceCoverage.find(matches)
      if(!row && scoped.length){
        row = {robot_id:robot,subsystem,assessment:'supplemental_thread_review',evidence:{
          synopsis:{state:'partial',value:r.subsystems[subsystem],reason:'See linked technical notes.'},
          source_locator:{state:'supported',value:unique(scoped.map(n=>n.source_url)),reason:'Selected posts.'},
          remaining_unknowns:{state:'supported',value:scoped.map(n=>n.limitations),reason:'Source boundaries.'}}}
        db.evidenceCoverage.push(row)
        p.evidence_coverage.push(row)
      }
      if(row?.assessment!=='supplemental_thread_review')continue
      if(!coverage.some(matches))coverage.push(row)
      upsert(units,{...common,id:'coverage:'+robot+':'+subsystem,title:robot+' '+subsystem+' coverage',
        text:JSON.stringify(row),kind:'evidence_coverage',evidence:'editorial_assessment',subsystem,
        source_locator:{file:'data/evidence_coverage.jsonl',id:robot,subsystem},source_urls:scoped.map(n=>n.source_url)})
    }
  }
  r.binder_audit = p.binder_audit = audit
  p.dossier = r
  p.source_review = review
  tree[path] = json(p)
}
save('data/evidence_coverage.jsonl',coverage)
tree['data/source_library.json']=json(catalog)
for(const [key,file] of Object.entries(mirrors)) save('data/'+file+'.jsonl',db[key])
for(const [name,rows] of Object.entries({claims,retrieval_units:units,publication_versions:versions})) {
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,'Duplicate ID '+name)
  save('agent/'+name+'.jsonl',rows)
}
Object.assign(db.agentManifest.counts,{technical_notes:db.technicalNotes.length,
  claims:claims.length,retrieval_units:units.length,robot_packets:db.robots.length,
  robot_years_with_technical_reviews:new Set(db.technicalNotes.map(n=>n.robot_id)).size,
  supplemental_robot_packets:db.robots.filter(r=>r.id==='2026-1323').length})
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
console.log('Verified',notes.length,'team notes.',Object.fromEntries(replacements))
