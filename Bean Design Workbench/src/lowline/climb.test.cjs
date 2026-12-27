// Run with node src/lowline/climb.test.cjs [model.json] [private-trace-folder]
const assert=require('node:assert/strict')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const {join}=require('node:path')
const {gzipSync}=require('node:zlib')
const {run,masses}=require('./climb.js')
const robot=JSON.parse(readFileSync(process.argv[2]||join(__dirname,'../../dist/assets/lowline/summit-b.json')))
const parts=robot.parts, traces=process.argv[3]
if(traces)mkdirSync(traces,{recursive:true})
const model=masses(parts)
assert.ok(model.kg>30&&model.m2>0&&model.m1>model.m2)
const summary={}
function evaluate(id,opts={}){
 const result=run({...opts,parts})
 const {metrics:m,frames:f}=result
 assert.equal(f[0].t,0,id)
 assert.equal(m.duration,f.at(-1).t,id)
 assert.ok(m.peakA<=m.currentLimitA&&m.peakArmA<=38,id)
 for(const [i,a] of f.entries()){
  if(i)assert.ok(a.t>f[i-1].t,id)
  assert.ok(Object.values(a).every(x=>typeof x!=='number'||Number.isFinite(x)),id)
  assert.ok(a.lift>=0&&a.extension>=0&&a.extension<=47.921&&a.tensionN>=0,id)
  assert.ok(a.unfold>=0&&a.unfold<=1&&a.arm>=0&&a.arm<=1,id)
  assert.ok(Math.abs(a.lift+a.extension-a.rise)<1e-6,id)
  assert.ok(Math.abs(a.frontN*2+a.rearN*2-a.normalN)<1e-6,id)
  if(a.lift>.1)assert.notEqual(m.captureS,null,id)
  if(a.cut)assert.equal(Math.abs(a.amps),0,id)
 }
 if(traces)writeFileSync(join(traces,id+'.json.gz'),gzipSync(JSON.stringify({id,opts,...result})))
 summary[id]={result:m.outcome,pass:m.success,time:m.holdS,peak:m.peakTensionN,height:m.liftIn,drop:m.maxDropIn,slip:m.maxSlipIn}
 return m
}
const high=evaluate('high'), medium=evaluate('medium',{level:'medium'})
for(const [m,line] of [[high,45],[medium,35]]){
 assert.ok(m.success&&m.captureS<m.thresholdS&&m.thresholdS<m.holdS&&m.holdS+1<m.duration)
 assert.ok(m.liftIn>=line&&m.maxSlipIn<.05)
 assert.ok(m.peakTensionN>m.massKg*9.8&&m.minV>8)
}
assert.ok(medium.holdS<high.holdS)
const half=evaluate('half-step',{dt:.00025})
assert.ok(Math.abs(half.holdS-high.holdS)<.02)
assert.ok(Math.abs(half.peakTensionN/high.peakTensionN-1)<.02)
const slowFrames=evaluate('other-display-rate',{fps:23})
assert.equal(slowFrames.holdS,high.holdS)
assert.equal(slowFrames.peakTensionN,high.peakTensionN)
for(const offsetIn of [-.26,.26]){
 assert.ok(evaluate('float'+offsetIn,{offsetIn}).success)
 assert.ok(!evaluate('lock'+offsetIn,{offsetIn,lockChassis:true}).success)
}
assert.equal(evaluate('edge',{offsetIn:.34}).outcome,'jam')
for(const [id,opts] of Object.entries({misaligned:{fault:'miss'},missing:{pad:false},noGrip:{mu:0},softFace:{padK:200000},noStator:{currentA:0},noSpring:{springN:0},oldRatio:{ratio:8}})){
 const m=evaluate(id,opts)
 assert.ok(!m.success&&m.liftIn<.1&&m.thresholdS===null,id)
}
const weak=evaluate('tired-pack',{voltage:10})
assert.ok(weak.success&&weak.holdS>=high.holdS)
const cut=evaluate('cut',{fault:'power'}), both=evaluate('two-way',{fault:'power',backstop:'two-way'})
assert.ok(cut.maxDropIn<.15&&cut.liftIn>5&&cut.maxDropIn<both.maxDropIn)
for(const [id,opts] of Object.entries({clutch:{fault:'brake'},loss:{fault:'slip'},undersized:{brakeNm:4}})){
 const m=evaluate(id,opts)
 assert.ok(!m.success&&m.maxDropIn>5&&m.liftIn<.1&&m.groundImpactMps>1,id)
}
for(const [i,t] of [.23,1.4,high.captureS-.15,high.captureS+.10,high.captureS+.22,high.captureS+.26,high.holdS-.32,high.holdS-.042].entries()){
 const m=evaluate('loss-'+i,{cutAt:t})
 assert.ok(!m.success&&m.outcome==='cut'&&m.maxDropIn<.5&&m.groundImpactMps<.2)
}
assert.throws(()=>run({ratio:0}))
assert.throws(()=>run({duration:Infinity}))
if(traces)writeFileSync(join(traces,'climb-results.json'),JSON.stringify({model,summary},null,2))
console.log(JSON.stringify({cases:Object.keys(summary).length,high,medium:medium.holdS,cut:cut.maxDropIn,both:both.maxDropIn}))
