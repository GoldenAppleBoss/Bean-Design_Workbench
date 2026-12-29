// All dimensions in SI. Running mass with battery, aggregate force at the
// current limit, carpet coefficient, unloaded yaw inertia, half wheelbase,
// half track, maximum yaw rate and usable fraction of pure turning torque.
// Published configuration values are distinguished in the model library.
import continuousMass from './floor-mass.json' with {type:'json'}
import {balance} from './dumper-balance.mjs'
import {grip} from './teams.mjs'
import r2Spec from './bioturret-drive.json' with {type:'json'}
// Same drive modules and traction assumptions as the donor chassis.
// R2's loaded masses, heights and inertias come from its own CAD inventory.
const profiles={
 ...Object.fromEntries(Object.entries(r2Spec).map(([id,r])=>[id,[r.empty,526,1.05,r.samples[0],.288925,.288925,5.87,.9]])),
 strata:[67.68,601,1.12,5.81,.2461,.2461,6.55,.93],
 sounder:[62.14,523,1.08,6.21,.258,.241,6.12,.90],
 biobean:[61.115455+continuousMass.reduce((g,p)=>g+p[0],0)/1000,526,1.05,6.248977,.288925,.288925,5.87,.9],
 summit:[51.1,492,1.11,5.97,.272,.276,6.24,.91],
 h2:[50.5,497,1.12,5.74,.272,.276,6.48,.93],
 hopper:[47.8,473,1.07,5.48,.27,.275,6.61,.94],
 secure:[50.1,482,1.08,5.89,.272,.275,6.04,.89],
 climb:[49.7,475,1.07,5.82,.27,.273,5.98,.87],
 park:[46.9,447,1.05,5.13,.266,.276,6.35,.92],
 low:[46,462,1.06,4.94,.267,.272,6.55,.94],
 relay:[47.2,434,1.02,5.41,.264,.271,5.88,.89],
 mystic:[47,439,1.05,5.06,.271,.267,6.26,.93],
 captain:[60.5,509,1.08,7.38,.29,.288,5.31,.84],
 chopshop:[55,525,1.12,6.14,.303,.259,6.1,.89],
 hybrid:[50.6,436,1.03,6.24,.273,.281,5.67,.88],
 manta:[61,607,1.14,6.86,.284,.284,6.24,.916],
 kit25:[47,351,.92,6.36,.315,.272,4.56,.863],
 coral:[54,513,1.09,6.31,.277,.289,5.93,.904],
 algae:[58.4,519,1.055,6.94,.278,.287,5.64,.9],
 flex:[59,510,1.062,6.87,.281,.281,5.48,.896],
 dumper:[balance.lb*.45359237,573,1.13,6.77,10.875*.0254,11.375*.0254,6.15,.92],
 darwin:[60.9,590,1.14,6.39,.269875,.282575,6.65,.937],
 remy:[56,507,1.07,6.44,.272,.273,5.95,.91],
 kit26:[45.9,349,.936,5.27,.26,.267,4.96,.874],
 note:[23,169,.91,.841,.141,.146,7.14,.719],
 shooter:[59.5,531,1.1,6.76,.267,.266,5.95,.9],
 runner:[51.7,505,1.09,5.6,.264,.266,6.39,.93],
 tower:[62.2,521,1.12,7.34,.268,.268,5.64,.887]
}
// Unloaded yaw inertia (kg·m²) from the BioBean v5.4 CAD part masses and their transformed
// centers at 10% travel intervals. The pickup reaches farthest before touchdown.
const pickupI=[6.248977,6.34062,6.470127,6.631188,6.808353,6.979132,7.118397,7.203949,7.221702,7.169043,7.055408]
const pitchI=[6.248977,6.254078,6.25799,6.260671,6.262092,6.262237,6.261106,6.258712,6.255081,6.250254,6.244285]
const bioHeight=[[0.216908,0.218574,0.219264,0.218924,0.217582,0.215342,0.212375,0.208914,0.205225,0.201594,0.198304],[0.216908,0.217993,0.219092,0.220202,0.221318,0.222437,0.223555,0.224669,0.225775,0.22687,0.227948]]
// Resample the old arm at the 155 degree stop, including the change in
// static height and inertia for the independent launcher sweep.
for(const [curve,stationary] of [[pickupI,pitchI],[bioHeight[0],bioHeight[1]]]){
 const original=curve.slice()
 for(let i=0;i<=10;i++)curve[i]=yawInertia(original,1-(1-i/10)*155/160)
 for(let i=0;i<=10;i++)stationary[i]+=curve[0]-original[0]
}
// The trimmed tips remove 16.453 g from each side of the v5.4
// intake. Rotate their measured centroids about the original hinge.
for(let i=0;i<pickupI.length;i++){
 const a=(10-i)*15.5*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 const x=.329+.2562232*c+.2570337*s,z=.3335+.2562232*s-.2570337*c
 let delta=-.032906*(x*x+.1871085**2),moment=-.032906*z
 for(const [g,X,Y,Z,ix,,iz,ixz,link] of continuousMass){
  if(link==='Base'||link==='Pitch'){
   delta+=g*1e-9*(X*X+Y*Y+iz)
   moment+=g*1e-6*Z
   continue
  }
  const forward=329+(X-329)*c-(Z-333.5)*s
  delta+=g*1e-9*(forward**2+Y**2+s*s*ix+c*c*iz+2*s*c*ixz)
  moment+=g*1e-6*(333.5+(X-329)*s+(Z-333.5)*c)
 }
 pickupI[i]+=delta
 bioHeight[0][i]+=(moment-bioHeight[0][i]*(profiles.biobean[0]-61.148361))/profiles.biobean[0]
 if(!i){
  profiles.biobean[3]=pickupI[0]
  for(let j=0;j<pitchI.length;j++){
   // Removed outer meter hardware follows the launcher, never the intake.
   const t=j*3.3*Math.PI/180
   let pitchDelta=delta,pitchMoment=moment
   for(const [g,X,,Z,,,,,link] of continuousMass){
    if(link!=='Pitch')continue
    const dx=X+23.74200471,dz=Z-373.84179139
    const u=dx*Math.cos(t)+dz*Math.sin(t)-23.74200471
    pitchDelta+=g*1e-9*(u*u-X*X)
    pitchMoment+=g*1e-6*(-dx*Math.sin(t)+dz*(Math.cos(t)-1))
   }
   pitchI[j]+=pitchDelta
   bioHeight[1][j]+=(pitchMoment-bioHeight[1][j]*(profiles.biobean[0]-61.148361))/profiles.biobean[0]
  }
 }
}
function yawInertia(curve,progress){
 const t=progress*(curve.length-1),i=Math.min(Math.floor(t),curve.length-2)
 return curve[i]+(curve[i+1]-curve[i])*(t-i)
}
function carriageShift(t,x){
 const kg=t.style==='boom'||t.style==='arm'?6.3:t.style==='tilt'?4.7:3.15
 return kg*(x*x-t.x*t.x)
}
export const ratings=m=>{
 const [empty,continuous,carpet,nominalI,axleX,axleY,turnRate,turnUse]=m.teamModel?.drive||profiles[m.mechanism||m.id]||[55,468,1.06,6.24,.277,.277,5.9,.89]
 const radius=Math.hypot(axleX,axleY)
 // Transient motor current at low speed can exceed the continuous
 // current limit. Sustained bumper contact is still limited to the latter.
 const force=Math.round(continuous*1.58),mu=carpet*1.22
 // Preserve published planner inertias. For estimated mass layouts,
 // concentrate the heavy components closer to the module square's centre.
 // CAD-integrated stowed yaw inertia of the two removable guard assemblies.
 const baseI=m.teamModel?.plannerInertia||m.type==='seed'?nominalI:nominalI*.77+((m.mechanism||m.id)==='dumper' ? .09393525 : 0)
 const restI=baseI+(m.teamModel?.year===2025?carriageShift(m.teamModel,grip({m})[0]):0)
 return {pushScale:m.game==='rebuilt'?1.055:1,empty,continuous,force,mu,baseI,restI,axleX,axleY,turnRate,turnUse,radius,acceleration:Math.min(mu*9.81,force/empty),angularAccel:Math.min(force,empty*mu*9.81)*radius*turnUse/restI*(m.type==='panel'?1-.039*1.44:1)}
}
// Mean of 210 sampled FUEL, FIRST/AndyMark Scoring Element Testing Report.
// https://www.firstinspires.org/hubfs/blog/frc/2026-scoring-element-whitepaper-am.pdf
export const pieceKg={crystal:3.851*.45359237,seed:.17,fuel:.2164,bubble:.14175,algae:.68,panel:1.24738,coral:.62}
const {min,max,hypot,abs,cos,sin,sqrt,atan2,PI}=Math,G=9.81
const cap=(x,r)=>min(r,max(-r,x))
// Estimated sustained drawbar force after current foldback. The slip
// threshold grows with normal load until the drivetrain is current limited.
export const pushLimit=(r,kg=r.mass??r.empty)=>.145*(r.pushScale||1)*min(r.continuous*1.32,kg*G*r.mu/1.22)
export function syncPayload(b){
 const payload=pieceKg[b.type]*b.load+(b.panelReserve?pieceKg.panel:0),body=b.body
 // Parallel axis theorem about the vertical chassis axis. Lift height
 // affects weight transfer, while radial deployment changes yaw inertia.
 const extension=max(0,min(1,(b.type==='seed'?b.mouth:b.deploy)||0))
 const lift=max(0,(b.ma?.travel||b.elevator||.49)-.49)
 const t=b.m.teamModel
 // Shift the estimated roller/link mass from the stowed centre to the
 // deployed centre. A compact practice intake has much less leverage.
 const compact=b.note,rollerKg=compact?1.04:b.type==='panel'?1.82:t?t.width*(b.inlet?6.1:4.18):b.inlet?3.86:2.64
 const stow=compact?.139:b.type==='panel'?.17:.267
 const nose=compact?.349:b.type==='panel'?.485:b.inlet?b.inlet.depth-.165:.509
 const lever=stow+extension*(nose-stow)
 let inertia=b.baseI+rollerKg*(lever*lever-stow*stow)
 if(b.f3){
  // The two linked rollers, guards and wall contribute different yaw
  // inertia at every pose. Use the same 21 samples as the CAD budget.
  inertia=b.baseI+yawInertia(balance.yawDelta,cap(b.deploy,0,1))
 }
 const r2=r2Spec[b.m.id]
 if(r2){
  inertia=yawInertia(r2.samples,extension)
  // Parallel-axis shift about the displaced (-184,0) mm bearing center.
  for(const group of ['yaw','feed']){
   const a=(group==='yaw'?b.turretYaw:b.shuttleYaw)||0,[x,y]=r2.arm[group]
   inertia-=.368*(x*(cos(a)-1)-y*sin(a))
  }
 }else if(b.type==='seed')inertia=b.deploy?yawInertia(pitchI,b.deploy):yawInertia(pickupI,extension)
 let reach=b.type==='panel'?.17:b.type==='coral'?.22+lift*.132:b.type==='algae'?.36:.19
 if(t?.year===2025){
  const [x]=grip(b)
  inertia+=carriageShift(t,x)
  reach=x
 }
 if(r2&&b.r2){
  for(const p of b.r2.seeds)inertia+=pieceKg.seed*(p.x*p.x+p.y*p.y+(.127**2+.07366**2)/5)
 }else if(b.type==='fuel'&&b.cargo?.length===b.load){
  for(const c of b.cargo){
   const x=c.ball?.x??c.park?.[0]??.16,y=c.ball?.y??c.park?.[1]??.14
   inertia+=pieceKg.fuel*(x*x+y*y+.00225)
  }
 }else{
  inertia+=payload*(reach*reach+(b.type==='panel'?.3048**2/2:b.type==='bubble'?.026:.016))
 }
 if(b.payload===payload&&abs(b.inertia-inertia)<(b.type==='seed'?.00001:.018))return
 const oldI=b.inertia
 b.payload=payload;b.mass=b.empty+payload;b.inertia=inertia;b.pushN=pushLimit(b)
 // Put the complete mass properties on the rigid body. The bumper is
 // collision geometry only. Preserve angular momentum during redistribution.
 const omega=body.angvel().z
 body.setAdditionalMassProperties(b.mass,{x:0,y:0,z:0},{x:inertia*.67,y:inertia*.67,z:inertia},{x:0,y:0,z:0,w:1},true)
 body.recomputeMassPropertiesFromColliders()
 if(oldI&&abs(omega)>1e-6&&!b.locked)body.applyTorqueImpulse({x:0,y:0,z:(oldI-inertia)*omega},true)
}
export function transfer(b,p,enter){
 const m=(enter?1:-1)*pieceKg[p.type],body=b.body,v=body.linvel()
 body.applyImpulseAtPoint({x:m*((p.vx||0)-v.x),y:m*((p.vy||0)-v.y),z:0},{x:p.x,y:p.y,z:.134},true)
}
// Transient peak while braking on carpet. This calibrated envelope is
// also the upper bound on dissipative force during an oblique stop.
export const brakeGrip=mu=>max(mu,min(1.59,mu*1.19))

// Preserve the last steering setpoint at zero input. A 180° reversal
// changes motor direction rather than swivelling the pod through a half turn.
function steer(wheel,x,y,a,dt){
 if(x*x+y*y<.0016)return
 const goal=atan2(y,x)-a
 if(wheel.angle==null)wheel.angle=goal
 let error=goal-wheel.angle
 error-=PI*Math.round(error/PI)
 wheel.angle+=cap(error,wheel.steerRate*dt)
}
export function driveForces(b,slope,dt,yawError=b.requestYaw){
 const body=b.body,v=body.linvel(),omega=body.angvel().z
 if(b.ride?.contacts===0){
  b.turnTorque=b.effort=b.availableAlpha=b.slipping=0;b.brake=null;b.pushLimited=false
  for(const pod of b.pods||[])pod.fx=pod.fy=pod.tau=0
  return
 }
 const speed=hypot(v.x,v.y),input=hypot(b.requestX,b.requestY),neutral=input<.022
 // Use this controller for direct drive commands. Autonomous routes and
 // vision-assisted approaches already manage their own velocity profiles.
 const direct=!!b.live&&b.stickRate!=null
 const decel=neutral||v.x*b.requestX+v.y*b.requestY<speed*(speed-.028)
 // Active velocity braking until stopped. Only then engage a short
 // position hold. Don't tow a moving robot back to the stick release point.
 if(!neutral||speed>.58)b.brake=null
 if(neutral&&!b.brake&&speed<(direct?.005:.045))b.brake={x:b.x,y:b.y}
 let ex=0,ey=0
 if(b.brake){
  ex=b.brake.x-b.x;ey=b.brake.y-b.y
  const drift=hypot(ex,ey)
  if(drift>.035){
   ex*=.035/drift;ey*=.035/drift
   b.brake.x=b.x+ex;b.brake.y=b.y+ey
  }
 }
 const gain=decel?(b.brake?47:65):34
 let fx=b.mass*(((neutral?0:b.requestX)-v.x)*gain+ex*230)
 let fy=b.mass*(((neutral?0:b.requestY)-v.y)*gain+ey*230)
 const a=b.a,c=cos(a),s=sin(a),u=b.axleX,w=b.axleY,r2=u*u+w*w
 const onyx=(b.m.mechanism||b.m.id)==='strata'
 const raised=onyx&&b.job&&['low','high','gem','jewel','slot'].includes(b.job.mode)
 // F3 budgeted CG at rest, deployed empty and at the 36-piece load.
 const ride=r2Spec[b.m.id]
 const height=ride?((yawInertia(ride.rise,b.mouth)*b.empty+(b.r2?.seeds||[]).reduce((m,p)=>m+pieceKg.seed*p.z,0))/b.mass):b.type==='seed'?yawInertia(bioHeight[b.deploy?1:0],cap(b.deploy||b.mouth||0,1)):b.f3?(yawInertia(balance.height,cap(b.deploy,0,1))+balance.loadedRise*b.load/36)*.0254:onyx?.208+(raised?.108*Math.sin(PI*b.job.t):b.gem?.036:0):b.m.game==='reef'?.312+.127*Math.max(b.ma?.travel||0,(b.elevator||.49)-.49):b.type==='panel'?.354:.241
 let tx=cap(height*((b.ax||0)*c+(b.ay||0)*s)/(G*u),.47)
 let ty=cap(height*((b.ay||0)*c-(b.ax||0)*s)/(G*w),.47)
 const grip=b.mu*(slope?.73:1)*(raised?1-.74*Math.sin(PI*b.job.t):1),tip=cap((height-.315)*1.44,.26)
 const maxTau=min(b.force,b.mass*G*grip)*b.radius*b.turnUse*(1-max(0,tip))
 const alpha=maxTau/b.inertia
 // Distance needed to stop is omega²/(2*alpha). Reserve some steering
 // authority for translation. Manual stick commands are rate requests.
 const running=hypot(v.x,v.y)/b.m.speed,limit=b.turnRate*(1-max(0,tip))*(1-.22*min(1,running))
 // Brake before settling onto a commanded heading. The rate loop can
 // saturate at any time due to wheel speed or the shared friction budget.
 const free=b.stickRate!=null
 const brakingTau=min(b.mass*G*grip,b.force*1.21)*b.radius*(1-max(0,tip))
 // Keep enough authority to arrest a full manual turn within about 12°.
 // Recompute with actual inertia as the intake reaches out and cargo shifts.
 const stickLimit=min(limit*.82,sqrt(.42*brakingTau/b.inertia))
 let yaw=free?b.stickRate*stickLimit:
    cap(yawError*9.2,min(limit,sqrt(1.34*alpha*abs(yawError))))
 let targetX=b.requestX,targetY=b.requestY,tireGrip=grip
 if(direct){
  // Limit the combined swerve setpoint. No module can simultaneously
  // devote its full surface speed to driving straight and to turning.
  const wheelSpeed=b.m.speed*(b.boost>0?1.1:1)
  const scale=wheelSpeed/max(wheelSpeed,input+abs(yaw)*b.radius)
  targetX*=scale;targetY*=scale;yaw*=scale
  const nx=neutral?0:b.requestX/input,ny=neutral?0:b.requestY/input
  // Keep the useful velocity along the stick. Shed the perpendicular
  // component and any excess or backwards speed with the brake loop.
  const keep=max(0,min(input*scale,v.x*nx+v.y*ny))
  const over=hypot(v.x-keep*nx,v.y-keep*ny)
  // Prioritise braking the old heading, but always leave enough force
  // to start moving in the new direction during the same control tick.
  const budget=brakeGrip(grip)*G
  const stop=min(116,1/dt,budget/max(.001,over))
  const reserve=min(over*stop,budget*.94)
  const build=min((input*scale-keep)*36,sqrt(budget*budget-reserve*reserve))
  const ax=nx*build+(nx*keep-v.x)*stop+ex*230
  const ay=ny*build+(ny*keep-v.y)*stop+ey*230
  const demand=hypot(ax,ay)
  // Short-duration peak grip only when the tires remove kinetic energy.
  // A sideways cut and the new drive direction share a single force limit.
  const opposing=max(0,-(v.x*ax+v.y*ay)/max(.01,speed*demand))
  tireGrip=grip+(brakeGrip(grip)-grip)*opposing
  const drive=b.mass*min(1,G*tireGrip/max(.001,demand))
  fx=ax*drive;fy=ay*drive
  // Resolve load transfer in the acceleration direction. Clipping x and
  // y independently swings the centre of pressure off-axis on a cut.
  const sx=height*(fx*c+fy*s)/(b.mass*G*u)
  const sy=height*(fy*c-fx*s)/(b.mass*G*w)
  const transfer=.44/max(.44,abs(sx),abs(sy))
  tx=sx*transfer;ty=sy*transfer
 }
 const brakeTurn=(free||abs(yawError)<.002)&&abs(yaw)<.01
 const turnGain=brakeTurn?86:free?59:26+alpha*.09
 const torque=cap((yaw-omega)*b.inertia*turnGain,brakeTurn?brakingTau:maxTau)
 b.pods??=Array.from({length:4},()=>({angle:null,roll:0,steerRate:41+b.turnRate*3.1}))
 // Share the requested force by wheel load while braking. Taking moments
 // about the shifted centre of pressure prevents a straight stop adding yaw.
 const share=decel?1:.55
 const cx=share*(-c*tx*u+s*ty*w),cy=share*(-s*tx*u-c*ty*w)
 const moment=(torque-cx*fy+cy*fx)/(r2-cx*cx-cy*cy)
 let pushX=0,pushY=0,twist=0,slip=0,k=0
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=c*i*u-s*j*w,y=s*i*u+c*j*w
  const vx=v.x-omega*y,vy=v.y+omega*x
  const pod=b.pods[k++]
  steer(pod,targetX-y*yaw,targetY+x*yaw,a,dt)
  const moduleA=(pod.angle??0)+a,dx=cos(moduleA),dy=sin(moduleA)
  const along=vx*dx+vy*dy,lateral=vy*dx-vx*dy
  pod.roll+=along*dt/.0508
  const part=.25*(1-share*(i*tx+j*ty))
  const qx=part*(fx-(y-cy)*moment),qy=part*(fy+(x-cx)*moment)
  const normal=b.ride?b.ride.normal[k-1]:b.mass*G*.25*(1-i*tx-j*ty)
  const friction=tireGrip*normal
  let longitudinal=qx*dx+qy*dy,side=qy*dx-qx*dy
  // A tire can scrub across the carpet, but can't accelerate sideways
  // while its azimuth motor is still slewing to the command.
  if(!neutral||abs(yaw)>.01){
   side=side*lateral<0?cap(side,b.mass*abs(lateral)*(direct?26:13)):0
  }
  const braking=along*longitudinal<0&&(decel||brakeTurn)
  const motor=b.force*.25*(braking?(direct?1.59:1.21):min(1,max(0,(1.092-Math.sign(longitudinal)*along/b.m.speed)/.35)))
  longitudinal=cap(longitudinal,motor)
  const F=hypot(longitudinal,side)
  const ratio=F>friction?friction/F:1
  if(ratio<.999)slip++
  const px=(longitudinal*dx-side*dy)*ratio,py=(longitudinal*dy+side*dx)*ratio
  const turn=x*py-y*px
  pushX+=px;pushY+=py;twist+=turn
  if(direct){pod.fx=px;pod.fy=py;pod.tau=turn}
 }
 // Tire saturation can change the net moment even when the driver
 // commands zero yaw. Trim the pods causing the excess before applying
 // the impulse. This preserves external impacts and never adds traction.
 if(direct&&abs(twist-torque)>.0001){
  const excess=twist-torque
  let available=0
  for(const pod of b.pods)if(pod.tau*excess>0)available+=pod.tau
  if(available){
   const trim=min(1,excess/available)
   for(const pod of b.pods)if(pod.tau*excess>0){
    pushX-=trim*pod.fx;pushY-=trim*pod.fy;twist-=trim*pod.tau
   }
  }
 }
 // Current foldback under sustained bumper load. Only shed commanded
 // drive into contact. Keep impact momentum, braking, sliding and turns.
 let limited=false
 for(const p of b.pressure||[]){
  const f=pushX*p.nx+pushY*p.ny,requested=b.requestX*p.nx+b.requestY*p.ny
  if(f<=0||requested<.09)continue
  const down=min(1,p.age/8)
  // A loaded robot has more grip, but cannot keep accelerating its
  // opponent all the way up to free speed. Preserve glancing motion.
  const closing=max(0,v.x*p.nx+v.y*p.ny)
  const allowed=b.m.game==='rebuilt'?b.pushN*(1+.65*(1-down))/(1+closing*1.12):b.continuous*(.57-.33*down)
  const excess=max(0,f-allowed)
  pushX-=excess*p.nx;pushY-=excess*p.ny;limited||=excess>0
 }
 // Limit only force opposing a recent external strike. Never add a
 // second kick, suppress steering, or prolong recovery on resting contact.
 const hit=b.recovery
 if(hit){
  const resistance=-(pushX*hit.nx+pushY*hit.ny)
  if(resistance>0&&v.x*hit.nx+v.y*hit.ny>.08){
   const loss=resistance*.46*hit.strength*(hit.left/.14)
   pushX+=loss*hit.nx;pushY+=loss*hit.ny
  }
  hit.left-=dt
  if(hit.left<=0)b.recovery=null
 }
 b.pushLimited=limited;b.turnTorque=twist;b.availableAlpha=alpha
 const blend=1-Math.exp(-dt*25.85)
 b.ax=(b.ax||0)*(1-blend)+blend*pushX/b.mass
 b.ay=(b.ay||0)*(1-blend)+blend*pushY/b.mass
 b.slipping=slip;b.effort=hypot(pushX,pushY)
 body.applyImpulse({x:pushX*dt,y:pushY*dt,z:0},true)
 body.applyTorqueImpulse({x:0,y:0,z:twist*dt},true)
}
