// Optional extended regression. 9 approach speeds, two entry grids and two pocket states.
// Run with node src/play/bio-rigid-sweep.mjs. This starts at roller contact.
// Report off-mouth placements separately from field-eligible starts.
import assert from 'node:assert/strict'
import {advancePickup,feedRPM,rail,rollerReach,alignedSeed,opening} from './bio-pick.mjs'
import {intakeTread2910} from './beforecore.mjs'
import {startPassive} from './mounted.mjs'

const stats = {tested:0, seated:0, rejectedAtOpening:0, maxClosure:0, maxEntryDeflection:0, free:0, unopposed:0, worstSide:0, slowest:[0,0], peak:[], faults:{}}
const failures = []
function sweep(speed,tread,fine=false,loadRecovery=true){
 for(let degrees=fine?-87.5:-90;degrees<=90;degrees+=5)for(let mm=fine?-82.5:-90;mm<=90;mm+=15){
  const yaw=degrees*Math.PI/180,side=mm/1000
  // Keep the wide stress test, distinguish starts outside the installed mouth check.
  if(Math.abs(side)>opening(yaw))stats.rejectedAtOpening+=2
  const z=.07366, forward=rollerReach(yaw,z,z,true)
  for(const j of [0,1]){
   const passive=startPassive({forward,z,speed,tread,yaw,side,loadRecovery})
   passive.mounted2910=true
   const f={j,forward,side,z,age:0,yaw,roll:0,size:147.32,entered:false,reverse:false,passive}
   const b={m:{id:'biobean'},acquiring:f,load:j+1,seedCenters:j?[rail.rear,rail.door]:[rail.door],
    seedSides:j?[0,side]:[side],seedYaws:j?[0,yaw]:[yaw],mouth:1,deploy:0,rpm:feedRPM}
   let result,frame
   for(frame=1;frame<=120;frame++){
    result=advancePickup(b,1/60)
    if(['seated','timeout','release','hold'].includes(result))break
   }
   const {peakClosure,sideDeflection,freeTicks,unopposed}=passive
   if(peakClosure>stats.maxClosure)stats.peak=[speed,tread,degrees,mm,j,passive.peakAt]
   const ok=result==='seated'&&alignedSeed(b,j)
   stats.tested++
   if(ok){stats.seated++;stats.slowest[j]=Math.max(stats.slowest[j],frame/60)}
   const fault=passive.fault||!ok&&(f.fault||result)||freeTicks&&'free'||unopposed&&'unopposed'||peakClosure>.020&&'closure'||sideDeflection>.020&&'guide'
   if(fault){stats.faults[fault]=(stats.faults[fault]||0)+1;if(failures.length<10)failures.push([speed,tread,degrees,mm,j,fault,peakClosure,sideDeflection])}
   stats.maxClosure=Math.max(stats.maxClosure,peakClosure)
   stats.maxEntryDeflection=Math.max(stats.maxEntryDeflection,sideDeflection)
   stats.worstSide=Math.max(stats.worstSide,Math.abs(passive.side))
   if(freeTicks)stats.free++
   if(unopposed)stats.unopposed++
  }
 }
 console.log(stats.tested,stats.seated,stats.faults)
}
for(const speed of [3.3,3.1,2.9,2.7,2.5,2.3,1.4,1.275,1.15]){
 const tread=intakeTread2910({vx:speed,vy:0,a:0});console.log({speed,tread});sweep(speed,tread);sweep(speed,tread,true)
}
// Hold the measured tread command down for the entire run. No load
// recovery or reverse retry is allowed in the reduced-speed regression.
for(const speed of [1.15,1.275,1.4])for(const tread of [2.05,2.10]){
 sweep(speed,tread,false,false)
 sweep(speed,tread,true,false)
}
console.log(JSON.stringify({stats,failures}))
assert.equal(stats.tested,15*(481+432)*2)
assert.equal(stats.seated,stats.tested)
assert.deepEqual(failures,[])
