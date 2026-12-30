// R2 deployed infeed. Geometry and finite-face tests from mounted.mjs, with
// explicit longitudinal spin, separate index and intake speeds, and no seating.
// SI at the public boundary. Conventional +Z yaw. Local state follows 2910's
// clockwise-positive convention. Never moves the piece except by forces.
import {sharedTorque} from './mounted.mjs'
// 39 installed STEP bodies checked in BioTurret-R2/infeed/profile.py.
// 2910 head. X forward, Z up, mm. Surface velocities relative to N.
const N=[622.15647,161.33537],H=[600,332],C=[539,294.5],E=[422,349],R=[336.44,324],D=[284,336]
const I=[457.31,92.31],L0=[I[0]+69.7*Math.cos(.89),I[1]-69.7*Math.sin(.89)],P=[455,166],T=[410,190]
function tangent(a,b,d,sign){
 const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z),p=d/l,q=sign*Math.sqrt(1-p*p)
 return [a[0]+d*(p*x+q*z)/l,a[1]+d*(p*z-q*x)/l]
}
const index={half:7.5,centers:[-23,19]},returnBand={half:7.5,centers:[-92,0,92]}
const turn={half:4.5,centers:[-94,-50,0,34,80,124]}
// The moving head terminates at E. Its last belt spans C to E.
// R is on the fixed frame. Only the round surface contacts the Seed.
const upper=[[N,H,25.95],[tangent(H,C,11.5,-1),C,13],[C,E,13],[R,R,15],[D,D,24.2],[[284,311.8],[53.36,325.958],0],[N,N,22],[H,H,22],[C,C,13],[E,E,13]]
const roofBands=[{half:16,centers:[-154,-116,-72,-28,58,102,146]},turn,turn,{half:149,centers:[0]},index,index,...[180,173,172,169].map(half=>({half,centers:[0]}))]
const bedGeometry=[[L0,L0,17.5],[tangent(I,P,7.95,1),P,9.525],[T,T,7.5],[[350.1,179.5],[309.9,179.5],0],[[288.598,163.39],[288.598,163.39],17.037],[[289.88,180.38],[30.44,199.95],0],[I,I,17.4625],[P,P,9.525]]
// Internal cheeks above the kicker. Dimensions in robot coordinates (m).
const liner={half:.138,open:.152,knee:.245,tip:.510,end:.401,z:.205,web:.243,webHalf:.1452}

const driveRadius=25.95,corner=24.5/driveRadius
const topRate=[1,corner,corner,15/24.2*24/14,1,1,22/driveRadius,22/driveRadius,corner,corner]
const lowerRate=[17.5/driveRadius,17.475/driveRadius,0,0,1,1,17.4625/driveRadius,9.525/driveRadius*16.675/8.725]
const {sqrt, abs, min, max, sin, cos, hypot, atan2} = Math
const clip=(v,lo,hi)=>max(lo,min(hi,v))
const metres=pair=>pair.map(v=>v*.001)

// WCP-1270 aluminum sleeve support, 1 in OD, 7/8 in ID, bearings at
// ±209 mm. E = 69 GPa estimate. Keep a rigid-shaft control for comparison.
const EI=69e9*Math.PI*(.0254**4-.022225**4)/64
const convert=([a,b,r])=>[metres(a),metres(b),r*.001]
const bank=upper.map(convert),beds=bedGeometry.map(convert)
const toSI=({centers,half})=>({centers:metres(centers),half:half*.001})
const topStrips=roofBands.map(toSI),returnStrip=toSI(returnBand)
const [A]=bank[0]

export function freeSeed({y=0,yaw=0,approach=1,b=.07366,x=.87}={}){
 return {x,y,z:b,vx:-approach,vy:0,vz:0,yaw,omega:0,theta:0,spin:0}
}
// Feedback only commands the belt speed. Slew the actual motors separately
// at 25 m/s^2. Both 4:1 PlanetaryX index stages refer to the 36T shafts.
// At x=100mm the downstream solver continues with the same full Seed state.
export function indexCommand(p,queue=false){
 const stop=p.x-.159
 if(queue)return min(3.25,max(-.4,min(stop*15,sqrt(max(0,48*stop)))))
 return min(3.25,sqrt(.75**2+48*max(0,p.x-.115)))
}
// Detect a spinning Seed by lack of progress along the mouth, then
// change tread speed alone. X/Z are simulated 2 mm estimates. In
// hardware this requires sensing at the mouth and transfer, not just
// the index beams. A follower intentionally held for the lift is exempt.
export function recoverMouth(s,manualReverse){
 const [lead,next]=s.seeds
 const p=s.seeds.find(v=>v.stage==='carpet'&&v.x>.32)
 const held=p===next&&lead&&lead.x<.30&&(!lead.trap||lead.z<.525)
 if(!p||!p.contact||held||manualReverse){s.recovery=null;return null}
 const x=Math.round(p.x*500)/500,z=Math.round(p.z*500)/500
 const floor=z<.11&&x>.53
 let a=s.recovery
 if(!a||a.id!==p.id||a.floor!==floor)
  a=s.recovery={id:p.id,floor,x,z,progress:s.time,attempt:0}
 if(a.mode==='back'){
  // Back off the low kicker while keeping the Seed under the nose.
  // Reverse only until the center moves about 20 mm or time runs out.
  if(x<.604&&s.time-a.start<.48)return -1.5
  a.mode='pull';a.start=s.time
 }
 if(a.mode==='pull'){
  if(s.time-a.start<.40)return 3
  a.mode=null;a.progress=s.time
 }
 if(a.mode==='meter'){
  // At the passive tie the Seed can spin in place. Slow the upper
  // tread while the independent rear index continues pulling inward.
  if(x>.35&&s.time-a.start<.46)return 1
  a.mode=null;a.progress=s.time
 }
 if(x<a.x-.008||z>a.z+.008){
  a.x=min(a.x,x);a.z=max(a.z,z);a.progress=s.time
 }
 if(s.time-a.progress<.16)return null
 if(a.attempt>=2){a.mode='stalled';return 0}
 if(floor||x<.48&&z>.19){
  a.mode=floor?'back':'meter';a.attempt++;a.start=s.time
  return floor?-1.5:1
 }
 return null
}
function setup(){
 return {faces:bank.map(()=>({})),beds:beds.map(()=>({})),ground:{},ticks:0,sideLoad:0,sideDeflection:0,peak:0,peakLoad:0,peakClosure:0,peakOmega:0}
}
const work=new WeakMap(),availableTorque=sharedTorque()
// A flat ellipsoid projects to an ellipse with squared semiaxes w2 and b².
// Find the separating normal at a roller.
function face(s,p,o,r){
 const x=s.forward-o[0],z=s.z-o[1]
 let nx,nz,d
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
// generalized torque y Fx - x Fy. The silicone sleeve has no lateral bias.
// Elastoviscous normal force and a shared Coulomb budget for slip and spin.
// Carpet moves in -X, all four rollers share a shaft speed.
function apply(s,p,dir,mu,drive){
 const {nx,nz,d,g}=p
 p.N=0;p.tau=0;p.shear=0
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
 // Resolve traction on the material actually present, including the
 // yaw moment at an edge when the ellipse overhangs a narrow band.
 if(p.stripY!=null)y=p.stripY
 const z=-s.b*s.b*nz/support
 const vx=s.vx+s.omega*y+s.spin*s.cosa*z
 const vy=s.vy-s.omega*x+s.spin*s.sina*z
 const vz=s.vz-s.spin*(s.cosa*x+s.sina*y)
 const vn=vx*nx+vz*nz+vy*ny
 // Unloading foam relaxes toward zero without a tensile reaction.
 const elastic=g*s.stiffness
 const spring=vn<=0?elastic-s.damping*vn:elastic/(1+s.damping*vn/elastic)
 const N=p.N=spring
 const tx=-nz*dir,tz=nx*dir
 const du=drive-vx*tx-vz*tz
 const rad=s.patch*sqrt(g*s.b)
 const dy=-vy,twist=-s.omega*rad
 // Estimated traction limit per driven surface in newtons.
 const motorLimit=p.index<2?min(s.limit,s.bandLimit):s.limit
 const k=min(p===s.ground?Infinity:motorLimit,N*mu)/max(s.creep,hypot(du,dy,twist))
 const shear=k*du,lat=k*dy+N*ny,fx=N*nx+tx*shear,fz=N*nz+tz*shear
 s.pitchTorque+=s.cosa*(z*fx-x*fz)+s.sina*(z*lat-y*fz)
 p.shear=shear
 s.fx+=fx;s.fz+=fz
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
// Minimize distance in ellipsoid coordinates over the finite face and
// its four edges. A center-plane check would miss contact at the lip.
// Return the reaction along the local surface normal in physical space.
function guide(s){
const {half,knee,tip,end,open,z}=liner
const sign=Math.sign(s.side),a2=s.a*s.a,b2=s.b*s.b
if(!sign||abs(s.side)+sqrt(a2+b2-s.w2)<half)return
const xx=(a2+b2-s.w2)/(a2*b2),yy=s.w2/(a2*b2),xy=-s.cross/(a2*b2)
let m=1,x,y,d
function plane(lo,hi,Y,sy,endX=end,tipX=tip){
 const dy=sign*Y-s.side,dx1=endX-s.forward,dx2=tipX-s.forward,dz=lo-s.z
 const q=sign*sy
 const A=xx,B=xy*q,C=yy*q*q+1/b2,D=xy*dy,E=yy*dy*q+dz/b2
 function test(u,t){
 if(u<dx1||u>dx2||t<0||t>hi-lo)return
 let v=dy+q*t,w=dz+t,r=u*u*xx+2*xy*u*v+v*v*yy+w*w/b2
 if(r<m){m=r;x=u;y=v;d=w}
 }
 test((B*E-C*D)/(A*C-B*B),(B*D-A*E)/(A*C-B*B))
 for(let i of [dx1,dx2])test(i,clip(-(E+B*i)/C,0,hi-lo))
 for(let j of [0,hi-lo])test(clip(-(D+B*j)/A,dx1,dx2),j)
}
plane(z,knee,open,(half-open)/(knee-z))
plane(knee,.28,half,0)
 // Side drive shields end at the lower rim of the transfer cheeks.
 plane(.108,.145,.196,-1,.485,.585)
 plane(.145,.205,.159,0,.485,.570)
 if(m>=1)return
const u=-xx*x-xy*y,v=-xy*x-yy*y,w=-d/b2,l=hypot(u,v,w)
const nx=u/l,ny=v/l,nz=w/l,g=(sqrt(m)-m)/l
const vx=s.vx+s.omega*y,vy=s.vy-s.omega*x,vz=s.vz
const vn=vx*nx+vy*ny+vz*nz,tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz
const N=max(0,g*s.stiffness-s.damping*vn)
const r=.10*N/max(s.creep,hypot(tx,ty,tz))
const fx=N*nx-r*tx,fy=N*ny-r*ty
s.fx+=fx;s.fz+=N*nz-r*tz;s.lateralForce+=fy;s.torque+=y*fx-x*fy
s.sideLoad=max(s.sideLoad,N);s.sideDeflection=max(s.sideDeflection,g)
s.guideTick??=s.ticks
}


// Closest tangent on the straight run, or on the wrap at either end.
function run(s,p,[a,b,r],dir){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz)
 if(!length)return face(s,p,a,r)
 const nx=dir*dz/length,nz=-dir*dx/length
 const d=hypot(sqrt(s.w2)*nx,s.b*nz)
 const x=s.forward-a[0],z=s.z-a[1]
 const t=((x-nx*s.w2/d)*dx+(z-nz*s.b*s.b/d)*dz)/length
 if(t<0||t>length)return face(s,p,t<0?a:b,r)
 p.nx=nx;p.nz=nz;p.d=d;p.g=r+d-x*nx-z*nz
}
// Project the curved transverse Seed section onto each finite-width
// strip. Estimate the resultant force line by weighting positive local
// deflections. Use one force budget for a pair sharing the same drive.
function strips(s,p,{centers,half}){
 const y=s.side-s.cross*p.nx/p.d,scale=p.d/(s.a*s.b)
 let deepest=-Infinity,moment=0,weight=0
 for(const center of centers){
  const edge=clip(y,center-half,center+half)
  const g=p.g-p.d*(1-sqrt(max(0,1-((edge-y)*scale)**2)))
  deepest=max(deepest,g)
  if(g>0){moment+=(edge-s.side)*g;weight+=g}
 }
 p.g=deepest
 if(weight)p.stripY=moment/weight
}

export function infeed(p,dt,ctl={}){
 let s=work.get(p)
 if(!s){s=setup();work.set(p,s)}
 const {speed=3,index=indexCommand(p),approach=1,mu=1,mass=.170,b=.07366,a=.127,stiffness=2500,damping=2*sqrt(mass*stiffness),limit=14}=ctl
 s.forward=p.x;s.side=p.y;s.z=p.z;s.vx=p.vx;s.vy=p.vy;s.vz=p.vz;s.spin=p.spin
 s.yaw=-p.yaw;s.omega=-p.omega;s.a=a;s.b=b;s.mass=mass
 s.stiffness=stiffness;s.damping=damping;s.limit=limit;s.taper=0;s.patch=1.2;s.creep=.15;s.compliance=1
 s.bandLimit=(ctl.belts?sharedTorque(ctl.belts):availableTorque)/(1.5*(bank[0][2]+beds[1][2]))
 s.sina=-sin(s.yaw);s.cosa=cos(s.yaw)
 s.pitchTorque=0;s.ticks++
 const {ground}=s
 const flat=s.a*s.a-s.b*s.b,j=sin(s.yaw)
 s.w2=s.b*s.b+flat*j*j
 s.cross=flat*j*cos(s.yaw)
 s.torque=0;s.lateralForce=-s.mass*(ctl.ay||0);s.fx=-s.mass*(ctl.ax||0);s.fz=-s.mass*9.81
 function deepest(list,profiles,dir){
  let best=list[0]
  for(let i=0;i<list.length;i++){
   const p=list[i]
   run(s,p,profiles[i],dir)
   p.index=i;p.stripY=null
   if(dir<0){
    strips(s,p,topStrips[i])
    if(i===0){
     // The offset strip occupies the opening between two N-H lanes.
     const nose={}
     face(s,nose,A,.0253);strips(s,nose,{centers:[.016],half:.0075})
     if(nose.g>p.g){Object.assign(p,nose);p.offset=true} else p.offset=false
    }
   }else if(i===2)strips(s,p,{centers:[0],half:.185});else if(i===1||i===4||i===5)strips(s,p,returnStrip)
   if(dir<0&&!i)p.g+=s.taper*clip(s.side-s.cross*p.nx/p.d,-.187,.187)
   p.rate=p.offset?25.3/driveRadius:dir<0?topRate[i]:lowerRate[i]
   if(p.g>best.g)best=p
  }
  return best
 }
 const top=s.top=deepest(s.faces,bank,-1),bed=deepest(s.beds,beds,1)
 s.bottom=s.beds[0]
 ground.nx=0;ground.nz=1;ground.d=s.b;ground.g=s.b-s.z

 // A straight run and the wraps on the same loop share one reaction.
 // Adjacent independently mounted rollers contribute simultaneously.
 const [n,h,c,r,d,du,n0,h0,c0,e0]=s.faces
 const [l,u,t,w,m,mu2,i0,p0]=s.beds
 const pick=(a,b)=>a.g>b.g?a:b
 let high=0,low=0
 p.inHeadLoad=p.inKickerLoad=p.inUpperLoad=p.inLowerLoad=0
 for(const q of [pick(n,pick(n0,h0)),pick(pick(c,h),pick(c0,e0)),r,pick(d,du)]){
  apply(s,q,-1,.60*mu,q.rate*(q.index>=3&&q.index<=5?index:speed))
  high+=q.N
  if(q.index>=3&&q.index<=5)p.inUpperLoad+=q.shear*q.rate
  else p.inHeadLoad+=q.shear*q.rate
 }
 for(const q of [l,pick(u,pick(i0,p0)),t,w,pick(m,mu2)]){
  apply(s,q,1,(q===t?(ctl.tieMu??.015):q===w?.1:.30)*mu,q.rate*(q.index===4||q.index===5?(ctl.lowerIndex??index):speed))
  low+=q.N
  if(q.index===4||q.index===5)p.inLowerLoad+=q.shear*q.rate
  else p.inKickerLoad+=q.shear*q.rate
 }
 apply(s,ground,1,.28*mu,approach)
 guide(s)
 // Leading corner of each magazine web. Project the yawed ellipse
 // onto its near edge until the widest section enters the channel.
 const sign=Math.sign(s.side),width2=s.a*s.a+s.b*s.b-s.w2
 const dx=min(liner.web-s.forward,sign*s.cross/sqrt(width2))
 if(sign&&dx*dx<s.w2){
  const radius=sqrt(s.w2-dx*dx)
  const half=(sign*s.cross*dx+s.a*s.b*radius)/s.w2
  const g=abs(s.side)+half-liner.webHalf
  if(g>0){
   const slope=(sign*s.cross-s.a*s.b*dx/radius)/s.w2
   const ny=-sign/hypot(1,slope),nx=-sign*ny*slope
   const vn=(s.vx+s.omega*sign*half)*nx+(s.vy-s.omega*dx)*ny
   const force=max(0,s.stiffness*g*abs(ny)-s.damping*vn)
   s.fx+=nx*force;s.lateralForce+=ny*force
   s.torque+=(sign*half*nx-dx*ny)*force
  }
 }

 p.vx+=dt*s.fx/mass;p.vy+=dt*s.lateralForce/mass;p.vz+=dt*s.fz/mass
 p.omega-=dt*s.torque*5/(mass*(a*a+b*b));p.spin+=dt*s.pitchTorque*5/(2*mass*b*b)
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.yaw+=p.omega*dt;p.theta+=p.spin*dt
 // Signed tangential loads above are reflected to index or intake speed.
 // They exclude rotor inertia, no-load losses and gear efficiency.
 p.inFx=s.fx;p.inFy=s.lateralForce;p.inFz=s.fz
 p.inSpinTorque=s.pitchTorque;p.inYawTorque=-s.torque
 p.inMaxSide=s.sideLoad;p.inMaxDeflection=s.sideDeflection
 p.inTop=high;p.inBed=low;p.inGround=ground.N
 p.inUpper=top.index;p.inLower=bed.index
 p.inPinch=max(0,top.g)+max(0,ground.g,bed.g)
 return p
}
