// Metres, Z up. Frame +X points from the approach bumper to the cage,
// +Y runs along that bumper. The pose is shared by Rapier, the field,
// the mechanism inspector and both human and AI drivers. See reef-cage.md.
import {rad,mechanism} from './advantage.mjs'
import {robots} from './robots/index.mjs'
import { clamp } from "./math.mjs";
const {sin,cos,asin,atan2,hypot,abs,PI,min,max}=Math
export const cageLanes=[1.0525,2.143,3.2335]
export const deepEye=.747,shallowEye=1.433,pipe=.077,carpet=.017
const faces={front:0,left:PI/2,rear:PI,right:-PI/2}
const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
// Each row specifies the capture face, tangent offset, pivot, grip in the
// deployed position, cage rotation, loaded chassis tilt, rise and phase times.
// Heights use the robot model origin. Arm travel is solved from the grip.
// The device swings a grip about a pivot on the approach face, then turns the
// cage and lifts. Heights use the robot model origin. Arm travel is solved
// from the grip. Match footage in reef-cage.md constrains the order, direction
// and relative extent of these motions. Distances and angles are estimates.
function mount({face,travel,pitch,twist,yaw,...p}){
 const a=faces[face]
 return {...p,face,a,nx:Math.round(cos(a)),ny:Math.round(sin(a)),
  rotation:p.rotation*rad,lean:p.lean*rad,length:hypot(p.reach-p.pivot,p.z-p.height),
  // Final travel under the guides, suspended pitch and twist excursion and
  // resting yaw. No film fit for practice rigs.
  ...(travel&&{travel,pitch:pitch*rad,twist:twist*rad,yaw:yaw*rad,settle:1.55})}
}
export const mounts=Object.fromEntries(Object.entries(robots).filter(([,r])=>r.cage).map(([id,r])=>[id,mount(r.cage)]))
export function cageDock(b){
 const {s}=b,p=mounts[mechanism(b)]
 const cy=-s*cageLanes[b.i%3],seat=b.m.climb
 // Single-post grippers straddle the nearer of the two leading pipes.
 // Paired hooks and split harpoons straddle the cage centre.
 const post=p.centered?0:Math.sign(p.offset||1)*pipe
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
