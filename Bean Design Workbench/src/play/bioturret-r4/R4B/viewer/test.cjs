// Check the R4 reviewer over loopback with a private, offline Chrome profile.
// node test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const {setTimeout:delay}=require('node:timers/promises')

const dir=path.join(__dirname,'evidence')
const local=require('./serve.cjs')()
const sha=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync(dir,{recursive:true})
async function test(){
 await new Promise((resolve,reject)=>local.listen(0,'127.0.0.1',resolve).once('error',reject))
 const url='http://127.0.0.1:'+local.address().port+'/'
 const exe=process.env.CHROME_PATH||path.join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe')
 const profile=path.join(__dirname,'.review-profile')
 assert(fs.existsSync(exe),'Set CHROME_PATH to your Chrome executable')
 const browser=spawn(exe,['--headless=new','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-sync',
  '--no-first-run','--disable-background-networking','--disable-extensions','--window-size=1280,860','--user-data-dir='+profile,
  '--enable-unsafe-swiftshader','--disable-component-update','--disable-default-apps','--remote-debugging-pipe','about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true})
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
 async function wait(expr,timeout=90000){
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

  const model=path.resolve(__dirname,'../../../../../dist/play/bioturret-r4/r4.bin')
  const scripts=path.dirname(model)
  const hash=sha(model)
  const scenario={module:hash,js:sha(path.join(scripts,'review.js')),css:sha(path.join(scripts,'review.css')),host:sha(path.join(__dirname,'../../../../../dist/play/bioturret-r4/host.bin'))}
  const read=async id=>ev('document.getElementById("'+id+'").textContent')
  const click=async selector=>ev('document.querySelector('+JSON.stringify(selector)+').click()')
  const set=async(id,v)=>ev('(()=>{const s=document.getElementById("'+id+'");s.value='+v+';s.dispatchEvent(new Event("input"))})()')
  await visit('')
  await wait("document.body.dataset.drawn")
  assert.equal(await read('state'),'Parked')
  scenario.total=await read('partCount')
  console.log('Parked',scenario.total)
  await capture('full-assembly')
  await send('Browser.setDownloadBehavior',{behavior:'deny'})
  await click('#stepFile')
  await wait("document.getElementById('stepFile').disabled===false",120000)
  scenario.cad=await read('downloadStatus')
  assert(scenario.cad.includes('All parts verified'),scenario.cad)
  console.log('CAD assembled')
  await click('[data-focus="tower"]')
  scenario.degrees=await ev(`(async()=>{
   const a=document.querySelector('#head'),result=[]
   for(let i=-180;i<=180;i++){
    a.value=String(i)
    a.dispatchEvent(new Event('input'))
    await new Promise(resolve=>requestAnimationFrame(()=>resolve()))
    const value=parseFloat(document.querySelector('#headValue').textContent)
    if(value!==i||!document.body.dataset.drawn)throw Error('Failed to render '+i)
    result.push(value)
   }
   return result
  })()`)
  save('heading-slider',scenario.degrees)
  scenario.degrees=scenario.degrees.length
  assert.equal(scenario.degrees,361)
  console.log('361 viewer angles')
  await click('[data-focus="robot"]')
  await click('#park')
  await click('[data-focus=tower]')
  scenario.tower=await read('partCount')
  assert.equal(Number(scenario.total.replaceAll(',',''))-Number(scenario.tower.replaceAll(',','')),1823)
  await capture('module')
  await set('head',-60);await set('grip',42)
  assert.equal(await read('state'),'Adjusted')
  scenario.yaws=[await read('headValue'),await read('gripValue')]
  assert.deepEqual(scenario.yaws,['-60.0°','42.0°'])
  await click('[data-look=side]');await click('#cut')
  await set('offset',-15)
  assert.equal(await read('offsetValue'),'-15 mm')
  await capture('section')
  await click('#flip');await click('#cut');await click('#park')
  assert.equal(await read('headValue'),'94.8°');assert.equal(await read('gripValue'),'0.0°')
  for(const orientation of ['top','front','iso'])await click('[data-look='+orientation+']')
  await click('#fit')
  for(const [x,y]of [[468,422],[514,395],[386,474],[555,480],[531,458],[448,400],[407,530],[420,381],[454,300],[580,260],[630,573]]){
   for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{x,y,type,button:'left',clickCount:1})
   if(await ev("!!document.querySelector('#selection b')"))break
  }
  scenario.picked=await read('selection')
  assert(await ev("!!document.querySelector('#selection b')"),scenario.picked)
  await capture('selection')
  await click('#clear')
  await click('#replay')
  await wait("document.getElementById('state').textContent==='Start'")
  const key=async(code,k,v)=>{for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,code,key:k,windowsVirtualKeyCode:v})}
  await key('Space',' ',32)
  assert.equal(await read('state'),'Start')
  await key('KeyZ','z',90)
  await wait("document.getElementById('state').textContent==='Awaiting RT'")
  assert.equal(await read('step'),'2 · Prefire')
  assert((await read('notice')).includes('Trace paused'))
  const elapsed=await read('elapsed')
  await delay(500);assert.equal(await read('elapsed'),elapsed)
  assert((await read('seam')).includes('2D capture switches to 3D contact'))
  assert.equal(await read('headValue'),'-90.0°')
  assert.equal(await read('gripValue'),'0.0°')
  await capture('held')
  const t=await read('elapsed')
  assert.equal(t,'2650.0 ms')
  await key('Space',' ',32)
  await wait("document.getElementById('state').textContent==='Released'")
  await capture('released')
  scenario.replay={low:t,high:await read('elapsed'),notice:await read('notice'),seam:await read('seam'),digest:sha(path.join(scripts,'traces.json'))}
  assert.equal(scenario.replay.high,'237.08 ms')
  assert(scenario.replay.notice.includes('7.03 m/s'))
  await set('sample',87)
  assert.equal(await read('state'),'Paused')
  await capture('mid')
  await click('#replay')
  assert.equal(await read('state'),'Parked')
  assert.equal(await read('headValue'),'94.8°')
  await click('[data-focus=robot]')
  assert.equal(await read('partCount'),scenario.total)
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
  await capture('mobile')
  assert(await ev("document.documentElement.scrollWidth<=390"))
  assert.equal(await ev("document.querySelector('a').href"),url+'moving/index.html')
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:850,deviceScaleFactor:1,mobile:false})
  await visit('?bench=1')
  await wait("document.getElementById('state').textContent==='Start'")
  assert.equal(await read('partCount'),scenario.tower)
  assert(await ev("document.getElementById('bench').textContent.includes('Aligned, stationary fixture.')"))
  await capture('replay')
  scenario.html=sha(path.join(scripts,'index.html'))
  assert.equal(hash,sha(model))
  clean()
  assert(!missing.length,missing.join(','))
  save('results',scenario)
  console.log('Review passed',scenario)
 }finally{
  if(missing.length)console.warn('HTTP errors',Array.from(new Set(missing)))
  if(errors.length)console.error('Runtime errors',errors.slice(0,4))
  await send('Browser.close').catch(()=>{})
 }
}
test().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>local.close())









