// Extract the installed inspector's exact solver, bypassing only DOM and WebGL.
const root=require('path').resolve(__dirname,'../..')
const code26=()=>require('zlib').gunzipSync(Buffer.from(require('fs').readFileSync(root+'/src/crystal/Onyx-27.html','utf8').split('id="asset-play">')[1].split('<')[0],'base64')).toString()
const data26=()=>require('fs').readFileSync(root+'/src/crystal/onyx-r9.bin')
const fs=require('fs')
let s=code26().split('if (document.getElementById("motions")')[0]
globalThis.monitorOnly21=!!process.env.MONITOR;globalThis.fs21=fs;globalThis.self=globalThis;globalThis.window=globalThis;globalThis.location=new URL('http://localhost/')
globalThis.onyxData=JSON.parse(require('zlib').gunzipSync(data26()))
s=s.slice(0,s.indexOf('function dF('))+s.slice(s.indexOf('var aQ = $e(Fh()'),s.indexOf('function l3({'));s=s.replaceAll('import.meta.url','"file:///test.mjs"')
new (Object.getPrototypeOf(async()=>{}).constructor)(s+`
await j9();let m=Dg.strata;console.log('steps',Se,1/yM)
for(let v of process.argv.slice(2)){
 const [off,pitch]=v.split('/'),mode=isNaN(Number(off))&&off!='mine'&&off!='flat'&&off!='floor'?off:'intake'
 const f=new sS({fieldEnabled22:off!=='floor'&&!process.env.FLOOR,mode,scene:{},root:{},b:{m}});f.syncVisuals=()=>{};console.time('init');f.reset();console.timeEnd('init');f.ready=true;if(!isNaN(Number(off)))f.dropOffCenter(+off,+(pitch??12))
 console.log('CAD',f.cadPhysics.count,'kg',f.ringBody?.mass(),f.cadPhysics.byID.size)
 const watch=new Map(f.cadPhysics.parts.map(p=>[p.c,p.id]))
 let max=0,contact=new Set()
 // Observe the actual body at every physics substep, including free flight.
 let capture={rise:null,peakZ:0,peakTilt:0,backslide:0,escaped:false},furthest=-Infinity
 function observe(){
  if(mode!=='intake'||f.touchAt==null||!f.ringBody)return
  const p=f.ringBody.translation(),q=f.ringBody.rotation(),b=f.bot
  const x=((p.x-b.x)*Math.cos(b.a)+(p.y-b.y)*Math.sin(b.a))/.0254
  const y=((p.y-b.y)*Math.cos(b.a)-(p.x-b.x)*Math.sin(b.a))/.0254
  const tilt=Math.acos(Math.min(1,Math.abs(1-2*(q.x*q.x+q.y*q.y))))*180/Math.PI
  // First time the center clears a full section diameter above its resting height.
  if(p.z>=3*.0254&&capture.rise==null)capture.rise=f.time-f.touchAt
  furthest=Math.max(furthest,x)
  capture.peakZ=Math.max(capture.peakZ,p.z/.0254)
  capture.peakTilt=Math.max(capture.peakTilt,tilt)
  capture.backslide=Math.max(capture.backslide,furthest-x)
  // Outside the leading roller plus ring radius, beyond cheek plates,
  // above the receiving plane by a ring radius, or retreat by a radius.
  if(x< -25.056-1-5.5||Math.abs(y)>12||capture.peakZ>11+5.5||capture.backslide>5.5)capture.escaped=true
 }
 let step=f.projectContacts.bind(f);f.projectContacts=()=>{step();observe();if(!f.ringBody)return; if(process.env.TRACE){for(let [id,c] of f.cadPhysics.byID)if(c.handle!==undefined)watch.set(c,id)}for(let k=0;k<f.ringBody.numColliders();k++){let t=f.ringBody.collider(k);f.world.contactPairsWith(t,c=>{if(watch.has(c)){const p=c.contactCollider(t,.0001);if(p){contact.add(watch.get(c));if(f.internal.rows.some(r=>r.cols.includes(c)))max=Math.max(max,-p.distance)}}})}}
 console.time('test')
 for(let i=0;i<(mode==='intake'?73:700)&&!f.done;i++){
 f.step(.05)
 if(process.env.TRACE&&i%Number(process.env.TRACE)==0)console.log(f.time.toFixed(2),f.phase,...['xIn','yIn','zIn'].map(k=>Number(f.ringState?.[k]||0).toFixed(1)),f.ringState?.mode, f.ringBody?.translation().x.toFixed(2), f.ringBody?.translation().z.toFixed(2),f.pose.gap.toFixed(2),f.pose.x.toFixed(1),f.pose.z.toFixed(1),f.self21.hit,(f.pose.lift||0).toFixed(1),(f.pose.dx||0).toFixed(1),...f.flex.map(q=>q.toFixed(2)),[...contact].join(',').slice(0,93))
 contact.clear()
 }
 console.timeEnd('test')
 if(mode==='intake')console.log('capture',v,JSON.stringify(capture))
 console.log('RESULT',v,JSON.stringify([f.time,f.groundAt,f.touchAt,f.handoffSeconds,f.phase,f.done,Math.round(max*1000000)*.001,f.ringState?.xIn,f.ringState?.zIn,f.ringBody?.translation().z,f.gemBody?.translation().z]))
 console.log('sweep',f.self21.sweeps,f.self21.blocked, JSON.stringify(f.peak21),f.self21.hit,Math.max(...Object.values(f.drives21).map(m=>m.peak)))
 let events=[...f.self21.events.values()].sort((a,b)=>b.v-a.v).map(o=>o.v.toFixed(3)+' '+o.at.toFixed(2)+' '+o.id+' '+o.k+' '+o.n)
 if(process.env.TRACE)console.log('contact events',events)
 f.world.free()
}
`)().catch(err=>{console.error(String(err.stack).slice(0,800));process.exitCode=1})
