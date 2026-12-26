// BioBean v1 Rev G. SI. Shared capture curve with the CAD viewer.
import {approach,contact,diameter,height,leadRoller,section,railContact,stationAt} from './bio-channel.mjs'
import {passiveLimits,stepPassive} from './passive.mjs'
export {approach,passiveLimits}
export const mouth={
 // Stroke time and the three pickup milestones in seconds.
 time:.56,over:.320,rear:.615,front:.485,
 // The carpet approach and the older curved feed have separate bounds.
 face:.680,back:.574,ceiling:.084,roll:5*Math.PI/180,
 // Lead roller center and radius.
 x:leadRoller[0]/1000,z:leadRoller[1]/1000,radius:.024199,
 // Sweep clearance, approach setpoint, lateral guard, stroke, approach and tread speeds.
 clear:.905,wait:.960,span:.427,guard:.72,speed:1,tread:2.25,transport:1.50,
}
// The 370 mm flare accepts a different center offset for an end-on
// Seed than for a broadside one. Use the same projected ellipsoid as
// the side contacts. Once inside, those actual contacts determine drift.
export const opening=yaw=>.185-Math.hypot(.127*Math.cos(yaw),.07366*Math.sin(yaw))
export const feedRPM=Math.round(mouth.tread*30/(Math.PI*mouth.radius))
// Coordinates along the 4° feed path. Rear hardware and its Seed rotate
// about the last upper idler. The front pocket and Door remain fixed.
export const pivot=[-.02374200471,0,.37384179139],stroke=33*Math.PI/180
export const rail={rear:-.105,front:.160,door:.304,silo:-.275,pitchTime:.45,transferTime:.20,feedTime:.16}
export const slot=j=>j?rail.front:rail.rear
export const seated=b=>!b.acquiring&&b.seedCenters.length===b.load&&b.seedCenters.every((s,j)=>s===slot(j))
export const pickTime=j=>j===0?mouth.rear:mouth.front
const {hypot,cos,sin,min,max,abs,atan2}=Math
const bound=(v,l,h)=>min(h,max(l,v)),mix=(a,b,t)=>a+t*(b-a)
export const travel=(v,to,step)=>abs(v-to)<=step+1e-9?to:v+Math.sign(to-v)*step
// Use the same triangular velocity profile as the CAD motion study.
// Keep b.mouth in physical travel units so the mesh and inertia stay aligned.
const strokeTime=f=>f<.5?Math.sqrt(f/2):1-Math.sqrt((1-f)/2)
export function moveMouth(f,to,dt){
 const t=travel(strokeTime(f),to,dt/mouth.time)
 return t<.5?2*t*t:1-2*(1-t)**2
}
export function seedPose(s,deploy,side=0){
 const a=4*Math.PI/180,x=-.001+s*cos(a),z=.269-s*sin(a)
 if(s>=0||!deploy)return [x,side,z]
 const [px,,pz]=pivot,t=stroke*deploy,dx=x-px,dz=z-pz
 return [px+dx*cos(t)+dz*sin(t),side,pz+dz*cos(t)-dx*sin(t)]
}
// Stop at each pocket, including when a shot is cancelled or reversed.
export function advanceSeed(b,j,dt){
 const {rear,front,door,silo,transferTime,feedTime}=rail
 const s=b.seedCenters[j],feed=b.indexing?.j===j?b.indexing:null
 const exit=feed?(feed.door?door:silo):slot(j)
 if(exit===silo||s<rear){
  if(b.deploy!==1)return s
  return travel(s,exit===silo?silo:rear,(rear-silo)*dt/feedTime)
 }
 if(b.deploy!==0)return s
 if(s>front||s===front&&exit===door)return travel(s,exit===door?door:front,(door-front)*dt/feedTime)
 const next=travel(s,exit===door?front:exit,(front-rear)*dt/transferTime)
 // Check the split again between shots and on a cancelled transfer.
 if(s!==next&&Math.max(s,next)>-.030&&Math.min(s,next)<.042){
  let at=s
  while(at!==next){
   at=travel(at,next,.001)
   const {above,below,pinch}=railContact(at*1000)
   if(above<=0||below<=0||pinch>20)return s
  }
 }
 return next
}
// CAD contact stations in millimetres and seconds. Interpolate between
// adjacent stations, entering the curve at the measured X on a late pickup.
const feed=[[mouth.face*1000,0],[leadRoller[0],.0363],[585,.0683],[520,.1421],[470,.1993],[390,.2571],[345,.2896],[approach.at(-1)[0],mouth.over]]
function feedAge(forward){
 let i=1
 while(i<feed.length-1&&feed[i][0]>forward)i++
 const [x,t]=feed[i-1],[y,s]=feed[i]
 return mix(t,s,(forward-x)/(y-x))
}
function feedX(forward,u){
 let i=1
 const age=mix(feedAge(forward),mouth.over,u)
 while(i<feed.length-1&&feed[i][1]<age)i++
 const a=feed[i-1],b=feed[i]
 return mix(a[0],b[0],(age-a[1])/(b[1]-a[1]))
}
// Include the variable gap between the fixed belts, through the pitch
// split and into the 136 mm rear stage. The launch wheel gap is 130 mm.
export function seedShape(x,deploy,z){
 if(x>.30226)return section(x*1000,z==null?undefined:z*1000)
 const s=stationAt(1000*x)
 // At rest the rear pocket is still on the horizontal-transfer contact model.
 if(s>=-30||(!deploy&&s>=1000*rail.rear-1e-6))return [4*Math.PI/180,1-railContact(s).pinch/diameter]
 return [(4+33*deploy)*Math.PI/180,(136-6*bound((-.226-x)/.018,0,1))/diameter]
}
export function feedStation({j,age}){
 const t=bound((age-mouth.over)/(pickTime(j)-mouth.over),0,1)
 return t===1?slot(j):mix(rail.door,slot(j),t)
}
export const inThroat=f=>!!f?.backingOut||!!f?.passive&&!f.transferred
export const pickupRoll=f=>(f.roll||0)*max(0,1-((f.passive?.age||0)+f.age)/.05)
export function pickPose(f){
 if(inThroat(f))return [f.forward,f.side,f.z]
 const {side,forward,z,age}=f,v=bound(age/mouth.over,0,1)
 if(v>=1)return seedPose(feedStation(f),0,side)
 const x=feedX(forward*1000,v)
 return [x*.001,side,mix(z,height(x)*.001,bound(age/.015,0,1))]
}
// The optical pairs cross the center plane at +300, +160 and -105 mm
// along the rail. Read the moving Seed only, so an occupied rear pocket
// cannot acknowledge a front transfer.
export function beamState([x,,z],j,size=diameter){
 const crossed=s=>{
  const [u,,v]=seedPose(s,0)
  return hypot(u-x,v-z)<=size*.0005
 }
 return {entry:crossed(.300),seat:crossed(slot(j))}
}
// Simulation envelope, not a material rating. Accept 0.5 mm of carpet
// contact tolerance on the loose capsule before it takes the load.
export function channelFault(x,z,size=diameter,roll=0){
 const {above,below,pinch,bed}=x>.30226?contact(x*1000,z*1000,size):railContact(stationAt(x*1000),size)
 // On arrival one of the capsule end centers can sit lower than its
 // midpoint. The 53.34 mm straight half-length is the Rapier dimension.
 const floorReach=bed===0?53.34*abs(sin(roll)):0
 if(above<=0||below+floorReach<=(bed===0?-.5:0))return 'Lost contact'
 if(pinch>20)return 'Excess compression'
 return ''
}
// A constrained feed follows the measured path only while driven, backed
// on both sides and interlocked. Sample inside each 60 Hz tick so that a
// discontinuity narrower than a full tick cannot be skipped.
function allowed(b,f){
 return f&&b.mouth===1&&b.deploy===0&&!b.engaged&&!b.leg&&!b.tilting&&!b.indexing&&
   f.j===b.load-1&&(f.j===0||b.seedCenters[0]===rail.rear)
}
// One tread command throughout intake. The passive model advances the
// piece under contact. It has no connection to chassis or motor commands.
export function advancePickup(b,dt,read=beamState){
 const f=b.acquiring
 if(!allowed(b,f))return 'hold'
 if(!inThroat(f))return advanceTransfer(b,dt,read)
 const p=f.passive
 if(f.reverse){
  // The reversed tread carries the exposed piece outward. Preserve
  // its measured lateral position and angle all the way to release.
  const rate=bound(-b.rpm/feedRPM,0,1)
  if(!rate)return 'hold'
  f.forward=travel(f.forward,passiveLimits.x,dt*mouth.transport*rate)
  const top=height(f.forward*1000)*.001
  f.z=travel(f.z,top,dt*2*rate)
  return f.forward===passiveLimits.x?'release':'reverse'
 }
 if(b.rpm<=0)return 'hold'
 const state=stepPassive(p,max(0,dt-(f.delay||0))*min(1,b.rpm/feedRPM))
 f.delay=0
 f.yaw=b.seedYaws[f.j]=p.yaw
 f.side=b.seedSides[f.j]=p.side
 f.forward=p.forward;f.z=p.z
 if(p.contactX!=null){
  const t=bound((.635-p.forward)/(.635-passiveLimits.feedX),0,1)
  f.forward=mix(p.contactX,passiveLimits.feedX,t)
  f.z=mix(.07366,p.z,bound(p.age/.055,0,1))
 }
 if(state==='fault'){
  // A failed clearance check represents a physical blockage. Use the
  // same stalled-transport timer as the rest of the feed, with no pose
  // measurement in the controls.
  f.fault='Intake blocked'
  f.stall=(f.stall||0)+dt
  if(f.stall+1e-9<.20)return 'jam'
  f.reverse=true
  return 'timeout'
 }
 if(state!=='ready')return 'contact'
 // Join the existing path at its actual station, without resetting the
 // pose or replaying the part of the motion already completed.
 f.transferred=true;f.age=feedAge(f.forward*1000)
 f.forward=mouth.face;f.z=diameter*.0005
 return 'advance'
}
export function advanceTransfer(b,dt,read=beamState){
 const f=b.acquiring
 if(!allowed(b,f))return 'hold'
 const dir=f.reverse?-1:1,rate=bound(dir*b.rpm/feedRPM,0,1),end=f.reverse?0:pickTime(f.j)
 const target=travel(f.age,end,dt*rate)
 let fault=rate?'':'Drive stalled'
 while(!fault&&f.age!==target){
  const age=travel(f.age,target,.001)
  const pose=pickPose({...f,age})
  fault=channelFault(pose[0],pose[2],f.size,pickupRoll({...f,age}))
  if(fault)break
  if(!f.reverse){
   const {entry,seat}=read(pose,f.j,f.size)
   if(!entry)f.armed=true
   if(entry&&!f.armed||seat&&!f.entered){fault='Path occupied';break}
   f.entered||=entry
   if(age>=mouth.over&&!f.entered){fault='No entry signal';break}
   if(age===end&&(!seat||entry)){fault='Check seat signal';break}
  }
  f.age=age
 }
 b.seedCenters[f.j]=feedStation(f)
 f.fault=fault
 f.stall=fault?(f.stall||0)+dt:0
 if(fault){
  if(f.stall+1e-9>=.20&&!f.reverse){f.reverse=true;return 'timeout'}
  return 'jam'
 }
 if(f.reverse&&f.age===0){
  // Continue through the projecting mouth before returning to Rapier.
  f.backingOut=true
  return 'reverse'
 }
 if(f.age===end)return 'seated'
 return f.reverse?'reverse':'advance'
}
// The long axis is local +Y and has equivalent ends. Choose its sign
// once at capture. Positive yaw means the +Y tip is displaced toward +X.
export function facing(p,heading){
 const q=p.q,c=cos(heading),s=sin(heading)
 const x=q?2*(q.x*q.y-q.z*q.w):0,y=q?1-2*(q.x*q.x+q.z*q.z):1
 const across=c*y-s*x,along=c*x+s*y,sign=across<0?-1:1
 const roll=q?Math.asin(bound(2*(q.y*q.z+q.x*q.w)*sign,-1,1)):0
 const yaw=atan2(sign*along,abs(across))
 return {skew:abs(yaw)*180/Math.PI,yaw,roll}
}
