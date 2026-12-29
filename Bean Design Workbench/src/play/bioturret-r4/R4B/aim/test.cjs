// Check the R4 reviewer over loopback with a private, offline Chrome profile.
// node test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const {setTimeout:delay}=require('node:timers/promises')

const dir=path.join(__dirname,'evidence')

const sha=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync(dir,{recursive:true})
async function test(){

 const url=require('node:url').pathToFileURL(path.join(__dirname,'dist','index.html')).href
 const exe=process.env.CHROME_PATH||path.join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe')
 const profile=path.join(__dirname,'.review-profile')
 assert(fs.existsSync(exe),'Set CHROME_PATH to your Chrome executable')
 const browser=spawn(exe,['--headless=new','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-sync',
  '--no-first-run','--disable-background-networking','--disable-extensions','--window-size=1280,860','--user-data-dir='+profile,
  '--enable-unsafe-swiftshader','--disable-component-update','--disable-default-apps','--remote-debugging-pipe','about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true})
 browser.on('exit',(code,signal)=>{if(code)console.error('Chrome exit',code,signal)})
 let sessionId,seq=0,buffer=''
 const requests=new Map(),errors=[],missing=[]
 function send(method,params={}){
  return new Promise((resolve,reject)=>{
   const id=++seq
   requests.set(id,{resolve,reject})
   browser.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
  })
 }
 browser.stdio[4].setEncoding('utf8').on('data',chunk=>{
  buffer+=chunk
  let end
  while((end=buffer.indexOf('\0'))>=0){
   const msg=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1)
   if(msg.method==='Runtime.exceptionThrown'){
    const e=msg.params.exceptionDetails;errors.push(e.exception?.description||e.text)
   }
   if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error')errors.push(msg.params.args.map(a=>a.description||a.value).join(' '))
   if(msg.method==='Network.responseReceived'&&msg.params.response.status>=400){
    const path=msg.params.response.url.split('?')[0].replace(url,'')
    if(path!=='favicon.ico')missing.push(path)
   }
   const request=requests.get(msg.id)
   if(!request)continue
   requests.delete(msg.id)
   if(msg.error)request.reject(Error(msg.error.message))
   else request.resolve(msg.result)
  }
 })
 browser.on('exit',()=>{for(const r of requests.values())r.reject(Error('Chrome exited'))})
 async function ev(expression){
  const a=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
  if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description||a.exceptionDetails.text)
  return a.result.value
 }
 const clean=()=>{if(errors.length)throw Error(errors.join(' ').slice(0,1600))}
 async function wait(expr,timeout=12000){
  const start=Date.now()
  while(Date.now()-start<timeout){
   clean()
   const ok=await ev(expr)
   if(ok)return ok
   if(await ev('!!document.querySelector("#notice")&&/error|failed|undefined|cannot|unable|missing/i.test(document.querySelector("#notice").textContent)'))throw Error(await ev('document.querySelector("#notice").textContent'))
   await delay(200)
  }
  throw Error('Timed out waiting for '+expr+' '+await ev('document.body.innerText.slice(0,650)'))
 }
 async function visit(link){
  await send('Page.navigate',{url:url+link})
  await delay(400)
  await wait("document.readyState==='complete'")
 }
 async function capture(name){
  await delay(700)
  fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 }
 const save=(name,obj)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(obj,null,1))
 try{
  const {targetId}=await send('Target.createTarget',{url:'about:blank'})
  sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
  for(const method of ['Page.enable','Page.bringToFront','Runtime.enable','Network.enable'])await send(method)
  await send('Network.setBlockedURLs',{urls:['https://*']})
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:850,deviceScaleFactor:1,mobile:false})


  await visit('')
  await wait("document.querySelector('#drive')?.textContent.includes('m/s')")
  const event=(code,type='keyDown')=>send('Input.dispatchKeyEvent',{type,code,key:code==='Space'?' ':code.slice(3).toLowerCase()})
  const stats=async()=>ev('Object.fromEntries(["drive","head","lead","rpm","delay","margin","msg","flight"].map(a=>[a,document.getElementById(a).innerText]))')
  const evidence={initial:await stats(),bundle:sha(path.join(__dirname,'dist/trial.js')),cases:[]}
  for(const test of ['lead','direct']){
    await ev('(()=>{let s=document.querySelector("#assist");s.value="'+test+'";s.dispatchEvent(new Event("change"))})()')
    await wait('document.querySelector("#msg").textContent==="Press Z to prepare"')
    await event('KeyD'); await event('KeyZ');await event('KeyZ','keyUp');await event('Space')
    await wait('["Scored","Miss"].includes(document.querySelector("#msg")?.textContent)')
    const sample=await stats()
    for(const k of ['Space','KeyD'])await event(k,'keyUp')
    console.log(test,sample)
    evidence.cases.push({test,...sample})
    await capture(test)
    assert.equal(sample.msg,test==='lead'?'Scored':'Miss')
  }
  clean();save('check',evidence)
 }finally{
  await send('Browser.close').catch(()=>{})
 }
}
process.exitCode=1;test().then(()=>{process.exitCode=0}).catch(error=>{console.error(error);process.exitCode=1})

