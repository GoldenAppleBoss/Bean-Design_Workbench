// Rev G. Passive yaw and feed along the nominal CAD path. SI throughout.
// +X is out, positive yaw takes the long axis from +Y toward +X.
const {sqrt, abs, min, max, sin, cos, PI, hypot, atan2} = Math
const rad=PI/180, clip=(v,lo,hi)=>max(lo,min(hi,v))
const h=1/1200
export const passiveLimits=Object.freeze({x:.730,dx:.02,dy:.025,feedX:.520,feedY:.0284,feedYaw:3*rad,timeout:1.2})
const L=passiveLimits
const A=[.6293019853591429,.1492], B=[.5029507163310416,.03576435118822434],M=[.5209507163310416,.29915],T=[.5069029567759824,.06306599574428312],K=[.4303,.1603]
const path=[[2,73.66],[.685,73.66],[.68,72.19543],[.675,70.77113],[.67,69.49458],[.665,68.36581],[.66,67.38477],[.655,66.5515],[.65,65.86598],[.645,65.32821],[.64,64.93819],[.635,64.69594],[.63,64.60143],[.625,64.65468],[.62,64.8557],[.615,65.20446],[.61,65.70096],[.605,66.34522],[.6,67.13725],[.595,68.07702],[.59,69.16455],[.585,71.45961],[.57,88.16749],[.565,93.73677],[.56,100.26622],[.555,106.97623],[.52,153.35288],[.51,166.60336]]
function track(s){
 let j=1
 while(j<path.length-1&&path[j][0]>s.forward)j++
 const [x,z]=path[j-1],[u,v]=path[j],slope=(v-z)*.001/(x-u)
 s.z=z*.001+slope*(x-s.forward)
 s.tx=-1/sqrt(1+slope*slope);s.tz=-s.tx*slope
}
export function startPassive({yaw=0,side=0,forward=L.x,speed=1,lateral=0,omega=0,mass=.170,length=.254,diameter=.14732,
  tread=2.25,grip=.50,carpet=.28,stiffness=2500,fin=.025,damping=35,scrub=.045,creep=.15,patch=1.2,lower=.25,entrain=.5}={}){
 const a=length/2,b=diameter/2
 const s={yaw,side,forward,speed,lateral,omega,mass,a,b,tread,grip,carpet,stiffness,fin,damping,scrub,creep,patch,lower,entrain,
  I:mass*(a*a+b*b)/5,v:speed,vx:-speed,vy:lateral,age:0,ticks:0,fraction:0,status:'feed',fault:'',
  top:{},bottom:{},deck:{},ground:{},kick:0,torque:0,peak:0,peakClosure:0,sideLoad:0,sideDeflection:0,peakLoad:0,peakOmega:0}
 track(s)
 if(![yaw,side,forward,speed,lateral,omega,mass,a,b,tread,grip,carpet,stiffness,fin,damping,scrub,creep,patch,lower,entrain].every(Number.isFinite)||
  min(mass,a,b,stiffness,creep)<=0||min(grip,carpet,damping,scrub,patch,lower,entrain)<0)fault(s,'Invalid dimensions or state')
 return s
}
function fault(s,why){
 s.fault=why;s.status='fault'
}
// A flat ellipsoid projects to an ellipse with squared semiaxes w2 and b².
// Try the straight belt or deck first. At its upstream end, maximize the
// separating distance of the supporting plane to the circular wrap or toe.
function face(s,p,o,e,r){
 let x=s.forward-o[0],z=s.z-o[1],nx,nz
 let d=0
 if(e){
  const ex=e[0]-o[0],ez=e[1]-o[1],l=hypot(ex,ez)
  nx=ez/l;nz=-ex/l
  if(o===A){nx=-nx;nz=-nz}
  d=sqrt(s.w2*nx*nx+s.b*s.b*nz*nz)
  if((x-nx*s.w2/d)*ex+(z-nz*s.b*s.b/d)*ez>0){
   p.nx=nx;p.nz=nz;p.d=d;p.g=r+d-x*nx-z*nz;return
  }
 }
 let t=atan2(z*s.w2,x*s.b*s.b)
 for(let j=0;j<5;j++){
  nx=cos(t);nz=sin(t)
  d=sqrt(s.w2*nx*nx+s.b*s.b*nz*nz)
  const gap=x*nx+z*nz-d
  const step=(z*nx-x*nz+(s.w2-s.b*s.b)*nx*nz/d)/max(.01,gap+s.w2*s.b*s.b/(d*d*d))
  if(abs(step)<1e-7)break
  t+=clip(step,-.45,.45)
 }
 p.nx=nx;p.nz=nz;p.d=d;p.g=r+d-x*nx-z*nz
}
// For the supporting normal n, contact location is -Q n / sqrt(n·Q n).
// A positive skew puts the first lower reaction at y<0, giving negative
// generalized torque y Fx - x Fy. The rib shear has a fixed physical sign.
// Elastoviscous normal force and a shared Coulomb budget for slip and spin.
// Carpet moves in -X, the deck is fixed and both drives use one tread speed.
function apply(s,p,dir,mu,bias=0,share=1){
 const {nx,nz,d,g}=p
 p.N=0;p.tau=0
 if(g<=0)return
 const y=-s.cross*nx/d,x=-s.w2*nx/d
 if(bias&&abs(s.side+y)>.1005)bias=0
 const vx=s.v*s.tx+s.omega*y,vz=s.v*s.tz,vy=s.vy-s.omega*x
 const vn=vx*nx+vz*nz
 const N=p.N=share*max(0,g*s.stiffness-s.damping*vn)
 const tx=-nz*dir,tz=nx*dir
 const du=(p===s.ground?s.speed:p===s.deck?0:s.tread*s.entrain)-vx*tx-vz*tz
 const rad=s.patch*sqrt(g*s.b)
 const dy=-(p===s.ground?1:s.scrub)*vy,twist=-s.omega*rad
 const k=N*mu/max(s.creep,hypot(du,dy,twist))
 const shear=k*du,lat=k*dy+bias*N,fx=N*nx+tx*shear,fz=N*nz+tz*shear
 s.force+=fx*s.tx+fz*s.tz
 s.lateralForce+=lat
 p.tau=y*fx-x*lat+rad*k*twist
 s.torque+=p.tau
 if(bias)s.kick=bias*N
}
// Horizontal support against the straight cheeks and each short flare.
// The angle at x=.635 is a single continuous corner.
function guide(s){
 const c=(s.a*s.a+s.b*s.b)-s.w2, width=sqrt(c), side=Math.sign(s.side)
 if(abs(s.side)+width<=.1549)return
 const w=side*s.cross, slope=.0301/.048
 let x=w/width,y=side*width,nx=0,ny=-side
 if(s.forward+x>.635){
  const d=sqrt(c-2*w*slope+s.w2*slope*slope)
  x=(w-s.w2*slope)/d
  y=side*(c-w*slope)/d
  if(s.forward+x<.635){
   x=.635-s.forward
   y=side*(w*x+s.a*s.b*sqrt(max(0,s.w2-x*x)))/s.w2
   nx=clip((w*side*y-c*x)/(s.w2*y*side-w*x),0,slope)
  }else nx=slope
  const l=hypot(nx,ny);nx/=l;ny/=l
 }
 if(s.forward+x>.683)return
 const g=-(s.forward+x-.635)*nx-(s.side+y-.1549*side)*ny
 if(g<=0)return
 const vn=(s.v*s.tx+s.omega*y)*nx+(s.vy-s.omega*x)*ny
 const N=max(0,g*s.stiffness-s.damping*vn)
 s.force+=N*nx*s.tx
 s.lateralForce+=N*ny
 s.torque+=N*(y*nx-x*ny)
 s.sideLoad=max(s.sideLoad,N);s.sideDeflection=max(s.sideDeflection,g)
}
function advance(s){
 const {top,bottom,deck,ground}=s
 const flat=s.a*s.a-s.b*s.b,j=sin(s.yaw)
 s.w2=s.b*s.b+flat*j*j
 s.cross=flat*j*cos(s.yaw)
 face(s,top,A,M,.020)
 face(s,bottom,B,null,.020)
 face(s,deck,T,K,0)
 ground.nx=0;ground.nz=1;ground.d=s.b;ground.g=s.b-s.z+s.mass*9.81/s.stiffness
 s.torque=s.lateralForce=s.kick=0
 s.force=-s.mass*9.81*s.tz
 apply(s,top,-1,s.grip)
 apply(s,ground,1,s.carpet)
 bottom.N=deck.N=bottom.tau=deck.tau=0
 // Approximate the load share of the adjacent ramp and roller by
 // their squared positive intrusions. The softer ribs fold to 20 mm radius.
 const bd=max(0,bottom.g)**2,dd=max(0,deck.g)**2
 const fraction=bd/(bd+dd||1)
 apply(s,deck,1,.10,0,1-fraction)
 apply(s,bottom,1,s.lower,s.fin*max(0,1-bottom.g/.020),fraction)
 if(bottom.N>0){s.lastB=s.yaw;s.lastX=s.forward;s.lastTime=s.age}
 s.peakClosure=max(s.peakClosure,top.g+max(s.b-s.z,bottom.g,deck.g))
 guide(s)
 s.peak=max(s.peak,top.g,bottom.g,deck.g)
 s.peakLoad=max(s.peakLoad,top.N,bottom.N,deck.N)
 s.v+=h*s.force/s.mass
 s.vy+=h*s.lateralForce/s.mass
 s.omega+=h*s.torque/s.I
 s.peakOmega=max(s.peakOmega,abs(s.omega))
 s.vx=s.v*s.tx
 s.forward=max(L.feedX,s.forward+h*s.vx)
 s.side+=h*s.vy
 s.yaw+=h*s.omega
 track(s)
 s.age=++s.ticks*h
 // Outcome labels are simulation checks. No contact force reads them.
 if(s.forward<=L.feedX){
  if(abs(Math.atan(Math.tan(s.yaw)))>L.feedYaw)fault(s,'Feed skew')
  else if(abs(s.side)>L.feedY)fault(s,'Side clearance')
  else s.status='ready'
 }else if(s.age>=L.timeout)fault(s,'Feed timeout')
}
export function stepPassive(s,dt){
 if(s.status!=='feed')return s.status
 if(!Number.isFinite(dt)||dt<0)fault(s,'Invalid time step')
 s.fraction+=dt
 while(s.fraction+1e-12>=h&&s.status==='feed'){
  advance(s);s.fraction-=h
 }
 return s.status
}
