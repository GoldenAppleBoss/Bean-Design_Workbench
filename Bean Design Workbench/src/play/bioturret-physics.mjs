// R2 contact model. SI, +X intake and yaw positive about +Z. The long
// axis stays horizontal. Translation, yaw and long-axis spin are integrated.
import G from './bioturret-contact.json' with {type:'json'}
import {infeed,freeSeed,indexCommand} from './bioturret-infeed.mjs'
const {sin,cos,abs,hypot,min,max,sqrt,PI,atan2}=Math
const clamp=(v,l,h)=>max(l,min(h,v)),slew=(a,b,d)=>a+clamp(b-a,-d,d)
const C=G.pivot,H=1/2400,rad=PI/180
export const R2step=H
export function createR2({heading=0,rpm,fixed=false,mu=1,b=.07366,stiffness=2500,dt=H,servo=.32,hoodIndex=0,mass=.170,booster=G.booster}={}){
 rpm??=G.stopRpm[hoodIndex]
 if(![-4,0,4].includes(hoodIndex))throw Error("Invalid hood index")
 return {mass,hoodIndex,camAngle:25*hoodIndex*rad,hoodTrim:hoodIndex*rad,hoodTarget:hoodIndex,settle:0,booster,lowerAngle:booster?.angleDeg*rad,entryAngle:booster?.entryDeg*rad,
  lowerRadius:booster?.radius,lowerRatio:booster?booster.radius*booster.ratio/G.wr:0,extraI:booster?booster.inertia+booster.entryI:0,seeds:[],released:[],lost:[],id:0,time:0,phase:'Ready',fixed,mu,b,stiffness,dt,servo,
  turretYaw:fixed?0:clamp(heading,-PI,PI),shuttleYaw:0,flyAngle:0,rollerAngle:0,indexAngle:0,shuttleAngle:0,
  headRate:0,rate:0,fly:0,rpm:0,demand:rpm,index:0,roller:0,feed:0,feedA:0,feedB:0,shuttleAngleA:0,shuttleAngleB:0,passive:0,rem:0,
  state:'load',events:[],peak:0,peakLoad:0,peakTorque:0,collision:false}
}
function event(s,what,p){s.events.push({t:s.time,id:p?.id,what,x:p?.x,y:p?.y,z:p?.z,heading:s.turretYaw,shuttle:s.shuttleYaw})}
export function addSeed(s,opts={}){
 if(s.seeds.length>=2)return null
 const p={...freeSeed({...opts,b:s.b}),stage:'carpet',...opts,id:++s.id,peak:0,age:0,mask:0}
 s.seeds.push(p);event(s,'admit',p);return p
}
// One finite tread patch. Resolve the ellipsoid section for each strip
// against the nearest point of a capsule, tangent face or inside arc.
// Position and drive velocity use the actual moving frame, not the target.
const A=.127
function local(p,a,rate){
 p.c=cos(a);p.s=sin(a);p.xl=(p.x-C)*p.c+p.y*p.s+C;p.yl=p.y*p.c-(p.x-C)*p.s;p.rate=rate
 p.ca=cos(p.yaw-a);p.sa=sin(p.yaw-a)
}
function touch(s,p,nx,nz,d,lo,hi,drive,mu,tag,scale=1){
 const m=s.mass
 const b=s.b
 if(d>A)return
 const dy=clamp(p.yl-(b*b-A*A)*p.sa*p.ca*nx/sqrt(b*b+(A*A-b*b)*(nx*p.sa)**2),lo,hi)-p.yl
 const k=b*b+(A*A-b*b)*p.ca*p.ca
 const w=1-dy*dy/k
 if(w<=0)return
 const xc=(b*b-A*A)*p.sa*p.ca*dy/k
 const rx=sqrt(w*(A*A*b*b/k*nx*nx+b*b*nz*nz))
 const g=rx-xc*nx-d
 if(g<=0)return
 // Location on undeformed surface in this frame, including velocity from spin.
 const lx=xc-w*A*A*b*b/k*nx/rx+nx*g*.5,lz=-w*b*b*nz/rx+nz*g*.5
 const x=p.c*lx-p.s*dy,y=p.s*lx+p.c*dy
 const ux=p.ca*lz,uy=p.sa*lz,uz=-p.ca*lx-p.sa*dy
 const vx=p.c*p.vx+p.s*p.vy-p.omega*dy+p.spin*ux+p.rate*(p.yl+dy)
 const vy=p.c*p.vy-p.s*p.vx+p.omega*lx+p.spin*uy-p.rate*(p.xl+lx-C)
 const vz=p.vz+p.spin*uz
 const vn=nx*vx+nz*vz
 const N=max(0,(s.stiffness*g-2*sqrt(m*s.stiffness)*vn)*scale)
 if(!N)return
 const slip=drive-(nz*vx-nx*vz)
 const f=mu*s.mu*N/max(.12,hypot(slip,vy))
 const ft=slip*f,fy=-vy*f,fx=N*nx+nz*ft,fz=N*nz-nx*ft
 const X=p.c*fx-p.s*fy,Y=p.s*fx+p.c*fy
 p.fx+=X;p.fy+=Y;p.fz+=fz;p.tau+=x*Y-y*X;p.roll+=ux*fx+uy*fy+uz*fz
 p.mask|=tag;p.peak=max(p.peak,g);s.peak=max(s.peak,g);s.peakLoad=max(s.peakLoad,N)
 if(tag===4)s.followForce+=ft
 if(tag===8){if(nx>0)s.feedForceA+=ft;else s.feedForceB-=ft;s.reaction+=(p.x-C+x)*Y-(p.y+y)*X}
 if(tag===16){s.wheelForce-=ft;p.wheel=true}
 if(tag===512||tag===1024){
  // Tangent reverses at the opposite face. Reflect the reaction
  // through the reversing gears onto the same torque-limited rotor.
  const eff=tag===512?s.booster.transmission:s.booster.entryTransmission
  if(tag!==1024||!s.booster.lockEntry)s.wheelForce+=ft*s.lowerRatio*(ft*s.fly>=0?1/eff:eff)
  if(tag===512)p.boost=true
  else {p.entry=true;s.peakEntry=max(s.peakEntry||0,abs(ft)*s.lowerRadius)}
  s.peakLower=Math.max(s.peakLower||0,Math.abs(ft)*s.lowerRadius)
 }
 if(tag===2||tag===1)s.indexForce+=ft*Math.sign(drive)
 if(tag===2)p.lift=true
 if(tag===8)p.trap=true
}
function line(p,x,z,u,v,r){
 const a=u-x,b=v-z,d=a*a+b*b
 const t=d?clamp(((p.xl-x)*a+(p.z-z)*b)/d,0,1):0
 const dx=p.xl-x-t*a,dz=p.z-z-t*b,l=hypot(dx,dz)
 p.nx=dx/l;p.nz=dz/l;p.d=l-r
}
function belt(s,p,v,tag){
 if(p.d>A)return
 for(const [lo,hi] of G.lanes)touch(s,p,p.nx,p.nz,p.d,lo,hi,v,.60,tag,.5)
}
function arc(p,x,z,r,a,b){
 const u=clamp(atan2(p.z-z,p.xl-x),a,b),dx=p.xl-x-r*cos(u),dz=p.z-z-r*sin(u),d=hypot(dx,dz)
 p.nx=dx/d;p.nz=dz/d;p.d=d
}
function outer(s,p){
 const X=p.xl,z=p.z
 // Index wraps and their tangent continuations from installed 5011/5015 and 5025.
 if(X>-.071){
  for(let i=0;i<2;i++){
   const [x,y]=G.index[i],end=i?.28988:.284
   line(p,x,y,end,i?.14663:.34555,G.indexR[i])
   for(const lane of i?[-.092,0,.092]:[-.023,.019])
    touch(s,p,p.nx,p.nz,p.d,lane-.0075,lane+.0075,i?-s.index:s.index,i?.3:.6,1,i?.58:.5)
  }
 }
 if(X>.09)return
 const [x,y]=G.lift
 // Contiguous moving belt around the entry, elbow and lift. Only the
 // closest exterior face of one continuous strip carries normal load.
 line(p,...G.nose,x,y,G.r)
 const a=p.d,u=p.nx,v=p.nz
 line(p,x,y,...G.top,G.r)
 if(a<p.d){p.d=a;p.nx=u;p.nz=v}
 belt(s,p,s.index*(24/18)*G.r/G.indexR[0],2)
 line(p,...G.follower,...G.backTop,G.r)
 belt(s,p,-s.passive,4)
 const [cx,cz,R,theta]=G.elbow
 if(z<cz+.08){
  line(p,...G.floor,0)
  const d=p.d,i=p.nx,j=p.nz
  if(X<cx+.001&&z<=cz)arc(p,cx,cz,R,-PI+theta,-PI/2)
  else if(X<cx&&z>cz)line(p,cx-R*cos(theta),cz-R*sin(theta),cx-R*cos(theta),cz-R*sin(theta),0)
  if(d<p.d){p.d=d;p.nx=i;p.nz=j}
  touch(s,p,p.nx,p.nz,p.d,-.146,.146,0,.12,32)
 }
}
function advance(s,p,h,ctl){
 const m=s.mass
 p.age+=h;p.mask=0
 if(p.stage==='carpet'&&p.x>=.1){
  infeed(p,h,{mass:s.mass,speed:s.roller,index:s.index,approach:ctl.approach??1,b:s.b,mu:s.mu,stiffness:s.stiffness,ax:ctl.ax,ay:ctl.ay})
  s.headN+=p.inHeadLoad;s.kickerN+=p.inKickerLoad
  s.rollerLoad=max(s.rollerLoad||0,(abs(p.inHeadLoad)+abs(p.inKickerLoad))*.02595)
  s.indexLoad=max(s.indexLoad||0,max(abs(p.inLowerLoad),abs(p.inUpperLoad))*G.indexR[0])
  s.peakLoad=max(s.peakLoad,p.inTop,p.inBed,p.inGround)
  if(p.inTop>0||p.inBed>0){p.mask=1;if(!p.contact){p.contact=s.time;event(s,'roller',p)}}
  return
 }
 if(p.stage==='carpet'){p.stage='index';event(s,'index',p)}
 p.fx=-m*(ctl.ax||0);p.fy=-m*(ctl.ay||0);p.fz=-m*9.81;p.tau=p.roll=0
 if(p.z<.64){local(p,0,0);outer(s,p);webContact(s,p);guideContact(s,p)}
 if(p.z>.34&&p.z<.77){
  local(p,s.shuttleYaw,s.rate)
  for(const [x,z] of G.shuttle){
   line(p,x,z,x,G.upper,G.r)
   belt(s,p,x<C?-s.feedA:s.feedB,8)
  }
 }
 if(p.z>.51){
  local(p,s.turretYaw,s.headRate)
  const [x,z]=G.tire,[R,base,limit]=G.hood
  line(p,x,z,x,z,G.wr)
  for(let [l,r]of G.tires)touch(s,p,p.nx,p.nz,p.d,l,r,-s.fly*G.wr,.60,16,.66)
  // Two driven drums on a common indexed sector. Contact only occurs
  // on the finite circular treads, with no interpolated wall in the gap.
  const a=s.hoodIndex*rad
  if(s.booster){
   const ta=a+s.booster.tieAngle*rad
   const dist=hypot(p.xl-x-s.booster.tieD*cos(ta),p.z-z-s.booster.tieD*sin(ta))
   s.tieDist=min(s.tieDist||1,dist)
   line(p,x+s.booster.tieD*cos(ta),z+s.booster.tieD*sin(ta),x+s.booster.tieD*cos(ta),z+s.booster.tieD*sin(ta),s.booster.tieR)
   touch(s,p,p.nx,p.nz,p.d,-.129,.129,0,.3,2048)
   if(p.mask&2048)p.tieContact=true
   for(const tag of [1024,512]){
    const bearing=a+(tag===1024?s.entryAngle:s.lowerAngle),d=tag===1024?s.booster.entryD:R+s.lowerRadius
    const cx=x+d*cos(bearing),cz=z+d*sin(bearing)
    line(p,cx,cz,cx,cz,s.lowerRadius)
    touch(s,p,p.nx,p.nz,p.d,-s.booster.land,s.booster.land,tag===1024&&s.booster.lockEntry?0:s.fly*G.wr*s.lowerRatio,.6,tag)
   }
  }else{
   // Passive R2C reference for the A/B bench only.
   const cs=cos(a),sn=sin(a),tx=x+R*cs,tz=z+R*sn
   if((p.z-z)*cs-(p.xl-x)*sn<0)line(p,tx+(z-base)*sn,tz-(z-base)*cs,tx,tz,0)
   else arc(p,x,z,R,a,limit+a)
   touch(s,p,p.nx,p.nz,p.d,-G.hoodHalf,G.hoodHalf,0,.3,64)
  }
 }
 p.vx+=h*p.fx/m;p.vy+=h*p.fy/m;p.vz+=h*p.fz/m
 p.omega+=h*5*p.tau/(m*(A*A+s.b*s.b));p.spin+=h*5*p.roll/(2*m*s.b*s.b)
 p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;p.yaw+=h*p.omega;p.theta+=h*p.spin
 if(p.lift&&p.stage==='index'){p.stage='lift';event(s,'lift',p)}
 if(p.trap&&p.stage==='lift'){p.stage='shuttle';event(s,'trap',p)}
 if(p.wheel&&p.stage==='shuttle'){p.stage='wheel';event(s,'wheel',p)}
 if(!Number.isFinite(p.x+p.z+p.vx+p.vy+p.spin+p.yaw))throw Error('R2 non-finite contact state')
}

// X44 current-limited feed-forward position servo. Backlash and wiring
// travel beyond the bounded turn are not included.
function rotate(s,dt,which,goal,off){
 const shuttle=which==='shuttleYaw',key=shuttle?'rate':'headRate'
 // CAD inertia with reserve. Payload torque is integrated separately on the shuttle.
 const inertia=shuttle?.034:.097,limit=shuttle?4.8:2.28
 const error=goal-s[which]
 const velocity=clamp(35*error,-min(3,sqrt(20*abs(error))),min(3,sqrt(20*abs(error))))
 const load=shuttle?s.reaction:0
 const torque=clamp(100*(velocity-s[key]),-12,12)*inertia+load
 s[key]+=dt*((off?0:clamp(torque,-limit,limit))-load)/inertia
 s[which]+=s[key]*dt
}
function mode(s,state,p){
 if(s.state===state)return
 s.state=state;event(s,state,p)
}
function integrate(s,h,ctl){
 const off=ctl.disabled===true,fire=ctl.fire!==false&&!off
 const a=s.seeds[0],q=s.seeds[1],fixed=s.fixed
 // Powered three-position cam. Traverse unloaded, settle before feeding.
 // Never change detents during the half-second feed to release.
 if(!off&&s.state!=='fire'&&(!a||a.z<G.hold+.01)){
  if(ctl.hoodIndex!=null&&[-4,0,4].includes(ctl.hoodIndex)&&!s.camMove&&s.hoodIndex===s.hoodTarget)s.hoodTarget=ctl.hoodIndex
  if(s.camMove||s.hoodTarget!==s.hoodIndex){
   // REV face cam. 100 degrees per index, a 60 ms acceleration
   // and deceleration at each stop, with 6 degrees of dwell.
   if(!s.camMove)s.camMove={t:0,from:s.hoodIndex,to:s.hoodIndex+4*Math.sign(s.hoodTarget-s.hoodIndex)}
   const m=s.camMove,t=m.t=min(.35,m.t+h)
   const u=(t<.06?t*t/.12:t>.29?.29-(.35-t)**2/.12:t-.03)/.29
   const cam=25*(m.from+u*(m.to-m.from))
   const w=clamp((abs(cam)-6)/88,0,1)
   s.camAngle=cam*rad
   s.hoodIndex=Math.sign(cam)*2*(1-cos(PI*w))
   if(t>=.35){s.hoodIndex=m.to;s.camMove=null}
   s.hoodTrim=s.hoodIndex*rad;s.settle=.06
  }else s.settle=max(0,s.settle-h)
 }
 const target=fixed?0:clamp(ctl.heading??s.turretYaw,-PI,PI)
 // Leave 16 mm above the queued Seed below the lowest sweeping wrap.
 const clear=!q||q.z+s.b+.016<G.shuttle[0][1]-G.r&&q.x>.1
 // Allow for extra speed loss after a high-drag lift recovery. Only
 // trim a running drive. Both the ready interlock and the flywheel see
 // the same setpoint. No lookup of the Seed mass or dimensions.
 const command=ctl.rpm??s.demand
 const targetRPM=command>0&&a?.liftRetry!=null?command+60:command
 const aligned=abs(s.shuttleYaw-s.turretYaw)<.25*rad&&abs(s.rate)<.015&&abs(s.headRate)<.015
 if(a&&a.trap&&a.z>G.hold-.012&&a.z<G.hold+.015&&s.state==='load'&&clear)mode(s,'aim',a)
 if(s.state==='aim'&&a&&aligned&&fire&&clear&&!s.camMove&&s.hoodTarget===s.hoodIndex&&!s.settle&&s.rpm>0&&abs(s.rpm-targetRPM)<65)mode(s,'fire',a)
 if(s.state==='reset'&&abs(s.shuttleYaw)<.25*rad&&abs(s.rate)<.015)mode(s,'load',a)
 const moving=s.state==='fire'||s.state==='aim'
 // A stuck lift may never reach the shuttle. Use the same estimated height
 // as the taper controller. One timed retry per Seed, no pose correction,
 // no extra force, and no reversal of the upstream mouth or the next Seed.
 const loading=a && s.state==='load' && a.z<G.handoff && !off && !ctl.reverse
 if(loading && a.z>.460){
  a.liftWait??=s.time
  if(a.liftRetry==null && s.time-a.liftWait>=.200){
   a.liftRetry=s.time
   event(s,'liftRetry',a)
  }
 }else if(a)a.liftWait=null
 const retry=loading && a.liftRetry!=null
 const reversing=(ctl.reverse&&s.state==='load') || (retry&&s.time-a.liftRetry<.060)
 const recovering=retry&&!reversing
 const taper=recovering?.490:G.taper
 // At 400 Hz, taper the index command before the low-inertia
 // shuttle takes the weight. Both 25.4 mm faces retain their original
 // 3.9 N per-servo limit. The control law never reads Seed mass.
 if(s.time+1e-9>=(s.nextIndex??0)){
  s.nextIndex=(s.nextIndex??0)+.0025
  let index=0
  if(s.state==='load'&&a)index=a.x>=.10?indexCommand(a):a.z<.32?.75:clamp(.32+(taper-a.z)*25,.32,2.8)
  else if(q&&s.state!=='reset')index=indexCommand(q,true)
  else if(s.state==='reset'&&a)index=indexCommand(a,true)
  // Start the queue drive after the leading Seed clears the upper
  // lift crowns and has been caught by the independent shuttle. The
  // second Seed still stops at the upstream index before turret yaw.
  if(s.state==='load'&&a?.trap&&a.z>G.handoff)index=q?indexCommand(q,true):0
  // An explicit live intake command pre-spins the independent 4:1
  // index drives. Pull across the tie at x=.410 before slowing down
  // to stage. Never speed the index under an occupied lift.
  const entering=a?.trap&&a.z>G.handoff?q:a
  if(ctl.intake&&!ctl.reverse&&(!entering||entering.stage==='carpet'&&entering.x>.38))index=4.65
  s.requestIndex=index
 }
 let index=s.requestIndex
 if(reversing)index=-.6
 if(ctl.intake===false&&a?.stage==='carpet'&&!a.contact)index=0
 // The 5001 and intake speeds have independent acceleration limits.
 const priorIndex=s.index
 s.index=slew(priorIndex,off?0:index,h*25)
 // When the index is busy, catch the follower in the vertical pinch
 // before the passive tie at x=.410. Estimate its height from the
 // simulated state. Release only when the shared lift is clear.
 const busy=a&&a.x<.30&&(!a.trap||a.z<G.handoff)
 // Meter every 20 ms. Height is a position-estimator input in this
 // simulation, not a claim of installed sensing at the pinch.
 if(s.time+1e-9>=(s.nextMeter??0)){
  s.nextMeter=(s.nextMeter??0)+.020
  const z=q?Math.round(q.z*500)/500:0
  s.meterSpeed=busy?(q?clamp(35*(.108-z),-.6,1.5):1.3):3
 }
 const intake=s.meterSpeed
 // The mouth can reverse independently of a prior Seed held in the shuttle.
 const requested=off||ctl.intake===false?0:ctl.reverse?-1.5:ctl.regrip??intake
 s.headN=s.kickerN=0
 const held=a&&s.state==='aim'
 // Pre-spin the empty shuttle before the lift crowns release the Seed.
 // The 25.4 mm pulleys request 144 rpm through the curved entrance,
 // returning to 120 rpm at handoff. Both drives retain the 3.9 N cap.
 const taking=s.state==='load'&&a&&a.z>=.32&&a.z<G.handoff
 const feedGoal=off||!a||s.state==='reset'?0:reversing?-.22:
  held?clamp(18*(G.hold-a.z),-s.servo,s.servo):taking?(recovering?.480:1.2*s.servo):s.servo
 s.followForce=s.feedForceA=s.feedForceB=s.wheelForce=s.reaction=s.indexForce=0
 for(const p of s.seeds)advance(s,p,h,ctl)
 // Power screen for the higher-speed pickup segment, including
 // braking. The 36T index motors see reflected masses of 1.426 kg
 // and 1.213 kg. The loaded transfer returns to 3.25 m/s or below
 // before the next stage. Keep 75 percent transmission efficiency.
 if(max(priorIndex,s.index)>3.25){
  const a=(s.index-priorIndex)/h
  let u=1.42631*a,v=1.21310*a
  for(const p of s.seeds)if(p.stage==='carpet'){u+=p.inUpperLoad;v+=p.inLowerLoad}
  s.pickupNm=max(s.pickupNm||0,abs(u)*G.indexR[0]/3,abs(v)*G.indexR[1]/3)
 }
 // Synchronized intake motors. Each X60 is limited to 60 A stator
 // (1.00 Nm command cap) at 75% transmission efficiency. Reflected inertia and
 // gearing are from the installed 2910 head. React to measured shear
 // on both faces before applying the next velocity command.
 const fh=1.00*.75*1.1/.02595,fk=fh/1.1
 const low=max((-fh-s.headN)/1.40803,(-fk-s.kickerN)/.63398)
 const high=min((fh-s.headN)/1.40803,(fk-s.kickerN)/.63398)
 const accel=clamp(clamp((requested-s.roller)/h,-16,16),low,high)
 s.roller+=h*accel
 s.peakHead=max(s.peakHead||0,abs(1.40803*accel+s.headN)*.02595/(.75*1.1))
 s.peakKicker=max(s.peakKicker||0,abs(.63398*accel+s.kickerN)*.02595/.75)
 if(low>high)s.overload=true
 const demand=(off?0:targetRPM)*PI/30
 // Three bored 4 inch tires, shaft and rotor. Approximate angular inertia
 // and 35A X44 torque ceiling from the direct-drive budget.
 const torque=clamp(.08*(demand-s.fly),-.48,.48)
 s.fly+=h*((off?0:torque)-s.wheelForce*G.wr-.00005*s.fly)/(G.rotorInertia+s.extraI)
 s.rpm=s.fly*30/PI
 s.passive+=h*(s.followForce-.6*s.passive)/G.idlerMass
 // Split 25.4 mm-radius shuttles. Each REV drives only one face.
 // Two 0.15563 kg reflected belt and pulley groups plus rotor allowance.
 // Equal nominal commands. Independent slip, braking and traction limits.
 const effortA=off?0:clamp(47.5*(feedGoal-s.feedA),-3.9,3.9)
 const effortB=off?0:clamp(47.5*(feedGoal-s.feedB),-3.9,3.9)
 s.feedA+=h*(effortA+s.feedForceA-.1*s.feedA)/.16
 s.feedB+=h*(effortB+s.feedForceB-.1*s.feedB)/.16
 s.shuttleAngleA+=s.feedA*h/G.r;s.shuttleAngleB+=s.feedB*h/G.r
 s.feed=(s.feedA+s.feedB)/2
 s.peakTorque=max(s.peakTorque,abs(effortA)*G.r,abs(effortB)*G.r)
 s.indexLoad=max(s.indexLoad||0,abs(s.indexForce)*G.indexR[0])
 s.flyAngle+=s.fly*h;s.rollerAngle+=s.roller*h/.02595;s.indexAngle+=s.index*h/G.indexR[0]
 s.shuttleAngle+=s.feed*h/G.r;s.followerAngle=(s.followerAngle||0)+s.passive*h/G.r
 if(!fixed){
  rotate(s,h,'turretYaw',s.state==='fire'?s.aim:target,off)
  rotate(s,h,'shuttleYaw',!clear?s.shuttleYaw:moving?s.turretYaw:0,off)
 }
 if(s.state!=='fire')s.aim=s.turretYaw
 for(const p of [...s.seeds]){
  const x=(p.x-C)*cos(s.turretYaw)+p.y*sin(s.turretYaw)+C
  const z=p.z-G.tire[1],u=x-G.tire[0],theta=G.hood[2]+s.hoodIndex*rad
  const out=p.wheel&&z*cos(theta)-u*sin(theta)>s.b&&!(p.mask&(16|64|512|1024))
  let fault=''
  if(p.z<.001||p.z>1.2||p.x<-.56||abs(p.y)>.43)fault='escaped'
  if(p.tieContact)fault='tie strike'
  if(p.peak>.035)fault='overcompression'
  // Do not allow a driven coordinate through the 292 mm aperture.
  // Evaluate ellipse sections at their nearest deck height.
  if(p.z>.44&&p.z<.66){
   const k=sqrt(max(0,1-(max(0,G.deck[0]-p.z,p.z-G.deck[1])/s.b)**2))
   const r=hypot(p.x-C,p.y)
   if(r+A*k>.146){
    for(let i=0;i<48;i++){
     const u=i*PI/24,X=k*s.b*cos(u),Y=k*A*sin(u)
     if(hypot(p.x-C+cos(p.yaw)*X-sin(p.yaw)*Y,p.y+sin(p.yaw)*X+cos(p.yaw)*Y)>.146)fault='aperture strike'
    }
   }
  }
  if(p.stage==='carpet'&&p.x>1.05&&p.contact)fault='rejected'
  // Return an ejected Seed to Rapier as soon as it leaves the nose
  // and kicker. Preserve the actual exit pose, velocity and spin.
  if(!fault&&ctl.field&&p.stage==='carpet'&&!p.inTop&&!p.inBed&&p.x>.66&&p.vx>0)
   fault=ctl.reverse?'ejected':'rejected'
  if(p===q&&hypot(p.x-a.x,p.y-a.y,p.z-a.z)<2*s.b)fault='pieces intersect'
  if(out||fault){
   p.exit=s.time;p.interval=h;p.status=fault||'released'
   event(s,p.status,p);s.seeds.splice(s.seeds.indexOf(p),1)
   if(fault){if(fault!=='ejected')s.collision=true;s.lost.push(p)}else s.released.push(p)
   if(p===a)mode(s,'reset',p)
  }
 }
 s.phase=off?'Disabled':s.collision?'Failed':busy&&q?.contact&&q.x>.4?'Metering':s.state==='aim'?'Align / hold':s.state==='fire'?'Shoot':s.state==='reset'?'Return shuttle':a?.stage||'Ready'
 s.time+=h
}
export function stepR2(s,dt,ctl={}){
 s.rem+=dt
 // Resolve the fast tire/roller transition at 9.6 kHz. A single
 // 2,400 Hz contact step at launch speed spans several mm of tread.
 while(s.rem+1e-12>=s.dt){
  const n=s.seeds[0]?.z>G.tire[1]-.11?Math.max(1,Math.ceil(s.dt*9600)):1
  for(let j=0;j<n;j++)integrate(s,s.dt/n,ctl)
  s.rem-=s.dt
 }
 return s
}
// Finite inner face of BT050, mirrored onto BT041. Minimize distance
// in the ellipsoid section on each CAD triangle, including cutouts.
function webContact(s,p){
 const m=s.mass
 if(abs(p.y)+A<=G.webY||p.x>.095||p.z>.56)return
 const b=s.b,dy=Math.sign(p.y)*G.webY-p.y
 const k=b*b+(A*A-b*b)*p.ca*p.ca,w=1-dy*dy/k
 if(w<=0)return
 const dx=(b*b-A*A)*p.sa*p.ca*dy/k,l=A*b/sqrt(k)
 let best=w,ex,ez
 for(const tri of G.web){
  let det=0
  for(let i=0;i<3;i++){
   const t=tri[i],u=tri[(i+1)%3],x=(t[0]-p.x-dx)/l,z=(t[1]-p.z)/b
   const a=(u[0]-t[0])/l,c=(u[1]-t[1])/b
   det+=Math.sign(x*c-z*a)
   const f=clamp(-(x*a+z*c)/(a*a+c*c),0,1)
   const X=x+f*a,Z=z+f*c,D=X*X+Z*Z
   if(D<best){best=D;ex=dx+X*l;ez=Z*b}
  }
  if(abs(det)===3){ex=dx;ez=0;best=0;break}
 }
 if(ex==null)return
 const D=best+dy*dy/k
 if(!D)return
 const a=ex*p.ca+dy*p.sa,c=dy*p.ca-ex*p.sa
 let nx=-p.ca*a/(b*b)+p.sa*c/(A*A),ny=-p.sa*a/(b*b)-p.ca*c/(A*A),nz=-ez/(b*b)
 const L=hypot(nx,ny,nz),g=(sqrt(D)-D)/L
 nx/=L;ny/=L;nz/=L
 const vx=p.vx-p.omega*dy+p.spin*p.ca*ez,vy=p.vy+p.omega*ex+p.spin*p.sa*ez,vz=p.vz-p.spin*a
 const vn=vx*nx+vy*ny+vz*nz,N=max(0,g*s.stiffness-vn*2*sqrt(s.stiffness*m))
 const tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz,f=.15*s.mu*N/max(.12,hypot(tx,ty,tz))
 const X=N*nx-f*tx,Y=N*ny-f*ty,Z=N*nz-f*tz
 p.fx+=X;p.fy+=Y;p.fz+=Z;p.tau+=ex*Y-dy*X;p.roll+=ez*(X*p.ca+Y*p.sa)-a*Z
 p.mask|=128;p.peak=max(p.peak,g);s.peakLoad=max(s.peakLoad,N)
}


// Local undercut around the lift, with left and right bonded liners.
// Find the closest point of a finite folded face in the Seed ellipsoid
// metric. The inner and outer folds share one normal reaction on a side.
const liners=G.liners,inside=Math.min(...liners.map(t=>Math.min(t[1],t[3])))
function guideContact(s,p){
 const m=s.mass
 const b=s.b
 if(p.x>.075||p.z>.54||abs(p.y)+A<inside)return
 const c=p.ca,t=p.sa
 for(const side of [-1,1]){
  if(side*p.y+A<inside)continue
  let best=1,X,Y,Z
  for(const [x,u,h,v,z1,z2] of liners){
   const x0=x-p.x,y0=u*side-p.y,dx=h-x,dy=side*(v-u)
   const z=clamp(p.z,z1,z2)-p.z
   const a=(x0*c+y0*t)/b,r=(y0*c-x0*t)/A
   const f=(dx*c+dy*t)/b,g=(dy*c-dx*t)/A
   const q=clamp(-(a*f+r*g)/(f*f+g*g),0,1)
   const D=(a+q*f)**2+(r+q*g)**2+(z/b)**2
   if(D<best){best=D;X=x0+q*dx;Y=y0+q*dy;Z=z}
  }
  if(best>=1)continue
  const u=X*c+Y*t,v=Y*c-X*t
  let nx=-u*c/(b*b)+v*t/(A*A),ny=-u*t/(b*b)-v*c/(A*A),nz=-Z/(b*b)
  const L=hypot(nx,ny,nz),def=(sqrt(best)-best)/L
  nx/=L;ny/=L;nz/=L
  const vx=p.vx-p.omega*Y+p.spin*c*Z,vy=p.vy+p.omega*X+p.spin*t*Z,vz=p.vz-p.spin*u
  const vn=vx*nx+vy*ny+vz*nz,N=max(0,def*s.stiffness-vn*2*sqrt(s.stiffness*m))
  const tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz,f=.15*s.mu*N/max(.12,hypot(tx,ty,tz))
  const Fx=N*nx-f*tx,Fy=N*ny-f*ty,Fz=N*nz-f*tz
  p.fx+=Fx;p.fy+=Fy;p.fz+=Fz;p.tau+=X*Fy-Y*Fx;p.roll+=Z*(Fx*c+Fy*t)-u*Fz
  p.mask|=256;p.peak=max(p.peak,def);s.peak=max(s.peak,def);s.peakLoad=max(s.peakLoad,N)
  p.guideX=p.x+X;p.guideY=p.y+Y;p.guideZ=p.z+Z;p.guideN=N;s.peakGuide=max(s.peakGuide||0,N)
 }
}
