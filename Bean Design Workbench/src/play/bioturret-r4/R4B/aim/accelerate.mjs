// Regression for genuine preload motion. No call to mount after the clock starts.
import {reset,control,dt} from './arena.mjs'
import {pose,trial} from './experiment.mjs'
import {strict as assert} from 'node:assert'
import {writeFileSync,mkdirSync} from 'node:fs'
const dir=process.argv[2]||'acceleration'
mkdirSync(dir,{recursive:true})
const tests=[]
for(const mass of [.17,.2]){
 for(const [mode,preload,accel] of [['unseated',false,4.2],['staged',true,4.2],['after-ready',true,1.2]]){
  const w=reset({mass,preload}),h=w.h,p=h.p
  // Same stationary preload attitude, translated to 2 m before driver control.
  if(mode==='after-ready')Object.assign(w.b,pose(w.g,2,0,0,0))
  let since=mode==='after-ready'?null:0,peak=0,held=false,commanded=0
  const reasons=[]
  let previous
  for(let i=0;i<800&&!w.result&&h.phase!=='Fault';i++){
   if(since===null&&h.ready)since=w.time
   const drive=since!==null
   // Accelerate east for 250 ms after ready and then hold that speed.
   const x=!drive?0:mode==='after-ready'?1/6:1
   control(w,{x,prime:true,trigger:drive,accel})
   assert.equal(h.p,p)
   if(h.reason!==previous){reasons.push([+w.time.toFixed(4),h.reason]);previous=h.reason}
   if(h.phase==='Idle'&&drive){
    held ||= h.reason==='Steady speed'
    peak=Math.max(peak,Math.abs(h.p.x+.194),Math.abs(h.p.y))
    if(w.b.ax>.06)commanded+=dt
   }
  }
  tests.push({mode,mass,accel,since,commanded,held,peak,peakTip:h.s.peakTip,peakTilt:h.peakTilt,feed:h.fire?.feed,v:h.fire?.pose.vx,ax:h.fire?.pose.ax,margin:w.flight?.margin,outcome:w.result||h.reason,reasons})
 }
}
const steady=[.17,.2].map(mass=>trial({d:2,e:-2,v:1.2,mass}))
writeFileSync(dir+'/acceleration.json',JSON.stringify({tests,steady},null,2))
for(const t of tests)console.log(t.mode,t.mass,t.v,t.outcome,t.margin,t.held,t.since,t.commanded)
assert(steady.every(t=>t.outcome==='hit'))
for(const t of tests){
 if(t.mode==='unseated')assert(!t.feed&&t.outcome==='Envelope limit')
 else assert(t.held&&t.outcome==='hit'&&Math.abs(t.ax)<.06&&t.v>0)
 if(t.mode==='after-ready')assert(t.since>0&&t.commanded>=.24)
}

