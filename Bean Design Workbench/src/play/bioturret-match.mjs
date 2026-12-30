// beforeCore R2. World and robot frames use +Z up and SI units.
// Delegate the field, clock, alliances, Barn and non-R2 robots to beforeCore.
// R2 cargo never passes through the guided BioBean index or rear-shot state.
import {animateTurret} from './animated-turret.mjs'
import {BeforeCore} from './beforecore.mjs'
import {facing,rollerReach,strokeAt,travel} from './bio-pick.mjs'
import {syncPayload,transfer} from './drive.mjs'
import G from './bioturret-contact.json' with {type:'json'}
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
import {recoverMouth} from './bioturret-infeed.mjs'
import {trackShot,fieldExit} from './bioturret-aim.mjs'
const {PI,sin,cos,min,max,abs,hypot,atan2}=Math
const dt=1/60,rad=PI/180,headingOf=a=>atan2(sin(a),cos(a))
const cap=(x,l,h)=>max(l,min(h,x)),dist=(u,v)=>hypot(u.x-v.x,u.y-v.y)
const at=(p,r,a)=>({x:p.x+r*cos(a),y:p.y+r*sin(a)})
const near=(b,list)=>list.reduce((p,q)=>dist(b,p)<dist(b,q)?p:q)
const standoff=2.1336+.0458709093
const intakeTravel=.9 // R2 75:1, 36.62 A trial. 101.5° about the intake pivot.
export const isBioTurret=id=>id==='bioturret'||id==='bioturret-fixed'
function pose(b){
 const r=b.r2
 for(const k of ['turretYaw','shuttleYaw','flyAngle','rollerAngle','indexAngle','shuttleAngle','shuttleAngleA','shuttleAngleB','followerAngle'])b[k]=r[k]||0
 b.camAngle=r.camAngle;b.hoodTrim=r.hoodTrim;b.flyRPM=b.rpm=r.rpm;b.load=r.seeds.length
 // No cargo positions are derived from BioBean's stowed-pitch stations.
 b.seedCenters=[];b.seedSides=[];b.seedYaws=[]
}
function local(b,p){
 const x=p.x-b.x,y=p.y-b.y,c=cos(b.a),s=sin(b.a)
 const X=x*c+y*s,Y=y*c-x*s
 const {yaw,roll}=facing(p,b.a),v=p.body.angvel()
 const dx=p.vx-b.vx,dy=p.vy-b.vy
 return {x:X,y:Y,z:p.z,vx:dx*c+dy*s+b.omega*Y,vy:dy*c-dx*s-b.omega*X,vz:p.vz,
  yaw:-yaw,omega:v.z-b.omega,theta:0,spin:v.y*cos(b.a-yaw)-v.x*sin(b.a-yaw),roll}
}
// Recover the moving origin at the contact solver's release substep,
// rather than snapping every exit to the end of the Rapier tick.
function atExit(b,t){
 const f=cap(t/dt,0,1),mix=(u,v)=>u+f*(v-u)
 return {x:mix(b.tickX,b.x),y:mix(b.tickY,b.y),a:b.tickAngle+f*headingOf(b.a-b.tickAngle),
  vx:mix(b.tickVX,b.vx),vy:mix(b.tickVY,b.vy),omega:mix(b.tickOmega,b.omega)}
}
function setup(b,withPreload){
 b.fixed=b.m.id==='bioturret-fixed'
 b.r2=createR2({heading:0,rpm:0,fixed:b.fixed})
 b.r2Tracker={};b.r2Moving=false;b.r2Heading=0;b.r2Manual=false;b.r2Intake=0;b.r2Fired=0
 if(withPreload){
  const seed=addSeed(b.r2,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
  seed.fieldId='preload-'+b.i
 }
 pose(b);syncPayload(b)
}
export class TurretMatch extends BeforeCore{
 constructor(...args){
  super(...args)
  this.turretBots=this.bots.filter(b=>isBioTurret(b.m.id))
  for(const b of this.turretBots)setup(b,true)
  // Give the original station updater only its own robots, but keep the
  // complete match as receiver of inventory, flight, and score operations.
  this.stationView=Object.create(this)
  this.stationView.bots=this.bots.filter(b=>!b.r2)
  for(const op of ['fly','reverseOut','fire','log'])this.stationView[op]=this[op].bind(this)
 }
 // The parent wall assist can immobilize a loose Seed. R2 uses the
 // measured velocity of the live Rapier body instead.
 supportPinned(){BeforeCore.prototype.supportPinned.call(this.stationView)}
 previewClimb(i){
  // Match preview clears the selected robot's payload into alliance supply.
  const b=this.bots[i]
  if(b.r2){this.supply[b.team]+=b.load;setup(b,false)}
  return super.previewClimb(i)
 }
 climb(b){
  if(b.r2&&(b.load||abs(b.turretYaw)>.25*rad||abs(b.shuttleYaw)>.25*rad)){b.action='Empty and park for Barn';return}
  super.climb(b)
 }
 goal(b,door,manual){
  if(!isBioTurret(b.m.id))return super.goal(b,door,manual)
  const {g,aim}=super.goal(b,false,manual)
  const a=b.m.id==='bioturret-fixed'?aim:b.a
  return {g,aim,p:at(at(g,standoff,aim),.184,a)}
 }
 pickup(b){
  if(!b.r2)return super.pickup(b)
  if(this.disabled||this.done||b.engaged||b.mouth!==1||b.load>=2||b.wait>0||b.r2Reverse)return
  // Lock out a second pickup until the first Seed has cleared the
  // front mechanism. The throat controller owns the second stop.
  if(b.r2.seeds.some(p=>p.x>=.30))return
  for(const p of this.pieces){
   if(p.type!=='seed'||!p.body||p.z>.09||p.z<.066||dist(p,b)>.94)continue
   const start=local(b,p)
   // Enter the R2 contact solver only upon reaching the installed lead
   // tread. Keep the exact relative pose, translation and angular velocity.
   if(start.x<b.hx||start.x>rollerReach(start.yaw,start.z,p.r,true)||abs(start.y)>.173||abs(start.roll)>5*rad||this.contactFace(b,p)<0)continue
   const q=addSeed(b.r2,start)
   if(!q)return
   q.fieldId=p.id
   transfer(b,p,true)
   this.pieces.splice(this.pieces.indexOf(p),1)
   this.physics.remove(p);pose(b);syncPayload(b)
   b.seek=null;b.lastPickup=this.t;b.wait=.1;b.action='Roller contact'
   this.log(b,'Seed '+q.fieldId+' · intake contact')
   return
  }
 }
 // Align the bearing center, not the origin of the robot. Chassis rotation
 // is only required on the fixed machine. A held trigger requests both shots.
 score(b,door,manual){
  if(!b.r2)return super.score(b,door,manual)
  const {g,p,aim}=this.goal(b,false,manual)
  b.goal=b.r2Goal=g;b.shotSpot=p
  if(manual&&b.r2Manual&&!b.fixed){
   b.r2Fire=true;b.action='Manual Silo feed';return
  }
  // The driver retains the direction of travel. Give the shooter a
  // tractable velocity range even at full keyboard input. With no drive
  // request the original stationary alignment remains available.
  if(manual&&!b.fixed&&hypot(b.requestX,b.requestY)>.04){
   const k=min(1,2/hypot(b.requestX,b.requestY))
   b.requestX*=k;b.requestY*=k
   b.r2Moving=true;return
  }
  this.go(b,p,b.fixed?aim:b.a)
  if(!manual&&!b.fixed&&dist(b,p)>.55&&dist(b,p)<4.2&&b.r2.state==='aim'){
   const k=min(1,1.35/max(.01,hypot(b.requestX,b.requestY)))
   b.requestX*=k;b.requestY*=k;b.r2Moving=true
  }
  const hub=at(b,-.184,b.a)
  b.r2Heading=b.fixed?0:headingOf(atan2(hub.y-g.y,hub.x-g.x)-b.a)
  const aligned=dist(b,p)<.065&&abs(headingOf(aim-b.a-b.turretYaw))<.035
  b.r2Fire=aligned&&hypot(b.vx,b.vy)<.18&&abs(b.omega)<.15
  b.action=b.r2Fire?'Feed Silo':'Align to Silo'
 }
 drive(b,u){
  if(!b.r2)return super.drive(b,u)
  b.live=!!u&&this.t>=15
  if(this.t<15)b.autoTicks++
  b.cool=max(0,b.cool-dt);b.wait=max(0,b.wait-dt);b.stickRate=null
  b.requestX=b.requestY=b.requestYaw=0
  b.r2Moving=b.r2Fire=b.r2Reverse=b.collecting=false
  b.mouthTo=b.deployTo=b.deploy=0;b.goal=b.shotSpot=null;b.guard=null
  if(b.engaged){this.ascent(b);return}
  const end=b.live?u.climb&&this.left<=20:this.left<=17.45
  if(end&&!b.load){
   b.r2Heading=0;this.align(b)
  }else if(b.live){
   if(u.special&&!b.fixed)b.r2Manual=!b.r2Manual
   if(u.r2Yaw&&!b.fixed){
    b.r2Manual=true
    b.r2Heading=cap(b.r2Heading+u.r2Yaw*dt*90*rad,-PI,PI)
   }
   b.collecting=!!u.intake&&!u.fold&&b.load<2
   b.r2Reverse=!!u.eject
   if(b.collecting||b.r2Reverse)b.mouthTo=1
   const scale=b.speed*(u.speed??1)/max(1,hypot(u.x||0,u.y||0))
   b.requestX=(u.x||0)*scale;b.requestY=(u.y||0)*scale;b.stickRate=u.turn||0
   b.action=b.r2Reverse?'Reverse feed':b.collecting?'Intake':b.r2Manual?'Manual heading':'Silo aim'
   if((u.score||end)&&b.load&&!b.r2Reverse){
    if(b.fixed||(!b.r2Manual&&hypot(b.requestX,b.requestY)<=.04))b.stickRate=null
    this.score(b,false,true)
   }
  }else if(b.load&&(b.cycles===0||b.batch||b.load===2||end||this.t-b.lastPickup>2.6||!this.pieces.length)){
   b.batch=true;b.seek=null;this.score(b,false,false)
  }else if(b.role==='Defend'&&this.t>15&&!end){
   const opp=this.bots[(1-b.team)*3+b.i%3]
   b.guard=opp.i;this.go(b,{x:cap(opp.x,-3.6,3.6),y:cap(opp.y,-1.8,1.8)},atan2(opp.y-b.y,opp.x-b.x))
   b.action='Defend'
  }else this.take(b)
  if(b.engaged)return
  const tracker=b.r2Tracker
  b.r2Hood=0;b.r2RPM=G.commandRpm
  if(!this.animated&&!b.fixed&&(b.r2Moving||b.r2.state==='fire'&&tracker.committed)){
   const motion={x:b.x,y:b.y,a:b.a,vx:b.vx,vy:b.vy,omega:b.omega,
    ax:(b.vx-(b.tickVX??b.vx))/dt,ay:(b.vy-(b.tickVY??b.vy))/dt}
   const cmd=trackShot(tracker,b.r2,motion,b.r2Goal)
   b.r2Hood=cmd.hoodIndex??b.r2.hoodTarget;b.r2Heading=cmd.heading;b.r2RPM=cmd.rpm;b.r2Fire=cmd.fire
   b.action=cmd.reason+' · '+hypot(b.vx,b.vy).toFixed(1)+' m/s'+(cmd.lead!=null?' · '+Math.round(cmd.lead/rad)+'° lead':'')
  }else{
   tracker.plan=tracker.committed=null
  }
  b.r2Retry=!this.animated&&recoverMouth(b.r2,b.r2Reverse)
  const retry=b.r2.recovery?.mode
  b.r2Stalled=retry==='stalled'
  if(retry)b.action=retry==='back'?'Regrip Seed':retry==='pull'?'Intake retry':
   retry==='meter'?'Meter transfer':'Intake stalled · Q / LB'
  if(b.r2.seeds.some(p=>p.x>.28))b.mouthTo=1
  if(!b.live&&b.mouthTo){
   // With a Seed in the shared lift, meter the head and keep the
   // deployed approach available at 1 m/s. Retain the folding limit.
   const slow=retry==='back'||retry==='pull'||b.r2Reverse
   const speed=hypot(b.requestX,b.requestY),limit=slow ? .25 : b.mouth===1?(b.load?1:1.15):.65
   if(speed>limit){b.requestX*=limit/speed;b.requestY*=limit/speed}
  }
  // While loaded, rate-limit the requested velocity vector. Measured
  // chassis acceleration (including collisions) still enters the solver.
  // Step from the last request, since the wheels close only part of each
  // step. Restart from the measured speed when a hit leaves them far apart.
  if(!b.live&&b.load){
   const last=b.r2Ramp,from=last&&hypot(last.x-b.vx,last.y-b.vy)<.14?last:{x:b.vx,y:b.vy}
   const dx=b.requestX-from.x,dy=b.requestY-from.y,v=hypot(dx,dy),step=dt*2.5
   if(v>step){b.requestX=from.x+step*dx/v;b.requestY=from.y+step*dy/v}
   b.r2Ramp={x:b.requestX,y:b.requestY}
  }else b.r2Ramp=null
  const next=travel(b.r2Intake,b.mouthTo,dt/intakeTravel)
  // Avoid deploying through a loose Seed directly below the moving truss.
  const blocked=next>b.r2Intake&&this.pieces.some(p=>{
   const dx=p.x-b.x,dy=p.y-b.y,x=dx*cos(b.a)+dy*sin(b.a),y=dy*cos(b.a)-dx*sin(b.a)
   return x>b.hx&&x<.72&&abs(y)<.29&&p.z<.4
  })
  if(!blocked)b.r2Intake=next
  else b.action='Clear intake sweep'
  b.mouth=strokeAt(b.r2Intake,1)
  if(b.mouthTo&&b.mouth===1)this.pickup(b)
 }
 updateSeeds(impacts,disabled){
  BeforeCore.prototype.updateSeeds.call(this.stationView,impacts,disabled)
  for(const b of this.turretBots){
   if(b.engaged)continue
   if(this.animated){animateTurret(this,b,disabled);continue}
   const r=b.r2,c=cos(b.a),s=sin(b.a)
   const ax=(b.vx-b.tickVX)/dt,ay=(b.vy-b.tickVY)/dt
   const start=r.time
   const armed=!disabled&&b.r2Fire
   // Last safety veto on a collision during the command tick. After
   // commitment the feed cannot be recalled and the shot can still miss.
   const veto=b.r2Moving&&(hypot(ax,ay)>.85||abs(b.omega)>.10)
   if(disabled||veto){b.r2Tracker.plan=null;if(r.state!=='fire')b.r2Tracker.committed=null}
   stepR2(r,dt,{hoodIndex:b.r2Hood,heading:b.r2Heading,rpm:b.r2RPM??G.commandRpm,disabled,fire:armed&&!veto,
    intake:b.mouth===1&&b.mouthTo===1&&!disabled&&!b.r2Stalled,reverse:!disabled&&b.r2Reverse,
    regrip:b.r2Retry,field:true,
    approach:c*b.vx+s*b.vy,ax:c*ax+s*ay,ay:c*ay-s*ax})
   pose(b)
   for(const q of r.released.splice(0)){
    const origin=atExit(b,q.exit+q.interval-start)
    const f=fieldExit(origin,q),g=b.r2Tracker.committed?.g||b.r2Goal||this.goal(b,false,true).g
    b.r2LastShot={origin,q,f,g,assisted:!!b.r2Tracker.committed}
    b.r2Tracker.committed=null
    const id=q.fieldId??q.id
    this.flights.push({...f,b,g,id,type:'seed',kind:'silo',origin:{x:f.x,y:f.y,z:f.z},
     bearing:atan2(f.vy,f.vx),velocity:[f.vx,f.vy,f.vz],r:.07366,trail:[],age:0})
    transfer(b,{...f,type:'seed'},false)
    b.tries++;b.r2Fired++;b.action='Silo release'
    b.plan.push({x:b.x,y:b.y,cmd:'Silo'})
    this.log(b,'Seed '+id+' · Silo release')
    if(!b.load){b.cycles++;b.batch=false}
   }
   for(const q of r.lost.splice(0)){
    b.r2Tracker.committed=null
    const f=fieldExit(b,q),p=this.drop(f.x,f.y,f.z,f.vx,f.vy,f.vz,b.team)
    p.id=q.fieldId??p.id
    p.q={x:0,y:0,z:sin(f.rotation/2),w:cos(f.rotation/2)}
    p.body.setRotation(p.q,true)
    p.body.setAngvel({x:-sin(f.rotation)*q.spin,y:cos(f.rotation)*q.spin,z:b.omega+q.omega},true)
    transfer(b,p,false);b.batch=false;b.wait=.25
    this.log(b,'Seed '+p.id+' · back in play')
   }
   syncPayload(b)
  }
 }
}
