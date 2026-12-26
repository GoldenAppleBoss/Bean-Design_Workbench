import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {Match} from './engine.mjs'
import {currentBio,selectBio} from './bio-version.mjs'
import {bioFiles} from './bio-ui.mjs'
import {pivot,rail,seedPose,seated,passiveLimits} from './bio-pick.mjs'
import {launchTrack} from './bio-motion.mjs'
import {riseLanes,bendLanes,indexLanes} from './bio-channel.mjs'
import {cad,robot,chassis} from './models.mjs'
import {Box3,Vector3} from 'three'
const root=new URL(import.meta.url.includes('/Arena/')?'../WB/.sites-checkout/dist/play/':'../../dist/play/',import.meta.url)
const read=n=>fs.readFileSync(new URL(n,root))
globalThis.fetch=async url=>new Response(read(url))
for(const [file,mesh,n] of [['BeforeCore.step','beforecore',604],['BioBean-v1.step','biobean',1183]]){
 // The beforeCore source hash uses LF while the distributed field STEP uses CRLF.
 const raw=gunzipSync(read(file+'.gz'))
 const hash=createHash('sha256').update(mesh==='beforecore'?Buffer.from(raw.toString('latin1').replaceAll('\r\n','\n'),'latin1'):raw).digest('hex')
 const pack=JSON.parse(gunzipSync(read(mesh+'.bin')))
 assert.equal(pack.sourceSha256||pack.source,hash)
 assert.equal(pack.parts.length,n)
 if(mesh==='biobean'){
  assert.equal(pack.parts.filter(([joint])=>joint==='Pitch').length,190)
  assert.equal(pack.parts.filter(([joint])=>joint==='Mouth').length,99)
 }
}
const v3=JSON.parse(gunzipSync(read('biobean3.bin')))
const index=JSON.parse(read('BioBean-v3.step.json'))
assert.equal(index.sha256,v3.source)
assert.equal(v3.parts.length,992)
assert.equal(v3.solids,1683)
assert.equal(new Set(v3.parts.map(p=>p[0])).size,992)
assert(v3.parts.every(p=>v3.review[p[0]]))
assert.equal(v3.parts.filter(p=>v3.review[p[0]][2]).length,689)
assert.equal(v3.parts.filter(p=>p[1].includes('Swerve X2i')).length,4)
assert.equal(v3.parts.filter(p=>p[1].includes('Launch flex wheel')).length,18)
// One installed belt per Barn pod. No separately modeled cleats, lift keys or faux digit strokes.
for(const [name,n] of [['Barn traction loop',4],['Barn traction 30T HTD',12],['Pod cross spacer',20],['Pod locking nut',20],['Pod BHCS',20],['Lift roller silicone',1],['Cleated tread',0],['Bias pad',0],['1833 sewn digit',0]]){
 assert.equal(v3.parts.filter(p=>p[1]===name).length,n,name)
}
assert.equal(v3.parts.filter(p=>p[1].startsWith('BEAN 1833 numeral')).length,16)
assert(v3.parts.filter(p=>p[1]==='Bumper cover').every(p=>p[4]==='#1253bb'))
assert(v3.parts.filter(p=>p[5]==='6061').every(p=>p[4]==='#b8bfc4'))
assert.equal(v3.parts.filter(p=>v3.review[p[0]][0].startsWith('Custom')).length,289)
for(const track of v3.tracks){
 const length=track.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-track[i][0],z-track[i][1]),0)
 assert(Math.abs(length-550)<.02)
}
// Verify the current CAD independently of the archives. The generated
// shape metrics and occurrence table are the reference, not the viewer.
const current=JSON.parse(gunzipSync(read('biobean5.1.bin')))
const counts=JSON.parse(fs.readFileSync(new URL('../bio/v5.1/counts.json',import.meta.url)))
const metrics=JSON.parse(fs.readFileSync(new URL('../bio/v5.1/metrics.json',import.meta.url)))
assert.equal(current.source,JSON.parse(read('BioBean-v5.1.step.json')).sha256)
assert.notEqual(current.source,v3.source)
assert.equal(currentBio,5.1)
assert.equal(selectBio(3.1),3)
assert.equal(selectBio(0),5.1)
for(const file of ['BioBean-v5.1.step.json','biobean5.1.csv','biobean5.1-custom.csv'])assert(bioFiles.includes('href="'+file+'"'))
const v5=JSON.parse(gunzipSync(read('biobean5.bin')))
assert.equal(v5.source,JSON.parse(read('BioBean-v5.step.json')).sha256)
assert.notEqual(current.source,v5.source)
assert.equal(v5.parts.length,1477)
assert.equal(v5.solids,1941)
assert.equal(v5.parts.filter(p=>p[1]==='Permanent deck clamp').length,4)
assert.equal(current.parts.length,1509)
assert.equal(current.solids,1973)
const v4=JSON.parse(gunzipSync(read('biobean4.bin')))
assert.equal(v4.source,JSON.parse(read('BioBean-v4.step.json')).sha256)
assert.notEqual(current.source,v4.source)
const named=key=>current.parts.filter(x=>x[1]===key)
const clamps=named('Permanent deck clamp')
assert.equal(clamps.length,12)
assert.equal(named('Backer captive through bolt').length,16)
// The extra clamps sit farther out on the end rails to clear the side motors.
for(const sign of [-1,1])for(const [axis,cross,span] of [[3,7,177.8],[7,3,152.4]]){
 const railBolts=clamps.map(p=>p[8]).filter(p=>Math.abs(p[axis]-sign*296.6195)<.001)
 assert.deepEqual(railBolts.map(p=>p[cross]).sort((a,b)=>a-b),[-span,0,span])
 assert(railBolts.every(p=>p[11]===57.15))
}
for(const name of ['LL4 window bracket','Formed aluminum camera bridge','Rear aim camera']){
 const rows=named(name)
 assert.equal(rows.length,1,name)
 assert.equal(rows[0][6],'Pitch',name)
 if(name!=='Rear aim camera')assert.equal(rows[0][5],'6061')
}
for(const name of ['Transmission guard face','Idler guard face']){
 const [part]=named(name)
 assert.equal(part[6],'Lift')
 assert.equal(part[5],'PA6-CF')
}
assert.equal(named('LL4 through screw').length,4)
assert.equal(named('Guard threaded standoff').length,6)
const [liner]=named('Internal Seed liner')
assert.equal(liner[6],'Lift')
const numbers=JSON.parse(fs.readFileSync(new URL('../bio/v5.1/ground.json',import.meta.url)))
assert(numbers.deployed.Kicker[0]>=30&&numbers.deployed.Intake[0]>=20)
const geometry=JSON.parse(fs.readFileSync(new URL('../bio/v5.1/as-built-channel.json',import.meta.url)))
assert.deepEqual(geometry,JSON.parse(fs.readFileSync(new URL('./bio-channel.json',import.meta.url))))
assert.equal(current.parts.length,counts.occurrences)
assert.equal(current.solids,counts.solids)
assert.equal(new Set(current.parts.map(p=>p[0])).size,current.parts.length)
assert(current.parts.every(([id,,,mesh,,,,,pose,mass])=>current.review[id]&&current.mesh[mesh]&&pose.length===12&&pose.every(Number.isFinite)&&Number.isFinite(mass)))
assert.equal(current.parts.filter(p=>p[1].includes('Swerve X2i')).length,0)
for(const variant of ['MK5nA','MK5nB']){
 const parts=current.parts.filter(p=>p[1].includes(variant))
 for(const name of ['gearbox','steering fork','wheel and tread'])assert.equal(parts.filter(p=>p[1].includes(name)).length,2)
}
for(const [name,n] of [['Barn traction loop',4],['Barn traction 30T HTD',12],['Lift roller silicone',1],['Cleated tread',0],['Bias pad',0],
 ['Flared Seed guide',0],['Internal Seed liner',2],['Hopper through tie',2],['Hopper rail anchor',8],
 ['Magazine locating collar',8],['Cross pan • integral bent flanges',1],['Barn root screw',8],
 ['Barn lift lock sliding dog',2],['Barn tread lock sliding dog',2]]){
 assert.equal(current.parts.filter(p=>p[1]===name).length,n,name)
}
for(const track of current.tracks){
 const length=track.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-track[i][0],z-track[i][1]),0)
 assert(Math.abs(length-550)<.02)
}
// A saved assembly with the old symmetric belt layout must not pass a
// simulation calibrated for the staggered strips in the new throat.
for(const [name,lanes] of [['Rise belt',riseLanes],['Bend belt',bendLanes],['Upper index belt',indexLanes]]){
 const centers=current.parts.filter(row=>row[1]===name).map(row=>row[8][7]).sort((a,b)=>a-b)
 assert.deepEqual(centers,lanes,name+' lateral positions')
}
const bom=read('biobean5.1.csv').toString('utf8')
const custom=read('biobean5.1-custom.csv').toString('utf8')
assert(bom.includes('FRCDesign')&&bom.includes('MK5n')&&custom.includes('Custom'))
assert(current.parts.every(([id])=>bom.includes('-'+id+',')))
const v2=JSON.parse(gunzipSync(read('biobean2.bin')))
assert.equal(v2.source,createHash('sha256').update(gunzipSync(read('BioBean-v2.step.gz'))).digest('hex'))
assert.equal(v2.parts.length,2862)
assert.equal(new Set(v2.parts.map(p=>p[0])).size,2862)
// The upper idler is the hinge. The front Seed and Door never follow the
// rear arc. Both free flights start exactly where the driven feed ends.
const radius=([x,,z])=>Math.hypot(x-pivot[0],z-pivot[2])
for(let i=0;i<=60;i++){
 for(const u of [rail.front,rail.door])assert.deepEqual(seedPose(u,i/60),seedPose(u,0))
 for(const u of [rail.rear,rail.silo])assert(Math.abs(radius(seedPose(u,i/60))-radius(seedPose(u,0)))<1e-9)
}
for(const door of [false,true]){
 const kind=door?'door':'silo',exit=rail[kind],track=launchTrack[kind]
 const [x,,z]=seedPose(exit,door?0:1)
 assert(Math.abs(z-track[0][3]*.0254)<1e-7)
 // Park one driver on target, hold the trigger and observe both releases.
 const game=new Match('beforecore'),b=game.bots[1],drive=game.drive.bind(game)
 game.ticks=1080;game.t=15;game.human=()=>{}
 game.drive=(bot,u)=>{if(bot===b)drive(b,u)}
 for(const other of game.bots)if(other!==b)other.body.setEnabled(false)
 game.supply[b.team]--;b.load=2;b.seedCenters.push(rail.front);b.seedSides=[-.011,.010];b.seedYaws=[.035,-.027];b.scoreDoor=door
 const {p,aim,g}=game.goal(b,door,true)
 assert(Math.abs(Math.hypot(g.x-p.x,g.y-p.y)-Math.abs(x)-track.at(-1)[1]*.0254)<1e-7)
 b.x=p.x;b.y=p.y;b.a=aim
 b.body.setTranslation({x:p.x,y:p.y,z:.134},true)
 b.body.setRotation({x:0,y:0,z:Math.sin(aim/2),w:Math.cos(aim/2)},true)
 let crossed=0,strokes=0
 // Two launches, one reload, up to three pitch strokes and flight.
 const budget=2*rail.feedTime+rail.transferTime+3*rail.pitchTime+track.at(-1)[0]+.70
 for(let i=0;i<Math.ceil(60*budget);i++){
  const side=b.seedSides[door?b.load-1:0],yaw=b.seedYaws[door?b.load-1:0]
  const [s]=b.seedCenters,outgoing=b.seedCenters[door?b.load-1:0],previous=b.deploy,tries=b.tries
  game.step(b.i,{score:true})
  assert.equal(game.inventory(),60)
  assert.equal(b.mouth,0)
  if(door)assert.equal(b.deploy,0)
  else if(b.load===2)assert.equal(b.seedCenters[1],rail.front)
  if(b.deploy===1&&previous!==1)strokes++
  if(tries!==b.tries){
   assert.equal(outgoing,exit)
   assert.equal(b.deploy,door?0:1)
   const f=game.flights.at(-1)
   assert.equal(f.kind,kind)
   assert.equal(f.yaw,yaw);assert(Math.abs(Math.sin(f.rotation-(aim-yaw)))<1e-4)
   const dx=f.origin.x-p.x,dy=f.origin.y-p.y
   assert(Math.abs(dx*Math.cos(aim)+dy*Math.sin(aim)-x)<1e-4)
   assert(Math.abs(dy*Math.cos(aim)-dx*Math.sin(aim)-side)<1e-4)
  }else if(s>rail.rear&&s<rail.front){
   assert.equal(previous,0);assert.equal(b.deploy,0)
   if(!crossed){
    game.climb(b);assert(!b.engaged,'Cannot climb during transfer')
    const paused=b.seedCenters[0]
    game.updateSeeds(new Map(),true)
    assert.equal(b.seedCenters[0],paused,'Disabled transfer must hold position')
   }
   crossed++
  }
 }
 assert.equal(strokes,door?0:2)
 assert.equal(crossed,Math.round(60*rail.transferTime)-1)
 assert.equal(b.hits,2);assert.equal(b.load,0)
 game.dispose()
}
let m=new Match('beforecore',undefined,1833,[],'1')
assert.equal(m.bots[0].m.name,'BioBean v5.1')
assert(Math.abs(m.bots[0].empty-metrics.stowed.kg)<.01)
assert(Math.abs(m.bots[0].top-metrics.stowed.hi[2]*.001)<.001)
assert(Math.abs(current.parts.reduce((v,row)=>v+row[9],0)/1000-metrics.stowed.kg)<.01)
// Preserve both steering and independent rolling in batched and inspection rigs.
// The order here is the same four signed coordinates used by drive.mjs.
function checkSwerve(model){
 const pods=Array.from({length:4},(_,k)=>({angle:.18+.31*k,roll:1.05-.42*k}))
 model.tick({...m.bots[0],pods})
 model.updateMatrixWorld(true)
 for(const [k,corner] of ['Rear R','Rear L','Front R','Front L'].entries()){
  const pivot=model.getObjectByName('azimuth'+k)
  const wheel=pivot?.getObjectByName(corner+' wheel')
  assert(pivot&&wheel,corner+' missing steering or roll')
  assert.equal(pivot.rotation.z,pods[k].angle)
  assert.equal(wheel.rotation.y,pods[k].roll)
  assert(pivot.position.distanceTo(new Vector3(k>=2?.288925:-.288925,k%2?.288925:-.288925,.0508))<1e-7)
  assert(wheel.getWorldPosition(new Vector3()).distanceTo(pivot.position)<1e-7)
 }
 model.tick(m.bots[0])
}
function checkEnvelope(model){
 checkSwerve(model)
 for(const [leg,trackTravel,lift,tread] of [[1/12,.003125,1.9,1.1],[1,.8875,0,0]]){
  model.tick({...m.bots[0],leg,trackTravel})
  const theta=leg*Math.acos(1-258/218)
  for(const side of ['L','R'])for(const [family,stroke] of [['Lift',lift],['Tread',tread]]){
   const dog=model.getObjectByName(family+'Dog'+side)
   const spring=model.getObjectByName(family+'Spring'+side)
   const dz=family==='Tread'?.218*(Math.cos(theta)-1):0
   assert(dog&&spring&&Math.abs(dog.position.z-dz-stroke*.001)<1e-9)
   assert(Math.abs(spring.scale.z-(1-stroke/18))<1e-9)
   assert(Math.abs(spring.position.y-dog.position.y)<1e-9)
  }
 }
 for(const [name,pose] of Object.entries({stowed:{},pickup:{mouth:1},silo:{deploy:1},barn:{leg:1}})){
  model.tick({...m.bots[0],...pose})
  const box=new Box3().setFromObject(model,true)
  for(const [corner,key] of [[box.min,'lo'],[box.max,'hi']]){
   const delta=corner.multiplyScalar(1000).distanceTo(new Vector3(...metrics[name][key]))
   assert(delta<.1,name+' '+key+' diverged from CAD by '+delta.toFixed(4)+' mm')
  }
 }
 model.tick(m.bots[0])
}
chassis.inspect=true
for(const [version,pack] of [[2,v2],[3,v3],[4,v4],[5,v5],[5.1,current]]){
 const preview=await robot({...m.bots[0],bioRevision:version})
 assert.equal(preview.userData.bio.version,version)
 assert.equal(preview.userData.bio.occurrences,pack.parts.length)
 if(version>=5)checkEnvelope(preview)
}
chassis.inspect=false
const field=await cad('beforecore')
const body=await robot(m.bots[0])
const size=()=>new Box3().setFromObject(body,true).getSize(new Vector3())
checkEnvelope(body)
assert.equal(m.inventory(),60);assert.equal(m.pieces.length,0)
assert(m.bots.every(b=>b.load===1))
let double=false,spill=false,climb=false,returned=false
while(!m.done){
 m.step()
 assert.equal(m.inventory(),60)
 if(m.ticks%3===0){
  for(const b of m.bots){
   assert(b.load>=0&&b.load<=2&&b.seedCenters.length===b.load)
   assert(b.seedCenters.every(Number.isFinite))
   assert.equal(b.seedSides.length,b.load)
   assert(b.seedSides.every(y=>Number.isFinite(y)))
   assert.equal(b.seedYaws.length,b.load);assert(b.seedYaws.every(Number.isFinite))
   if(!b.acquiring){
    assert(b.seedSides.every(y=>Math.abs(y)<=passiveLimits.feedY))
    assert(b.seedYaws.every(a=>Math.abs(Math.atan(Math.tan(a)))<=passiveLimits.feedYaw))
   }
   double||=b.load===2
   assert(!(b.deploy>.001&&b.mouth>.001),'pitch and pickup are interlocked')
   if(b.leg>.5){assert(b.deploy===0&&b.mouth===0&&seated(b));climb=true}
  }
  spill||=m.pending.length>0;returned||=m.returns.some(v=>v>0)
  if(m.ticks%60===0){body.tick(m.bots[0]);field.tick(m);assert(Number.isFinite(size().z))}
 }
}
assert(double&&spill&&climb)
assert(m.deposits.every(n=>n>0))
assert(m.bots.every(b=>b.end===10))
assert(m.goals.every(g=>g.count<g.limit))
for(let t of [0,1]){
 assert.equal(m.bank[t],m.deposits[t]-m.returns[t])
 assert.equal(m.points[t],m.bots.filter(b=>b.team===t).reduce((s,b)=>s+b.earned,0))
}
console.log('beforeCore · '+current.solids+' v5.1 solids · 604 field color groups · full match, two-position transfer, deposit, release, climb and 60 Seeds conserved',m.points,{returned})
m.dispose()
for(let i of [0,3]){
 let preview=new Match('beforecore')
 preview.previewClimb(i)
 const mesh=await robot(preview.bots[i])
 while(!preview.done){preview.step();mesh.tick(preview.bots[i])}
 assert.equal(preview.t,6.25);assert.equal(preview.total(0)+preview.total(1),0)
 assert.equal(preview.bots[i].leg,1)
 assert(Math.abs(preview.bots[i].grade-Math.atan(.75))<1e-5)
 preview.dispose()
}
