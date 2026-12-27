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
const cases = process.argv.length > 2 ? process.argv.slice(2) : starts
assert(cases.length && cases.every(name => starts.includes(name)))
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
  if (name !== 'floor') url.search = '?run=intake&field=1'
  const source = attach.toString() + '\n' + readResult.toString() + '\nattach(' + JSON.stringify(name) + ')'
  const {identifier} = await send('Page.addScriptToEvaluateOnNewDocument',{source})
  await send('Page.navigate',{url:url.href})
  for (let i=0; i<240; i++) {
    await delay(300)
    const {result} = await send('Runtime.evaluate',{expression:'window.readResult?.()',returnByValue:true})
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
    console.log(JSON.stringify(r))
    if (r.field !== (name !== 'floor') || !r.done || !r.phase.includes('ring held') ||
        r.escape || r.blocked || r.skips || !(r.handoff>0 && Math.round(r.handoff*60)<78) ||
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
 let live
 Object.defineProperty(window,'onyxLive',{configurable:true,get(){return live},set(f){
   live=f
   if(!f||f.mode!=='intake')return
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
 if(!f?.ready||!window.test31||(!f.done&&f.time<3.65))return null
 return {...window.test31,ground:f.groundAt,touch:f.touchAt,handoff:f.handoffSeconds,time:f.time,phase:f.phase,done:f.done,blocked:f.self21.blocked,skips:f.peak21.skips}
}
