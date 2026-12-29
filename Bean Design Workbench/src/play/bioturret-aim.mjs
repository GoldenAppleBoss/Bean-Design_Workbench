// R2E. Plan in the Silo frame. Positive X points out of the aperture.
// The controller gets odometry, a fixed port, motor feedback and a staged
// switch. It never sees Seed mass, simulated outcomes or future poses.
import G from './bioturret-contact.json' with {type:'json'}
import layout from './bio-layout.json' with {type:'json'}
const {PI,hypot,sin,cos,atan2,sqrt,abs,min,max}=Math
const wrap=a=>atan2(sin(a),cos(a))
const d=layout.silos[0].boreDepth/2000,R=layout.silos[0].portRadius/1000
const step=1/60
// Settled contact sweep for each hood stop. RPM, horizontal/vertical m/s,
// delay (s), forward reach and exit height (m). Evaluate both masses.
import curves from './bioturret-curve.json' with {type:'json'}
export function calibration(rpm,hood=0){
 const knots=curves[hood]
 if(rpm<knots[0][0]||rpm>knots.at(-1)[0])throw RangeError('Outside the measured hood sweep')
 const i=knots.findIndex(k=>k[0]>=rpm),a=knots[Math.max(0,i-1)],b=knots[i]
 return a.map((v,j)=>v+(b[j]-v)*(rpm-a[0])/(b[0]-a[0]||1))
}
const stops=[0,-4,4]
// Convert the actual contact exit exactly once, including chassis yaw.
// Turret motion is already present in the contact model.
export function fieldExit(b,q){
 const c=cos(b.a),s=sin(b.a),x=q.x*c-q.y*s,y=q.x*s+q.y*c
 return {x:b.x+x,y:b.y+y,z:q.z,vx:b.vx-b.omega*y+q.vx*c-q.vy*s,
  vy:b.vy+b.omega*x+q.vy*c+q.vx*s,vz:q.vz,rotation:b.a+q.yaw,omega:b.omega+q.omega,spin:q.spin}
}
function forecast(b,g,t){
 const c=cos(g.normal),s=sin(g.normal),a=b.a+b.omega*t-g.normal
 const ax=b.ax||0,ay=b.ay||0
 const x=b.x-g.x+b.vx*t+.5*ax*t*t,y=b.y-g.y+b.vy*t+.5*ay*t*t
 const vx=b.vx+ax*t,vy=b.vy+ay*t
 return {x:c*x+s*y+G.pivot*cos(a),y:c*y-s*x+G.pivot*sin(a),a,w:b.omega,
  u:c*vx+s*vy-G.pivot*b.omega*sin(a),v:c*vy-s*vx+G.pivot*b.omega*cos(a)}
}
// Drag acts along velocity. Horizontal direction stays constant. Solve
// |hub + chassisVelocity * S| = reach + horizontalSpeed * S, where
// S is flight time weighted by the horizontal speed remaining under drag.
function intercept(p,h,reach){
 const x=p.x+d,y=p.y,k=h*h-p.u*p.u-p.v*p.v
 if(p.x<.65||k<.05)return NaN
 const b=x*p.u+y*p.v-h*reach,t=(b+sqrt(b*b+k*(x*x+y*y-reach*reach)))/k
 return atan2(y+p.v*t,x+p.u*t)
}
// Propagate the candidate to mid-bore with quadratic drag. Use distance
// along the port normal as independent variable. Full scoring uses the
// separate field time integrator and actual launch state.
function margin(p,a,h,w,height,reach,exitZ){
 const c=cos(a),s=sin(a),x=p.x-reach*c+d,y=p.y-reach*s
 let u=h*c-p.u-p.w*reach*s
 const v=p.v-h*s-p.w*reach*c
 if(u<1.1||x<.55||x>3.8||x/u>.94)return -Infinity
 const slope=v/u,offset=y+x*slope
 if(abs(offset)>.23)return -Infinity
 const dl=x/16
 let z=exitZ-height,t=0
 for(let j=0;j<16;j++){
  const half=.5*dl/u,k=.057*hypot(u,u*slope,w)
  const m=u*(1-k*half),n=w-(k*w+9.81)*half
  const dt=dl/m,f=.057*hypot(m,m*slope,n)
  z+=n*dt;u-=m*f*dt;w-=(n*f+9.81)*dt;t+=dt
 }
 if(t>.94)return -Infinity
 const r=w/u,dx=.05334*(c-s*slope),dz=-.05334*s*r
 return R-max(hypot(offset+dx,z+dz),hypot(offset-dx,z-dz))-.07366*hypot(1,slope,r)-d*hypot(slope,r)
}
function evaluate(b,g,wait,profile,hoodIndex,locked){
 const [rpm,h,z,l,x,y,H,Z,L,X,Y]=profile
 const mid=forecast(b,g,wait+(l+L)/2)
 // At high crossing speeds an oblique entry leaves little lateral
 // clearance for the trailing end. Wait for a release within 10 degrees
 // of the port normal. Recheck this condition through feed commitment.
 if(abs(mid.v)>1.25&&abs(mid.y)>mid.x*Math.tan(PI/18))return null
 const yaw=locked??wrap(intercept(mid,(h+H)/2,(x+X)/2)-mid.a)
 if(!Number.isFinite(yaw)||abs(yaw)>PI)return null
 const p=forecast(b,g,wait+l),q=forecast(b,g,wait+L)
 const reserve=min(margin(p,p.a+yaw,h,z,g.z,x,y),margin(q,q.a+yaw,H,Z,g.z,X,Y))
 if(!(reserve>0))return null
 return {heading:yaw,rpm,reserve,hoodIndex,lead:wrap(mid.a+yaw-atan2(mid.y,mid.x)),delay:(l+L)/2}
}
export function solveWindow(b,g,wait,current=0){
 let best=null
 for(const hood of stops){
  if(hood!==current&&wait<.08+abs(current-hood)*.35/4)continue
  for(const profile of curves[hood]){
   const option=evaluate(b,g,wait,profile,hood)
   if(option&&(!best||option.reserve>best.reserve))best=option
  }
 }
 return best
}
const idle=(r,reason)=>({heading:r.turretYaw,rpm:G.commandRpm,fire:false,reason})
// Freeze each aim long enough for *both* drives to settle. A continuously
// slewing shuttle would prevent the feed interlock from ever going true.
export function trackShot(tracker,r,b,g){
 const now=r.time
 if(r.state==='fire'&&tracker.committed)return {...tracker.committed,fire:false,reason:'Feeding'}
 tracker.committed=null
 const cancel=why=>{tracker.plan=null;tracker.retry=now;return idle(r,why)}
 if(r.fixed||r.state!=='aim'||!r.seeds.length)return cancel('Staging')
 if(!g||![g.x,g.y,g.z,g.normal,b.x,b.y,b.vx,b.vy,b.a,b.omega,b.ax??0,b.ay??0,b.age??0].every(Number.isFinite)||
    (b.age??0)>.05||b.disabled)return cancel('Check tracking')
 if(abs(b.omega)>.10||hypot(b.ax||0,b.ay||0)>.70||hypot(b.vx,b.vy)>2.5)return cancel('Stabilize drive')
 if(tracker.plan&&tracker.plan.g!==g)tracker.plan=null
 if(!tracker.plan){
  if(now<(tracker.retry||0))return idle(r,'Outside window')
  tracker.retry=now+.075
  // Choose the next opportunity with time to accelerate, settle and
  // spin up. Compare bounded joint travel, never wrap a cable across ±π.
  for(let frames=13;frames<=103;frames+=6){
   const wait=frames*step,option=solveWindow(b,g,wait,r.hoodIndex??0)
   if(!option||option.reserve<.038)continue
   const travel=max(abs(option.heading-r.turretYaw),abs(option.heading-r.shuttleYaw))
   const settle=travel<.001?.16:.32+travel/3
   if(wait<settle||abs(option.rpm-r.rpm)>wait*6300)continue
   tracker.plan={...option,g,feed:now+wait}
   break
  }
 }
 const plan=tracker.plan
 if(!plan)return idle(r,'Outside window')
 const hold=plan.feed-now
 // Re-check the selected slot against current odometry. Never extrapolate a
 // trajectory through a late change in velocity or a disturbed turret.
 const check=evaluate(b,g,max(0,hold),calibration(plan.rpm,plan.hoodIndex),plan.hoodIndex,plan.heading)
 if(!check||check.reserve<.028||hold<-.06)return cancel('Reacquire')
 const ready=r.hoodIndex===plan.hoodIndex&&!r.settle&&abs(plan.heading-r.turretYaw)<.002&&abs(r.turretYaw-r.shuttleYaw)<.004&&
  abs(r.rate)<.015&&abs(r.headRate)<.015&&abs(plan.rpm-r.rpm)<12
 if(hold<=1e-7&&ready){
  tracker.committed={...check,g,fire:true,reason:'Feed'};tracker.plan=null
  return tracker.committed
 }
 return {...check,fire:false,reason:'Tracking'}
}
