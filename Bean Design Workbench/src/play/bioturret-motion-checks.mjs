// node src/play/bioturret-motion-checks.mjs <fresh folder> [worker count]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {motionModes,simulateMotion} from './bioturret-motion.mjs'
import {reviewMotion,aggregateMotion} from './bioturret-motion-review.mjs'
import {trackShot,calibration} from './bioturret-aim.mjs'
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
const {abs,min,hypot}=Math
function checks(){
 for(const mass of [.17,.2]){
  for(const rpm of [2100,2350,2600,2750,2800,2850,3000]){
   const r=createR2({mass,rpm})
   addSeed(r,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
   while(!r.released.length&&r.time<4)stepR2(r,1/60,{fire:r.time>1.9})
   const p=r.released[0],j=mass===.17?1:6,k=calibration(rpm)
   assert(p&&abs(p.vx+k[j])<.01&&abs(p.vz-k[j+1])<.01)
   assert(abs(p.exit-r.events.find(e=>e.what==='fire').t-k[j+2])<.001)
  }
  assert.equal(simulateMotion({mass,disabled:true,sample:false}).releases.length,0)
 }
 const r={state:'aim',time:3,seeds:[{}],turretYaw:0,shuttleYaw:0,rate:0,headRate:0,rpm:2150}
 const b={x:1.85,y:0,a:0,vx:.1,vy:0,omega:0},g={x:0,y:0,z:1.4478,normal:0}
 for(const fault of [{age:.12},{omega:.2},{ax:2},{vy:4},{x:NaN},{disabled:true},{x:12}]){
  const tracker={}
  assert(!trackShot(tracker,r,b,g).fire&&tracker.plan)
  assert(!trackShot(tracker,r,{...b,...fault},g).fire&&!tracker.plan)
 }
}
function lane(angle,grams,mode){
 const trial=simulateMotion({angle,mode,mass:grams/1000,sample:false})
 const {s,hits,g,releases:[f],committed:k}=trial
 const id=[angle,grams,mode].join(' ')
 assert(f&&f.q.entry&&f.q.boost&&!f.q.tieContact&&k&&!s.overload&&!s.lost.length&&!s.collision&&s.peak<.035,id+' no clean release')
 const fire=s.events.find(e=>e.what==='fire')
 assert(abs(fire.heading-fire.shuttle)<Math.PI/720&&abs(fire.heading)<=Math.PI+1e-6,id)
 const speed=hypot(f.b.vx,f.b.vy)
 assert(speed>=.74&&s.released.length===1,id)
 const assisted=mode!=='unassisted'
 const audit=reviewMotion({b:f.b,q:f.q,f,g,grams,perturb:assisted})
 assert.equal(hits,Number(assisted),id)
 assert.equal(audit.clear,assisted,id)
 if(assisted){
  assert(audit.shiftMiss&&audit.margin>.025&&audit.scaledRotating>0&&audit.rotating>0,id)
  assert(Object.values(audit.perturbations).every(m=>m>0),id)
 }
 return {angle,grams,mode,speed,rpm:k.rpm,heading:fire.heading,lead:k.lead,feed:k.t,release:f.t,
  x:f.x,y:f.y,z:f.z,vx:f.vx,vy:f.vy,vz:f.vz,rotation:f.rotation,omega:f.omega,hits,margin:audit.margin,
  leastPerturbed:assisted?min(...Object.values(audit.perturbations)):null,audit}
}
if(!isMainThread){
 const {index,n}=workerData
 for(let angle=index-180;angle<=180;angle+=n){
  const block=[]
  for(const grams of [170,200])for(const mode of motionModes)block.push(lane(angle,grams,mode))
  parentPort.postMessage(block)
 }
}else{
 const dest=process.argv[2],n=Number(process.argv[3]||4)
 assert(dest&&Number.isInteger(n)&&n>=1&&n<=32)
 fs.mkdirSync(dest,{recursive:true})
 checks()
 const rows=[]
 await Promise.all(Array.from({length:n},(_,index)=>new Promise((resolve,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:{index,n}})
  worker.on('message',block=>{rows.push(...block);if(rows.length%420===0)console.log(rows.length,'runs')})
  worker.on('error',reject)
  worker.on('exit',code=>code?reject(new Error('Worker '+index+' exited '+code)):resolve())
 })))
 rows.sort((a,b)=>a.angle-b.angle||a.grams-b.grams||a.mode.localeCompare(b.mode))
 assert.equal(rows.length,361*2*motionModes.length)
 const assisted=rows.filter(r=>r.mode!=='unassisted')
 const report=aggregateMotion(assisted.map(r=>r.audit))
 const headers=Object.keys(rows[0]).filter(k=>k!=='audit')
 const lines=rows.map(r=>headers.map(k=>typeof r[k]==='number'?+r[k].toFixed(7):r[k]).join(','))
 fs.writeFileSync(path.join(dest,'bioturret-motion.csv'),[headers.join(','),...lines,''].join('\n'))
 fs.writeFileSync(path.join(dest,'audit.json'),JSON.stringify(report,null,2))
 console.log('Assisted',report.hits,'/',assisted.length,'control misses',rows.length-assisted.length,'bounds',report.margin)
}
