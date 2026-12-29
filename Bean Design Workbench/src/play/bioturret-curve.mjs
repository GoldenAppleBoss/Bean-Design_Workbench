// Regenerate only from the installed contact geometry and motor limits.
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
import G from './bioturret-contact.json' with {type:'json'}
import fs from 'node:fs'
import assert from 'node:assert/strict'
export function bench(mass,rpm,booster=G.booster,heading=0,hoodIndex=0){
 const s=createR2({mass,rpm,booster,heading,hoodIndex})
 addSeed(s,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
 while(!s.released.length&&!s.lost.length&&s.time<5)stepR2(s,1/60,{fire:s.time>1.9})
 const p=s.released[0],fire=s.events.find(e=>e.what==='fire')
 assert(p&&fire&&!s.overload&&s.peak<.035&&(!booster||p.boost&&p.entry&&!p.tieContact))
 const h=Math.hypot(p.vx,p.vy)
 return {tie:s.tieDist,h,w:p.vz,delay:p.exit+p.interval-fire.t,speed:Math.hypot(h,p.vz),rpm:s.rpm,torque:s.peakLower||0,peak:s.peak,p}
}
if(process.argv[1]?.endsWith('bioturret-curve.mjs')){
 const curves={}
 for(const hood of [0,-4,4]){
 const rows=curves[hood]=[]
 for(let rpm=1600;rpm<=3000;rpm+=10){
  const row=[rpm]
  for(const mass of [.17,.20]){
   const {h,w,delay,speed,torque,p,tie}=bench(mass,rpm,G.booster,0,hood)
   row.push(h,w,delay,G.pivot-p.x,p.z)
   if(rpm===2750&&hood===0){
    const old=bench(mass,rpm,null)
    console.log({mass,rpm,previous:old.speed,boost:speed,torque,tie})
    assert(speed>old.speed*1.10)
   }
  }
  rows.push(row.map(x=>Number(x.toFixed(6))))
 }
 }
 fs.writeFileSync(new URL('./bioturret-curve.json',import.meta.url),JSON.stringify(curves)+'\n')
}
