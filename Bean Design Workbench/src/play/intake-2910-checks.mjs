// node src/play/intake-2910-checks.mjs
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {advancePickup,feedRPM,rail,rollerReach,alignedSeed,sectionEnvelope,sectionFits} from './bio-pick.mjs'
import {railContact} from './bio-channel.mjs'
import {startPassive,stepPassive} from './mounted.mjs'
import {loadCargo,advanceCargo,cargoPos,channels} from './mechanisms.mjs'

const installed=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/play/2910/biobean.bin',import.meta.url))))
assert.equal(installed.parts.length,420)
assert.equal(installed.poses.length,201)
assert(Math.abs(installed.poses[0][0][0]-622.15647)<.001)
assert(Math.abs(installed.poses[0][0][1]-161.33537)<.001)
const limits=sectionEnvelope(true)
assert(Math.abs(limits.minimum-147.15649)<.001)
assert(Math.abs(limits.maximum-147.73642)<.001)
assert(sectionFits(147.32,true)&&!sectionFits(147.74,true))
assert(sectionFits(147.70,true)&&!sectionFits(147.70,false))
for(let i=-1050;i<=3040;i++){
 const {above,below,pinch}=railContact(i/10,147.32,undefined,true)
 assert(above>0&&below>0&&pinch<20)
}
const stopped=startPassive({forward:.635,speed:0,grip:0,lower:0})
assert.equal(stepPassive(stopped,1.3),'fault')
for(const j of [0,1])for(const degrees of [0,30,60,90,-30,-60,-90])for(const side of [-.06,0,.06]){
 const yaw=degrees*Math.PI/180,forward=rollerReach(yaw,.07366,.07366,true)
 const passive=startPassive({forward,z:.07366,speed:1.4,tread:2.15,yaw,side})
 passive.mounted2910=true
 const f={j,forward,side,z:.07366,age:0,yaw,roll:0,size:147.32,entered:false,reverse:false,passive}
 const b={m:{id:'biobean'},acquiring:f,load:j+1,seedCenters:j?[rail.rear,rail.door]:[rail.door],
  seedSides:j?[0,side]:[side],seedYaws:j?[0,yaw]:[yaw],mouth:1,deploy:0,rpm:feedRPM}
 let result
 for(let frame=0;frame<120;frame++){
  result=advancePickup(b,1/60)
  if(['seated','timeout','release','hold'].includes(result))break
 }
 assert(result==='seated'&&alignedSeed(b,j),JSON.stringify({j,degrees,side,result,fault:f.fault}))
}

// Check the two lanes from the installed entry trace into the first
// magazine station using the actual Playground cargo controller.
const bot={m:{id:'summit',game:'heist'},type:'bubble',cargo:[]}
for(const y of [-.10795,.10795])loadCargo(bot,false,[.729,y,.0889])
assert.equal(bot.cargo.length,2)
for(let i=0;i<90;i++){
 advanceCargo(bot,1/60)
 for(const piece of bot.cargo)assert(cargoPos(bot,piece).every(Number.isFinite))
}
for(const c of bot.cargo){
 const guide=channels(bot)[c.lane]
 assert(guide.mountedSamples>10)
 assert(Math.abs(c.s-guide.stage)<.0001)
}
