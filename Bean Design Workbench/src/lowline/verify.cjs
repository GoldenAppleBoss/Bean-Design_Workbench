// Keep release model, both display libraries, test data and the browser worker in sync.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const base=path.resolve(__dirname,'../../dist/assets/lowline')
const load=n=>fs.readFileSync(path.join(base,n),'utf8')
const model=JSON.parse(load('summit-d.json'))
const results=JSON.parse(load('results-d.json'))
require(path.join(base,'low-vendor.js'))
require(path.join(base,'low-fabricated-d.js'))
assert.deepEqual(model.deployment,require('./drive-load.cjs')(model))
assert(Math.abs(model.massBudget.dryLb-results.inspection.dryLb)<1e-6)
assert.equal(model.beltRegister.filter(b=>b.kind==='belt').length,16)
for(const b of model.beltRegister){
 const p=model.parts.find(p=>p.id===b.id)
 assert(p?.loop && p.shape==='endless' && p.loop.centers>0)
 assert(Math.abs(p.loop.wrapDeg.reduce((s,d)=>s+d,0)-360)<1e-6)
}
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
for(const file of [path.join(base,'summit-d.html'),...process.argv.slice(2)]){
 const html=fs.readFileSync(file,'utf8')
 for(const name of ['view.js','transport.js','climb.js']){
  const source=fs.readFileSync(path.join(__dirname,name),'utf8')
  assert(html.includes(source),file+' has stale '+name)
 }
 const data=html.match(/<script id="data"[^>]*>([^<]+)<\/script>/)
 assert(data&&data[1]===load('summit-d.json'),file)
 for(const [,attrs,source] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  if(attrs.includes('application/json'))continue
  if(attrs.includes('src=')){
   assert(file.endsWith('summit-d.html')&&fs.existsSync(path.join(base,attrs.match(/src="([^"]+)"/)[1])))
  }else new vm.Script(source)
 }
 if(!file.endsWith('summit-d.html')){
  for(const pack of ['low-fabricated-d.js','low-vendor.js'])assert(html.includes(load(pack)))
  assert(!html.includes('STEP.gz</a>'))
 }
}
console.log(index.size,'parts,',LowFabricated.mesh.length,'custom definitions,',tris,'unique custom triangles verified')
