// Live drive qualification. Only initial poses and preloads are staged.
// Rapier moves the chassis under ordinary player commands across the field.
import assert from 'node:assert/strict'
import {Match,lineup} from './engine.mjs'
import {reviewMotion} from './bioturret-motion-review.mjs'
export function lane({x=1.74,y=-3.0,u=0,v=1.5,side=1,blue=0,ang=0,warm=180,debug=false,disturb=0}={}){
 const roster=lineup('beforecore'),i=blue?3:0
 roster[i].id='bioturret'
 const m=new Match('beforecore',roster,1833,[],1),b=m.bots[i]
 try{
 m.ticks=1080;m.t=15;m.human=()=>{}
 const drive=m.drive.bind(m);m.drive=(bot,u)=>{if(bot===b)drive(bot,u)}
 for(const o of m.bots)if(o!==b)o.body.setEnabled(false)
 for(const p of m.pieces){m.physics.remove(p);m.supply[0]++}
 m.pieces=[]
 const g=m.goals.find(p=>p.team===b.team&&p.side===side)
 const c=Math.cos(g.normal),s=Math.sin(g.normal),a=g.normal+ang
 b.x=g.x+c*x-s*y+.184*Math.cos(a);b.y=g.y+s*x+c*y+.184*Math.sin(a);b.a=a
 b.body.setTranslation({x:b.x,y:b.y,z:.134},true)
 b.body.setRotation({x:0,y:0,z:Math.sin(a/2),w:Math.cos(a/2)},true)
 if(debug)console.log('start',b.x,b.y,b.a,g.x,g.y)
 let last='',disturbed=false
 for(let frame=-warm;frame<360;frame++){
  const reverse=disturb&&b.r2.state==='fire'
  if(reverse)disturbed=true
  const f=reverse?-1:1
  m.step(i,frame<0?{}:{x:f*(c*u-s*v)/b.speed,y:f*(s*u+c*v)/b.speed,score:true})
  if(debug&&frame>=0&&(frame%15===0||last!==b.action.split(' · ')[0]))console.log(frame,b.action,...[b.x,b.y,b.vx,b.vy,b.a,b.r2.turretYaw,b.r2.rpm].map(k=>k.toFixed(2)),b.r2.state)
  last=b.action.split(' · ')[0]
  if(b.tries&&!m.flights.length)break
 }
 const q=b.r2LastShot
 return {hit:b.hits,miss:b.misses,speed:q&&Math.hypot(q.origin.vx,q.origin.vy),assisted:q?.assisted,aim:q?.g===g,margin:q&&reviewMotion({b:q.origin,q:q.q,f:q.f,g:q.g,grams:170}).margin,disturbed,lost:b.r2.lost.length,held:b.load,action:b.action,total:m.inventory()}
 }finally{m.dispose()}
}
const cases=[{x:1.68,y:-3.75,v:2},{x:1.68,y:2.9,v:-1.5},{x:1.65,y:-2.4,v:1},
 {x:3.94,y:0,v:0,u:-1.2},{x:1,y:0,v:0,u:.75},{x:3,y:-2.9,v:1.3,u:-.65}]
const results=[]
for(const side of [-1,1])for(const blue of [0,1]){
 for(const cfg of cases){
  const r=lane({...cfg,side,blue})
  assert(r.total===60&&r.aim&&r.assisted&&r.hit===1&&r.miss===0,r.action)
  assert(r.margin>0&&Math.abs(r.speed-Math.hypot(cfg.v,cfg.u||0))<.03)
  results.push({side,blue,...cfg,...r})
 }
}
console.log(results.length,'live moving hits with minimum bore clearance (mm)',1000*Math.min(...results.map(r=>r.margin)))
const disturbed=lane({x:1.7,y:-3,v:1.5,disturb:1})
assert(disturbed.assisted&&disturbed.miss===1&&disturbed.disturbed&&disturbed.total===60)
console.log('Reversing after feed committed gave a real miss.')
// With a Seed aboard, speeding up and braking both follow the 2.5 m/s² limit.
{
 const slots=lineup('beforecore');slots[0].id='bioturret'
 const m=new Match('beforecore',slots,1833,[],1),b=m.bots[0]
 try{
  m.ticks=1500;m.t=22
  for(const o of m.bots.slice(1))o.body.setEnabled(false)
  for(let i=0;i<b.body.numColliders();i++)b.body.collider(i).setCollisionGroups(0)
  for(const p of m.pieces.splice(0))m.physics.remove(p)
  b.a=0;b.body.setRotation({x:0,y:0,z:0,w:1},true)
  const speeds=[]
  for(let i=0;i<120;i++){
   m.drive(b,i<70?{x:1,y:0}:{x:0,y:0});m.physics.tick(false);m.ticks++;m.t+=1/60
   speeds.push(b.vx)
  }
  const up=(speeds[60]-speeds[15])/.75,down=(speeds[75]-speeds[105])/.5
  assert(b.load===1&&Math.abs(up-2.5)<.1&&Math.abs(down-2.5)<.1,'loaded ramp '+[b.load,up,down])
  console.log('Loaded ramp',up.toFixed(2),'up and',down.toFixed(2),'m/s² down')
 }finally{m.dispose()}
}
