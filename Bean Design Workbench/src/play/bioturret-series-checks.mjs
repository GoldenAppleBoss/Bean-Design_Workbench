// node bioturret-series-checks.mjs [directory] [shard] [shardCount]
// This invokes the same integrator as Four Seeds in the Inspector. Verify
// each id and velocity through the final flight, including both endpoints.
import {simulatePair} from './bioturret-review.mjs'
import {stepShot} from './bio-shot.mjs'
import {bioLayout} from './beforecore.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const out=process.argv[2],part=Number(process.argv[3]??0),size=Number(process.argv[4]??1)
assert(Number.isInteger(part)&&Number.isInteger(size)&&part>=0&&part<size&&size<=361)
if(out)fs.mkdirSync(out,{recursive:true})
const rows=[],g=bioLayout.ports[0]
for(let deg=part-180;deg<=180;deg+=size)for(const grams of [170,200]){
 const {ok,frames,status,s,flight}=simulatePair({angle:deg,kind:'series',mass:grams/1000})
 const a=g.normal-deg*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),d=2.1794709093
 const releases=s.released.map(({id,x,y,z,vx,vy,vz,yaw,exit})=>{
  // Transform the exit to a real field port, without retargeting it.
  const p={g,age:0,x:g.x+d*Math.cos(g.normal)+(x+.184)*c-y*sn,
   y:g.y+d*Math.sin(g.normal)+(x+.184)*sn+y*c,z,
   vx:vx*c-vy*sn,vy:vx*sn+vy*c,vz,rotation:yaw+a}
  let hit='flight'
  while(hit==='flight'&&p.age<1.1)hit=stepShot(p,1/600)
  return {id,x,y,z,vx,vy,vz,yaw,t:exit,hit}
 })
 let held=0,peak=0
 for(const e of s.events){
  if(e.what==='admit')held++
  if(e.what==='released')held--
  peak=Math.max(peak,held)
  assert(held>=0&&peak<=2)
 }
 const pass=ok&&held===0&&peak===2&&releases.length===4&&flight.length===4&&frames.at(-1).hits===4&&
  releases.every((p,i)=>p.id===i+1&&p.hit==='hit'&&flight[i].outcome==='hit')&&status.maxError<1e-8
 rows.push({deg,grams,pass,peak,exits:s.released.length,hitCount:frames.at(-1).hits,drift:status.maxError,
  minTieCenter:s.tieDist,maxEntryNm:s.peakEntry,maxLowerNm:s.peakLower,
  maxHeadNm:s.peakHead,maxKickerNm:s.peakKicker,maxServoNm:s.peakTorque,
  peakN:s.peakLoad,compression:s.peak,releases,end:frames.at(-1).t})
 if(!pass)console.error(deg,grams,'failed',s.lost.map(p=>p.status),s.seeds.map(p=>[p.id,p.x,p.z]),s.overload)
 if(rows.length%50===0)console.log(part,rows.length,deg)
}
if(out)fs.writeFileSync(path.join(out,'series-'+part+'.json'),JSON.stringify(rows))
assert(rows.every(r=>r.pass))
console.log(rows.length,'four-Seed runs,',rows.length*4,'Silo scores')
