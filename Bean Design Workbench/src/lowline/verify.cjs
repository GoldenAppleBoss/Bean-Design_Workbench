// Keep release model, both display libraries, test data and the browser worker in sync.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const base=path.resolve(__dirname,'../../dist/assets/lowline')
const load=n=>fs.readFileSync(path.join(base,n),'utf8')
const model=JSON.parse(load('summit-e.json'))
const results=JSON.parse(load('results-e.json'))
require(path.join(base,'low-vendor.js'))
require(path.join(base,'low-fabricated-e.js'))
assert.deepEqual(model.deployment,require('./drive-load.cjs')(model))
assert(Math.abs(model.massBudget.dryLb-results.inspection.dryLb)<1e-6)
assert.equal(model.beltRegister.filter(b=>b.kind==='belt').length,16)
for(const b of model.beltRegister){
 const p=model.parts.find(p=>p.id===b.id)
 assert(p?.loop && p.shape==='endless' && p.loop.centers>0)
 assert(Math.abs(p.loop.wrapDeg.reduce((s,d)=>s+d,0)-360)<1e-6)
}
// Bind the reviewed STEP, the named CAD occurrences and the challenge run.
const proof=JSON.parse(load('checks-e.json')), receipt=JSON.parse(load('readback-e.json'))
const digest=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex')
const raw=require('node:zlib').gunzipSync(fs.readFileSync(path.join(base,'Lowline-Summit-E.step.gz')))
assert.equal(raw.length,receipt.bytes)
assert.equal(digest(raw),receipt.sha256)
assert.equal(proof.STEP_E.step_sha256,receipt.sha256)
assert.equal(receipt.instances,model.parts.length)
assert.equal(receipt.solids,receipt.expected_solids)
assert.deepEqual(receipt.invalid_definitions,[])
for(const hash of [proof.STEP_E.model_sha256,proof.installed_pairs.model_sha256,proof.challenges.source]){
 assert.equal(hash,digest(load('summit-e.json')))
}
assert.deepEqual(proof.installed_pairs.open,[])
for(const hand of ['L','R']){
 const b=proof.STEP_E.bearings[hand]
 assert(b.sleeve_axial_overlap>5.9&&b.radial_gap>0&&b.radial_gap<.05)
 for(const key of ['return_to_beam','return_to_fixed','sleeve_to_fixed'])assert(b[key]>=0&&b[key]<.001)
}
for(const side of ['Upper','Lower']){
 const b=proof.STEP_E.motors[side]
 assert(b.side_margin>70&&b.rear_margin>10&&b.guard_gap>2&&b.backbone_gap>2)
}
const rows=proof.challenges.samples
for(const p of Object.values(rows))assert.equal(p.rec,p.reported)
assert(rows.baseline.rec===6 && rows.refinement.rec===6)
assert(rows['Guard-tube'].force_N.bash>rows.baseline.force_N.bash && rows['Guard-tube'].rec<rows.baseline.rec)
assert(rows.Lowerdrum.force_N.lower<rows.baseline.force_N.lower && rows.Lowerdrum.rec<rows.baseline.rec)
assert(Math.abs(rows.cheekL.gravityNm-rows.baseline.gravityNm)>.1)
assert.equal(model.parts.filter(p=>/^launch-.*-(wall|lid|post\d)$/.test(p.id)).length,0)
assert.equal(model.parts.filter(p=>/^launch-.*-guard$/.test(p.id)&&p.shield).length,2)
const index=new Set()
for(const p of model.parts){
 assert(!index.has(p.id),p.id)
 index.add(p.id)
 assert(p.kg>=0&&Number.isFinite(p.kg),p.id)
 assert.equal(p.vendor!==undefined,!(p.id in LowFabricated.byId),p.id)
 if(p.vendor)assert.ok(LowVendor.spec[p.vendor]?.sha256,p.id)
 else assert.ok(LowFabricated.mesh[LowFabricated.byId[p.id]],p.id)
}
for(const id of Object.keys(LowFabricated.byId))assert(index.has(id),id)
let tris=0
for(const [v,i] of LowFabricated.mesh){
 const positions=new Float32Array(Uint8Array.from(Buffer.from(v,'base64')).buffer)
 const faces=new Uint16Array(Uint8Array.from(Buffer.from(i,'base64')).buffer)
 assert(positions.length%3===0&&positions.every(Number.isFinite))
 assert(faces.length%3===0&&faces.every(n=>n<positions.length/3))
 tris+=faces.length/3
}
assert.equal(model.parts.length,results.inspection.count)
assert.equal(model.revision,results.inspection.revision)
assert(Math.abs(model.massBudget.installed-results.inspection.estimatedKg)<1e-6)
for(const file of [path.join(base,'summit-e.html'),...process.argv.slice(2)]){
 const html=fs.readFileSync(file,'utf8')
 for(const name of ['view.js','transport.js','climb.js']){
  const source=fs.readFileSync(path.join(__dirname,name),'utf8')
  assert(html.includes(source),file+' has stale '+name)
 }
 const data=html.match(/<script id="data"[^>]*>([^<]+)<\/script>/)
 assert(data&&data[1]===load('summit-e.json'),file)
 for(const [,attrs,source] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  if(attrs.includes('application/json'))continue
  if(attrs.includes('src=')){
   assert(file.endsWith('summit-e.html')&&fs.existsSync(path.join(base,attrs.match(/src="([^"]+)"/)[1])))
  }else new vm.Script(source)
 }
 if(!file.endsWith('summit-e.html')){
  for(const pack of ['low-fabricated-e.js','low-vendor.js'])assert(html.includes(load(pack)))
  assert(!html.includes('STEP.gz</a>'))
 }
}
console.log(index.size,'parts,',LowFabricated.mesh.length,'custom definitions,',tris,'unique custom triangles verified')
