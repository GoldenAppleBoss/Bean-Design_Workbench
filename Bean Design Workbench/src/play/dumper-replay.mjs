// Offline motion capture for the inspector. Simulate the same loaded chassis
// and Rapier shots as a match once, so scrubbing is instant and reversible.
import {Match,lineup} from './engine.mjs'
import DF from '../dumper-f3/motion.js'
import {loadCargo,cargoPos} from './mechanisms.mjs'
import {f3} from './dumper-f3.mjs'
import {registerF3,contactState} from './dumper-live.mjs'
import {readModel} from './pack-dumper-f3.cjs'

registerF3(readModel(process.argv[2]))

function record(m,hopperFirst){
 const b=m.bots[0],target=m.goals[0],h=b.hopper
 for(const piece of m.pieces)m.physics.remove(piece)
 m.pieces=[]
 // Take out random shot spread for a repeatable bench run.
 m.physics.normal=()=>0
 Object.assign(b,{x:-6.4,y:-1.9,a:0,deploy:1,cargo:[],load:0})
 b.a=m.aim(b,target)
 b.body.setTranslation({x:b.x,y:b.y,z:.134},true)
 b.body.setRotation({x:0,y:0,z:Math.sin(b.a/2),w:Math.cos(b.a/2)},true)
 Object.assign(h,{angle:0,front:f3.deploy,crown:f3.rim+f3.stroke,hopperFirst})
 for(const [x,y,z] of DF.load){
  loadCargo(b,true);b.load++
  Object.assign(b.cargo.at(-1).ball,{x:x*.0254,y:y*.0254,z:z*.0254})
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
  const angles=[h.angle,h.front,h.crown,b.belt,b.rearBelt,b.primer,b.rotor,b.rpm,b.roller].map(rounded)
  const surfaces=Object.fromEntries(Object.entries(b.contactAngles||{}).map(([id,a])=>[id,rounded(a)]))
  const patches=b.cargo.map(c=>c.contact?.patches.filter(p=>p[3]<2.91).map(p=>p.map(rounded))||[])
  // Freeze the actual deflection of each knot, in thousandths of an inch.
  // Reconstructing a uniform crown from the peak would separate vertically
  // adjacent balls and cords when scrubbing back through a local impact.
  const net=h.net?Array.from(h.net,z=>Math.round(z*1000)):null
  frames.push([angles,b.load,pieces,surfaces,patches,net])
  if(!b.load&&tick>=last+75&&Math.abs(b.rpm)<.05&&Math.abs(h.angle-f3.fold)<1e-6&&Math.abs(h.front-f3.stow)<1e-5)break
  if(tick>=hold&&tick<480&&b.load){
   b.goal=target;b.cool-=1/60
   m.fire(b,target,true)
  }
  if(tick===480)b.goal=null
  const before=b.load
  m.physics.tick(false);m.t=++m.ticks/60
  if(b.load<before&&b.lastShot===tick){first||=tick+1;last=tick+1}
 }
 if(!first||frames[0][1]!==f3.capacity)throw Error('Incomplete F3 hopper trial')
 return {hopperFirst,frames,hold,first,last,remaining:b.load,departed:b.tries,spilled:f3.capacity-b.load-b.tries,
  stranded:contactState(b).stats.stranded,jogs:h.jogs||0}
}
const slots=lineup('rebuilt')
slots[0].id='dumper'
function trial(hopperFirst){
 const match=new Match('rebuilt',slots)
 try{return record(match,hopperFirst)}
 finally{match.dispose()}
}
const replay=trial(true)
replay.intakeFirst=trial(false)
process.stdout.write(JSON.stringify(replay))
