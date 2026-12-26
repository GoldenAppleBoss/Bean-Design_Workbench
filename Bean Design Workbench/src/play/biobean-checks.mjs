import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {Match} from './engine.mjs'
import {pivot,rail,seedPose,seated,passiveLimits} from './bio-pick.mjs'
import {launchTrack} from './bio-motion.mjs'
import {cad,robot} from './models.mjs'
import {Box3,Vector3} from 'three'
const root=new URL(import.meta.url.includes('/Arena/')?'../WB/.sites-checkout/dist/play/':'../../dist/play/',import.meta.url)
const read=n=>fs.readFileSync(new URL(n,root))
globalThis.fetch=async url=>new Response(read(url))
for(const [file,mesh,n] of [['BeforeCore.step','beforecore',604],['BioBean-v1.step','biobean',1183]]){
 const hash=createHash('sha256').update(gunzipSync(read(file+'.gz'))).digest('hex')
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
assert.equal(v3.parts.length,1560)
assert.equal(v3.solids,2227)
assert.equal(new Set(v3.parts.map(p=>p[0])).size,1560)
assert(v3.parts.every(p=>v3.review[p[0]]))
assert.equal(v3.parts.filter(p=>v3.review[p[0]][2]).length,644)
assert.equal(v3.parts.filter(p=>p[1].includes('Swerve X2i')).length,4)
assert.equal(v3.parts.filter(p=>p[1].includes('Launch flex wheel')).length,18)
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
 for(let i=0;i<170;i++){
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
assert.equal(m.bots[0].empty,56.400986)
assert.equal(m.bots[0].top,.696495)
const field=await cad('beforecore')
const body=await robot(m.bots[0])
const size=()=>new Box3().setFromObject(body,true).getSize(new Vector3())
const checkSize=(x,y,z)=>assert(size().distanceTo(new Vector3(x,y,z))<.001,'CAD envelope in metres')
checkSize(.8662,.8662,.697273)
body.tick({...m.bots[0],mouth:1})
checkSize(1.08660,.8662,.48757)
body.tick(m.bots[0])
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
console.log('beforeCore · 2227 v3 solids · 604 field color groups · full match, two-position transfer, deposit, release, climb and 60 Seeds conserved',m.points,{returned})
m.dispose()
for(let i of [0,3]){
 let preview=new Match('beforecore')
 preview.previewClimb(i)
 const mesh=await robot(preview.bots[i])
 while(!preview.done){preview.step();mesh.tick(preview.bots[i])}
 assert.equal(preview.t,6.1);assert.equal(preview.total(0)+preview.total(1),0)
 assert.equal(preview.bots[i].leg,1)
 assert(Math.abs(preview.bots[i].grade-Math.atan(.75))<1e-5)
 preview.dispose()
}
