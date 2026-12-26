import {barnTrack} from './bio-motion.mjs'
import {summitReview} from './summit-review.mjs'
// Inspection samples use the same independent joint coordinates, piece
// centerlines and climb controller as the match. Time is deterministic.
import {channels,cargoPos} from './mechanisms.mjs'
import {advanceHang} from './climbing.mjs'
import {mouth,seedPose,pickPose,seedShape,rail} from './bio-pick.mjs'
import onyx from '../crystal/motion.js'
import sounder from '../crystal/sounder/motion.js'
const clamp=x=>Math.max(0,Math.min(1,x)),s=(x,t,d)=>clamp((x-t)/d)
const smooth=x=>x*x*(3-2*x),ease=(x,t,d)=>smooth(s(x,t,d))
const step=(title,duration,note)=>({title,duration,note})
function reset(b){
 if(b.m.id==='summit'){b.gates=[0,0];b.inletGate=0}
 Object.assign(b,{indexAngle:0,meterAngle:0,trackTravel:0,deploy:0,rollerDown:0,leg:0,mouth:0,roll:0,roller:0,rollerAngle:0,flyAngle:0,belt:0,rotor:0,hang:null,feeding:null,job:null,exitPose:null,rpm:0,lift:0,sequence:0,traverse:0})
}
export function manualStudy(b,p){
 if(b.m.game==='beforecore')Object.assign(b,{mouth:p.intake/100,deploy:(p.pitch||0)/100,leg:p.leg/100,indexAngle:b.roller*.57,meterAngle:b.roller*.57,trackTravel:0,rollerAngle:b.roller,flyAngle:b.rotor})
 if(b.m.game==='crystal')Object.assign(b,{exitPose:null,job:null,rollerDown:b.deploy,roll:b.roller,sequence:p.sequence,traverse:p.traverse})
}
function heist(b){
 const id=b.m.id,panels=['captain','hybrid'].includes(id),runs=[]
 const check={id:'check',title:panels?'Panel carriage':'Drive check',steps:[
  step(panels?'Extend carriage':'Open collector',.72,'Observe the support links throughout the stroke.'),
  step(panels?'Check the wrist':'Run pickup',.72,'Check the working position and clearances at both ends.'),
  step('Return',.86,'Reverse the drives and check the travel envelope.')],
  sample(t){
   reset(b);b.deploy=ease(t,0,.72)-ease(t,1.44,.86)
   b.roller=19*(s(t,.72,.72)-s(t,1.44,.86))
   if(panels)return [{type:'panel',pos:[.76*b.deploy,0,.254+.682*b.deploy],rotation:[0,-.35*Math.sin(Math.PI*b.deploy),0]}]
   return []
  }}
 runs.push(check)
 if(id==='summit')runs.push(...summitReview(b,reset))
 else if(id!=='captain'){
  const lanes=channels({...b,type:'bubble'})
  runs.push({id:'bubble',title:'Bubble cycle',steps:[
   step('Deploy',.56,'Bring the inlet down to the carpet.'),
   step('Collect',1.06,'Watch the two lanes through the bend.'),
   step('Hold bubbles',.72,'Park the pair upstream of the shooter.'),
   step('Feed',.36,'Accelerate through the contact rollers.'),
   step('Release and reset',1.05,'Check the exit tangent, coast and fold.')],
   sample(t){
    reset(b);b.type='bubble'
    b.deploy=ease(t,0,.56)-ease(t,2.98,.77)
    b.roller=34*s(t,.56,1.06);b.belt=24*s(t,.56,1.06)+12*s(t,2.34,.36)
    b.rotor=99*s(t,1.68,1.45);b.rpm=2800*(ease(t,1.68,.62)-ease(t,2.7,.43))
    if(t>2.875)return []
    return lanes.slice(0,2).map((lane,i)=>{
     const pos=cargoPos(b,{s:lane.stage*s(t,.56,1.06)+(lane.length-lane.stage)*s(t,2.34,.36),lane:i})
     const f=Math.max(0,t-2.70)
     pos[0]+=f*5.6*Math.cos(lane.offset)*Math.cos(lane.pitch);pos[1]+=f*5.6*Math.sin(lane.offset)*Math.cos(lane.pitch);pos[2]+=f*5.6*Math.sin(lane.pitch)-4.905*f*f
     return {type:'bubble',held:t>=1.62&&t<2.7,pos}
    })
   }})
 }
 if(b.m.climb){
  const summit=id==='summit',reach=summit?2.43:1.45,clampEnd=summit?3.24:2.50
  runs.push({id:'climb',title:'Climb',steps:[
   step('Extend',reach,summit?'Unfold the pickup and raise seven stages.':'Raise the tower to the contact.'),
   step('Clamp',clampEnd-reach,'Close the shoes before transferring the load.'),
   step('Lift',summit?2.32:b.m.climb===1?1.14:1.95,'The grip stays at contact height as the chassis rises.')],
   sample(t){
    reset(b)
    const q={...b,x:b.dock.x,y:b.dock.y,a:b.dock.a,vx:0,vy:0,omega:0,end:0,engaged:t-1/60}
    advanceHang({key:'heist',demo:true},q);b.hang=q.hang;b.lift=q.lift;b.deploy=q.hang?.arm||0
    return []
   }})
 }
 return {runs,summary:b.m.name+' uses the Playground joint drives and the Hero Heist field coordinates. Capture, motor response and grip timing are estimates.'}
}
function crystals(b){
 const m=b.m.id==='sounder'?sounder:onyx
 const runs=[]
 for(const [mode,title] of [['intake','Ring pickup'],['low','L1'],['high','L2'],['slot','Center slot'],['gem','Gemstone'],['climb','Low climb'],['summit','Traversal']]){
  const len=m.length[mode];if(!len)continue
  const climb=['climb','summit'].includes(mode)
  const phases=[]
  for(let k=0;k<120;k++){
   const q=m.sample(mode,len*k/120),name=q.status||title
   if(phases.at(-1)?.title===name)phases.at(-1).duration+=len/120
   else phases.push(step(name,len/120,climb?'Follow the load transfer from the chassis to the hooks.':'Inspect the intake, linked pitch and carriage clearance.'))
  }
  runs.push({id:mode,title,steps:phases,sample(t){
   reset(b);const q=b.exitPose=m.sample(mode,Math.min(t,len))
   b.deploy=q.deploy||0;b.roller=-q.spin||0
   if(climb){b.hang={up:(q.lift||0)*.0254};return []}
   const gem=mode==='gem',p=gem?q.cone:q.ring
   if(!p)return []
   return [{type:gem?'gemstone':'crystal',pos:p.map(x=>x*.0254),rotation:[0,gem?(m===onyx?0:q.pitch):q.angle||0,0],held:mode==='intake'?t>=len*.9:Math.hypot(p[0]-q.x,p[2]-q.z)<.1}]
  }})
 }
 return {runs,summary:'The robot and piece use the same Crystal Caverns study trajectory. Hook, wrist and lift positions are design values.'}
}
function seeds(b){
 const runs=[{id:'seed',title:'Seed to Silo',steps:[
  step('Lower intake',.56,'Watch the pickup pivot clear the front rail.'),
  step('Feed Seed',mouth.rear,'Guide the Seed past the belts and split.'),
  step('Hold Seed',.60,'Retract the intake with the Seed in the rear pocket.'),
  step('Pitch up',rail.pitchTime,'Rotate the rear stage about the shared idler.'),
  step('Fire',rail.feedTime,'Check the gap as the Seed leaves the rear wheels.'),
  step('Reset',.85,'Coast the flywheels and flatten the rear stage.')],
  sample(t){
   reset(b);const k=t-.56-mouth.rear,p=k-.60-rail.pitchTime,f=Math.max(0,p-rail.feedTime)
   b.mouth=ease(t,0,.56)-ease(k,0,.56);b.roller=b.rollerAngle=112.5*mouth.rear*s(t,.56,mouth.rear);b.indexAngle=b.roller*.57;b.meterAngle=b.indexAngle+4.86*s(p,0,rail.feedTime)
   b.deploy=ease(k,.60,rail.pitchTime)-ease(f,.25,.55)
   b.flyAngle=b.rotor=124*s(k,.34,1.14);b.rpm=1750*(ease(k,.34,.65)-ease(f,0,.32))
   if(f>.17)return []
   const pos=k<0?pickPose({age:Math.max(0,t-.56),j:0,side:0,forward:mouth.face,z:.07366}):seedPose(rail.rear+(rail.silo-rail.rear)*s(p,0,rail.feedTime),b.deploy)
   const [angle,scale]=seedShape(pos[0],b.deploy,pos[2])
   pos[0]-=f*5.6;pos[2]+=f*4.22-4.905*f*f
   return [{pos,type:'seed',scale:[1,1,f?1:scale],rotation:[0,angle,0],held:k>=0&&!f}]
  }},{id:'pair',title:'Two Seed pickup',steps:[
    step('Deploy',.56,'Lower the light cartridge clear of the frame.'),
    step('Rear pocket',mouth.rear,'Drive both intervals to the rear beam.'),
    step('Queue',.32,'Hold the first Seed on the tilted belt centerline.'),
    step('Front pocket',mouth.front,'Brake the rear meter while feeding the forward seat.'),
    step('Fold',.77,'Both Seeds stay inboard during recovery.')],
   sample(t){
    reset(b)
    const u=t-.56,v=u-mouth.rear-.32
    b.mouth=ease(t,0,.56)-ease(v,mouth.front,.56)
    b.roller=b.rollerAngle=112.5*(s(u,0,mouth.rear)*mouth.rear+s(v,0,mouth.front)*mouth.front)
    b.indexAngle=b.roller*.57;b.meterAngle=64*mouth.rear*s(u,0,mouth.rear)
    return [u,v].flatMap((age,j)=>{
     if(age<-.25)return []
     const duration=j?mouth.front:mouth.rear,held=age>=duration
     const pos=held?seedPose(j?rail.front:rail.rear,0):pickPose({age:Math.max(0,age),j,side:0,forward:mouth.face,z:.07366})
     if(age<0)pos[0]-=age
     return [egg(pos,held)]
    })
  }},{id:'door',title:'Barn Door',steps:[step('Front seat',.32,'Keep the rear drive stationary.'),step('Reverse',.16,'Run the front belts toward the door.'),step('Clear',.55,'Release through the fixed lip.'),step('Reload',.79,'Transfer the remaining Seed to the front.')],
   sample(t){
    reset(b);const v=s(t,.32,.16),f=Math.max(0,t-.48),u=s(t,1.03,.20)
    b.indexAngle=-4.11*v-7.57*u;b.meterAngle=-7.57*u
    const p=seedPose(rail.front+(rail.door-rail.front)*v,0)
    p[0]+=f*1.84;p[2]=Math.max(.07366,p[2]-.1*f-4.905*f*f)
    const list=[egg(seedPose(rail.rear+(rail.front-rail.rear)*u,0),true)]
    if(f<.59)list.push(egg(p,!f,f>0))
    return list
  }},{id:'climb',title:'Barn ascent',steps:[step('Deploy',1.24,'Set both parallel arms and take up chassis weight.'),step('Approach',.66,'Creep toward the ramp toe.'),step('Bridge',2.7,'Transfer from the floor onto the slope.'),step('Ascend',1.0,'Advance all four tracks on the incline.'),step('Hold',.50,'Inspect the final pitch and brake position.')],
   sample(t){
    reset(b);const [,x,z,pitch,leg]=barnTrack[Math.min(barnTrack.length-1,Math.round(t*100))]
    b.leg=leg;b.trackTravel=(433-x)*.001
    b.hang={up:z*.001,forward:-b.trackTravel,pitch:pitch*Math.PI/180,barn:true};return []
   }}]
 function egg(pos,held,free=false){
  const [angle,scale]=seedShape(pos[0],0,pos[2])
  return {pos,type:'seed',scale:[1,1,free?1:scale],rotation:[0,angle,0],held}
 }
 return {runs,summary:'Two independently metered seats. Review the assumed 147 mm Seed, the 4° to 37° pitch stroke and the nominal 6.10 s Barn route. All timings are simulated.'}
}
export const studyReview=b=>b.m.game==='crystal'?crystals(b):b.m.game==='beforecore'?seeds(b):b.m.game==='heist'?heist(b):null
