const fs=require("node:fs"),path=require("node:path"),os=require("node:os")
const {pathToFileURL} = require("node:url")
const {spawn}=require("node:child_process")
const {setTimeout:delay}=require("node:timers/promises")
const exe=process.env.CHROME_PATH||path.join(process.env.ProgramFiles||"", "Google/Chrome/Application/chrome.exe")
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"onyx-test-render-"))
const browser=spawn(exe,["--headless=new","--no-first-run","--disable-background-networking","--disable-extensions","--window-size=1280,800","--user-data-dir="+profile,"--remote-debugging-pipe","about:blank"],{stdio:["ignore","ignore","ignore","pipe","pipe"],windowsHide:true})

let sessionId, seq = 0, buffer = ''
const queue = new Map()
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++seq
    queue.set(id, {resolve,reject})
    browser.stdio[3].write(JSON.stringify({id,method,params,sessionId}) + '\0')
  })
}
browser.stdio[4].setEncoding('utf8').on('data', chunk => {
  buffer += chunk
  let end
  while ((end = buffer.indexOf('\0')) >= 0) {
    const msg = JSON.parse(buffer.slice(0,end))
    buffer = buffer.slice(end+1)
    const request = queue.get(msg.id)
    if (!request) continue
    queue.delete(msg.id)
    if (msg.error) request.reject(new Error(msg.error.message))
    else request.resolve(msg.result)
  }
})
browser.on('exit', () => {
  for (const request of queue.values()) request.reject(new Error('Chrome exited'))
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200})
})


function attach(){
 const stats=window.stats={frames:[],totals:{},draws:0}
 let live,now=()=>performance.now()
 Object.defineProperty(window,'onyxLive',{configurable:true,get(){return live},set(f){
   live=f
   if(!live)return
   function sample(holder,key){
     const original=holder[key]
     holder[key]=function(...args){
       const start=now(),res=original.apply(this,args)
       stats.totals[key]=(stats.totals[key]||0)+now()-start
       return res
     }
   }
   for(const key of ['syncVisuals','projectContacts','groundCheck','syncBotFromBody','stepInternalRingPhysics','controlTick'])sample(f,key)
   const original=f.world.step
   f.world.step=function(...args){const start=now(),res=original.apply(this,args);stats.totals.world=(stats.totals.world||0)+now()-start;return res}
   const step=f.step
   stats.start=now()
   f.step=function(...args){
     const start=now(),res=step.apply(this,args)
     stats.totals.physics=(stats.totals.physics||0)+now()-start
     stats.frames.push({start,ms:now()-start,time:f.time,calls:stats.draws})
     stats.draws=0
     if(f.done&&!stats.done){
       stats.live=window.refitTest;stats.peak=f.peak21;stats.blocked=f.self21?.blocked
       stats.done=true
       stats.wall=now()-stats.start
       stats.handoff=f.handoffSeconds
       stats.finalTime=f.time
     }
     return res
   }
 }})
 for(const name of ['drawElements','drawArrays']){
   const gl=WebGL2RenderingContext.prototype,draw=gl[name]
   gl[name]=function(...args){
     window.canvas=this.canvas;window.gl=this;stats.draws++
     return draw.apply(this,args)
   }
 }
}
function drag(){
 const rect=canvas.getBoundingClientRect()
 return [Math.round(rect.left+rect.width*.8),Math.round(rect.top+rect.height*.25)]
}
async function main(){
 const {targetId}=await send("Target.createTarget",{url:"about:blank"})
 sessionId=(await send("Target.attachToTarget",{targetId,flatten:true})).sessionId
 await send("Page.enable")
 await send("Profiler.enable")
 await send("Profiler.setSamplingInterval",{interval:1500})
 await send("Page.addScriptToEvaluateOnNewDocument",{source:'('+attach.toString()+')()'})
 await send("Page.navigate",{url:pathToFileURL(path.resolve(process.argv[2])).href})
 async function evaluate(expression){
   const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
   if(exceptionDetails)throw new Error(exceptionDetails.exception?.description||exceptionDetails.text)
   return result.value
 }
 for(let i=0;i<250;i++){
   await delay(200)
   if(await evaluate('Boolean(window.stats?.start)'))break
 }
 await send("Profiler.start")
 for(let i=0;i<250;i++){
   await delay(200)
   if(await evaluate('Boolean(window.stats?.done)'))break
 }
 const {profile}=await send("Profiler.stop")
 const summary=await evaluate('window.stats')
 const groups={}
 for(const n of profile.nodes){
   const key=n.callFrame.functionName||'(unnamed)'
   groups[key]=(groups[key]||0)+n.hitCount
 }
 const hits=Object.values(groups).reduce((s,n)=>s+n,0)
 const top=Object.entries(groups).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,n])=>[k,Math.round(1000*n/hits)/10])
 console.log(JSON.stringify({stats:summary,top}))
 if(summary?.live?.changed)throw Error('Triangle overlap disagreement')
 if(!summary?.done)throw Error('Default playback failed')
 if(process.env.DUAL_ONLY)return
 const [x,y]=await evaluate('('+drag.toString()+')()')
 const mouse=(type,x,y)=>send("Input.dispatchMouseEvent",{type,x,y,button:"left",buttons:type==="mouseReleased"?0:1,clickCount:1})
 await mouse("mousePressed",x,y)
 const measurements=[]
 for(let i=0;i<13;i++){
   await evaluate("stats.draws=0;window.orbitStart=performance.now()")
   await mouse("mouseMoved",x-8*(i+1),y+2*(i+1))
   const row=await evaluate("new Promise(resolve=>requestAnimationFrame(()=>{gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));resolve({ms:performance.now()-orbitStart,calls:stats.draws})}))")
   measurements.push(row)
 }
 await mouse("mouseReleased",x-104,y+26)
 const mid=key=>measurements.slice(2).map(r=>r[key]).sort((a,b)=>a-b)[5]
 console.log(JSON.stringify({orbitMs:mid("ms"),calls:mid("calls"),measurements}))
}
main().catch(error=>{console.error(error);process.exitCode=1}).finally(async()=>{sessionId=undefined;try{await send('Browser.close')}catch{browser.kill()}})
