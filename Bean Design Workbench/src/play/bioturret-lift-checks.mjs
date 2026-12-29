// Index-to-launch tolerance sweep. No field poses or trajectories are imposed.
import {simulatePair} from './bioturret-review.mjs'
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
import assert from 'node:assert/strict'
let recovered=0,passed=0
for(const grams of [170,200])for(const radius of [72.66,73.66,74.66])
for(const angle of [0,-180,90])for(const hoodIndex of [-4,0,4])for(const mu of [.9,1,1.1]){
 const heading=angle*Math.PI/180
 const s=createR2({mass:grams/1000,b:radius/1000,heading,hoodIndex,mu})
 const p=addSeed(s,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
 while(s.time<8&&s.seeds.length)stepR2(s,1/60,{fire:s.time>1.9,heading})
 const tries=s.events.filter(e=>e.what==='liftRetry').length
 const ok=s.released[0]===p&&p.boost&&p.entry&&!p.tieContact&&!s.overload
 assert(tries<=1&&s.peakTorque<.099061)
 if(!ok)console.error({grams,radius,angle,hoodIndex,mu,tries,z:p.z,status:p.status})
 else passed++
 recovered+=tries
}
console.log({passed,recovered})
assert.equal(passed,162)
assert(recovered>0 && recovered<162)

// A long reversal may recover the first Seed and strand the follower.
// Drive the full pickup and queue, including the two closest-spaced Seeds.
let pairs=0
for(const hoodIndex of [0,4,-4])for(const spacing of [1.68,2.48])
for(const angle of [0,-180,90,180])for(const fixed of angle===0?[false,true]:[false]){
 const {s,frames,ok}=simulatePair({b:.07466,mass:.2,angle,spacing,hoodIndex,fixed})
 assert(ok&&frames.at(-1).hits===2)
 assert.deepEqual(s.released.map(p=>p.id),[1,2])
 assert(s.events.some(e=>e.what==='liftRetry'))
 pairs++
}
console.log({oversizePairs:pairs})
