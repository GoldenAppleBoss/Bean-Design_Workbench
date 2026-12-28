// Test loss of power at different ratchet phases instead of inferring
// the restraint margin from a single interruption.
const assert=require('node:assert/strict'),fs=require('node:fs')
const model=require('../../dist/assets/lowline/summit-h.json')
const {run}=require('./climb.js')
const report=[]
for(const level of ['high','medium']){
 for(const massKg of [model.massBudget.installed+model.massBudget.reserve,model.massBudget.installed*1.15]){
  const test=(opt={})=>run({parts:model.parts,deployment:model.deployment,level,massKg,fps:12,...opt}).metrics
  const m=test()
  assert(m.success)
  const trials=[]
  for(let i=0;i<40;i++){
   const cutAt=m.captureS+.05+(m.holdS-m.captureS-.065)*i/39
   const r=test({cutAt})
   assert.equal(r.outcome,'cut')
   assert(Number.isFinite(r.maxDropIn)&&r.peakBrakeNm<=16.0001)
   trials.push({at:r.cutS,dropIn:r.maxDropIn,slipIn:r.maxSlipIn,lineN:r.peakTensionN,brakeNm:r.peakBrakeNm,impactMps:r.groundImpactMps})
  }
  const max=k=>Math.max(...trials.map(t=>t[k]))
  const summary={level,massKg,holdSeconds:m.holdS,dropIn:max('dropIn'),slipIn:max('slipIn'),peakN:max('lineN'),speedAtGround:max('impactMps')}
  console.log(level,massKg,summary.dropIn,summary.peakN,summary.speedAtGround)
  report.push({...summary,trials})
 }
}
fs.writeFileSync(require('node:path').join(__dirname,'../../dist/assets/lowline/arrest-h.json'),JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(7):v,2)+'\n')
assert(report.every(r=>r.dropIn<.5&&r.speedAtGround<.2))
