// Keep release model, both display libraries, test data and the browser worker in sync.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const base=path.resolve(__dirname,'../../dist/assets/lowline')
const load=n=>fs.readFileSync(path.join(base,n),'utf8')
const model=JSON.parse(load('summit-h.json'))
const results=JSON.parse(load('results-h.json'))
require(path.join(base,'low-vendor-h.js'))
require(path.join(base,'low-fabricated-h.js'))
assert.deepEqual(model.deployment,require('./drive-load.cjs')(model))
assert(Math.abs(model.massBudget.dryLb-results.inspection.dryLb)<1e-6)
assert.equal(model.beltRegister.filter(b=>b.kind==='belt').length,16)
for(const b of model.beltRegister){
 const p=model.parts.find(p=>p.id===b.id)
 assert(p?.loop && p.shape==='endless' && p.loop.centers>0)
 assert(Math.abs(p.loop.wrapDeg.reduce((s,d)=>s+d,0)-360)<1e-6)
}
// Bind the reviewed STEP, the named CAD occurrences and the challenge run.
const proof=JSON.parse(load('checks-h.json')), receipt=JSON.parse(load('readback-h.json'))
const digest=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex')
const raw=require('node:zlib').gunzipSync(fs.readFileSync(path.join(base,'Lowline-Summit-H.step.gz')))
assert.equal(raw.length,receipt.bytes)
assert.equal(digest(raw),receipt.sha256)
assert.equal(proof.step_sha256,receipt.sha256)
assert.equal(receipt.instances,model.parts.length)
assert.equal(receipt.solids,receipt.expected_solids)
assert.deepEqual(receipt.invalid_definitions,[])
assert.equal(proof.register_sha256,digest(load('summit-h.json')))
for(const file of ['transport.js','drive-load.cjs','fold.cjs','inboard.cjs','hopper.cjs','corners.cjs']){
 assert.equal(proof.physics.source['../'+file],digest(fs.readFileSync(path.join(__dirname,file))),file+' changed after independent replay')
}
// The packaging replay is independent of the builder and the fold-drive audit.
// A valid replay can identify a physical release hold. Keep that distinction visible.
const fit=JSON.parse(load('checks-h-packaging.json'))
assert.equal(fit.step_sha256,receipt.sha256)
assert.equal(fit.register_sha256,proof.register_sha256)
assert.deepEqual(fit.open,[])
assert.deepEqual(fit.physics.open,[])
for(const f of ['audit.py','drive.py','motors.py','physical.py','retainer.py','replay.cjs']){
 assert.equal(fit.instruments[f],digest(fs.readFileSync(path.join(__dirname,'review-h',f))),f+' changed after review')
}
for(const f of ['drive-load.cjs','hopper.cjs','transport.js']){
 assert.equal(fit.physics.sources[f],digest(fs.readFileSync(path.join(__dirname,f))),f+' changed after contact replay')
}
assert.equal(Object.keys(fit.modules).length,4)
const casingHold=fit.release_holds.find(x=>x.issue==='Nominal motor casing interference')
for(const id of model.sds.corners){
 const m=fit.modules[id]
 assert(m.azimuth.gap>0 && m.mounts.length===5)
 for(const motor of ['X60','X44']){
  const mount=m.motor_mounts[motor]
  assert(mount.imported_casing_valid && Math.abs(mount.gauge-.127)<1e-5 && mount.threads.length===3)
 }
 const caseGap=m.motor_case_fit.radial_at_fillet_equator_mm.signed_gap
 if(caseGap<=0 || m.motor_case_fit.nominal_intersection)assert(casingHold?.corners.includes(id))
}
assert(fit.rail_trial.control_gap>0 && fit.rail_trial.changed_gap<0 && fit.rail_trial.blocked===4)
assert.equal(fit.keeper.blocked_after_3mm_shift,6)
assert.equal(fit.keeper.through_holes_xy_diameter.length,6)
assert.deepEqual(fit.keeper.replaced_items_still_present,[])
assert(fs.readFileSync(path.join(base,'hopper-lid.dxf')).equals(fs.readFileSync(path.join(__dirname,'hopper-lid.dxf'))))
const trials=fit.physics.trials
assert(trials.nominal.crossings===6 && trials.drop_19_mm.peak_N>trials.nominal.peak_N)
for(const sign of ['-','']){
 assert.equal(trials['diameter_7_1_offset_'+sign+'0.5'].crossings,6)
 const key='diameter_7_1_offset_'+sign+'0.75'
 if(trials[key].crossings<6)assert(fit.release_holds.some(h=>h.trials?.includes(key)))
}
if(fit.release_holds.length){
 console.warn('Fabrication holds:',fit.release_holds.map(h=>h.issue).join(', '))
 if(process.argv.includes('--release'))throw Error('Physical release blocked. See checks-h-packaging.json.')
}
assert.deepEqual(proof.open,[])
assert.deepEqual(proof.physics.open,[])
assert.equal(proof.ratio,96)
assert.equal(proof.ratio,model.deployment.gear)
assert.equal(proof.cartridges.reference_sha256,LowVendor.spec.px4.sha256)
assert.equal(Object.keys(proof.meshes).length,3)
for(const [mesh,pair] of Object.entries(proof.meshes)){
 assert(pair.poses>=120 && pair.clashes===0 && pair.sampled_profile_gap>0 && pair.axial_overlap>(mesh.startsWith("K-")?5:9))
}
assert.equal(Object.keys(proof.routing).length,6)
for(const id of model.intakeInterfaces.inboard.routes){
 const r=proof.routing[id]
 assert(r && r.pulley_inset>0 && r.belt_inset>0 && r.outside_outline_mm2<1e-4)
 assert(Math.abs(r.pitch_residual)<.30 && Math.max(...r.wrap_axis_errors)<.02)
}
const rows=proof.physics.trials
assert(rows.nominal.count>=3000 && rows.nominal.maxNormalError<.001)
for(const row of Object.values(rows))assert.equal(row.crossings,row.reported)
assert(rows.nominal.crossings===6 && rows.half_step.crossings===6)
assert(rows.nominal.peakN.bash>0 && !rows.raised_guard.peakN.bash)
assert(rows.normal_return.lastPosition===0 && rows.regeared.ratio===48 && rows.regeared.lastPosition>.98)
assert(rows.low_current.lastPosition>.98)
assert.equal(model.parts.filter(p=>p.outerPivot).length,0)
for(const test of ['inboard','slapdown','linkage','shield','hopper','corners']){
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,test+'.test.cjs'),path.join(base,'summit-h.json')])
}
assert(results.foldComparison.some(q=>q.ratio===model.deployment.gear&&q.stowedAt>q.foldStart))
assert(results.foldComparison.some(q=>q.ratio===48&&q.stowedAt===null))
assert(results.climb.medium.pass&&results.climb.high.pass)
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
for(const file of [path.join(base,'summit-h.html'),...process.argv.slice(2)]){
 const html=fs.readFileSync(file,'utf8')
 for(const name of ['view.js','transport.js','climb.js']){
  const source=fs.readFileSync(path.join(__dirname,name),'utf8')
  assert(html.includes(source),file+' has stale '+name)
 }
 const data=html.match(/<script id="data"[^>]*>([^<]+)<\/script>/)
 assert(data&&data[1]===load('summit-h.json'),file)
 for(const [,attrs,source] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  if(attrs.includes('application/json'))continue
  if(attrs.includes('src=')){
   assert(file.endsWith('summit-h.html')&&fs.existsSync(path.join(base,attrs.match(/src="([^"]+)"/)[1])))
  }else new vm.Script(source)
 }
 if(!file.endsWith('summit-h.html')){
  for(const pack of ['low-fabricated-h.js','low-vendor-h.js'])assert(html.includes(load(pack)))
  assert(!html.includes('STEP.gz</a>'))
 }
}
console.log(index.size,'parts,',LowFabricated.mesh.length,'custom definitions,',tris,'unique custom triangles verified')
