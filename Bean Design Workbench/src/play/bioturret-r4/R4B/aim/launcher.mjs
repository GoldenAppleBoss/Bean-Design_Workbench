// Active R4 moving upper bench. The initial Seed is the measured output of the
// lower model. Integration stays in inertial axes with a translating pivot.
import {axial} from './contact.mjs'
import {feed,yaw,ratio as yawRatio,amps,rev,gear} from './hardware.mjs'
import C from './calibration.json' with {type:'json'}
import {advance,hub,pivot,wrap} from './trajectory.mjs'
import {solve,search,track,confirm,blocked,travel,gripTarget} from './lead.mjs'
import {axisFor} from '../../R4/play/bioturret-flight.mjs'
const {sin,cos,hypot,min,max,PI,abs,sqrt}=Math
const cap=(v,m)=>min(m,max(-m,v)), R=.0381
const step=1/2400
export const shotTimeStep=1/120
const inertia={head:.12,grip:.045} // Looser than the enclosing-box mass estimate on the original R4.
const limits={head:{a:10,w:3.5},grip:{a:15,w:3}}
const touchdown=.04,traction=.15875*20*.55
function servo(name,target,dt,alpha){
 const a=limits[name.kind].a,w=limits[name.kind].w
 const e=target-name.q
 const v=Math.sign(e)*min(w,sqrt(2*a*.85*abs(e)),38*abs(e))
 const acc=cap((v-name.v)*120,a)
 const damping=.06*cap(name.v/.06,1),J=inertia[name.kind]
 // A finite correction, never an infinite reaction at wheel contact.
 // The chassis acceleration, the Seed torque on the carrier and the motor
 // torque sum at the bearing. Rotate freely under load until feedback catches up.
 const requested=J*(acc+alpha)+damping
 name.torque=cap(requested,min(traction,yaw(name.v)))
 if(abs(requested)>abs(name.torque)+1.e-9)name.commandLimited+=dt
 name.v+=dt*((name.torque-damping)/J-alpha);name.q+=dt*name.v
 name.need=max(name.need,abs(name.torque))
 name.amps=amps(name.torque/(rev.eff*yawRatio))
 name.speed=max(name.speed,abs(name.v*yawRatio))
}
function axis(kind,value){return {kind,q:value,v:0,torque:0,amps:0,speed:0,need:0,peakReaction:0,impulse:0,overload:0,burst:0,longest:0,excess:0,commandLimited:0,drift:0}}
const travelTime=(q,target)=>travel(target-q.q,limits[q.kind].w,limits[q.kind].a,q.v)
function nearest(k,b,h){
 const safe=abs(k.heading)<=PI-.01
 return safe&&Number.isFinite(gripTarget(k.heading,h.grip.q))
}
function setPosition(h,b,m,delta,layer,mu){
 const line=C.init[Math.round(m*1000)+'-'+layer]
 const yaw=b.a+PI/2,c=cos(yaw),d=sin(yaw)
 const s=h.s={...C.setup,peakTip:0,tipP:0,tipWork:0,turretYaw:yaw-PI,headRate:0,mu,peak:0,peakLoad:0,transportLoad:0,b:.07366,mass:m,stiffness:2500,
  motors:[0,0,0].map(()=>({w:0,force:0})),M:[line[16],line[17],0,0].map(v=>({v,force:0})),time:0,events:[],state:'hold',priming:true,early:false}
 h.p={x:pivot+c*delta+d*(line[1]-pivot),y:d*delta-c*(line[1]-pivot),z:line[2],
  vx:d*line[3]-delta*d*b.omega,vy:-c*line[3]+delta*c*b.omega,vz:line[4],
  rollRate:line[5],omega:b.omega,spin:0,axial:true,yaw,pitch:0,contactBits:0,theta:0,peak:0}
 h.ctrl={prev:line[22],next:line[22],vobs:0,I:-.04,req:line[23]}
}
export function mount(b,{mass=.17,delta=0,layer=1,mu=1,park=94.8*PI/180,manual=false}={}){
 const h={manual,t:0,n:0,phase:'Idle',head:axis('head',park),grip:axis('grip',0),headTarget:park,gripGoal:0,twist:[0,0,0],upperGap:1,lowerGap:1,peakTilt:0,peakOff:0,peakCurrent:0,draws:Array(6).fill(0),
  row:C.rows[0],plan:null,fire:null,primed:false,reason:'Press Z to prepare',ready:false,attempt:0,worstError:0,free:0,coast:0}
 setPosition(h,b,mass,delta,layer,mu)
 return h
}
function invalidate(h,reason){
 h.plan=null;h.ready=false;h.reason=reason
}
const capSpeed=(s,k)=>max(...s.motors.map((o,i)=>abs(o.w*30/PI-k.rpm*(i?1:k.ratio))))
export function recommend(h,b,g,command){
 const {s,p,head,grip,t}=h
 if(h.phase==='Feeding'||h.phase==='Released'||h.phase==='Fault')return
 if(!!command.prime!==h.primed){
  h.primed=!!command.prime;h.since=t;h.attempt=t;invalidate(h,'Preparing')
 }
 const interrupted=blocked(b,g)
 const passive=()=>{if(g&&Number.isFinite(track(b,g)))h.headTarget=cap(track(b,g),PI-.01)}
 if(t<C.setup.dur){h.ready=false;h.reason='Seating preload';return}
 if(!h.primed){passive();return invalidate(h,'Press Z to prepare')}
 if(interrupted){passive();return invalidate(h,interrupted)}
 if(h.plan?.g!==g)h.plan=null
 if(!h.plan&&t+1e-7>=h.attempt){
  h.attempt=t+.05
  let preferExtraSettle=true
  const feasible=(k,d)=>{
   if(!nearest(k,b,h))return false
   const gripFinal=gripTarget(k.heading,grip.q)
   const delay=max(travelTime(head,k.heading),travelTime(grip,gripFinal)+max(0,C.setup.dur-t),capSpeed(s,k)/13000)
   // A large broadside-to-end-on reorientation takes a tilted tip over
   // the fixed bank. Allow the held Seed time to settle before drawing down.
   const settle=abs(sin(gripFinal))>.84?s.dur+(preferExtraSettle&&abs(sin(gripFinal))>.95?1.55:1.20):0
   return d+1e-7>=max(delay+.15,settle-t)
  }
  // Reject short-lived grazing opportunities at the high error bound.
  const cfg={start:max(.16,h.since+.8-t),end:2.15,step:.05,reserve:.06}
  let k=search(b,g,C.rows,feasible,cfg)
  if(!k&&t<s.dur+1.55){
   // A closing window may still be usable with the normal dwell. Keep all
   // same live clearance checks and torque caps on this second search.
   preferExtraSettle=false
   k=search(b,g,C.rows,feasible,cfg)
  }
  if(k){
   if(h.manual){k.heading=track(advance(b,k.wait+k.row.ks[0].t),g);k.lead=0}
   h.plan={...k,g,at:t+k.wait}
   h.row=k.row;h.headTarget=k.heading;h.gripGoal=gripTarget(k.heading,grip.q)
  }
 }
 if(!h.plan){passive();return invalidate(h,'No window')}
 const k=h.plan,remain=max(0,k.at-t)
 const reserve=confirm(advance(b,remain),g,h.row,k.heading)
 h.reserve=reserve
 if(!h.manual&&reserve<touchdown){h.attempt=t;return invalidate(h,'Reacquiring')}
 const yawError=max(abs(k.heading-head.q),abs(h.gripGoal-grip.q))
 const aligned=yawError<.001&&abs(head.v)<.010&&abs(grip.v)<.010
 const sat=capSpeed(s,h.row)<10&&s.M.slice(2).every(v=>abs(v.v-C.setup.high)<.035)
 const stable=p.mask&8&&abs(p.vz)<.04&&p.z>.396&&p.z<.412
 h.ready=remain<1.e-7&&aligned&&sat&&!!stable
 if(!h.ready){h.reason=aligned?'Preparing':'Leading';return}
 h.reason='Ready'
 if(!command.trigger)return
 h.fire={rollers:s.M.map(o=>o.v),feed:t,heading:head.q,pose:{...b},g,lead:k.lead,reserve,rpm:k.rpm,ratio:k.ratio,yawError,
  rate:[head.v,grip.v],velocities:s.motors.map(o=>o.w),z:p.z}
 h.phase='Feeding';h.ready=false;h.reason='Feeding'
}
function fail(h,why){h.phase='Fault';h.reason=why;h.ready=false}
// Sufficient separating planes against the two last feed rollers and the
// upper pickup tires while only the lower grip is being integrated. A
// nonpositive bound halts the model instead of moving through an obstacle.
const hr=cos(62*PI/180),hz=sin(62*PI/180),lr=cos(67*PI/180),lz=-sin(67*PI/180)
function envelope(h,b){
 const {p,s}=h,K=s.layout
 const ax=cos(p.yaw)*cos(p.pitch),ay=sin(p.yaw)*cos(p.pitch),az=sin(p.pitch)
 const support=(x,y,z)=>sqrt(s.b*s.b+(.127*.127-s.b*s.b)*(x*ax+y*ay+z*az)**2)
 const F=b.a+PI+h.head.q,c=cos(F),d=sin(F),r=hypot(K.entry,K.r)
 const tireHalf=.0127*abs(hr*K.entry/r*sin(K.tilt*PI/180)-hz*cos(K.tilt*PI/180))
 const dx=p.x-pivot,dy=p.y
 for(const side of [-1,1]){
  const x=lr*side*cos(b.a),y=lr*side*sin(b.a)
  let innerGap=lr*.079905665+lz*(.32544-p.z)-x*dx-y*dy-.0127-support(x,y,lz)
  // Near the tangent, refine the separating plane on the exact projected
  // ellipse instead of treating a negative conservative bound as contact.
  if(innerGap<.0015){
   for(let j=25;j<=105;j++){
    const angle=j*PI/180
    const a=cos(angle),z=-sin(angle),X=side*a*cos(b.a),Y=side*a*sin(b.a)
    const g=a*.079905665+z*(.32544-p.z)-X*dx-Y*dy-.0127-support(X,Y,z)
    innerGap=max(innerGap,g)
   }
  }
  if(h.lowerGap>innerGap){h.lowWhen=h.t;h.lowZ=h.p.z;h.lowPitch=h.p.pitch}
  h.lowerGap=min(h.lowerGap,innerGap)
  if(h.fire)continue
  const u=hr*(K.entry*c-side*K.r*d)/r,v=hr*(K.entry*d+side*K.r*c)/r
  let outerGap=hr*r+hz*(K.beltz-p.z)-u*dx-v*dy-.0381-tireHalf-support(u,v,hz)
  if(outerGap<.002){
   // Search for a separating plane against the finite tilted cylinder.
   const phi=K.tilt*PI/180,X=K.entry*c-side*K.r*d-dx,Y=K.entry*d+side*K.r*c-dy,Z=K.beltz-p.z
   const ux=sin(phi)*c,uy=sin(phi)*d,uz=-cos(phi)
   let a=Math.atan2(v,u),e=62*PI/180
   for(let angle=.3;angle>.001;angle*=.5){
    const aa=a,ee=e
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     const A=aa+j*angle,E=ee+k*angle,x=cos(A)*cos(E),y=sin(A)*cos(E),z=sin(E)
     const h=x*ux+y*uy+z*uz
     const gap=x*X+y*Y+z*Z-.0381*sqrt(max(0,1-h*h))-.0127*abs(h)-support(x,y,z)
     if(gap>outerGap){outerGap=gap;a=A;e=E}
    }
   }
  }
  h.upperGap=min(h.upperGap,outerGap)
 }
}
function tick(h,b,dt){
 const {s,p,ctrl,head,grip,t}=h
 // When the cable stop precludes co-turning, let the upper cross first.
 // Draw down for upper clearance, then lift over the final fixed shaft.
 const crossing=h.headTarget<-PI/2+.015
 servo(head,h.headTarget,dt,b.alpha??0)
 servo(grip,t<C.setup.dur||crossing&&head.q>-.45?0:h.gripGoal,dt,b.alpha??0)
 h.twist[0]=max(h.twist[0],abs(head.q))
 h.twist[1]=max(h.twist[1],abs(grip.q))
 h.twist[2]=max(h.twist[2],abs(head.q-grip.q))
 if(max(...h.twist)>PI+1.e-6)return fail(h,'Cable stop')
 const held=!h.fire
 const a=b.a+(held?grip.q+PI/2:head.q+PI)
 s.time=t;s.turretYaw=a-PI;s.headRate=b.omega+(held?grip.v:head.v)
 s.gripOnly=held;s.state=held?'hold':'fire';s.reaction=0;s.upperReaction=0
 if(held&&!(h.n%12)){
  const z=ctrl.next;ctrl.next=Math.round(p.z*2000)/2000
  const draw=h.plan&&h.plan.at-t<=C.setup.span
  const raise=!draw&&h.plan&&t>=s.dur ? (crossing&&head.q-grip.q>-.58?-.0035:.0025):0
  const err=C.setup.ref+raise-(draw?C.setup.draw:0)-z
  ctrl.vobs+=(z-ctrl.prev-.005*ctrl.vobs)/.017;ctrl.prev=z
  if(abs(err)<.009)ctrl.I=cap(ctrl.I+20*err*.005,.04)
  ctrl.req=cap(48*err+ctrl.I-.32*ctrl.vobs,1)
 }
 const alpha=b.alpha??0
 const cx=pivot*cos(b.a),cy=pivot*sin(b.a)
 const travel=.146-s.guide,frac=max(0,min(1,t/s.dur))
 s.open=s.guide+travel*.5*(1+cos(PI*frac))
 s.closeSpeed=travel*.5*PI*sin(PI*frac)/s.dur
 p.mask=0
 axial(s,p,dt,{ax:(b.ax||0)-cx*b.omega**2-cy*alpha,ay:(b.ay||0)-cy*b.omega**2+cx*alpha})
 if(held)h.registrationPeak=max(h.registrationPeak??0,s.peakTip)
 if(!Number.isFinite(s.tipP+s.peakTip)||s.tipP>.55||s.peakTip>15)return fail(h,'Centering limit')
 if(held&&!(p.mask&8))return fail(h,'Grip lost')
 if(held){
  h.peakOff=max(h.peakOff,hypot(p.x-pivot,p.y))
  h.peakTilt=max(h.peakTilt,abs(p.pitch))
  envelope(h,b)
  if(h.lowerGap<=0||h.upperGap<=0)return fail(h,'Envelope limit')
 }
 if(!held&&p.z<.48){envelope(h,b);if(h.lowerGap<=0)return fail(h,"Lower bank")}
 // Resolve contact reactions on both independent shafts at this step.
 // A sharp load can momentarily exceed the motor torque and displace the head.
 for(const q of [head,grip]){
  const load=q===head?s.upperReaction:s.reaction
  q.v-=dt*load/inertia[q.kind]
  q.peakReaction=max(q.peakReaction,abs(load));q.impulse+=abs(load)*dt
  if(abs(load)>traction){
   q.overload+=dt;q.burst+=dt;q.longest=max(q.longest,q.burst)
   q.excess+=dt*(abs(load)-traction)
  }else q.burst=0
  if(!held)q.drift=max(q.drift,abs(q.q-(q===head?h.fire.heading:h.gripGoal)))
 }
 if(!Number.isFinite(head.need+grip.need+head.v+grip.v))return fail(h,'Nonfinite yaw')
 if(!held){
  const mismatch=abs(sin(head.q-grip.q+PI/2))
  h.worstError=max(h.worstError,mismatch)
  if(h.worstError>.002)return fail(h,'Receiver skew')
 }
 const currents=[head.amps,grip.amps]
 const {rpm,ratio}=h.row
 s.M.forEach((o,i)=>{
  const J=i<2?C.setup.inertiaL:C.setup.inertiaU,target=i<2?(held?ctrl.req:C.setup.low):C.setup.high
  const tau=cap(J*(target-o.v)/((i<2?.0032:.008)*R),feed(i,o.v,t,held,target))
  currents.push(amps(tau*gear(i)/rev.eff))
  o.v+=dt*(tau-.008*cap(o.v/.03,1)-o.force*R)*R/J;o.force=0
 })
 h.peakCurrent=max(h.peakCurrent,currents.reduce((a,b)=>a+b,0))
 currents.forEach((a,i)=>h.draws[i]=max(h.draws[i],a))
 s.motors.forEach((o,i)=>{
  const target=h.primed?rpm*(i?1:ratio)*PI/30:0
  o.w+=dt*(cap(.08*(target-o.w),.48)-o.force*.0508-.00005*o.w)/.000240225;o.force=0
 })
 h.free=p.mask?0:h.free+dt;h.coast=max(h.coast,h.free);h.n++;h.t=h.n*dt
 if(p.bore<=0)return fail(h,'Bore collision')
 if(p.out){
  if(p.contactBits!==7||!h.fire)return fail(h,'Incomplete wheel contact')
  const pose=advance(b,dt),origin=hub(pose),f=h.exit={x:origin.x+p.x-pivot,y:origin.y+p.y,z:p.z,
   vx:origin.vx+p.vx,vy:origin.vy+p.vy,vz:p.vz,axis:axisFor(p.yaw,p.pitch),spin:p.spin,omega:p.omega,
   axialSpin:p.rollRate-p.omega*sin(p.pitch),mass:s.mass,g:h.fire.g}
  h.phase='Released';h.reason='In flight';h.delay=h.t-h.fire.feed
  return
 }
 if(p.z<.33||p.z>.88||hypot(p.x-pivot,p.y)>.50||h.fire&&h.t-h.fire.feed>.8)return fail(h,'Feed failure')
}
export function update(h,b,g,command){
 if(h.phase==='Fault'||h.phase==='Released')return
 if(h.n%40===0)recommend(h,b,g,command)
 for(let i=0;i<20;i++){
  tick(h,advance(b,i*step),step)
  if(h.phase==='Fault'||h.phase==='Released')return
 }
}








