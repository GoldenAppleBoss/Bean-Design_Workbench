// Common feed solution across both Seed masses. No mass sensor or driver waypoints.
import {wrap,advance,intercept,aimed,direct,hub} from './trajectory.mjs'
const {sin,cos,min,max,hypot,abs,atan2,PI,sqrt}=Math
export const defaults={reserve:.040,releaseMargin:.022,maxOmega:.01,maxAccel:.06,age:.05}
const finite=Number.isFinite
export function blocked(b,g,c=defaults){
 if(!g||![g.x,g.y,g.normal,g.z,g.depth,b.x,b.y,b.a,b.vx,b.vy,b.omega,b.ax??0,b.ay??0,b.age??0].every(finite))return 'Telemetry'
 if(b.disabled||b.age>c.age)return 'Pose stale'
 if(abs(b.omega)>c.maxOmega||hypot(b.ax||0,b.ay||0)>c.maxAccel)return 'Steady speed'
 return null
}
export function track(b,g){
 const h=hub(b)
 return wrap(atan2(g.y-h.y,g.x-h.x)-b.a-PI)
}
export function confirm(b,g,k,heading){
 let margin=Infinity
 for(const s of k.ks){
  const reserve=aimed(b,g,0,s,heading)
  if(!finite(reserve))return -Infinity
  margin=min(margin,reserve)
 }
 return margin
}
export function solve(b,g,rows,{reserve=.04,lock=null,refine=true}={}){
 let best=null
 const c=cos(g.normal),s=sin(g.normal),h=hub(b)
 if((h.x-g.x)*c+(h.y-g.y)*s<.4)return null
 for(const row of rows){
  const k=row.ks
  const near=intercept(b,g,k[0]),far=intercept(b,g,k[1])
  if(!finite(near+far))continue
  const diff=wrap(far-near)
  const center=wrap(near+.5*diff)
  if(abs(diff)>.25)continue
  const density=refine?[0,-.25,.25]:[0]
  for(const t of lock==null?density:[0]){
   const heading=lock??wrap(center+t*diff),room=confirm(b,g,row,heading)
   if(room>=reserve&&(!best||room>best.reserve)){
    best={rpm:row.rpm,ratio:row.ratio,heading,reserve:room,lead:wrap(heading-direct(b,g,k[0])),row}
   }
  }
 }
 return best
}
// Find the earliest robust window the two drives can reach. The measured
// controls still check both angles and RPM just before commitment.
export function search(b,g,rows,feasible,{start=0,end=1.5,step=.05,lock=null,reserve=.04}={}){
 if(blocked(b,g))return null
 for(let t=start;t<=end+1.e-8;t+=step){
  const at=advance(b,t)
  const k=solve(at,g,rows,{lock,reserve})
  if(k&&feasible(k,t))return {...k,wait:t}
  if(k&&lock==null&&abs(k.heading)>PI-.16){
   // A feasible turn can meet the aperture before reaching the opposite
   // cable stop. Evaluate that angle against both independent flight curves.
   for(const sign of [-1,1]){
    const bound=solve(at,g,rows,{lock:sign*(PI-.015),reserve})
    if(bound&&feasible(bound,t))return {...bound,wait:t}
   }
  }
 }
 return null
}
export function gripTarget(yaw,current){
 // The long axis is bidirectional. Grip zero is chassis +Y and launcher zero is −X.
 let best=Infinity,target
 for(let n=-2;n<=2;n++){
  const a=yaw+PI*.5+n*PI
  // Favor co-turning to avoid sweeping a loaded tip under the opposite tire.
  const cost=abs(current-a)+2*abs(yaw-PI/2-a)
  if(abs(a)>PI-.015||abs(yaw-a)>PI||cost>=best)continue
  target=a;best=cost
 }
 return target
}
export function travel(delta,limit,accel,v=0){
 const r=abs(delta-.5*v*abs(v)/accel)
 return abs(v)/accel+(r<=limit*limit/accel?2*sqrt(r/accel):r/limit+limit/accel)
}



