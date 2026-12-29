// The locked control holds the entry surface stationary and dissipates the slip work.
// Keep the same flywheel inertia and shooter limits in both runs.
import assert from 'node:assert/strict'
import G from './bioturret-contact.json' with {type:'json'}
import curves from './bioturret-curve.json' with {type:'json'}
import {bench} from './bioturret-curve.mjs'
const b=G.booster
const pitch=2*b.entryD*Math.sin((b.angleDeg-b.entryDeg)*Math.PI/360)
assert(Math.abs(pitch-.080)<1e-8)
assert(Math.abs(b.entryD-b.radius-G.wr-.119)<1e-8)
assert(Math.abs(2*pitch+.005*20-.260)<1e-8)
assert(b.entryI>0 && b.entryTransmission>0 && b.entryTransmission<1)
const trials=[]
for(const hood of [-4,0,4])for(const mass of [.17,.20]){
 for(const rpm of [1600,2000,2490,2750,3000,3900]){
  const drive=bench(mass,rpm,b,0,hood)
  const tieGap=drive.tie-b.tieR-.07366
  assert(tieGap>0 && drive.p.entry && drive.p.boost && !drive.p.tieContact)
  assert(drive.torque>0)
  const locked=bench(mass,rpm,{...b,lockEntry:true},0,hood)
  trials.push({hood,mass,rpm,locked:locked.speed,powered:drive.speed,tieGap})
 }
}
console.table(trials.filter(r=>r.hood===0))
assert.equal(trials.length,36)
console.log('Powered runs with higher speed',trials.filter(r=>r.powered>r.locked).length,'of',trials.length)
console.log('Minimum nominal tie gap in mm',1000*Math.min(...trials.map(r=>r.tieGap)))
// At high speed check the gain. At the scoring settings verify the
// release table actually predicts the powered measurements.
for(const r of trials){
 if(r.rpm===3900){
  assert(r.powered>r.locked)
  continue
 }
 const row=curves[r.hood].find(sample=>sample[0]===r.rpm)
 const i=r.mass===.17?1:6
 assert(Math.abs(Math.hypot(row[i],row[i+1])-r.powered)<1e-6)
}
