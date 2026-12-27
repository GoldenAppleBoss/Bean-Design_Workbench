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

function observe() {
 // Settle on exactly the same frame before measuring interaction.
 let live
 Object.defineProperty(window,"onyxLive",{configurable:true,get(){return live},set(value){
   live=value
   if(live)queueMicrotask(()=>{if(live.playing22)document.querySelector("#reviewDock [data-act=play]").click()})
 }})
 const count=window.stats={calls:0,triangles:0,indexed:0}
 for(const C of [WebGLRenderingContext,WebGL2RenderingContext]){
   for(const name of ['drawElements','drawArrays']){
     const draw=C.prototype[name]
     C.prototype[name]=function(...a){
       window.canvas=this.canvas;window.gl=this
       count.calls++
       if(a[0]===this.TRIANGLES)count.triangles+=(name==='drawElements'?a[1]:a[2])/3
       if(name==='drawElements')count.indexed++
       return draw.apply(this,a)
     }
   }
 }
}
async function samples(mode) {
 const $=s=>document.querySelector(s),frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const entry=()=>$('#list .entry')
 const button=(s,t)=>Array.from(document.querySelectorAll(s+' button')).find(a=>a.textContent===t)
 if(mode==='selected')entry().click()
 if(mode==='hidden')entry().parentNode.querySelector('button:last-child').click()
 if(mode==='cut')button('#cuts','Height').click()
 if(mode==='measure')document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'m',bubbles:true}))
 if(mode==='coloured'){const c=$('#colour');c.selectedIndex=3;c.dispatchEvent(new Event('change'))}
 if(mode==='zoom'){for(let i=0;i<3;i++)zoom(-450)}
 function zoom(deltaY){
   const r=canvas.getBoundingClientRect()
   canvas.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width*.51,clientY:r.top+r.height*.51,deltaY,bubbles:true,cancelable:true}))
 }
 await frame();await frame()
 const records=[]
 for(let i=0;i<7;i++){
   stats.calls=stats.triangles=stats.indexed=0
   const start=performance.now()
   zoom(i%2===0?-15:15)
   await frame()
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));if(gl.isContextLost())throw Error('GL context lost');records.push({...stats,ms:performance.now()-start})
 }
 const m=k=>records.slice(2).map(r=>r[k]).sort((a,b)=>a-b)[2]
 return {mode,calls:m('calls'),indexed:m('indexed'),triangles:m('triangles'),ms:m('ms'),size:[canvas.width,canvas.height]}
}
async function main(){
 const {targetId} = await send('Target.createTarget',{url:'about:blank'})
 sessionId = (await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await send('Page.enable')
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+observe.toString()+')()'})
 await send('Page.navigate',{url:pathToFileURL(path.resolve(process.argv[2])).href})
 async function evaluate(expression){
   const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
   if(exceptionDetails)throw new Error(exceptionDetails.exception?.description||exceptionDetails.text)
   return result.value
 }
 for(let i=0;i<150;i++){
   await delay(400)
   if(await evaluate('Boolean(window.stats?.calls&&window.onyxLive?.ready&&!window.onyxLive.playing22&&window.canvas&&document.querySelector("#list .entry"))'))break
 }
 console.log(JSON.stringify(await evaluate('({frame:window.onyxLive.time,title:document.title,ready:performance.now(),status:window.stats,element:window.canvas?.tagName,parts:document.querySelectorAll("#list .entry").length})')))
 for(const mode of ['full','selected','hidden','cut','measure','coloured','zoom']){
   const rec=await evaluate('('+samples.toString()+')('+JSON.stringify(mode)+')')
   console.log(JSON.stringify(rec))
   if(process.argv[3]){
     const clip=await evaluate('(()=>{const {x,y,width,height}=canvas.getBoundingClientRect();return {x,y,width,height,scale:1}})()')
     const image=await send("Page.captureScreenshot",{format:"png",clip})
     fs.writeFileSync(process.argv[3]+"-"+mode+".png",Buffer.from(image.data,"base64"))
   }
   if(!rec.calls||!rec.triangles)throw Error("No render for "+mode)
   if(process.env.CHECK_BATCHES&&mode!=="full"&&!(rec.indexed>0&&rec.calls<900))throw Error("Lost indexed batching for "+mode)
 }
}
main().catch(error=>{console.error(error);process.exitCode=1}).finally(async()=>{sessionId=undefined;try{await send('Browser.close')}catch{browser.kill()}})
