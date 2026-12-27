// Probe the loaded inspector's real contact shapes independently of Play.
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
const f=new sS({fieldEnabled22:false,mode:'intake',scene:{},root:{},b:{m:Dg.strata}})
f.syncVisuals=()=>{}
f.reset()
try {
 const d=globalThis.onyxData,ring=f.ringBody
 let checked=0
 const ids=new Set()
 for(const link of f.cadPhysics.links)for(const box of link.boxes){
   if(!box.detail)continue
   const {k,m}=box.detail
   const v=d.mesh[k][0]
   const aim=new Gg.Vector3(...v.slice(0,3)).multiplyScalar(.001).applyMatrix4(m).multiplyScalar(hI).applyMatrix4(link.mat)
   // Use a real sphere on the torus, including the ring's orientation.
   const p=aim.clone().sub(ring.collider(0).translation()).add(ring.translation())
   ring.setTranslation(p,true)
   f.world.propagateModifiedBodyPositionsToColliders()
   update20(f,1,true)
   assert(box.on,box.id+' did not load at its surface')
   assert(box.c.collisionGroups()!==0,box.id)
   const contact=box.c.vertices()
   assert.equal(contact.length,v.length,box.id)
   for(let i=0;i<contact.length;i++)assert(Math.abs(contact[i]-v[i]*.0000254)<1e-6,box.id)
   for(const l of f.cadPhysics.links)for(const b of l.boxes)
     if(b.slot)assert.equal(b.slot.collisionGroups(),0)
   ids.add(box.id)
   checked++
 }
 for(const id of ['DR-MOUNTL-0','DR-MOUNTR-0','S0826','S1061','T0151','T0164','IMP-R-4','S0615','S0757'])assert(ids.has(id),id)
 // A triangle pair separated inside its overlapping axis-aligned bins,
 // and the same pair translated into positive intersection.
 const tri={a:[0,0,0],b:[1,0,0],c:[0,1,0]}
 const other={a:[.8,.6,0],b:[1,.6,0],c:[.8,1,0]}
 assert(!overlapFaces(tri,other,0))
 assert(overlapFaces(tri,other,.55))
 console.log('Verified all',checked,'installed contact meshes and the independent broad-phase cells')
} finally {f.world.free()}
`)(assert).catch(e=>{console.error(String(e.stack).slice(0,700));process.exitCode=1})
