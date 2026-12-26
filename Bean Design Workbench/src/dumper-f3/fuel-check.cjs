'use strict'
// Run with node fuel-check.cjs. Optional argument points to the same build's model.json.
const assert=require('node:assert/strict')
require('./fuel.js')
const Fuel=globalThis.Fuel
function near(x,y,t=.001){assert(Math.abs(x-y)<t,x+' vs '+y)}
if(process.argv[2]){
  const data=require('node:fs').readFileSync(process.argv[2]); const m=JSON.parse(data[0]===31?require('node:zlib').gunzipSync(data):data)
  const part=id=>m.parts.find(p=>p.id===id)
  for(const [id,x,z] of [
    ['pickup',22.51938336,6.05],['crash_beam',23.52,8.46],['kicker',15.98,7.34],
    ['floor_1',10.02,9.06],['floor_8',-.55,7.282],['primer',-6.66,9.612],
    ['feed_divider',1.52,17.845],['drum',-8.24,14.96],
    ['hood_1',-.628,17.287],['hood_2',-1.346,18.94],['hopper_panel',24.881,16.885],
    ['r.eye0',10.74,10.86],['r.eye1',2.81,10.02],['r.eye2',-3.05,9.04]
  ]){
    const p=part(id)
    assert(p,'Missing '+id)
    near(p.pos[0],x);near(p.pos[2],z)
  }
  near(part('pickup').size[0],2.75)
  console.log('Checked the intake, wall, banks, primer, hood, drum and sensor axes against the supplied CAD.')
}
const run=(mode,opts={})=>{
  const sim=new Fuel().reset(mode,opts)
  sim.step(4)
  for(const b of sim.balls)assert([...b.p,...b.v].every(Number.isFinite))
  return sim
}
const first=(sim,phase)=>sim.log.find(e=>e.phase===phase)
const pickup=run('pickup')
assert.equal(pickup.stats.captured,1)
assert.equal(pickup.stats.scored,1)
assert.deepEqual(pickup.beamLog.filter(e=>e.on).map(e=>e.i),[0,1,2])
// 960 Hz contact reference at the 277.5 mm pickup belt center distance.
for(const [name,t] of Object.entries({'Intake contact':.122,Captured:.345,'Primer engaged':.650,Released:.690,'Hub entry':1.641})){
  const e=first(pickup,name)
  near(e.time,t)
  console.log(name,e.time.toFixed(3),'s')
}
const legacy=run('pickup',{legacy:true})
assert.equal(legacy.stats.captured,0)
assert.equal(legacy.stats.blocked,1)
for(const offset of [-15,-13,-12,-9,-6,0,6,9,12,13,15]){
  const s=run('pickup',{offset})
  assert.equal(s.stats.captured,+(Math.abs(offset)<=12))
  console.log('Offset',offset,'in',s.status)
}
// Check physical controls, losses and frame rate independence.
const manual=new Fuel().reset('close')
const extra=manual.add([31,7,16])
extra.held=true;manual.step(.1)
assert.deepEqual(extra.p,[31,7,16])
extra.held=false;manual.step(.05);assert(extra.p[2]<16)
const sampled=new Fuel().reset('pickup')
for(let i=0;i<240;i++)sampled.step(1/60)
assert.deepEqual(sampled.log,pickup.log)
for(const mode of ['close','drop']){
  assert.equal(run(mode).stats.scored,1)
  assert.equal(run(mode,{field:false}).stats.scored,0)
}
for(const speed of [.75,1.2]){
  const s=run('close',{speed})
  assert.equal(s.stats.shots,1)
  assert.equal(s.stats.misses,1)
}
const pass=run('pass')
near(first(pass,'Pass landed').p[0],-204.32,.02)
assert.equal(pass.stats.passes,1)
assert.equal(pass.stats.scored,0)
const moving=run('burst'),fixed=run('burst',{compress:false})
near(moving.fold,108)
near(moving.wall,13.34)
near(fixed.wall,24.94)
assert.equal(moving.stats.shots,12)
assert.equal(moving.stats.scored,12)
assert.equal(fixed.stats.shots,8)
assert.equal(fixed.stats.blocked,4)
near(moving.stats.minRPM,1341.48,.1)
console.log('Moving and fixed arms',moving.stats,fixed.stats)
for(const speed of [.95,1,1.05]){
  const s=run('burst',{speed})
  console.log('Burst',speed,s.stats.scored,'entries',s.stats.misses,'floor misses')
}
let shots=0,entries=0
for(let seed=1;seed<=10;seed++){
  let n=seed
  const rand=()=>((n=(n*1664525+1013904223)>>>0)/4294967296-.5)
  const sim=new Fuel().reset('burst')
  for(const {p} of sim.balls){p[0]+=rand()*.3;p[1]+=rand()*.18;p[2]+=rand()*.6}
  sim.step(4)
  shots+=sim.stats.shots;entries+=sim.stats.scored
  console.log('Seed',seed,sim.stats.shots,sim.stats.scored,sim.stats.minRPM.toFixed(0))
}
assert.equal(shots,120)
assert.equal(entries,111)
console.log('Contact checks passed. Ten perturbed bursts gave',shots,'releases and',entries,'HUB entries.')
