import assert from 'node:assert/strict'
import {Match,lineup} from './engine.mjs'
import {seated} from './bio-pick.mjs'
const misses=[]
let total=0,min=10,max=0
for(const slot of [0,1])for(const offset of [-150,-125,-95,0,95,125,150])for(let deg=-90;deg<=90;deg+=15){
 const slots=lineup('beforecore');slots[1].level=3
 const m=new Match('beforecore',slots),b=m.bots[1]
 m.ticks=1080;m.t=15;m.human=()=>{}
 const drive=m.drive.bind(m)
 m.drive=(bot,u)=>{if(bot===b)drive(bot,u)}
 for(const other of m.bots)if(other!==b)other.body.setEnabled(false)
 if(!slot){m.supply[0]++;b.load=0;b.seedCenters=[];b.seedSides=[];b.seedYaws=[]}
 b.a=0;b.body.setRotation({x:0,y:0,z:0,w:1},true)
 const p=m.drop(b.x+4.3,b.y+offset/1000,.07366),a=-deg*Math.PI/360
 m.supply[0]--
 p.q={x:0,y:0,z:Math.sin(a),w:Math.cos(a)};p.body.setRotation(p.q,true)
 let f
 for(let tick=0;tick<160;tick++){
  m.step(b.i,{x:1,y:0,speed:1,intake:true})
  assert.equal(m.inventory(),60)
  f??=b.acquiring
  if(f&&!b.acquiring)break
 }
 total++
 if(!f||!seated(b)||b.load!==slot+1||f.fault)misses.push([offset,deg,f?.fault||b.action,p.x,b.x,b.speed,f?.initial])
 if(f){
  assert(Math.abs(f.initial.speed-b.speed)<.01)
  assert(Math.abs(f.initial.side-offset/1000)<.001)
  assert(f.passive.peakDrum>0&&f.passive.firstDrum<f.passive.firstRoller)
  assert(f.passive.firstRoller!=null&&f.entered&&!f.reverse)
  assert(f.passive.peakClosure<.020)
  if(!deg&&Math.abs(offset)>=125)assert(f.passive.wingLoad>0)
  min=Math.min(min,f.initial.speed);max=Math.max(max,f.initial.speed)
 }
 m.dispose()
}
console.log({total,min,max,misses:misses.length},misses.slice(0,1))
assert.equal(misses.length,0)
