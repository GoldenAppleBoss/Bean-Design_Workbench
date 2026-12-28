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
const upper=[[N,H,26.2],[tangent(H,C,11.5,-1),C,13],[C,E,13],[R,R,15],[D,D,24.2],[[284,311.8],[53.36,326.28],0],[N,N,22],[H,H,22],[C,C,13],[E,E,13]]
const roofBands=[{half:16,centers:[-154,-116,-72,-28,58,102,146]},turn,turn,{half:149,centers:[0]},index,index,...[180,173,172,169].map(half=>({half,centers:[0]}))]
const bedGeometry=[[L0,L0,18.1],[tangent(I,P,7.95,1),P,9.525],[T,T,7.5],[[350.1,179.5],[309.9,179.5],0],[[288.598,163.39],[288.598,163.39],17.037],[[289.88,180.38],[30.44,199.95],0],[I,I,17.4625],[P,P,9.525]]
const leadSlope=0,liner={half:.138,open:.179,knee:.515,tip:.62103,end:.490,web:.243,webHalf:.1452}
// Clip the forward lower corner to clear the bumper through the full fold.
const linerLow=x=>Math.max(.062,.062+(x-.548)/1.09),linerHigh=()=>.129
// Angular speed per N-H belt surface speed. N, H, I and L share
// 1:1 shafts. H drives the narrower corner belts, I drives P.
// Independent metering drive D uses 0.59 of the commanded N-H speed.
// The D:R 24:14 timing drive turns the smaller fixed roller faster.
const driveRadius=26.2,corner=24.5/driveRadius,meter=.59
const topRate=[1,corner,corner,meter*15/24.2*24/14,meter,meter,22/driveRadius,22/driveRadius,corner,corner]
const lowerRate=[18.1/driveRadius,17.475/driveRadius,0,0,meter,meter,17.4625/driveRadius,9.525/driveRadius*16.675/8.725]
// Passive yaw and feed from free X/Z translation and contact forces. SI throughout.
// +X is out, positive yaw takes the long axis from +Y toward +X.
const {sqrt, abs, min, max, sin, cos, PI, hypot, atan2} = Math
const rad=PI/180, clip=(v,lo,hi)=>max(lo,min(hi,v))
const h=1/1200
// Matched driven corner bands, equal lands and 180 degrees of wrap.
// Ttight + Tslack = 2*T0. Solve the capstan inequality at the more
// heavily loaded band. These are design inputs pending a loaded test.
export function sharedTorque({pretension=22,friction=.45,share=.60}={}){
 if(![pretension,friction,share].every(Number.isFinite)||pretension<0||friction<0||share<.5||share>1)
  throw RangeError('Invalid BioBean belt conditions')
 return .022199*2*pretension*Math.tanh(PI*friction/2)/share
}
export const passiveLimits=Object.freeze({x:.730,dx:.02,dy:.025,feedX:.30226,feedY:.0284,feedYaw:3*rad,entryDepth:.170,timeout:1.2})
const L=passiveLimits
// Read the same as-built geometry as the pickup and compression studies.
// Both rollers have equal speed in rpm, but different working radii.
const metres=pair=>pair.map(v=>v*.001)

// WCP-1270 aluminum sleeve support, 1 in OD, 7/8 in ID, bearings at
// ±209 mm. E = 69 GPa estimate. Keep a rigid-shaft control for comparison.
const EI=69e9*PI*(.0254**4-.022225**4)/64
const convert=([a,b,r])=>[metres(a),metres(b),r*.001]
const bank=upper.map(convert),beds=bedGeometry.map(convert)
const toSI=({centers,half})=>({centers:metres(centers),half:half*.001})
const topStrips=roofBands.map(toSI),returnStrip=toSI(returnBand)
const [A,,leadRadius]=bank[0]
export function startPassive({yaw=0,side=0,forward=L.x,speed=1,z=.07366,vertical=0,lateral=0,omega=0,mass=.170,length=.254,diameter=.14732,
  tread=2.25,loadRecovery=false,limit=14,grip=.60,carpet=.28,stiffness=2500,damping=2*sqrt(mass*stiffness),scrub=.045,creep=.15,patch=1.2,lower=.30,entrain=.5,compliance=1,taper=leadSlope,belts}={}){
 const a=length/2,b=diameter/2
 const s={limit,yaw,side,forward,speed,lateral,omega,mass,a,b,tread,grip,carpet,stiffness,damping,scrub,creep,patch,lower,entrain,compliance,taper,
  I:mass*(a*a+b*b)/5,z,vz:vertical,v:speed,vx:-speed,vy:lateral,age:0,ticks:0,fraction:0,status:'feed',fault:'',
  baseTread:tread,driveTravel:0,loadRecovery:loadRecovery&&tread>0&&tread<=2.05,
  top:{},faces:bank.map(()=>({})),beds:beds.map(()=>({})),ground:{},torque:0,peak:0,peakClosure:0,sideLoad:0,sideDeflection:0,peakLoad:0,peakOmega:0}
 if(![yaw,side,forward,speed,lateral,omega,mass,a,b,tread,grip,carpet,stiffness,damping,scrub,creep,patch,lower,entrain,compliance].every(Number.isFinite)||
  min(mass,a,b,stiffness,creep)<=0||min(grip,carpet,damping,scrub,patch,lower,entrain,compliance)<0)fault(s,'Invalid dimensions or state')
 // Reserve a third of the grip for spin-up and losses. Split the rest
 // between opposing surfaces at their largest working radii, 1:1 rpm.
 s.bandLimit=sharedTorque(belts)/(1.5*(bank[0][2]+beds[1][2]))
 return s
}
function fault(s,why){
 s.fault=why;s.status='fault'
}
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
 // Resolve traction on the material actually present, including the
 // yaw moment at an edge when the ellipse overhangs a narrow band.
 if(p.stripY!=null)y=p.stripY
 const vx=s.vx+s.omega*y,vz=s.vz,vy=s.vy-s.omega*x
 const vn=vx*nx+vz*nz+vy*ny
 // Unloading foam relaxes toward zero without a tensile reaction.
 const elastic=g*s.stiffness
 const spring=vn<=0?elastic-s.damping*vn:elastic/(1+s.damping*vn/elastic)
 const N=p.N=share*spring
 const tx=-nz*dir,tz=nx*dir
 // Once the floor drops away the powered counter-roller replaces
 // the stationary carpet. Both working surfaces now carry the Seed.
 const liftShare=clip((s.z-.09)/.020,0,1)
 const drive=p.rate*s.tread*(s.entrain+(1-s.entrain)*liftShare)
 const du=(p===s.ground?s.speed:drive)-vx*tx-vz*tz
 const rad=s.patch*sqrt(g*s.b)
 const dy=-(p===s.ground?1:s.scrub+(1-s.scrub)*liftShare)*vy,twist=-s.omega*rad
 // Estimated traction limit per driven surface in newtons.
 const motorLimit=p.index<2?min(s.limit,s.bandLimit):s.limit
 const k=min(p===s.ground?Infinity:motorLimit,N*mu)/max(s.creep,hypot(du,dy,twist))
 const shear=k*du,lat=k*dy+N*ny,fx=N*nx+tx*shear,fz=N*nz+tz*shear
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
  const low=linerLow(pos),high=linerHigh(pos)
  const dz=s.z-clip(s.z,low,high),next=1-(dz/s.b)**2
  if(next<=0)return
  if(abs(next-slice)<1e-6)break
  slice=next
 }
 const g=-(s.forward+x-knee)*nx-(s.side+y-half*side)*ny
 if(g<=0)return
 const vx=s.vx+s.omega*y,vy=s.vy-s.omega*x,vz=s.vz
 const vn=vx*nx+vy*ny,vt=vy*nx-vx*ny
 const N=max(0,g*s.stiffness-s.damping*vn)
 // Estimated sliding friction, using the same coefficient as the shoe.
 const k=.10*N/max(s.creep,hypot(vt,vz))
 const fx=N*nx+ny*k*vt,fy=N*ny-nx*k*vt
 s.fx+=fx;s.fz-=k*vz
 s.lateralForce+=fy
 s.torque+=y*fx-x*fy
 if(s.contactLog)s.contactLog.push([s.forward+x,s.z,s.side,side,g]);s.sideLoad=max(s.sideLoad,N);s.sideDeflection=max(s.sideDeflection,g)
 if(s.firstGuide==null){s.firstGuide=s.forward+x;s.guideTick=s.ticks}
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
// Reflect tangential reactions through the shaft ratios to estimate the
// additional torque visible at the head motor, referred to the N axle.
// D/R, the fixed wear support and the magazine are on separate drives.
function headLoad(top,bed){
 const upper=top.N&&(top.index<3||top.index>=6)?top.shear*top.rate:0
 const lower=bed.N&&(bed.index<2||bed.index>=6)?bed.shear*bed.rate:0
 return abs(upper+lower)*leadRadius
}
// Current feedback proxy. Sample every 5 ms. Allow 25 ms for sensing
// and control, then slew to nominal over 80 ms. Ignore corrections
// smaller than 0.10 m/s. Threshold and response need a loaded bench test.
const sampleTicks=Math.round(.005/h)
function advance(s){
 if(s.loadTick!=null){
  const u=clip(((s.ticks-s.loadTick)*h-.025)/.080,0,1)
  s.tread=s.baseTread+(2.15-s.baseTread)*u
 }
 s.driveTravel+=s.tread*h
 const {ground}=s
 const flat=s.a*s.a-s.b*s.b,j=sin(s.yaw)
 s.w2=s.b*s.b+flat*j*j
 s.cross=flat*j*cos(s.yaw)
 s.torque=s.lateralForce=s.fx=0;s.fz=-s.mass*9.81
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
 apply(s,top,-1,s.grip*(1+.25*clip((s.forward-.61)/.04,0,1)))
 apply(s,bed,1,bed.index===2?.015:bed.index===3?.1:s.lower)
 apply(s,ground,1,s.carpet)
 if(s.loadRecovery&&s.loadTick==null&&s.ticks%sampleTicks===0&&headLoad(top,bed)>.12)s.loadTick=s.ticks
 if(top.N>0){s.firstRoller??=s.ticks;if(top.index>=1)s.firstRear??=s.ticks;s.rollerLoad=max(s.rollerLoad||0,top.N)}
 if(bed.N>0&&bed.index===1){
  s.firstTransfer??=s.ticks
  s.lowerLoad=max(s.lowerLoad||0,bed.N)
  s.transferImpulse=(s.transferImpulse||0)+h*bed.N
 }
 if(top.N>0&&bed.N>0)s.firstPinch??=s.ticks
 if(s.firstPinch!=null){
  if(top.N>0&&bed.N>0&&top.index>=2)s.indexContact=true
  if(top.nx*bed.nx+top.nz*bed.nz>=0)s.unopposed=(s.unopposed||0)+1
  if(!top.N||!bed.N)s.freeTicks=(s.freeTicks||0)+1
  s.minimum=min(s.minimum??1,top.g,bed.g)
 }
 // Combined deflection includes both compliant treads. Keep this
 // separate from Seed strain. Effective series stiffness 2.5 N/mm
 // assumes Seed 3.125 N/mm plus tread pair 12.5 N/mm.
 const closure=top.g+max(ground.g,bed.g)
 if(closure>s.peakClosure)s.peakAt=[s.forward,s.z,top.index,bed.index];s.peakClosure=max(s.peakClosure,closure)
 s.seedCompression=s.peakClosure*.8
 if(s.withGuides!==false)guide(s)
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
 s.peak=max(s.peak,top.g,bed.g)
 s.peakLoad=max(s.peakLoad,top.N,bed.N)
 s.vx+=h*s.fx/s.mass;s.vz+=h*s.fz/s.mass
 s.v=hypot(s.vx,s.vz)
 s.vy+=h*s.lateralForce/s.mass
 s.omega+=h*s.torque/s.I
 s.peakOmega=max(s.peakOmega,abs(s.omega))
 s.forward+=h*s.vx;s.z+=h*s.vz
 s.side+=h*s.vy;s.yaw+=h*s.omega
 s.age=++s.ticks*h
 if(s.forward<=L.feedX){
  if(s.firstPinch==null||s.freeTicks||![3,4,5].includes(top.index)||max(s.beds[4].g,s.beds[5].g)<=0||!top.N||!bed.N)fault(s,'Missed index')
  else if(2*hypot(s.a*sin(s.yaw),s.b*cos(s.yaw))>L.entryDepth)fault(s,'Feed skew')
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
