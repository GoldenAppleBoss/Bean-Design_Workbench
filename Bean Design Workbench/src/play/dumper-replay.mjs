// Offline motion capture for the inspector. Simulate the same loaded chassis
// and Rapier shots as a match once, so scrubbing is instant and reversible.
import {Match,lineup} from './engine.mjs'
import {cadPaths} from './paths.mjs'
import {loadCargo,cargoPos} from './mechanisms.mjs'
import {f3} from './dumper-f3.mjs'

function record(m){
 const b=m.bots[0],target=m.goals[0],h=b.hopper
 for(const piece of m.pieces)m.physics.remove(piece)
 m.pieces=[]
 // Take out random shot spread for a repeatable bench run.
 m.physics.normal=()=>0
 Object.assign(b,{x:-6.4,y:-1.9,a:0,deploy:1,cargo:[],load:0})
 b.a=m.aim(b,target)
 b.body.setTranslation({x:b.x,y:b.y,z:.134},true)
 b.body.setRotation({x:0,y:0,z:Math.sin(b.a/2),w:Math.cos(b.a/2)},true)
 Object.assign(h,{angle:0,front:f3.deploy,crown:f3.rim+f3.stroke})
 for(const [x,y,z] of cadPaths.fuel){
  loadCargo(b,true);b.load++
  Object.assign(b.cargo.at(-1).ball,{x,y,z})
 }
 const frames=[],hold=60,rounded=n=>Math.round(n*1e5)/1e5
 let first=0,last=0
 for(let tick=0;tick<=600;tick++){
  const pieces=b.cargo.map(c=>cargoPos(b,c).map(rounded))
  for(const shot of m.flights){
   if(shot.b!==b)continue
   const x=shot.x-b.x,y=shot.y-b.y,z=shot.z-.004,c=Math.cos(b.a),s=Math.sin(b.a)
   if(Math.hypot(x,y,z)<2.35)pieces.push([x*c+y*s,y*c-x*s,z].map(rounded))
  }
  const angles=[h.angle,h.front,h.crown,b.belt,b.rearBelt,b.primer,b.rotor,b.rpm].map(rounded)
  frames.push([angles,b.load,pieces])
  if(!b.load&&tick>=last+75)break
  if(tick>=hold&&b.load){
   b.goal=target;b.cool-=1/60
   m.fire(b,target,true)
  }
  const before=b.load
  m.physics.tick(false);m.t=++m.ticks/60
  if(b.load<before){first||=tick+1;last=tick+1}
 }
 if(!first||b.load||frames[0][1]!==f3.capacity)throw Error('Incomplete F3 hopper trial')
 return {frames,hold,first,last}
}
const slots=lineup('rebuilt')
slots[0].id='dumper'
const match=new Match('rebuilt',slots)
try{process.stdout.write(JSON.stringify(record(match)))}
finally{match.dispose()}
