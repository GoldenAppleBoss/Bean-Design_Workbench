// Run with node dumper-live-checks.mjs. The headless match normally runs
// the fast batch model. Bind the same assembly used by the interactive rig.
import assert from 'node:assert/strict'
import R from '@dimforge/rapier3d-compat'
import {Match} from './engine.mjs'
import {pieceKg} from './drive.mjs'
import {readModel} from './pack-dumper-f3.cjs'
import {registerF3,contactState} from './dumper-live.mjs'
import {shapeFuel} from './dumper-foam.mjs'
import {SphereGeometry} from 'three'

const assembly=readModel()
registerF3(assembly)
function fixture(){
 const m=new Match('rebuilt'),b=m.bots[0]
 for(const q of m.pieces)m.physics.remove(q)
 m.pieces=[]
 for(const a of m.bots.slice(1))a.body.setEnabled(false)
 const place=(x,y,a)=>{
  Object.assign(b,{x,y,a,vx:0,vy:0,omega:0})
  b.body.setTranslation({x,y,z:.134},true)
  b.body.setRotation({x:0,y:0,z:Math.sin(a/2),w:Math.cos(a/2)},true)
 }
 return {m,b,place}
}
{
 const {m,b,place}=fixture(),p=m.goals[0]
 m.bots=[b]
 place(p.x-118*.0254,p.y,Math.PI)
 b.goal=p
 m.physics.launch=()=>assert.fail('Synthetic release used in live F3')
 const seen=new Set()
 for(let i=0;i<220;i++){
  m.ticks++;m.t+=1/60;b.cool-=1/60
  if(b.load)m.fire(b,p,true)
  m.physics.tick(false)
  for(const f of m.flights)if(!f.age){
   assert(f.velocity.every(Number.isFinite)&&f.origin[2]>b.top+.075)
   assert(f.velocity[0]>0&&f.velocity[2]>0)
   assert(!seen.has(f));seen.add(f)
  }
 }
 const sim=contactState(b)
 assert.equal(sim.options.mass,pieceKg.fuel)
 assert.equal(b.col.shapeType(),R.ShapeType.ConvexPolyhedron)
 assert.equal(b.upper.shapeType(),R.ShapeType.TriMesh)
 assert.equal(b.roof.shapeType(),R.ShapeType.Capsule)
 assert.equal(sim.geometry.items.length,assembly.parts.length)
 assert.equal(sim.stats.shots,8)
 assert.equal(seen.size,8);assert.equal(b.load,0)
 assert(b.hits>0&&sim.stats.pairs>0&&sim.stats.contacts>0)
 console.log('118 in preload:',b.hits,'scores from',seen.size,'physical launches')
 m.dispose()
}
for(const rows of [1,7]){
 const {m,b,place}=fixture()
 place(-1.61,0,0)
 m.ticks=23*60;m.t=20;b.cargo=[];b.load=0
 for(let i=0;i<50;i++)m.step(0,{intake:true})
 const ys=rows===1?[0]:[-1.5,-.5,.5,1.5]
 for(let i=0;i<rows;i++)for(const y of ys)m.drop(b.x+.74+i*.154,b.y+y*.153,'fuel',-1)
 let flex=0
 for(let i=0;i<100;i++){
  m.step(0,{intake:true,x:1.25/b.speed})
  for(const c of b.cargo){
   assert(!c.contact.held&&c.contact.p.every(Number.isFinite))
   for(const p of c.contact.patches)flex=Math.max(flex,2.955-p[3])
  }
 }
 const sim=contactState(b)
 assert.equal(b.extension.shapeType(),R.ShapeType.ConvexPolyhedron)
 assert(flex>.15&&flex<1.6)
 assert.equal(m.pieces.length+b.load,rows*ys.length)
 assert.equal(b.inlet.handedOff,sim.stats.captured)
 if(rows===1){
  assert.equal(sim.stats.captured,1);assert(b.cargo[0].contact.bank)
 }else{
  assert(sim.options.pickup&&sim.options.carpet[0]<-45)
  assert(sim.balls.some(q=>sim.geometry.query(q.p,2.955).some(h=>h.part.id==='kicker.low.grip')))
  assert(Math.abs(sim.shafts.pickup)<35,'Dense intake no longer stalled. Recheck the torque model.')
 }
 console.log(rows*ys.length,'presented,',sim.stats.captured,'handoffs,',b.load,'in robot,',m.pieces.length,'on field, pickup',sim.shafts.pickup.toFixed(1),'rad/s')
 m.dispose()
}
const g=new SphereGeometry(.075057,24,16),a=g.attributes.position.array,rest=a.slice()
shapeFuel(g,[[0,0,-1,2.5]])
assert(Math.min(...a.filter((_,i)=>i%3===2))>=-2.5*.0254-1e-6)
shapeFuel(g,[])
assert.deepEqual(a,rest)
