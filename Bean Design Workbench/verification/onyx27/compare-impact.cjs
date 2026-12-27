const fs=require('node:fs'),{createHash}=require('node:crypto')
const {execFileSync}=require('node:child_process'), {gunzipSync}=require('node:zlib'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f)
const sha=b=>createHash('sha256').update(b).digest('hex')
const unpack=b=>JSON.parse(gunzipSync(b))
// Run from the Workbench root with the impact packer's output directory.
assert(process.argv[2], 'Supply the packer output directory')
const plan=JSON.parse(read(process.argv[2]+'/plan.json'))
const revised=new Set(plan.edits.map(x=>x.id)),removed=new Set(plan.removed)
assert.equal(revised.size,73)
const mounts=new Set(['DR-MOUNTL-0','DR-MOUNTR-0','DR-FOOTL-0','DR-FOOTR-0'])
for (const [f,g] of [['src/play/onyx-match.bin','dist/play/onyx-match.bin'],['src/crystal/onyx-r9.bin','dist/assets/robots/onyx-r9.bin']]){
 const b=read(f)
 assert.equal(sha(b),sha(read(g)))
 const before=unpack(execFileSync('git',['show','64fba74:./'+f],{maxBuffer:80e6}))
 const now=unpack(b)
 assert.equal(now.items.length,3482)
 for(const prop of ['home','followers','chain25','motion21','tube27','wrist26'])assert.deepEqual(now[prop],before[prop],prop)
 let same=0,citrus=0
 const checked=new Set
 for(let i=0;i<before.items.length;i++){
   const r=before.items[i],id=r[0],m=r[3]
   if(r[8]==='A09'||r[8]==='A10'){
     if(!mounts.has(id)){assert(!revised.has(id)&&!removed.has(id),id);citrus++}
   }
   if(revised.has(id)||removed.has(id))continue
   same++
   assert.deepEqual(now.items[i],r,id)
   if(checked.has(m))continue
   checked.add(m)
   for(const field of ['mesh','contact21','lod22'])if(before[field]){
     assert(sha(JSON.stringify(now[field][m]))===sha(JSON.stringify(before[field][m])),id+' '+field)
   }
 }
 for(const key of ['Tray','Arm','Carriage','Roll0','Roll1','Roll2','Return','Mast1','Mast2'])assert.deepEqual(now.links[key],before.links[key],key)
 console.log(f,'unchanged',same,'intake and transfer',citrus,'changed and added',revised.size,'removed',removed.size)
}
const inspector=read('dist/play/Onyx-27.html')
const shaCAD=sha(read('src/crystal/onyx-r9.bin'))
assert(inspector.toString().includes(shaCAD))
assert.equal(shaCAD,JSON.parse(read('dist/step/Onyx-27.json')).sha)
assert.equal(shaCAD,sha(Buffer.from(inspector.toString().split('id="asset-onyx-r9">')[1].split('<')[0],'base64')))
assert.equal(sha(inspector),sha(read('src/crystal/Onyx-27.html')))
console.log('Inspector SHA',sha(inspector),'CAD',shaCAD)

const meta=JSON.parse(read('verification/onyx27/load-inputs.json'))
assert.equal(shaCAD,meta.sha256.bin)
assert.equal(meta.sha256.html,sha(inspector))
// Same 31 pickup and completion clocks. Scoring and climbing must finish,
// with no blocked frames or skipped teeth. Use the read-only pre-change data.
const old=JSON.parse(execFileSync('git',['show','64fba74:./src/onyx-intake/pickup-results.json']))
const base='verification/onyx27/'
const compiled=JSON.parse(read(base+'scoring-results.json'))
assert.equal(compiled.inspector_sha256,sha(inspector))
assert.equal(compiled.step_sha256,JSON.parse(read('dist/step/Onyx-27.json')).stepHash)
const stats=new Map(compiled.browser.map(t=>[t.name,t]))
assert.equal(stats.size,43)
for(const row of old.results){
 const r=stats.get(row.start)
 assert.equal(r.handoff,row.inspector_handoff_s)
 assert.equal(r.time,row.inspector_completed_s)
 assert(!r.escape&&r.surfaceChecks>0)
}
for(const t of stats.values())assert(t.done&&!t.blocked&&!t.skips&&(t.placed??t.supported??t.handoff>0),t.name)
const results=JSON.parse(read(base+'deflection.json'))
const fine=results.mesh.at(-1).governing
for(const n of [1,2]){
 const check=fine.find(k=>k.dlf===1&&k.stops===n)
 assert(check.with_allowances_in>0 && check.static_in>0)
 console.log('5g equivalent-static conditional reserve (in)',n,check.with_allowances_in)
}
assert(results.proposed_pads.assumed_linear.home.working_margin_in>0)
console.log('Matched 31 handoff and completion times. All 43 Play runs passed.')
