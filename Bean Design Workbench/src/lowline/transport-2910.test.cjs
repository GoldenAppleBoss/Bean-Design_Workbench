// node src/lowline/transport-2910.test.cjs [--sweep]
// The separate transport.test.cjs covers the archived Summit H intake.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {gunzipSync}=require('node:zlib')
const path=require('node:path')
const dist=path.resolve(__dirname,'../../dist')
const model=JSON.parse(readFileSync(path.join(dist,'assets/lowline/summit-h.json')))
const intake=JSON.parse(gunzipSync(readFileSync(path.join(dist,'play/2910/lowline.bin'))))
const paths=JSON.parse(readFileSync(path.join(__dirname,'../play/summit-entry.json')))
require('./transport-2910.js')
const climb=require('./climb.js')
const {deployment}=model,{mass}=intake
const fold=LowFeed.mounted(deployment)
const near=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
near(fold.kg,mass.fold[0])
near(fold.table.at(-1)[0],mass.fold[3])
near(fold.contact.foldPivot[0]*25.4,intake.J[0])
near(fold.contact.foldPivot[1]*25.4,intake.J[1])
for(const [id,row] of [['nose',0],['toe',1],['mid',2],['capture',5]]){
 const [x,z]=fold.contact[id]
 near(x*25.4,intake.poses[0][row][0],1e-5)
 near(z*25.4,intake.poses[0][row][1],1e-5)
}
assert.equal(intake.poses.length,201)
assert.equal(intake.parts.length,388)
const removed=new Set(mass.removed)
const parts=model.parts.filter(p=>!removed.has(p.id)).map(p=>{
 const delta=mass.shifted.find(s=>s.id===p.id)
 if(!delta)return p
 const [x,y,z]=p.work_center||p.center
 return {...p,work_center:[x+delta.shift,y,z]}
}).concat(mass.added)
near(climb.masses(parts).kg,mass.installedKg)
for(const level of ['high','medium']){
 // Bare installed model. The browser also installs the sponsor kit.
 const {metrics}=climb.run({level,parts,deployment:fold})
 assert(metrics.success,level+' '+metrics.outcome)
}
function test(options){
 const result=LowFeed.run({deployment,...options})
 assert.equal(result.options.dt,options.dt??1/7200)
 assert(result.frames.every(f=>[...f.guidePhi,...f.guideA,...f.guideNm,f.volts].every(Number.isFinite)))
 return result
}
for(const count of [1,2,3,4,5,6]){
 const {metrics:m,frames}=test({count})
 assert.equal(m.taken,count)
 assert.equal(m.exits,count)
 assert.equal(m.hits,count)
 assert(m.deployedAt<m.firstRollerAt)
 assert(m.peakGuideA>0&&m.peakGuideNm>0&&m.peakGuideErrorDeg<2)
 assert(frames.some(f=>Math.abs(f.q[0])>.1&&Math.abs(f.q[7])>.1))
 const held=test({count,mode:'retain',fps:120})
 assert.equal(held.metrics.taken,count)
 assert.equal(held.metrics.exits,0)
 const balls=held.frames.at(-1).balls
 assert.equal(balls.length,count)
 assert(balls.every(b=>!b.done&&b.x<8.62&&Math.abs(b.y)<5.1&&b.z>12&&b.z<15.5))
 if(count===2)for(const lane of [0,1]){
  const rows=[]
  for(const frame of held.frames){
   const {x,y,z}=frame.balls[lane]
   if(x*.0254<.21844)break
   if(x*.0254<=.72925)rows.push([x*.0254,y*.0254,z*.0254])
  }
  assert.equal(rows.length,paths[lane].length)
  rows.forEach((r,i)=>r.forEach((v,k)=>near(v,paths[lane][i][k])))
 }
}
for(const count of [1,6]){
 const normal=test({count,stowAt:3})
 assert(normal.metrics.stowedAt&&!normal.metrics.guideFault)
 for(const frame of normal.frames)if(frame.folding&&frame.arm<.345)
  assert(frame.guidePhi.every(phi=>Math.abs(phi*180/Math.PI-56)<.5))
 const jammed=test({count,stowAt:3,fault:'guide'})
 assert.equal(jammed.metrics.guideFault,'right')
 assert(jammed.frames.at(-1).arm>.7&&!jammed.metrics.stowedAt)
}
for(const fault of ['intake','sensor','launcher']){
 const {metrics:m}=test({fault})
 assert.equal(m.exits,0,fault+' should inhibit discharge')
}
// A five-ball queue missed its first two releases at all four resolutions.
// Hold the controls and initial states constant across integration rates.
for(const hz of [1800,3600,7200,14400]){
 const {metrics:m}=test({count:5,dt:1/hz})
 assert.equal(m.hits,5,'Odd queue at '+hz+' Hz')
}
// At coarse resolution this ball recirculated around the divider for
// about 2 s after release. Compare timing at the two finer step sizes.
const oblique=dt=>test({count:1,targetY:-27,tangent:Math.tan(-Math.PI/6),drive:2.1*Math.cos(-Math.PI/6),dt}).metrics
const reference=oblique(1/14400),working=oblique(1/7200)
assert.equal(working.hits,1);assert.equal(reference.hits,1)
assert(Math.abs(working.duration-reference.duration)<.1)
if(process.argv.includes('--sweep')){
 const sets=[
  [[-160,-130,-108,-81,-54,-27,0,8.128,27,54,81,108,130,160],[-45,-30,-22.5,-15,-7.5,0,7.5,15,22.5,30,45]],
  [[-145,-119,-94.5,-67.5,-40.5,-13.5,4.064,17.564,40.5,67.5,94.5,119,145],[-37.5,-26.25,-18.75,-11.25,-3.75,3.75,11.25,18.75,26.25,37.5]]
 ]
 let n=0
 for(const [offsets,angles] of sets)for(const targetY of offsets)for(const angle of angles){
  const a=angle*Math.PI/180
  for(const hz of [1800,3600,7200]){
   const {metrics:m}=test({count:1,targetY,tangent:Math.tan(a),drive:2.1*Math.cos(a),dt:1/hz})
   assert(m.hits===1&&m.exits===1,targetY+' mm at '+angle+' degrees, '+hz+' Hz')
  }
  n++
 }
 assert.equal(n,284)
}
