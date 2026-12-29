// A staged drive-by in port coordinates. The port is fixed throughout.
// Chassis motion here is a prescribed swerve path, unlike live Playground.
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
import {fieldExit,solveWindow,trackShot} from './bioturret-aim.mjs'
import {stepShot} from './bio-shot.mjs'
import G from './bioturret-contact.json' with {type:'json'}
const {sin,cos,PI,hypot,min,abs}=Math
const profiles={
 // X, Y of bearing at start, velocity and acceleration in field coordinates
 left:[1.68,-2.30,0,2],right:[1.68,2.30,0,-2],
 in:[3.48,0,-1.25,0],out:[.94,0,.75,0],
 diagonal:[2.95,-1.92,-.78,1.48],arc:[1.50,-1.60,.43,1.40,-.43,0],
 unassisted:[1.68,-2.30,0,2]
}
export const motionModes=Object.keys(profiles)
const keys=['camAngle','hoodTrim','turretYaw','shuttleYaw','flyAngle','rollerAngle','indexAngle','shuttleAngle','shuttleAngleA','shuttleAngleB','followerAngle','rpm']
const dt=1/60
function drawSeed(p,b){
 const f=fieldExit(b,p)
 return {id:p.id,type:'seed',pos:[f.x,f.y,f.z],rotation:[0,p.theta,f.rotation],held:p.stage!=='wheel'}
}
export function simulateMotion({mass=.170,angle=0,mode='left',sample=true,profile=profiles[mode],disabled=false}={}){
 if(!profile||!Number.isFinite(angle))throw Error('Invalid drive-by')
 const [x,y,u,v,ax=0,ay=0]=profile,a=angle*PI/180,c=cos(a),sn=sin(a)
 const g={normal:0,x:0,y:0,z:1.4478}
 const chassis=t=>({a,x:x-G.pivot*c+u*t+.5*ax*t*t,y:y-G.pivot*sn+v*t+.5*ay*t*t,
  vx:u+ax*t,vy:v+ay*t,ax,ay,omega:0})
 const s=createR2({mass}),frames=[],releases=[],tracker={}
 // Prepare a real preload in the index. Run the lift, flywheel, turret and
 // shuttle to a settled hold before starting the moving test. No in-flight
 // reset, preassigned launch speed or enforced turret/Seed pose.
 // Use a coarse 5° pre-aim for the incoming shooting lane. Keep
 // independent servo travel and cable limits even at the wrap.
 let preAim,predicted
 for(let ticks=25;ticks<=103&&!predicted;ticks+=6){
  preAim=ticks*dt
  predicted=solveWindow(chassis(0),g,preAim)
 }
 if(mode==='unassisted'&&!predicted)throw Error('Missing direct-aim control')
 const reference=mode==='unassisted'&&predicted?
  Math.atan2(sin(predicted.heading-predicted.lead),cos(predicted.heading-predicted.lead)):predicted?.heading??0
 const initial=Math.round(reference*36/PI)*PI/36
 const seed=addSeed(s,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
 for(let i=0;i<240;i++){
  stepR2(s,dt,{heading:initial,fire:false})
  if(s.state==='aim'&&s.time-s.events.at(-1).t>.3&&abs(s.rate)<.01&&abs(s.shuttleYaw-initial)<.002)break
 }
 const start=s.time
 let flight=null,hits=0,resolved=0,command={},committed,phase='Staged'
 for(let i=0;i<=180;i++){
  const t=i*dt,b=chassis(t)
  if(i){
   const prev=chassis(t-dt)
   command=trackShot(tracker,s,{...prev,disabled},g)
   // Control trial. Use the same speed and launch window, but aim
   // directly at the port from the projected release location.
   if(mode==='unassisted'&&predicted){
    command={heading:reference,lead:0,rpm:predicted.rpm,hoodIndex:predicted.hoodIndex,fire:t-dt>=preAim-1e-9&&s.state==='aim',reason:'Direct aim'}
   }
   if(command.fire)committed={...command,t:t-dt}
   stepR2(s,dt,{...command,ax:ax*c+ay*sn,ay:ay*c-ax*sn,disabled})
   phase=command.reason
   if(s.released.length&&!flight){
    const q=s.released[0],when=q.exit+q.interval-start,pose=chassis(when)
    const f={...fieldExit(pose,q),id:q.id,t:when,age:0,b:pose,q}
    releases.push(f);flight={...f,g,theta:q.theta}
   }
   if(flight&&!resolved){
    phase='Flight'
    while(flight.t<t-1e-9&&!resolved){
     const h=min(1/600,t-flight.t),result=stepShot(flight,h)
     flight.t+=h;flight.theta+=h*flight.spin
     if(result!=='flight'){resolved++;hits+=Number(result==='hit');phase=result==='hit'?'Scored':'Miss'}
    }
   }
  }
  if(sample){
   const draw=s.seeds.map(p=>drawSeed(p,b))
   if(flight&&!resolved)draw.push({id:seed.id,type:'seed',pos:[flight.x,flight.y,flight.z],rotation:[0,flight.theta,flight.rotation],held:false})
   frames.push({...b,t,b:Object.fromEntries(keys.map(k=>[k,s[k]||0])),draw,
    hits,resolved,phase,exits:releases.length,lead:committed?.lead??command.lead??0})
  }
  if(resolved||s.lost.length||b.x+G.pivot*c<.75)break
 }
 return {frames,s,g,committed,releases,hits,resolved,count:1,ok:hits===1&&!s.collision&&!s.overload,start}
}
