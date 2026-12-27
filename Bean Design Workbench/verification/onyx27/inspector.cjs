// Run from the Workbench root with Node 22 and Chrome. Each start uses a fresh
// page and the standalone inspector's Play loop, with no solver substitutions.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {spawn} = require('node:child_process')
const {setTimeout: delay} = require('node:timers/promises')
const assert = require('node:assert/strict')
const starts = require('../../src/onyx-intake/starts.json')
const baseline = require('../../src/onyx-intake/pickup-results.json').results
const scoring = ['low','high','slot','gem'].flatMap(mode=>[mode,mode+'-floor'])
const climbs = ['climb','summit'].flatMap(mode=>[mode,mode+'-floor'])
const cases = process.argv.length > 2 ? process.argv.slice(2) : [...starts,...scoring,...climbs]
assert(cases.length && cases.every(name => starts.includes(name)||scoring.includes(name)||climbs.includes(name)))
const exe = process.env.CHROME_PATH || path.join(process.env.ProgramFiles || '', 'Google/Chrome/Application/chrome.exe')
assert(fs.existsSync(exe), 'Set CHROME_PATH to your Chrome executable')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'onyx-inspector-'))
const browser = spawn(exe, [
  '--headless=new', '--no-first-run', '--disable-background-networking',
  '--disable-extensions', '--window-size=700,480', '--user-data-dir=' + profile,
  '--remote-debugging-pipe', 'about:blank'
], {stdio:['ignore','ignore','ignore','pipe','pipe'], windowsHide:true})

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

async function play(name) {
  const url = pathToFileURL(path.resolve('dist/play/Onyx-27.html'))
  if (scoring.includes(name)||climbs.includes(name)) {
    url.searchParams.set('run',name.split('-')[0])
    if (!name.endsWith('-floor')) url.searchParams.set('field','1')
  } else if (name !== 'floor') url.search = '?run=intake&field=1'
  const source = attach.toString() + '\n' + readResult.toString() + '\nattach(' + JSON.stringify(name) + ')'
  const {identifier} = await send('Page.addScriptToEvaluateOnNewDocument',{source})
  await send('Page.navigate',{url:url.href})
  for (let i=0; i<(climbs.includes(name)?960:540); i++) {
    await delay(300)
    const {result,exceptionDetails} = await send('Runtime.evaluate',{expression:'window.readResult?.()',returnByValue:true})
    if(exceptionDetails)throw Error(name+' '+(exceptionDetails.exception?.description||exceptionDetails.text))
    if(i%60===15){
      const diag=await send('Runtime.evaluate',{expression:'({err:window.testError,time:window.onyxLive?.time,body:document.body.innerText.slice(0,400)})',returnByValue:true})
      const details=diag.result?.value
      if(details?.err)throw Error(name+' '+details.err)
      if(process.env.ONYX_TRACE)console.error(name,i,JSON.stringify(details))
    }
    if (result.value?.name !== name) continue
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier})
    await send('Page.navigate',{url:'about:blank'})
    await delay(110)
    return result.value
  }
  throw new Error('Inspector timeout for '+name)
}
async function main() {
  const {targetId} = await send('Target.createTarget',{url:'about:blank'})
  sessionId = (await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
  await send('Page.enable')
  const failures = []
  for (const name of cases) {
    const r = await play(name)
    if(process.env.ONYX_LOG)fs.appendFileSync(process.env.ONYX_LOG,JSON.stringify(r)+"\n")
    console.log(JSON.stringify(r))
    if (climbs.includes(name)) {
      if (!r.done || r.field === name.endsWith('-floor') || r.blocked || r.skips ||
          r.failure || r.clipped || !r.supported || !(Math.abs(r.tray) < .004) ||
          Math.round(r.time*60) > {climb:178,'climb-floor':123,summit:768,'summit-floor':344}[name]) failures.push(name)
      continue
    }
    if (scoring.includes(name)) {
      if (!r.done || r.field === name.endsWith('-floor') || r.blocked || r.skips ||
          (name.startsWith('gem')&&(!(r.lockedSeconds>.4)||!(r.pinErrorIn<.0003)||!r.released)) ||
          !r.placed || r.maxTray !== 0 || r.tray !== 0 || r.peakTravel < 12 ||
          Math.round(r.time*60) > {low:282,high:307,slot:289,gem:r.field?350:246}[name.split('-')[0]]) failures.push(name)
      continue
    }
    const ref = baseline.find(test => test.start === name)
    if (r.handoff !== ref.inspector_handoff_s || r.time !== ref.inspector_completed_s ||
        r.field !== (name !== 'floor') || !r.done || !r.phase.includes('ring held') ||
        !(r.surfaceChecks>0) || r.escape || r.blocked || r.skips || !(r.handoff>0 && Math.round(r.handoff*60)<78) ||
        !Number.isFinite(r.rise) || Math.round(r.rise*60)>=15) failures.push(name)
  }
  assert.deepEqual(failures,[])
}
main().catch(error => { console.error(error); process.exitCode=1 }).finally(async () => {
  sessionId=undefined
  try { await send('Browser.close') } catch { browser.kill() }
})

// Called before inspector startup by the test driver. Observe the actual Play loop.
function attach(name){
 window.addEventListener('error',e=>{window.testError=e.error?.stack||e.message})
 window.addEventListener('unhandledrejection',e=>{window.testError=e.reason?.stack||String(e.reason)})
 let live
 Object.defineProperty(window,'onyxLive',{configurable:true,get(){return live},set(f){
   live=f
   if(!f)return
   if(f.mode!=='intake'){
     if(f.mode!==name.split('-')[0])return
     if(f.mode==='climb'||f.mode==='summit'){
       window.test31={name,field:f.fieldEnabled22}
       return
     }
     const report=window.test31={name,field:f.fieldEnabled22,peakTravel:0,maxTray:0}
     const home=f.pose.sx,after=f.projectContacts.bind(f)
     f.projectContacts=()=>{
       after()
       const travel=f.pose.sx-home
       report.peakTravel=Math.max(report.peakTravel,travel)
       report.maxTray=Math.max(report.maxTray,Math.abs(f.pose.tray??(2.43*f.pose.deploy)))
     }
     return
   }
   if(f.time!==0)throw Error('Unexpected initial time')
   if(name!=='floor'&&name!=='mine'){
     const [offset,tilt=12]=name.split('/').map(Number)
     f.dropOffCenter(offset,tilt)
   }
   const report=window.test31={name,field:f.fieldEnabled22,peak:0,retreat:0,escape:false,ground:null,touch:null,rise:null}
   const after=f.projectContacts.bind(f)
   let high=-Infinity
   f.projectContacts=()=>{
     after()
     if(f.touchAt==null)return
     const p=f.ringBody.translation(),b=f.bot,c=Math.cos(b.a),s=Math.sin(b.a)
     const z=p.z/.0254,x=((p.x-b.x)*c+(p.y-b.y)*s)/.0254,y=(-(p.x-b.x)*s+(p.y-b.y)*c)/.0254
     if(z>=3&&report.rise==null)report.rise=f.time-f.touchAt
     high=Math.max(high,x)
     report.retreat=Math.max(report.retreat,high-x)
     report.peak=Math.max(report.peak,z)
     report.escape||=report.retreat>5.5||z>16.5||x< -31.556||Math.abs(y)>12
   }
 }})
}
function readResult(){
 const f=window.onyxLive
 if(!f?.ready||!window.test31)return null
 if(f.mode==='climb'||f.mode==='summit'){
   if(!f.done&&f.time<20)return null
   const k=f.hookState22||{}
   const supported=f.fieldEnabled22
     ?f.latch===(f.mode==='climb'?1:3)&&f.pose.lift>0&&f.phase.endsWith('rung · supported')
     :!f.latch&&f.phase==='Unloaded · hook travel complete'
   return {...window.test31,time:f.time,phase:f.phase,done:f.done,latch:f.latch,
           lift:f.pose.lift,tray:f.pose.tray??(2.43*f.pose.deploy),supported,failure:k.failure||null,clipped:(k.clipped||0)+(k.freeClip||0),
           blocked:f.self21.blocked,skips:f.peak21.skips}
 }
 if(f.mode!=='intake'){
   if(!f.done&&f.time<10)return null
   const p=f.ringBody?.translation()
   const placed=f.mode==='gem'
     ?(f.fieldEnabled22?f.ringState.mode==='gem_held':f.phase==='Unloaded reach complete')
     :f.ringState.mode==='free'&&(f.fieldEnabled22?(f.mode==='slot'?f.inBin():f.onPost()):p.z<.08)
   return {...window.test31,time:f.time,phase:f.phase,done:f.done,blocked:f.self21.blocked,
           ...(f.mode==='gem'?{lockedSeconds:f.peak21.locked,pinErrorIn:f.peak21.pinError,released:f.lock27?.clear}:{}),
           skips:f.peak21.skips,tray:f.pose.tray??(2.43*f.pose.deploy),placed,z:p?.z}
 }
 if(!f.done&&f.time<3.65)return null
 return {...window.test31,surfaceChecks:f.peak21.surfaceChecks,detailLoads:f.peak21.detailLoads||0,ground:f.groundAt,touch:f.touchAt,handoff:f.handoffSeconds,time:f.time,phase:f.phase,done:f.done,blocked:f.self21.blocked,skips:f.peak21.skips}
}
