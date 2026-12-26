'use strict'
// node compression-check.cjs [--scatter]  | all distances in CAD inches
const assert=require('node:assert/strict')
const DF=require('./motion.js')
require('./contact.js')
require('./fuel.js')
const model=require('../play/pack-dumper-f3.cjs').readModel()
const sim=new Fuel(model),results=[]
function run(mode,hopperFirst,jog,seed=0,hardness=12.25){
 const ground=mode==='pickup',count=ground?96:36
 const o={compress:true,hopperFirst,jog,count,lanes:4,speed:1.07,approach:74,hardness}
 sim.reset(mode,o)
 if(hopperFirst){
  const x=sim.wall
  sim.tick()
  assert.equal(sim.stage,1)
  assert(sim.wall<x,'Expected inward travel on the first solver tick')
  sim.reset(mode,o)
 }
 let n=seed
 const rand=()=>((n=(n*1664525+1013904223)>>>0)/4294967296-.5)
 if(seed)for(const {p} of sim.balls){p[0]+=rand()*.16;p[1]+=rand()*.16;p[2]+=rand()*.12}
 let first,peak=0,travel=0,pressed=0,low=0
 const end=ground?11:8
 for(let j=0;j<end*120;j++){
  sim.step(1/120)
  assert.equal(sim.pending+sim.balls.length,count)
  assert(sim.wall<=24.941&&sim.wall>=13.339&&sim.fold>=0&&sim.fold<=108)
  if(sim.fold>1.5)assert(sim.wall>=DF.wallAt(model,sim.fold)-1e-6)
  if(sim.stage&&!first)first=sim.stage
  if(sim.stage===1)pressed=Math.max(pressed,24.94-sim.wall)
  travel=Math.max(travel,sim.fold)
  for(const [k,z] of sim.net.heights.entries()){
   assert(Number.isFinite(z))
   if(k<9||k>=72||k%9===8||k%9===0)assert.equal(z,0)
   low=Math.min(low,z);peak=Math.max(peak,z)
  }
 }
 assert.equal(first,hopperFirst?1:3)
 if(hopperFirst)assert(pressed>0)
 for(const b of sim.balls)assert([...b.p,...b.v,...b.w].every(Number.isFinite))
 assert.equal(sim.pending,0)
 assert.equal(sim.balls.filter(b=>b.launched).length,sim.stats.shots)
 assert(sim.stats.netContacts>0&&sim.stats.netPeak>0)
 assert(sim.stats.peakDepth<1.6)
 if(!jog)assert.equal(sim.jogs,0)
 const unreleased=sim.balls.filter(b=>!b.launched)
 const missed=unreleased.filter(b=>b.p[2]<5&&(b.p[0]>23||Math.abs(b.p[1])>15)).length
 const row={mode,order:hopperFirst?'hopper':'intake',assist:jog,seed,hardness,shots:sim.stats.shots,stranded:sim.stats.stranded,
  missed,accounted:unreleased.length,pulses:sim.jogs,lastExit:+sim.lastExit.toFixed(3),lift:+peak.toFixed(2),sag:+low.toFixed(2),fold:+travel.toFixed(1)}
 results.push(row)
 console.log(Object.values(row).join(' '))
 return row
}
console.log('fixture first assist seed hardness releases stranded outside unreleased pulses lastExit(s) lift(in) sag(in) fold(deg)')
if(process.argv.includes('--scatter')){
 for(const assist of [false,true]){
  for(let seed=1;seed<=10;seed++)run('full',true,assist,seed)
  const total=results.slice(-10).reduce((sum,row)=>sum+row.shots,0)
  console.log('Perturbed loads, assist',assist,total,'/ 360')
  assert.equal(total,360)
  assert(results.slice(-10).every(row=>row.shots+row.accounted===36))
 }
 for(const hardness of [8.8,15.7])run('full',true,true,0,hardness)

}else{
 for(const mode of ['full','pickup']){
  const clear=mode==='full'?36:96
  const raw=run(mode,false,false),first=run(mode,true,false),pulse=run(mode,false,true)
  // Separate missed ground pickups from retained cargo. A launch is counted
  // only by a physical drum departure. No overlap or automatic capture.
  assert(first.shots>=raw.shots)
  assert.equal(first.shots+first.missed,clear)
  assert.equal(first.stranded,0)
  assert.equal(pulse.shots+pulse.missed,clear)
  assert.equal(pulse.stranded,0)
  if(raw.shots<clear)assert(pulse.pulses>0)
  assert.equal(first.shots,clear);assert.equal(pulse.shots,clear)
  const automatic=run(mode,true,true)
  assert.equal(automatic.shots,clear);assert.equal(automatic.stranded,0)
 }
}
// Prevent overlap at the release line and honor a later Add row command.
sim.reset('pickup',{count:2,lanes:1})
sim.balls[0].held=true;sim.step(.5);assert.equal(sim.pending,1)
sim.enqueue(3,3,74,0)
assert.equal(sim.pending,4);sim.balls[0].held=false;sim.step(1)
assert.equal(sim.pending,0);assert.equal(sim.balls.length,5)
sim.reset('pickup',{compress:true,hopperFirst:true})
sim.step(4)
assert(sim.fold>105)
sim.enqueue(1)
assert.equal(sim.pending,1)
sim.step(3)
assert.equal(sim.pending,0)
assert.equal(sim.stats.captured,2)
console.log('Queue, anchoring, contact, interlock and conservation checks passed.')
