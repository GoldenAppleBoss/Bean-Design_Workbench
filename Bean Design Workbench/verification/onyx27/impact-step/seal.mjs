// Validate the same stream Workbench serves, using only files in scratch for the delta.
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [repo,out] = process.argv.slice(2)
const file=f=>path.resolve(repo,'dist/step',f)
const moduleURL=f=>pathToFileURL(file(f)).href
const {restore}=await import(moduleURL('decode.mjs'))
const {solidAssembly27}=await import(moduleURL('reconstruct27.mjs'))
const get=f=>fs.readFileSync(f.startsWith('Onyx-27.')?path.resolve(out,f):file(f))
const meta=JSON.parse(get('Onyx-27.json'))
const plan=JSON.parse(fs.readFileSync(path.resolve(out,'plan.json')))
const ids=new Set(plan.ids), seen=new Set()
const state=new Uint8Array(meta.highestEntity+1)
const hash=createHash('sha256')
let tail='', bytes=0, products=0, instances=0, solids=0
for await(const chunk of solidAssembly27(get,restore)){
  bytes+=chunk.length
  hash.update(chunk)
  const text=tail+Buffer.from(chunk).toString('latin1')
  const end=text.lastIndexOf(';')+1, contents=text.slice(0,end)
  tail=text.slice(end)
  for(const [,id] of contents.matchAll(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\('([^']+)'/g)){
    instances++
    if(!ids.has(id))continue
    assert(!seen.has(id),'Duplicate occurrence '+id)
    seen.add(id)
  }
  const stripped=contents.replace(/'(?:[^']|'')*'/g,'')
  for(const [,n,def] of stripped.matchAll(/#(\d+)(\s*=)?/g)){
    assert(+n<state.length)
    if(def){if(state[n]&1)throw Error('Duplicate entity '+n);state[n]|=1}
    else state[n]|=2
  }
  products+=(stripped.match(/=\s*PRODUCT\(/g)||[]).length
  solids+=(stripped.match(/=\s*(?:MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS)\(/g)||[]).length
}
assert.equal(state.indexOf(2),-1)
assert.equal(bytes,meta.length)
assert.equal(instances,meta.parts+meta.subsystems)
assert.equal(products,meta.definitions+meta.subsystems+1)
assert.equal(seen.size,ids.size)
meta.solids=solids
meta.stepHash=hash.digest('hex')
fs.writeFileSync(path.resolve(out,'Onyx-27.json'),JSON.stringify(meta))
console.log(JSON.stringify({bytes,products,solids,instances,stepHash:meta.stepHash}))
