'use strict'
const assert=require('node:assert/strict')
function checkFlex(f,tread,T){
 const d=globalThis.onyxData
 if(!f.checked27)f.checked27=new Set
 for(let [id,t] of f.flex21){
  if(!t.awake||Math.max(...t.u)<.0002)continue
  for(let partID of (t.coat?[id,'V19-Sleeve'+id.at(-1)]:[id])){
   const [,,,index,,pos,eul]=d.items.find(i=>i[0]===partID)
   if(f.checked27.has(index))continue
   f.checked27.add(index)
   const geo=new T.BufferGeometry,base=new T.Vector3(...pos)
   const attr=new T.BufferAttribute(Float32Array.from(d.mesh[index][0],x=>x*.001),3)
   geo.setAttribute('position',attr);geo.setIndex(d.mesh[index][1])
   geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...eul,'ZYX')).setPosition(base))
   geo.computeVertexNormals()
   const normals=geo.attributes.normal.array.slice()
   const rest=attr.array.slice(),sel=[]
   for(let i=0;i<attr.count;i++)if(Math.hypot(attr.getX(i)-base.x,attr.getZ(i)-base.z)**2>.33)sel.push(i)
   const obj={attr,rest,base,sel,key:'Roll'+t.row,part:{body:{geometry:geo}}}
   const snap=tread.snapshot(t)
   assert.notEqual(t.u,snap.u)
   if(t.coat)assert.notEqual(t.coat.u,snap.coat.u)
   tread.render(obj,t)
   let hub=0,motion=0,side=0
   const def=attr.array.slice()
   for(let i=0;i<attr.count*3;i+=3){
    const r=Math.hypot(rest[i]-base.x,rest[i+2]-base.z)
    const change=Math.hypot(def[i]-rest[i],def[i+1]-rest[i+1],def[i+2]-rest[i+2])
    if(r<.57){hub++;assert.equal(change,0)}
    motion=Math.max(motion,change)
    side=Math.max(side,Math.abs(def[i+1]-rest[i+1]))
   }
   assert.ok(motion>1e-5&&motion<.33)
   assert.ok(side>1e-5&&side<.14)
   assert.ok(hub||partID.startsWith('V19-Sleeve'))
   assert.ok(geo.attributes.normal.array.every(Number.isFinite))
   tread.render(obj,null)
   assert.deepEqual(attr.array,rest);assert.deepEqual(geo.attributes.normal.array,normals)
   tread.render(obj,snap)
   let err=0
   for(let i=0;i<def.length;i++)err=Math.max(err,Math.abs(def[i]-attr.array[i]))
   assert.ok(err<.00001)
   console.log('checked',partID,{hub,motion,side,err})
   geo.dispose()
  }
 }
}
module.exports=checkFlex
// Run in a checkout using Node 22 and local engine + model files only.
// node flex27.check.cjs engine27.mjs onyx27.bin
if(require.main===module){
 const fs=require('node:fs')

 const root=require('path').resolve(__dirname,'../..')
 const model=root+'/src/crystal/onyx-r9.bin'
 const html=fs.readFileSync(root+'/src/crystal/Onyx-27.html','utf8')
 let s=require('node:zlib').gunzipSync(Buffer.from(html.split('id="asset-play">')[1].split('<')[0],'base64')).toString()
 assert(s.includes('const tread27='))
 globalThis.self=globalThis.window=globalThis
 globalThis.location=new URL('http://localhost/')
 globalThis.onyxData=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(model)))
 const i=s.indexOf('function dF('),j=s.indexOf('var aQ = $e(Fh()'),k=s.indexOf('function l3({')
 assert.ok(i>0&&i<j&&j<k,'Engine anchors missing')
 s=(s.slice(0,i)+s.slice(j,k)).replaceAll('import.meta.url','"file:///verify.mjs"')
 const evaluate=Object.getPrototypeOf(async()=>{}).constructor
 new evaluate('checkFlex','assert',s+`
  await j9()
  const f=new sS({fieldEnabled22:true,mode:'intake',scene:{},root:{},b:{m:Dg.strata}})
  f.syncVisuals=()=>{}
  f.reset();f.ready=true
  try{
   f.dropOffCenter(3,15)
   assert.equal(f.flex21.size,35)
   assert.equal([...f.flex21.values()].filter(t=>t.coat).length,2)
   for(let i=0;i<170&&!f.done;i++){
    f.step(1/60)
    checkFlex(f,tread27,Gg)
   }
   assert.ok(f.done&&f.handoffSeconds>0&&f.handoffSeconds<=2)
   assert.ok(!f.self21.blocked&&!f.peak21.skips)
   assert.ok(f.peak21.flex>.001&&f.peak21.axial27>.001&&f.peak21.shear27>.001&&f.peak21.coat27>.001)
   assert.ok(f.checked27.size>=3,'Did not exercise both tire profiles and the transfer sleeve')
   console.log('PASS',f.handoffSeconds,'s handoff',f.peak21)
  }finally{f.world.free()}
 `)(checkFlex,assert).catch(err=>{console.error(String(err.stack).slice(0,900));process.exitCode=1})
}
