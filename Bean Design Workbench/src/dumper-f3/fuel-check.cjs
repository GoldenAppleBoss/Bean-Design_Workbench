'use strict'
// Run with node fuel-check.cjs. Optional argument points to the same build's model.json.
const assert=require('node:assert/strict')
require('./motion.js')
require('./contact.js')
require('./fuel.js')
const model=require('../play/pack-dumper-f3.cjs').readModel(process.argv[2])
const Fuel=globalThis.Fuel
function near(x,y,t=.001){assert(Math.abs(x-y)<t,x+' vs '+y)}
{
  const m=model
  const part=id=>m.parts.find(p=>p.id===id)
  for(const [id,x,z] of [
    ['pickup',22.51938336,6.05],['crash_beam',23.52,8.46],['kicker.grip',16.57098486,7.28],['kicker.low.grip',17.57,3.25],['kicker.guard',17.24,5.255],
    ['floor_1',10.02,9.06],['floor_8',-.55,7.282],['primer',-5.47,8.83256554],
    ['feed_divider',1.52,17.845],['drum',-8.24,14.96],
    ['hood_1',-.628,17.287],['hood_2',-1.346,18.94],['hopper_panel',24.881,16.885],
    ['r.eye0',10.74,10.86],['r.eye1',2.81,10.02],['r.eye2',-3.05,9.04]
  ]){
    const p=part(id)
    assert(p,'Missing '+id)
    near(p.pos[0],x);near(p.pos[2],z)
  }
  near(part('pickup').size[0],2)
  for(const id of ['kicker.grip','kicker.low.grip']){
    near(part(id).size[0],1.125,.003)
    assert.equal(part(id).spin,'kicker')
  }
  for(const s of ['r','l']){
    const p=part(s+'.wall.leaf')
    near(Math.abs(p.pos[1]),13.98125)
    near(p.size[0],16.41);near(p.size[2],13.29)
    assert.equal(p.slide,1)
    near(Math.abs(part(s+'_flank').pos[1]),13.82875)
  }
  assert(!part('feed_idler'))
  assert.equal(m.parts.filter(p=>p.catalog==='wheel'&&p.spin==='primer').length,13)
  console.log('Checked the intake, wall, banks, primer, hood, drum and sensor axes against the supplied CAD.')
}
const run=(mode,opts={})=>{
  const sim=new Fuel(model).reset(mode,opts)
  sim.step(4)
  for(const b of sim.balls)assert([...b.p,...b.v].every(Number.isFinite))
  return sim
}
const first=(sim,phase)=>sim.log.find(e=>e.phase===phase)
const pickup=run('pickup')
assert.equal(pickup.stats.captured,1)
assert.equal(pickup.stats.scored,1)
// The higher kick clears the first low beam. Only score a handoff after the
// two downstream beams and the actual powered contacts occur in sequence.
assert.deepEqual(pickup.beamLog.filter(e=>e.on).map(e=>e.i),[1,2])
const phases=['Intake contact','Kicker lift','Captured','Feeding','Primer engaged','Drum contact','Released','Hub entry']
assert.deepEqual(pickup.log.map(e=>e.phase),phases)
for(const phase of phases)console.log(phase,first(pickup,phase).time.toFixed(3),'s')
assert(first(pickup,'Captured').time<.45)
const ball=pickup.balls[0]
assert(ball.kickerWork>0&&ball.primerWork>0&&ball.lower&&ball.upper)
assert(!ball.bumperContact)
assert(pickup.stats.peakDepth>.5&&pickup.stats.peakDepth<1.5)
assert(pickup.stats.peakN>100&&pickup.stats.peakN<450)
assert(ball.w.every(Number.isFinite)&&Math.hypot(...ball.w)>1)
console.log('Pickup peak local indentation',pickup.stats.peakDepth,'in, peak force',pickup.stats.peakN,'N')
const stalled=run('pickup',{kicker:false,pickup:false}),starved=run('pickup',{primer:false})
assert.equal(stalled.stats.captured,0)
assert.equal(stalled.stats.blocked,1)
assert.equal(starved.stats.captured,1)
assert.equal(starved.stats.shots,0)
assert.equal(starved.stats.blocked,1)
assert(starved.balls[0].primerWork<=0,'Braked primer may absorb work')
for(const side of [-1,1])for(const x of [4,8.91,14,21]){
  const sim=new Fuel(model).reset('drop')
  const b=sim.balls[0]
  b.p=[x,side*9,17];b.v=[0,side*105,0]
  sim.step(.04)
  assert(Math.abs(b.p[1])<11.02&&side*b.v[1]<0,'Sidewall retention at '+x)
}
for(const offset of [-15,-13,-12,-11,-9,-6,0,6,9,11,12,13,15]){
  const s=run('pickup',{offset})
  assert.equal(s.stats.captured,+(Math.abs(offset)<=11))
  if(s.stats.captured){
    assert(!s.balls[0].bumperContact&&s.balls[0].kickerWork>0&&s.balls[0].primerWork>0)
    assert.equal(s.stats.shots,1)
  }
  console.log('Offset',offset,'in',s.status)
}
// Check physical controls, losses and frame rate independence.
const manual=new Fuel(model).reset('close')
const extra=manual.add([31,7,16])
extra.held=true;manual.step(.1)
assert.deepEqual(extra.p,[31,7,16])
extra.held=false;manual.step(.05);assert(extra.p[2]<16)
const sampled=new Fuel(model).reset('pickup')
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
assert(first(pass,'Pass landed').p[0]<-150)
assert.equal(pass.stats.passes,1)
assert.equal(pass.stats.scored,0)
const moving=run('burst'),fixed=run('burst',{compress:false})
near(moving.fold,108)
near(moving.wall,13.34)
near(fixed.wall,24.94)
assert.equal(moving.stats.shots,12)
assert(moving.stats.pairs>0&&moving.stats.scored<12)
const burst=run('burst',{speed:1.07})
assert.equal(burst.stats.shots,12)
assert(burst.stats.scored>moving.stats.scored)
assert.equal(fixed.stats.shots,8)
assert.equal(fixed.stats.blocked,4)
assert(moving.stats.minRPM>1250&&moving.stats.minRPM<1450)
console.log('Moving and fixed arms',moving.stats,fixed.stats)
for(const speed of [.95,1,1.05,1.07]){
  const s=run('burst',{speed})
  console.log('Burst',speed,s.stats.scored,'entries',s.stats.misses,'floor misses')
}
let shots=0,entries=0
for(let seed=1;seed<=10;seed++){
  let n=seed
  const rand=()=>((n=(n*1664525+1013904223)>>>0)/4294967296-.5)
  const sim=new Fuel(model).reset('burst',{speed:1.07})
  for(const {p} of sim.balls){p[0]+=rand()*.3;p[1]+=rand()*.18;p[2]+=rand()*.6}
  sim.step(4)
  shots+=sim.stats.shots;entries+=sim.stats.scored
  console.log('Seed',seed,sim.stats.shots,sim.stats.scored,sim.stats.minRPM.toFixed(0))
}
assert(shots>90&&shots<=120)
assert(entries>0&&entries<=shots)
for(const jog of [false,true]){
 const s=run('full',{speed:1.07,jog})
 s.step(4)
 assert(s.stats.pairs>5000)
 assert(s.stats.peakDepth<1.5)
 assert.equal(s.balls.length,36)
 assert.equal(s.stats.shots,s.balls.filter(b=>b.launched).length)
 assert(s.stats.shots>=30&&s.stats.shots<=36)
 assert.equal(!!s.jogs,jog)
 console.log('Full load, jog',jog,s.jogs,s.stats.shots,'departures',s.stats.scored,'entries')
}
// Force / displacement, opposing momentum, restitution, free fall and drag.
near(Fuel.elastic(.25),12.25*4.44822)
for(const force of [8.8,12.25,15.7])near(Fuel.elastic(.25,force),force*4.44822)
const loose=new Fuel(model).reset('empty')
const a=loose.add([43,0,12],[90,0,0]),b=loose.add([50,0,12],[-90,0,0])
loose.step(.010)
assert.equal(a.patches.length,1);assert.equal(b.patches.length,1)
near(a.v[0],-b.v[0])
loose.step(.04)
assert(a.v[0]<0&&a.v[0]>-90)
near(a.p[2],12-386.09*.05*.05/2,.02)
near(a.v[0],-b.v[0])
assert.equal(a.patches.length,0)
const drag=loose.add([5,0,15])
loose.drag(drag,[5,25,15]);assert(drag.p[1]<11.1)
const soft=run('pickup',{hardness:8.8}),firm=run('pickup',{hardness:15.7})
assert(soft.stats.peakDepth>firm.stats.peakDepth)
assert.notDeepEqual(first(soft,'Released').v,first(firm,'Released').v)
console.log('Contact checks passed. Ten perturbed bursts gave',shots,'releases and',entries,'HUB entries.')
