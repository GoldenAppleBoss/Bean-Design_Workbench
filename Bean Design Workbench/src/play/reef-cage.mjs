// Metres, Z up. Frame +X points from the approach bumper to the cage,
// +Y runs along that bumper. The pose is shared by Rapier, the field,
// the mechanism inspector and both human and AI drivers. See reef-cage.md.
import {rad,mechanism} from './advantage.mjs'
import { clamp } from "./math.mjs";
const {sin,cos,asin,atan2,hypot,abs,PI,min,max}=Math
export const cageLanes=[1.0525,2.143,3.2335]
export const deepEye=.747,shallowEye=1.433,pipe=.077,carpet=.017
const faces={front:0,left:PI/2,rear:PI,right:-PI/2}
const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
// Each row specifies the capture face, tangent offset, pivot, grip in the
// deployed position, cage rotation, loaded chassis tilt, rise and phase times.
// Heights use the robot model origin. Arm travel is solved from the grip.
function mount(face,offset,pivot,height,reach,z,rotation,lean,rise,times,device){
 const a=faces[face]
 return {face,a,nx:Math.round(cos(a)),ny:Math.round(sin(a)),offset,pivot,height,reach,z,
  rotation:rotation*rad,lean:lean*rad,rise,times,device,length:hypot(reach-pivot,z-height)}
}
export const mounts={
 manta:   mount('left', .0508,.3429,.320,.498,.390, 88,  3,.164,[1.13,.30,.23,1.50],'Side grapple'),
 op25:    mount('left', .094,.3236,.502,.492,.428,124,  9,.176,[.64,.29,.19,.87],'Side guides'),
 citrus25:mount('right',-.075,.205,.321,.438,.440, 85, -3,.176,[.83,.52,.19,1.41],'Capture wheels'),
 baja25:  mount('left', .080,.235,.235,.515,.462, 90,  5,.174,[.98,.43,.29,1.98],'Sprung barb'),
 spectre: mount('rear', 0,.223,.289,.475,.585, 87,  0,.132,[.96,.22,.10,1.18],'Sliding latch'),
 aurelia: mount('left',-.005,.208,.262,.506,.438, 83,  5,.166,[.92,.37,.19,1.25],'Powered hoop'),
 firefly: mount('left', .083,.219,.371,.484,.448, 72,  2,.122,[.75,.42,.18,1.07],'Magnetic wheels'),
 bread25: mount('right',.021,.243,.206,.478,.431, 75,  7,.125,[.61,.41,.18,1.50],'Spring spear'),
 undertow:mount('right',.060,.268,.307,.499,.414, 84, -4,.153,[.53,.34,.13,.95],'Roller claw'),
 daisy25: mount('rear',-.005,.282,.206,.506,.451, 76,  3,.156,[.88,.42,.20,2.80],'Harpoon'),
 vortex25:mount('left', .039,.236,.206,.490,.431, 88,  3,.155,[.87,.41,.24,1.83],'Cage jack'),
 coral:   mount('front',0,.125,.214,.474,.761,0,0,.190,[1.32,.48,.20,1.73],'Shallow hooks'),
 algae:   mount('front',0,.125,.214,.480,.558,0,0,.238,[1.09,.45,.20,1.84],'Deep hooks'),
 flex:    mount('front',0,.125,.214,.489,.558,0,0,.219,[1.23,.40,.20,1.68],'Deep hooks'),
 kit25:   mount('front',0,0,0,.595,0,0,0,0,[],'Park')
}
// Measured in the approach frame. The match footage in reef-cage.md
// constrains the order, direction and relative extent of these motions.
// Distances and angles are estimates, not camera calibration results.
// Final travel under the guides (m), suspended pitch excursion (deg),
// twist excursion (deg), resting yaw (deg). No film fit for practice rigs.
const responses={
 manta:[.095,7,-8,-3],op25:[.057,9,19,5],citrus25:[.085,6,10,3],
 baja25:[.074,6,-6,-2],spectre:[.095,10,15,3],aurelia:[.067,4,-8,-2],
 firefly:[.087,7,10,3],bread25:[.070,6,-7,-2],undertow:[.061,6,6,2],
 daisy25:[.073,4,-5,-1],vortex25:[.079,5,12,3]
}
for(const [id,[travel,pitch,twist,yaw]] of Object.entries(responses)){
 Object.assign(mounts[id],{travel,pitch:pitch*rad,twist:twist*rad,yaw:yaw*rad,settle:1.55})
}
export function cageDock(b){
 const {s}=b,p=mounts[mechanism(b)]
 const cy=-s*cageLanes[b.i%3],seat=b.m.climb
 // Single-post grippers straddle the nearer of the two leading pipes.
 // Paired hooks and split harpoons straddle the cage centre.
 const post=['manta','baja25','bread25','daisy25','vortex25','coral','algae','flex','kit25'].includes(mechanism(b))?0:Math.sign(p.offset||1)*pipe
 return {x:s*(p.reach+pipe+(p.travel||0)),y:cy+s*(p.offset-post),a:(s>0?PI:0)-p.a,
  cy,post,seat,z:p.z+carpet,device:p.device,face:p.face}
}
export function cagePose(b){
 const {s,dock:d}=b
 return {x:0,y:d.cy,z:d.seat===1?shallowEye:deepEye,tilt:b.hang?.tilt||0,yaw:b.hang?.yaw||0,s}
}
// At park the bumper, not the chassis origin, must intersect the barge
// rectangle. Its width straddles midfield and reaches the guardrail.
export function bargePark(b){
 const dx=b.x,dy=b.y+b.s*2.165
 return [0,PI/2,b.a,b.a+PI/2].every(a=>
  abs(dx*cos(a)+dy*sin(a))<=.5842*abs(cos(a))+1.86*abs(sin(a))+
   b.hx*abs(cos(a-b.a))+b.hy*abs(sin(a-b.a)))
}
// §6.5.2. A taut grip may already have all four wheels off the floor
// before a programmed winch move finishes. At settlement also account
// for a supporting teammate who does not independently qualify.
export function settleBarge(m){
 const hanging=new Set(m.bots.filter(b=>{
  const h=b.hang
  return h?.clamped&&b.dock.seat&&h.up>b.hy*abs(sin(h.roll))+b.hx*abs(sin(h.pitch))+.002
 }))
 const protectedBots=new Set(m.penalties.filter(p=>p.rule==='G428').map(p=>p.victim))
 let count
 do{
  count=hanging.size
  for(const b of hanging)if(m.bots.some(q=>q.team===b.team&&!hanging.has(q)&&!protectedBots.has(q.i)&&
    q.body.isEnabled()&&b.col.contactCollider(q.col,.001)))hanging.delete(b)
 }while(hanging.size!==count)
 for(const b of m.bots){
  const end=hanging.has(b)?b.dock.seat*6:bargePark(b)?2:0
  if(end===b.end)continue
  const change=end-b.end
  b.end=end
  m.award(b,change,change<0?'Barge adjustment':end===2?'Park':'Climb')
 }
}
export function cageMotion(t,b,o){
 const id=mechanism(b),p=mounts[id],d=b.dock
 const [present,catchTime,verify,haul]=p.times,lock=present+catchTime,start=lock+verify
 o.duration=start+haul+(p.settle||0)
 o.reach=ease(t/present);o.close=ease((t-present)/catchTime)
 o.contact=t>=present;o.clamped=t>=lock
 const progress=(t-start)/haul,u=o.lift=ease(progress)
 // Daisy levers the cage over first. Finish the vertical pull with the
 // shoulder already balanced instead of turning until the winch stops.
 const daisy=id==='daisy25',turn=daisy?ease(progress/.74):u
 const pullFraction=daisy?ease((progress-.38)/.62):p.rotation?u*u:u
 const tilt=p.rotation*turn,lean=p.lean*(daisy?pullFraction:u*u)
 o.settling=u===1&&t<o.duration
 o.phase=t<present?p.device+' · deploy':t<lock?'Capture cage':t<start?'Tension winch':o.settling?'Settling':u===1?'Hanging':tilt&&turn<1?'Rotate cage':'Raise chassis'
 // The top of the chain stays on the truss. The lower plate rotates away
 // from the robot. Compute its pipe position in the approach plane.
 const drop=(d.seat===1?shallowEye:deepEye)-d.z
 const height=p.z+drop*(1-cos(tilt))-pipe*sin(tilt)
 const rise=p.rise*pullFraction
 let x=p.reach,z=p.z-rise
 if(id==='spectre'){
  // 2910 grabs near the top, pivots down to the front bumper and
  // runs the carriage aft. The slide follows the fixed arm section.
  const a=o.shoulder=PI/2-tilt+lean
  const slide=o.slide=.103+(p.z-p.height-.103)*(1-u)**4
  const offset=p.reach-p.pivot
  x=p.pivot-slide*cos(a)+offset*sin(a)
  z=p.height+slide*sin(a)+offset*cos(a)
 }else if(p.rotation){
  // Enforce a fixed-length arm. Resolve the shoulder angle from the
  // moving bar, then solve chassis travel so the latch cannot slide off.
  const dy=height-rise-p.pivot*sin(lean)-p.height*cos(lean)
  const angle=asin(max(-1,min(1,dy/p.length)))-lean
  x=p.pivot+p.length*cos(angle)
  z=p.height+p.length*sin(angle)
  o.swing=angle-atan2(p.z-p.height,p.reach-p.pivot)
 }
 // Keep the arm and pipe locked together. The last part of the pull
 // excites a damped pendulum about the chain eye, with a slower twist.
 // A late capture can finish scoring before the swinging has died away.
 const after=max(0,t-start-haul),loaded=daisy?ease((progress-.91)/.09):ease((u-.64)/.36)
 const amplitude=p.settle?loaded*Math.exp(-1.95*after)*(1-ease((after-1.06)/.49)):0
 const deflection=amplitude*(p.pitch||0)*cos(Math.sqrt(9.81/.49)*after)
 const angle=o.tilt=tilt+deflection,bank=lean+deflection
 const yaw=o.yaw=(p.yaw||0)*loaded+amplitude*(p.twist||0)*cos(3.6*after)
 o.roll=bank*p.ny;o.pitch=-bank*p.nx
 const advance=drop*sin(angle)+pipe*(1-cos(angle))
 const barHeight=p.z+drop*(1-cos(angle))-pipe*sin(angle)
 const pull=p.reach+advance-(x*cos(bank)-z*sin(bank))
 const travel=(p.travel||0)*ease((t/present-.18)/.82)
 // Manta passes through the guides and backs out onto the hook before tension.
 const overrun=id==='manta'?.027*ease((t/present-.65)/.35)*(1-o.close):0
 const ax=pull-p.reach-pipe,ay=d.post-p.offset
 const along=travel+overrun+pull+ax*(cos(yaw)-1)-ay*sin(yaw)
 const across=ax*sin(yaw)+ay*(cos(yaw)-1)
 o.forward=along*p.nx-across*p.ny;o.side=along*p.ny+across*p.nx
 o.up=u?barHeight-(z*cos(bank)+x*sin(bank)):0
 o.grip=[p.nx*x-p.ny*p.offset,p.ny*x+p.nx*p.offset,z]
 o.gripPitch=lean-tilt
 if(id==='manta'){
  o.cageAngle=(35-112*o.reach)*rad+o.swing
  o.arm=30/95*o.reach
 }
 if(id==='op25')o.climber=(2+142*o.reach)*rad-o.swing
}
