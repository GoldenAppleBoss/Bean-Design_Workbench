// Extract the installed inspector's exact solver, bypassing only DOM and WebGL.
const root=require('path').resolve(__dirname,'../..')
const code26=()=>require('zlib').gunzipSync(Buffer.from(require('fs').readFileSync(root+'/src/crystal/Onyx-27.html','utf8').split('id="asset-play">')[1].split('<')[0],'base64')).toString()
const data26=()=>require('fs').readFileSync(root+'/src/crystal/onyx-r9.bin')
const fs=require('fs'),z=require('zlib')
let d=JSON.parse(z.gunzipSync(data26()))
let s=code26()
globalThis.self=globalThis;globalThis.window=globalThis;globalThis.location=new URL('http://localhost/');globalThis.onyxData=d
globalThis.angles23=Function('return ('+'function angles(e,t){let o = t.home, E = {}'+s.split('  function B(e, t) {\n    let o = t.home, E = {}')[1].split('\n  }')[0]+'}'+')')()
s=s.slice(0,s.indexOf('function dF('))+s.slice(s.indexOf('var aQ = $e(Fh()'),s.indexOf('function l3({'));s=s.replaceAll('import.meta.url','"file:///test.mjs"')
new (Object.getPrototypeOf(async()=>{}).constructor)(s+`
await j9();let m=Dg.strata
for(let v of process.argv.slice(2)){
 const mode=/^low|^miss|^slip|^off$/.test(v)?'climb':'summit'
 const f=new sS({fieldEnabled22:!v.startsWith('off'),mode,scene:{},root:{},b:{m}})
 f.testKg23=v.includes('heavy')?79.35:69;f.voltage23=v.includes('sag')?10.5:12
 f.syncVisuals=()=>{};f.reset();f.ready=true
 let prior='',fault=v.includes('cut')?+v.split('cut')[1]:null,events=[]
 for(let t=0;t<60*19;t++){
   if(fault!=null&&t>=fault*60)f.cut23=true
   if((v==='slip'&&t===158||v==='miss'&&t===112)){let p=f.bot.body.translation();f.bot.body.setTranslation({...p,y:p.y+.18},true)}
   f.step(1/60)
   let k=f.hookState22
   if(k&&prior!==k.segment){events.push([+f.time.toFixed(3),k.segment,f.latch,+(f.pose.lift||0).toFixed(3)]);prior=k.segment}
   if(f.done&&(fault==null||k.held!=null||k.failure||k.expired))break
 }
 let k=f.hookState22
 let report={v,done:f.done,t:f.time,field:f.fieldEnabled22,mass:f.bot.body.mass(),volts:f.voltage23,phase:f.phase,latch:f.latch,blocked:f.self21.blocked,hit:f.self21.hit,peak:f.peak21,clipped:(k.clipped||0)+(k.freeClip||0),minClear:k.minClearance,conflict:k.conflict,end:k.end,margin:k.margin,drop:k.atCut-k.minZ,lift:f.pose.lift,held:k.held,events}
 if(k.held){
   let pose=angles23(f.pose,onyxData)
   report.follow=k.arms.filter(a=>a.engaged>=0).map(a=>[a.j,a.T,pose[(a.j?'High':'Low')+'Dog23']])
   report.overrun=k.overrun23
 }
 console.log(JSON.stringify(report,(_,x)=>typeof x==='number'?+x.toFixed(5):x))
 f.world.free()
}
`)().catch(e=>{console.error(String(e.stack).slice(0,500));process.exitCode=1})
