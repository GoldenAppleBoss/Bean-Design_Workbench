import {transferRoller,rollers,leadSlope,liner} from './bio-channel.mjs'
import profile from './bio-channel.json' with {type:'json'}
// Passive yaw and feed along the nominal CAD path. SI throughout.
// +X is out, positive yaw takes the long axis from +Y toward +X.
const {sqrt, abs, min, max, sin, cos, PI, hypot, atan2} = Math
const rad=PI/180, clip=(v,lo,hi)=>max(lo,min(hi,v))
const h=1/1200
export const passiveLimits=Object.freeze({x:.730,dx:.02,dy:.025,feedX:.418,feedY:.0284,feedYaw:3*rad,entryDepth:.170,timeout:1.2})
const L=passiveLimits
// Read the same as-built geometry as the pickup and compression studies.
// Both rollers have equal speed in rpm, but different working radii.
const metres=pair=>pair.map(v=>v*.001)
const [A,B]=profile.rollers_mm.map(metres),[heel,K,T]=profile.ramp_mm.map(metres)
// WCP-1270 aluminum sleeve support, 1 in OD, 7/8 in ID, bearings at
// Ã‚Â±209 mm. E = 69 GPa estimate. Keep a rigid-shaft control for comparison.
const EI=69e9*PI*(.0254**4-.022225**4)/64
const bank=rollers.map(([point,r])=>[metres(point),r*.001])

const second=metres(transferRoller[0]),secondRadius=transferRoller[1]*.001
const leadRadius=.024199,liftRadius=.015875
const path=profile.track.filter(([x])=>x>=400).map(([x,,z])=>[x*.001,z])
function track(s){
 let j=1
 while(j<path.length-1&&path[j][0]>s.forward)j++
 const [x,z]=path[j-1],[u,v]=path[j],slope=(v-z)*.001/(x-u)
 s.z=z*.001+slope*(x-s.forward)
 s.tx=-1/sqrt(1+slope*slope);s.tz=-s.tx*slope
}
export function startPassive({yaw=0,side=0,forward=L.x,speed=1,lateral=0,omega=0,mass=.170,length=.254,diameter=.14732,
  deckFriction=.10,tread=2.25,grip=.50,carpet=.28,stiffness=2500,damping=35,scrub=.045,creep=.15,patch=1.2,lower=.25,entrain=.5,compliance=1,taper=leadSlope}={}){
 const a=length/2,b=diameter/2
 const s={deckFriction,yaw,side,forward,speed,lateral,omega,mass,a,b,tread,grip,carpet,stiffness,damping,scrub,creep,patch,lower,entrain,compliance,taper,
  I:mass*(a*a+b*b)/5,v:speed,vx:-speed,vy:lateral,age:0,ticks:0,fraction:0,status:'feed',fault:'',
  top:{},faces:bank.map(()=>({})),bottom:{},transfer:{},deck:{},ground:{},torque:0,peak:0,peakClosure:0,sideLoad:0,sideDeflection:0,peakLoad:0,peakOmega:0}
 track(s)
 if(![deckFriction,yaw,side,forward,speed,lateral,omega,mass,a,b,tread,grip,carpet,stiffness,damping,scrub,creep,patch,lower,entrain,compliance].every(Number.isFinite)||
  min(mass,a,b,stiffness,creep)<=0||min(deckFriction,grip,carpet,damping,scrub,patch,lower,entrain,compliance)<0)fault(s,'Invalid dimensions or state')
 return s
}
function fault(s,why){
 s.fault=why;s.status='fault'
}
// A flat ellipsoid projects to an ellipse with squared semiaxes w2 and bÃ‚Â².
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
// For the supporting normal n, contact location is -Q n / sqrt(nÃ‚Â·Q n).
// A positive skew puts the first lower reaction at y<0, giving negative
// generalized torque y Fx - x Fy. The silicone sleeve has no lateral bias.
// Elastoviscous normal force and a shared Coulomb budget for slip and spin.
// Carpet moves in -X, the deck is fixed and both rollers share a shaft speed.
function apply(s,p,dir,mu,share=1){
 const {nx,nz,d,g}=p
 p.N=0;p.tau=0
 if(g<=0)return
 const ny=p===s.faces[0]?-s.taper:0
 const width2=s.a*s.a+s.b*s.b-s.w2
 const support=sqrt(d*d+2*s.cross*nx*ny+width2*ny*ny)
 let y=-(s.cross*nx+width2*ny)/support,x=-(s.w2*nx+s.cross*ny)/support
 if(p===s.top){
  if(abs(s.side+y)>.202)return
  const q=clip(g/d,0,1)
  x*=1-q;y*=1-q
 }
 const vx=s.v*s.tx+s.omega*y,vz=s.v*s.tz,vy=s.vy-s.omega*x
 const vn=vx*nx+vz*nz+vy*ny
 const spring=max(0,g*s.stiffness-s.damping*vn)
 // A free Seed on the incline cannot maintain a squeeze after release.
 const N=p.N=share*(p===s.deck?min(spring,s.top.N+s.mass*9.81*abs(s.tx)):spring)
 const tx=-nz*dir,tz=nx*dir
 // Once the floor drops away the powered counter-roller replaces
 // the stationary carpet. Both working surfaces now carry the Seed.
 const liftShare=clip((s.z-.09)/.020,0,1)
 const drive=s.tread*(s.entrain+(1-s.entrain)*liftShare)*(p===s.transfer?secondRadius/leadRadius:p===s.bottom?liftRadius/leadRadius:p===s.top?p.radius/leadRadius:1)
 const du=(p===s.ground?s.speed:p===s.deck?0:drive)-vx*tx-vz*tz
 const rad=s.patch*sqrt(g*s.b)
 const dy=-(p===s.ground?1:s.scrub+(1-s.scrub)*liftShare)*vy,twist=-s.omega*rad
 const k=N*mu/max(s.creep,hypot(du,dy,twist))
 const shear=k*du,lat=k*dy+N*ny,fx=N*nx+tx*shear,fz=N*nz+tz*shear
 p.shear=shear
 s.force+=fx*s.tx+fz*s.tz
 s.lateralForce+=lat
 p.tau=y*fx-x*lat+rad*k*twist
 if(p===s.bottom){
  const y0=clip(s.side+y,-.209,.209),left=.209+y0,right=.209-y0
  // First-order normal correction at the point of application of a
  // transverse load on a simply supported beam. It vanishes at the
  // midpoint and at either bearing. No load means no lateral drive.
  const slope=s.compliance*N*left*right*(right-left)/(3*.418*EI)
  s.lateralForce+=N*slope
  p.tau-=x*N*slope
 }
 s.torque+=p.tau
}
// At the physical knee the supporting normal turns continuously between
// the taper and parallel sides. Resolve the finite top and bottom edges
// at the longitudinal contact point, including an oblique approach.
function guide(s){
 const {half,knee,tip,end}=liner,slope=(liner.open-half)/(tip-knee)
 const side=Math.sign(s.side)
 if(!side||abs(s.side)+sqrt(s.a*s.a+s.b*s.b-s.w2)<=half)return
 let slice=1,x,y,nx,ny
 for(let k=0;k<3;k++){
  const c=(s.a*s.a+s.b*s.b-s.w2)*slice,width=sqrt(c)
  if(abs(s.side)+width<=half)return
  const w=side*s.cross*slice,u=s.w2*slice
  x=w/width;y=side*width;nx=0;ny=-side
  if(s.forward+x>knee){
   const d=sqrt(c-2*w*slope+u*slope*slope)
   x=(w-u*slope)/d
   y=side*(c-w*slope)/d
   if(s.forward+x<knee){
    x=knee-s.forward
    y=side*(w*x+s.a*s.b*slice*sqrt(max(0,u-x*x)))/u
    nx=clip((w*side*y-c*x)/(u*y*side-w*x),0,slope)
   }else nx=slope
   const l=hypot(nx,ny);nx/=l;ny/=l
  }
  const pos=s.forward+x
  if(pos>tip||pos<end)return
  const shoe=pos>=.526?.057-(pos-.526)*11/89:pos>=.510?.064-(pos-.510)*7/16:.098-(pos-end)*34/20
  const low=max(shoe,.033+.83*(pos-.500))
  const high=pos>=knee?.185-(pos-knee)*71/85:.225-(pos-end)
  const dz=s.z-clip(s.z,low,high),next=1-(dz/s.b)**2
  if(next<=0)return
  if(abs(next-slice)<1e-6)break
  slice=next
 }
 const g=-(s.forward+x-knee)*nx-(s.side+y-half*side)*ny
 if(g<=0)return
 const vx=s.v*s.tx+s.omega*y,vy=s.vy-s.omega*x,vz=s.v*s.tz
 const vn=vx*nx+vy*ny,vt=vy*nx-vx*ny
 const N=max(0,g*s.stiffness-s.damping*vn)
 // Estimated sliding friction, using the same coefficient as the shoe.
 const k=.10*N/max(s.creep,hypot(vt,vz))
 const fx=N*nx+ny*k*vt,fy=N*ny-nx*k*vt
 s.force+=fx*s.tx-k*vz*s.tz
 s.lateralForce+=fy
 s.torque+=y*fx-x*fy
 s.sideLoad=max(s.sideLoad,N);s.sideDeflection=max(s.sideDeflection,g)
 if(s.firstGuide==null){s.firstGuide=s.forward+x;s.guideTick=s.ticks}
}

function advance(s){
 const {bottom,transfer,deck,ground}=s
 const flat=s.a*s.a-s.b*s.b,j=sin(s.yaw)
 s.w2=s.b*s.b+flat*j*j
 s.cross=flat*j*cos(s.yaw)
 // Use the supporting cylinder with deepest contact, never a virtual
 // belt spanning the gaps between rollers.
 let top=s.faces[0]
 for(let i=0;i<bank.length;i++){
  const p=s.faces[i],[center,r]=bank[i]
  face(s,p,center,null,r)
  // The lead sleeve is a shallow cone. Contact depth and the normal
  // both follow the same slope, including at exactly end-on yaw.
  if(!i)p.g+=s.taper*clip(s.side-s.cross*p.nx/p.d,-.187,.187)
  p.radius=r
  if(p.g>top.g)top=p
 }
 s.top=top

 face(s,bottom,B,null,liftRadius)
 face(s,transfer,second,null,secondRadius)
 if(s.forward>.477){
  face(s,deck,T,K,0)
  // Resolve the two edges of the 38 mm window in the sloping sheet.
  // The working tread projects through this opening.
  const u=s.forward-deck.nx*s.w2/deck.d,v=s.z-deck.nz*s.b*s.b/deck.d
  const offset=(u-second[0])*.618857-(v-second[1])*.7855036
  if(abs(offset)<.019){
   const d=.019*Math.sign(offset||1)-offset
   face(s,deck,[u+d*.618857,v-d*.7855036],null,0)
  }
 }
 else face(s,deck,K,heel,0)
 ground.nx=0;ground.nz=1;ground.d=s.b;ground.g=s.b-s.z+s.mass*9.81/s.stiffness
 s.torque=s.lateralForce=0
 s.force=-s.mass*9.81*s.tz
 apply(s,top,-1,s.grip*(top===s.faces[1]?1.4:1))
 if(top.N>0){s.firstRoller??=s.ticks;if(top===s.faces[1])s.firstRear??=s.ticks;s.rollerLoad=max(s.rollerLoad||0,top.N)}
 apply(s,ground,1,s.carpet)
 bottom.N=deck.N=bottom.tau=deck.tau=0
 // Approximate the load share of the adjacent ramp and roller by
 // their squared positive intrusions. The flat silicone tube defines the working radius.
 const bd=max(0,bottom.g)**2,rd=max(0,transfer.g)**2,dd=max(0,deck.g)**2
 const sum=bd+rd+dd||1
 // The plate is stationary. Its sliding friction only dissipates energy.
 apply(s,deck,1,s.deckFriction,dd/sum)
 apply(s,bottom,1,s.lower,bd/sum)
 apply(s,transfer,1,s.lower,rd/sum)
 if(transfer.N>0){
  s.firstTransfer??=s.ticks
  s.transferWork=(s.transferWork||0)+h*s.v*transfer.shear*(s.tx*-transfer.nz+s.tz*transfer.nx)
 }
 if(bottom.N>0){s.lastB=s.yaw;s.lastX=s.forward;s.lastTime=s.age}
 s.peakClosure=max(s.peakClosure,top.g+max(s.b-s.z,bottom.g,transfer.g,deck.g))
 guide(s)
 s.peak=max(s.peak,top.g,bottom.g,transfer.g,deck.g)
 s.peakLoad=max(s.peakLoad,top.N,bottom.N,transfer.N,deck.N)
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
  // Project the major axis into the available longitudinal entry space.
  if(2*hypot(s.a*sin(s.yaw),s.b*cos(s.yaw))>L.entryDepth)fault(s,'Feed skew')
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
