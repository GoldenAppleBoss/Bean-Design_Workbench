// Reconstruct finite panel reactions from each preceding raw ball state.
// Drive states and body accelerations come from the application solver.
// Contact reconstruction, axial force sums and crossing counts are separate.
'use strict'
const fs = require('node:fs'), crypto = require('node:crypto')
const model = JSON.parse(fs.readFileSync(process.argv[2]))
const test = JSON.parse(fs.readFileSync(0))
const derive = require('../drive-load.cjs')
require('../transport.js')
const report = {sources:{}, open:[], trials:{}}
for(const f of ['drive-load.cjs','hopper.cjs','transport.js']){
  report.sources[f] = crypto.createHash('sha256').update(fs.readFileSync(require.resolve('../'+f))).digest('hex')
}
const check = (condition, why) => { if(!condition) report.open.push(why) }
const nearest = (x,min,max) => Math.max(min,Math.min(max,x))
function run(id,box,options={}){
  const m = structuredClone(model)
  const p = m.parts.find(q=>q.id==='H-roof')
  const xyz = [0,1,2]
  for(const i of xyz){
    const center = (box[i]+box[i+3])/2
    if(p.cg)p.cg[i] += center-p.center[i]
    p.center[i] = center
    p.size[i] = box[i+3]-box[i]
  }
  const deployment = derive(m)
  const [gx,gz,width] = deployment.contact.target
  const radius = .5*(options.diameter||7)
  const before = [], captured = new Set(), released = new Set(), goals = new Set()
  let depthError=0, forceError=0, contacts=0, predicted=0, maxForce=0, peakDepth=0, impulse=0
  const bounds = box.map(v=>v/25.4)
  for(const i of xyz)for(const side of [0,1]){
    const delta = bounds[i+side*3]-deployment.contact.roof[2*i+side]
    check(Math.abs(delta)<1e-5,id+' box and simulation disagree')
  }
  function trace(step,time,b){
    const old = before[b.id]
    if(old){
      const P=[old.x,old.y,old.z], Q=[old.vx,old.vy,old.vz]
      let expected=0, deflection=0
      const v = xyz.map(i=>P[i]-nearest(P[i],bounds[i],bounds[i+3]))
      const d = Math.hypot(...v)
      if(d<radius && d>1e-7){
        const vn = xyz.reduce((sum,i)=>sum+v[i]*Q[i],0)/d
        deflection = (radius-d)*25.4
        expected = Math.max(0,7.9*deflection-29*.0254*vn)
        if(expected>.001)predicted++
      }
      const found=b.contacts.filter(row=>row[0]==='roof')
      const actual=found[0]?.[1]??0
      if(found.length){
        check(found.length===1,id+' repeated sheet contact')
        depthError=Math.max(depthError,Math.abs(deflection-found[0][2]))
        peakDepth=Math.max(peakDepth,deflection)
        maxForce=Math.max(maxForce,actual)
        impulse+=actual*(options.dt||1/1800)
        contacts++
      }
      forceError=Math.max(forceError,Math.abs(actual-expected))
      if(old.x>=8.62 && b.x<8.62 && Math.abs(b.y)<5.1 && b.z>12 && b.z<15.5)captured.add(b.id)
      if(old.x>=-13.18 && b.x< -13.18 && b.z>14 && b.vx<0 && captured.has(b.id))released.add(b.id)
      if(old.x>gx && b.x<=gx && released.has(b.id)){
        const u=(gx-old.x)/(b.x-old.x)
        if(Math.max(Math.abs(old.y+u*(b.y-old.y)),Math.abs(old.z+u*(b.z-old.z)-gz))<=width-radius)goals.add(b.id)
      }
    }
    before[b.id]={x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz}
  }
  const result=LowFeed.run({deployment,trace,...options})
  const stats=result.metrics
  const row=report.trials[id]={diameter_in:radius*2,offset_in:options.offset??0,samples:contacts,predicted,peak_N:maxForce,compression_mm:peakDepth,
    normal_impulse_Ns:impulse,max_error_N:forceError,max_error_mm:depthError,captured:captured.size,
    exits:released.size,crossings:goals.size,seconds:stats.duration}
  check(stats.hits===goals.size && stats.exits===released.size && stats.taken===captured.size,id+' crossing reconstruction')
  check(forceError<.002 && depthError<.002,id+' panel contact mismatch')
  return row
}
const a=run('nominal',test.bounds)
const b=run('unchanged_STEP',test.control_bounds)
const low=run('drop_19_mm',test.lowered_bounds)
const bigger=run('diameter_7_1',test.bounds,{diameter:7.1})
for (const offset of [-.75,-.50,.50,.75]) {
  run(`diameter_7_1_offset_${offset}`,test.bounds,{diameter:7.1,offset})
}
const fine=run('half_step',test.bounds,{dt:1/3600})
const parked=run('retained',test.bounds,{mode:'retain',end:6})
check(a.crossings===6 && fine.crossings===6 && Math.abs(a.seconds-fine.seconds)<.05,'nominal convergence')
check(parked.captured===6 && parked.exits===0,'retention')
check(Math.abs(a.peak_N-b.peak_N)<.01 && a.crossings===b.crossings,'control round trip')
check(low.peak_N>Math.max(a.peak_N,b.peak_N)+10 && low.normal_impulse_Ns>a.normal_impulse_Ns,'lowered panel sensitivity')
check(bigger.peak_N>a.peak_N+.01,'piece size sensitivity')
process.stdout.write(JSON.stringify(report))
