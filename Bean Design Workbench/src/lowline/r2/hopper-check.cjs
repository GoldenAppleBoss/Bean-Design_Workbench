// node hopper-check.cjs [worker.js] [summit-h.json]
// Defaults to the current bundled inputs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const dir=__dirname
const model=JSON.parse(fs.readFileSync(process.argv[3]||path.resolve(dir,'../../../dist/assets/lowline/summit-h.json')))
const read=f=>fs.readFileSync(f,'utf8')
const source=process.argv[2]?read(process.argv[2]):read(path.resolve(dir,'../transport-2910.js'))
new Function(source)()
const {deployment}=model
const {roof,rearRoof}=LowFeed.mounted(deployment).contact
const seam=25.4*(roof[0]-rearRoof[1]),smallR=6.9*25.4/2
assert(Math.abs(seam-127)<1e-6)
assert(rearRoof.slice(3).every((v,i)=>v===roof[i+3]))
assert.equal(roof[2],-169/25.4)
const report={
 units:'mm, N, s, m/s',assumptions:'Nominal solids. Center escape after inlet beam crossing. No shell tearing or panel flex.',
 slot:seam,minimumDiameter:smallR*2,
 minimumTopRadialBlock:smallR-Math.hypot(seam/2,204.978-169),
 testCount:0,escapes:[],incomplete:[],peakKeeperN:0,peakKeeperMm:0,
 peakQueueHeight:0,peakProbeHeight:0,peakNormalRearwardTravel:0,peakSideCenter:0
}
function run(tag,args,inject){
 let injected=false
 const result=LowFeed.run({mode:'retain',deployment,dt:1/3600,fps:10,end:4.8,...args,
  trace:(_,time,b)=>{
   if(!b.held||b.shot)return
   if(inject&&!injected)injected=inject(time,b)
   const key=inject?'peakProbeHeight':'peakQueueHeight'
   report[key]=Math.max(report[key],b.z*25.4)
   if(!inject)report.peakNormalRearwardTravel=Math.max(report.peakNormalRearwardTravel,-b.x*25.4)
   report.peakSideCenter=Math.max(report.peakSideCenter,Math.abs(b.y)*25.4)
  }})
 const m=result.metrics
 report.testCount++
 if(inject)assert(injected,tag)
 if(m.taken!==args.count||m.exits!==0)report.incomplete.push({tag,taken:m.taken,exits:m.exits})
 for(const e of m.escapes)report.escapes.push({tag,...e})
 report.peakKeeperN=Math.max(report.peakKeeperN,m.peakKeeperN||0)
 report.peakKeeperMm=Math.max(report.peakKeeperMm,m.peakKeeperMm||0)
}
for(const diameter of [6.9,7,7.1]){
 for(const count of [1,2,3,4,5,6])run('queue '+[diameter,count],{diameter,count})
}
// Disturb a full queue at the last pair, middle pair or closed gate.
for(const sign of [-1,1])for(const [id,vx,vy,vz] of [[0,-2.1,0,0],[2,0,2.1*sign,0],[4,2.1,0,0],[4,0,0,2.1]]){
 const target=id+(sign>0?1:0)
 run('queue impulse '+[target,vx,vy,vz],{diameter:6.9,count:6},(t,b)=>{
  if(t<3.4||b.id!==target)return false
  b.vx+=vx/.0254;b.vy+=vy/.0254;b.vz+=vz/.0254
  return true
 })
}
// Explicit restarts below the opening. One small Bubble so there is no
// accidental assistance from another Bubble or the central roller.
for(const hz of [3600,7200])for(const y of [-108,108])for(const x of [-80,-20,15,62,89.5,112,154,175]){
 run('seam '+[x,y,hz],{count:1,diameter:6.9,end:2.9,dt:1/hz},(t,b)=>{
  if(t<2.4)return false
  Object.assign(b,{x:x/25.4,y:y/25.4,z:350/25.4,vx:0,vy:0,vz:2.8/.0254,wx:0,wy:0,wz:0})
  return true
 })
}
console.log(JSON.stringify(report,null,2))
assert(report.minimumTopRadialBlock>0)
assert(report.peakKeeperN>0)
assert.equal(report.incomplete.length,0)
assert.equal(report.escapes.length,0)
