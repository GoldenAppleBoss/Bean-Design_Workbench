'use strict'
// Run from src/dumper-f3. Time to the final physical hood departure.
// Keep all four incoming pieces in the 52-ball fixture. No lane injection.
const assert=require('node:assert/strict')
require('./motion.js')
require('./contact.js')
require('./fuel.js')
const model=require('../play/pack-dumper-f3.cjs').readModel()
const sim=new Fuel(model)
const cases=[[107,12.25],[105,12.25],[106,12.25],[108,12.25],[107,12.2],[107,12.3]]
let passed=0
for(const [rpm,hardness] of cases){
 sim.reset('full',{preload:52,compress:true,hopperFirst:true,jog:true,speed:rpm/100,hardness})
 const wall=sim.wall
 const trace=[]
 let count
 for(let tick=1;tick<=6*960;tick++){
  sim.tick()
  if(tick===1)assert(sim.wall<wall)
  if(tick%480===0&&tick<=2880)trace.push(sim.stats.shots)
  if(tick===2880)count=sim.stats.shots
  if(tick>=2880&&sim.stats.shots===52)break
 }
 const releases=sim.log.filter(e=>e.phase==='Released')
 assert.equal(new Set(releases.map(e=>e.id)).size,sim.stats.shots)
 assert.equal(sim.balls.length,52)
 const good=count===52&&Math.round(sim.lastExit*960)<2880
 if(good)passed++
 console.log(rpm+'%',hardness+' lbf',trace.join('/'),sim.stats.shots===52?sim.lastExit.toFixed(3)+' s':'incomplete',good?'pass':'miss')
}
console.log(passed+' / '+cases.length+' below three seconds')
if(passed!==cases.length)process.exitCode=1
