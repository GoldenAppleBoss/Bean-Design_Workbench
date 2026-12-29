// Usage: node src/play/bioturret-checks.mjs [evidence folder]
import {simulatePair,turretReview} from './bioturret-review.mjs'
import {createR2,stepR2,addSeed} from './bioturret-physics.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const out=process.argv[2],rows=[],controls=[]
if(out)fs.mkdirSync(out,{recursive:true})
function save(name,data){if(out)fs.writeFileSync(path.join(out,name),data)}
function run(opts){
 const {s,ok,pieces,status,frames}=simulatePair({...opts,sample:true})
 if(!s.time||!Number.isFinite(s.time))throw Error('clock')
 const r={...opts,ok,hits:frames.at(-1).hits,resolved:frames.at(-1).resolved,elapsed:s.time,exits:s.released.length,peakLoad:s.peakLoad,peakDeflection:s.peak,indexNm:s.indexLoad,intakeNm:s.rollerLoad,servoNm:s.peakTorque,
 headingDrift:status.maxError,yawError:status.peakYawError,events:s.events,
 outcomes:pieces.map(p=>({id:p.id,status:p.status||p.stage,contact:p.contact,t:p.exit,x:p.x,y:p.y,z:p.z,v:[p.vx,p.vy,p.vz],speed:Math.hypot(p.vx,p.vy,p.vz)}))}
 if(!opts.kind&&out)save('heading-'+opts.angle+'.json.gz',gzipSync(JSON.stringify(frames),{level:2}))
 return r
}
for(let angle=-180;angle<=180;angle++){
 const r=run({angle});rows.push(r)
 if(angle%45===0)console.log(angle,r.exits,r.outcomes.map(p=>p.t))
}
save('pairs.json',JSON.stringify(rows))
for(const fixed of [true,false]){
 const b={m:{id:fixed?'bioturret-fixed':'bioturret'}}
 for(const r of turretReview(b).runs){
  const o={angle:105}
  const duration=r.stepsFor?.(o)??r.steps
  const total=duration.reduce((a,x)=>a+x.duration,0)
  for(let i=0;i<=Math.ceil(total*60);i++){
   const pieces=r.sample(Math.min(i/60,total),o)
   for(const p of pieces)assert(p.pos.every(Number.isFinite))
   assert([b.mouth,b.leg,b.turretYaw,b.shuttleYaw,b.flyAngle].every(Number.isFinite))
  }
  console.log(b.m.id,r.id,total.toFixed(3),r.readout?.())
 }
}
for(const opts of [{kind:'pair',fixed:true},{kind:'hold'},{kind:'stall'},{kind:'pair',servo:0},{kind:'pair',mu:.8},{kind:'pair',mu:1.2},{kind:'pair',spacing:1.68},{kind:'pair',b:.07225},{kind:'pair',offset:.018},{kind:'pair',offset:-.018},{kind:'pair',yaw:.05},{kind:'pair',dt:1/4800},{kind:'pair',dt:1/1200}]){
 const r=run({angle:90,...opts});controls.push(r);console.log(opts,r.exits,r.outcomes.map(p=>p.status))
}
save('controls.json',JSON.stringify(controls))
const pass=rows.filter(r=>r.ok)
let summary={count:rows.length,pass:pass.length,failed:rows.filter(r=>!r.ok).map(r=>r.angle)}
for(let [key,list] of Object.entries({first:pass.map(r=>r.outcomes[0].t),second:pass.map(r=>r.outcomes[1].t),speeds:pass.flatMap(r=>r.outcomes.map(p=>p.speed)),...Object.fromEntries(['peakLoad','peakDeflection','headingDrift','yawError','indexNm','intakeNm','servoNm'].map(k=>[k,pass.map(r=>r[k])]))})){
 summary[key]=[Math.min(...list),Math.max(...list)]
}
save('summary.json',JSON.stringify(summary,null,2));console.log(summary)
assert(controls[0].ok&&controls[1].exits===0&&controls[2].exits===0&&controls[3].exits===0)
assert.equal(pass.length,361)

// Preserve the original R2 matrix, including the 5 mm opening strike and
// tighter second arrival. Keep scored flights separate from mechanical exits.
const entries=[]
for(const grams of [170,200])for(const fixed of [false,true])for(const angle of fixed?[0]:[-180,-90,0,90,180]){
 for(const spacing of [1.68,2.48])for(const mm of [-18,-10,-5,0,5,10,18]){
  const {s,ok,frames}=simulatePair({fixed,angle,spacing,offset:mm/1000,mass:grams/1000})
  entries.push({grams,fixed,angle,spacing,mm,ok,order:s.released.map(p=>p.id),hits:frames.at(-1).hits})
 }
}
save('entry-checks.json',JSON.stringify(entries,null,2))
for(const grams of [170,200])assert.equal(entries.filter(e=>e.grams===grams).length,84)
for(const r of entries){
 assert(r.ok,JSON.stringify(r))
 assert.deepEqual(r.order,[1,2],JSON.stringify(r))
 assert.equal(r.hits,2,JSON.stringify(r))
}
for(const r of rows){
 assert.equal(r.resolved,2,'Unresolved at '+r.angle)
 assert.equal(r.hits,2,'Miss at '+r.angle)
}
assert.equal(controls[0].hits,2,'Fixed fallback')
for(const hoodIndex of [-4,0,4]){
 const {frames,ok}=simulatePair({angle:90,hoodIndex})
 assert(ok&&frames.at(-1).hits===2,'Hood index '+hoodIndex)
}
const slow=simulatePair({angle:0,rpm:2000})
assert(slow.ok&&slow.frames.at(-1).hits===0,'Low-speed negative control')
console.log('Two-Seed entries',entries.length,'stationary aligned Silo hits',rows.reduce((n,r)=>n+r.hits,0))

for(const grams of [170,200]){
 for(const cfg of [{servo:0},{rpm:2000}]){
  const r=simulatePair({kind:'series',angle:180,mass:grams/1000,...cfg})
  assert.equal(r.s.released.length,cfg.servo===0?0:4)
  assert.equal(r.frames.at(-1).hits,0)
 }
}
