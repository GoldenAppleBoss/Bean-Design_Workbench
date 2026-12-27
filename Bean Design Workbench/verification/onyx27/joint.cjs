// Exercise both refinement paths in the shipping solver, independently of
// timed Play runs. Moving a probe here is a geometry test, never a pickup.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {gunzipSync} = require('node:zlib')
const root = path.resolve(__dirname,'../..')
const html = fs.readFileSync(path.join(root,'dist/play/Onyx-27.html'),'utf8')
const asset = key => Buffer.from(html.split('id="asset-'+key+'">')[1].split('<')[0],'base64')
assert.deepEqual(asset('onyx-r9'),fs.readFileSync(path.join(root,'src/crystal/onyx-r9.bin')))
globalThis.onyxData=JSON.parse(gunzipSync(asset('onyx-r9')))
globalThis.self=globalThis.window=globalThis
globalThis.location=new URL('http://localhost/')
let s=gunzipSync(asset('play')).toString()
s=(s.slice(0,s.indexOf('function dF('))+s.slice(s.indexOf('var aQ = $e(Fh()'),s.indexOf('function l3({'))).replaceAll('import.meta.url','"file:///test.mjs"')
const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor
new AsyncFunction('assert',s+`
await j9()
for(const active of [true,false]){
 const f=new sS({fieldEnabled22:false,mode:'intake',scene:{},root:{},b:{m:Dg.strata}})
 f.syncVisuals=()=>{}
 f.reset()
 try {
   const link=f.cadPhysics.links.find(l=>l.key==='Carriage')
   const web=link.boxes.find(b=>b.id==='V21-BRIDGE1')
   const flange=link.boxes.find(b=>b.id==='V21-RETURN')
   function probe(x,y,z){
     const pt=new Gg.Vector3(x*hI,y*hI,z*hI).applyMatrix4(link.mat)
     f.ringBody.setTranslation(pt,true)
     f.world.propagateModifiedBodyPositionsToColliders()
     update20(f,1,true)
   }
   if(active)probe(-9.6,7.2,23.2)
   assert.equal(web.on,active)
   assert.equal(flange.on,active)
   assert(web.finish&&flange.finish)
   probe(-9.6,7.2,15.7)
   assert(web.on&&flange.on)
   assert(!web.finish&&!flange.finish)
   const x=web.c.vertices().filter((_,i)=>i%3===0)
   assert(Math.abs(Math.min(...x)/hI+9.712)<.00001)
   assert(Math.abs(2*flange.c.halfExtents().x/hI-.250)<.00001)
   // Rapier commits collider translations relative to kinematic parents
   // during the world step, as it does in the inspector.
   f.world.step()
   const pt=new Gg.Vector3(-9.48*hI,7.19*hI,15.7*hI).applyMatrix4(link.mat)
   assert(flange.c.containsPoint(pt))
   console.log('Verified full land and quarter-inch return, initially active:',active)
 } finally { f.world.free() }
}
`)(assert).catch(e=>{console.error(String(e.stack).slice(0,700));process.exitCode=1})
