// Lowline Summit • rigid spheres with compliant contacts. Distances in the
// CAD frame (inches), contact forces in newtons, motor torques in N m.
// Each drive has ONE angular state. Every contacting ball loads that state.
(function(G){
'use strict'
const inch=.0254, g=9.80665/inch, pi=Math.PI, rad=pi/180, rpm=pi/30
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const check={x:12.12,z:9.36,length:1.56,stop:58,preload:.012,rate:.026,inertia:.000016}
const index={radius:60/64,stroke:4.2,speed:29.92,stall:.608,volt:7.4}
const mirrored=a=>a.slice().reverse().map(v=>-v).concat(a)
const discharge=mirrored([3.25,4.25,5.25])
const wheels={upper:discharge,lower:discharge}
const arch={check,index,wheels,guard:[25.225,26.475,6.36,7.36],nose:[23.89,7.38,1],bend:[23.14,11.14,1],crest:[20.12,13.96,1],
 kicker:[17.60,2.705,1],bridge:[15.49885,16.16,1],meter:[10.84,17.60,.89],lower:[-11.26,11.50,1.5],upper:[-6.57,19.6234,1.5],
 slope:[-6.5601,10.21136,-8.1601,11.13536],plate:[12.39,8.94,15.31,7.58],target:[-157.18,46,10]}
function run(opts={}){
 const fold=opts.deployment
 if(!fold?.contact?.bands||!fold?.driveJ||!(fold.th>0&&fold.gear>0&&fold.efficiency>0&&fold.maxReturnA>0))throw Error('Current CAD contact, inertia and fold data are required')
 const arch=fold.contact
 // Initial approach distance is speed times the scheduled 0.90 s lead,
 // measured from a plane 26 in ahead of the robot center. Coasting past
 // that plane for 170 ms after the last pair precedes commanded braking.
 const o={count:6,drive:2.1,approachLead:.90,spacing:.62,diameter:7,mass:.142,mu:.92,drag:.43,mode:'auto',fault:'none',offset:0,creep:1.1,feed:1.45,pack:12.5,packR:.017,other:34,
  dt:1/1800,fps:60,end:8,bridge:true,powerRamp:true,kicker:arch.kicker,launchK:11800,ratio:1,aim:0,ports:false, ...opts}
 if(!Number.isInteger(o.count)||o.count<1||o.count>6||!(o.dt>=1/20000&&o.dt<=1/900)||!(o.end>0&&o.end<=30)||!(o.fps>0&&o.fps<=240)||![o.mass,o.diameter,o.drive,o.pack,o.approachLead].every(v=>Number.isFinite(v)&&v>0))throw RangeError('Check ball count, physical parameters and integration limits')
 const dt=o.dt, M=o.mass, R=o.diameter/2, inertia=.46*M*R*R, k=1/(M*inch),
  f=o.fault,cap=o.drive/inch,feed=o.feed/inch,stopAt=o.approachLead+.17+Math.ceil(o.count/2)*o.spacing, horizon=o.end
 const parts={},events=[],frames=[],stats={alternate:false,hits:0,misses:0,taken:0,exits:0,peakCompressionMm:0,peakForceN:0,peakSupplyA:0,minV:o.pack,shots:[],loss:0,stored:0,driveA:0,peakDrumA:0}
 const Q=(name,x60,ratio,J,limit)=>{
  let a={name,w:0,q:0,load:0,cmd:0,A:0,amp:0,ratio,limit,st:x60?366:279,torque:x60?7.09:4.11,
   free:(x60?6000:7758)*rpm,J:J+(x60?.00006:.000055)*ratio**2}
  return parts[name]=a
 }
 const head=Q('grip',false,o.ratio,fold.driveJ.grip,48), meter=Q('meter',false,2.5,fold.driveJ.meter,40),
 belts=[Q('right',false,4,.00014,28),Q('left',false,4,.00014,28)],
 top=Q('upper',true,1,.00049,60),base=Q('lower',true,1,.00049,60)
 let travel=0,clearFor=0,folding=false,stowLocked=false
 let now=0,bus=o.pack,supply=o.other,rollK=0,arm=0,armW=0,armAmps=0,stage='Deploy',aborted=false,
  gate=0,flap=[0,0],flapW=[0,0],flapLoad=[0,0],slideW=[0,0],slideLoad=[0,0],servoA=0,open=[0,0],release=false,ready=false,armedAt=null,settled=0,stop=0,trip=false
 const log=(type,id=null,x=null)=>events.push({t:+now.toFixed(5),type,id,x})
 function motor(a){
  const speed=a.w*a.ratio, ef=12*speed/a.free, c=(12/a.st),
   want=(a.cmd-a.w)*a.J*115/(a.ratio*.91*a.torque/a.st),max=Math.min(a.limit,Math.max(0,(Math.sqrt(ef*ef+4*c*bus*35)-Math.abs(ef))/(2*c))),
   amps=clamp(clamp(want,-max,max),(-bus-ef)/c,(bus-ef)/c)
  a.A=amps
  a.amp=Math.max(0,amps*(ef+amps*c)/bus)
  a.w+=(amps*a.torque/a.st*a.ratio*.91-a.load-.00009*a.w)/a.J*dt
  a.q+=a.w*dt;a.load=0
 }
 // Positive Y rotation moves the underside of each pickup towards -X.
 const balls=Array.from({length:o.count},(_,i)=>{
  const lane=i%2, x=26+cap*(o.approachLead+Math.floor(i/2)*o.spacing+(o.mode==='stagger'?lane*.22:0))
  return {id:i,x,y:(lane?1:-1)*4.25+o.offset,z:R,vx:-cap,vy:0,vz:0,wx:0,wy:0,wz:0,angle:0,lane,held:false,shot:false,done:false,fx:0,fy:0,fz:0,contacts:[],slip:0}
 })
 function force(b,x,y,z){
  b.fx+=x;b.fy+=y;b.fz+=z
 }
 // Moving contacts feed their counter-torque back to the loaded fold.
 // The apron is a geared follower. Its pivot and swept angle are separate.
 const [px,pz,foldDeg]=arch.foldPivot,[apX,apZ,apronDeg]=arch.apronPivot
 const follower=apronDeg/foldDeg
 let armLoad=0,c=1,s=0
 const rotate=(x,z)=>[px+c*(x-px)-s*(z-pz),pz+s*(x-px)+c*(z-pz)]
 function contact(b,id,nx,ny,nz,depth,ux,uy,uz,mu,stiff,damp,a,lx,lz,other){
  if(depth<=0)return
  const moving=a===head||id==='bash'||id==='apron'
  const ratio=id==='apron'?follower:1
  const x=b.x-(R-depth)*nx-(id==='apron'?apX:px),z=b.z-(R-depth)*nz-(id==='apron'?apZ:pz)
  if(moving){ux+=ratio*armW*z;uz-=ratio*armW*x}
  const rx=b.vx-ux+R*(b.wz*ny-b.wy*nz), ry=b.vy-uy+R*(b.wx*nz-b.wz*nx), rz=b.vz-uz+R*(b.wy*nx-b.wx*ny),
   vn=rx*nx+ry*ny+rz*nz, normal=Math.max(0,inch*(stiff*depth-damp*vn))
  if(!normal)return
  if(arch.bands[id])stats.firstRollerAt??=now
  const tx=rx-nx*vn,ty=ry-ny*vn,tz=rz-nz*vn, speed=Math.sqrt(tx*tx+ty*ty+tz*tz)
  // Regularised Coulomb friction, bounded by effective tangential mass.
  const q=-Math.min(mu*normal/Math.max(speed,.2),M*inch/(dt*(other?7:3.5))),u=q*tx,v=q*ty,w=q*tz,
    xx=normal*nx+u,yy=normal*ny+v,zz=normal*nz+w
  force(b,xx,yy,zz)
  if(moving){
   armLoad+=ratio*(x*zz-z*xx)*inch
   if(id==='bash'){
    stats.firstGuardAt??=now
    stats.maxGuardForceN=Math.max(stats.maxGuardForceN||0,normal)
    stats.maxGuardDepthMM=Math.max(stats.maxGuardDepthMM||0,depth*25.4)
   }
  }
  const t=R/inertia/inch*dt,ax=t*(nz*v-ny*w),ay=t*(nx*w-nz*u),az=t*(ny*u-nx*v)
  b.wx+=ax;b.wy+=ay;b.wz+=az
  if(other){force(other,-xx,-yy,-zz);other.wx+=ax;other.wy+=ay;other.wz+=az}
  if(id==='gate')slideLoad[b.lane]+=zz
  if(id==='inlet'){
   const c=flap[b.lane],r=clamp(-(b.x-check.x)*Math.sin(c)+(b.z-check.z)*Math.cos(c),0,check.length)
   flapLoad[b.lane]+=r*inch*(Math.cos(c)*xx+Math.sin(c)*zz)
  }
  if(a)a.load+=(lx*u+lz*w)*inch
  if(id!=='floor'){
    const a=stats.maxByPart??={};a[id]=Math.max(a[id]||0,depth*25.4)
    stats.peakCompressionMm=Math.max(stats.peakCompressionMm,depth*25.4)
    stats.peakForceN=Math.max(stats.peakForceN,normal)
  }
  if(o.trace||rollK)b.contacts.push([id,+normal.toFixed(3),+(depth*25.4).toFixed(3),+(vn*inch).toFixed(3),+(q*speed).toFixed(3),nx,ny,nz])
 }
 function roller(b,id,P,a,boost=1,radius=P[2],width=8.08){
  const [X,Z]=a===head?rotate(P[0],P[1]):P
  let x=b.x-X,z=b.z-Z,y=b.y-clamp(b.y,-width,width),rr=R+radius,ll=x*x+y*y+z*z
  const band=arch.bands?.[id]
  if(band){
    y=b.y-clamp(b.y,band[0],band[1])
    ll=x*x+z*z+y*y
    boost=band[2]
  }else if(wheels[id]){
    const half=radius===1?.25:.5
    let d=Infinity
    for(const pivot of wheels[id]){
      let delta=b.y-clamp(b.y,pivot-half,pivot+half)
      if(Math.abs(delta)<Math.abs(d))d=delta
    }
    y=d;ll=x*x+z*z+y*y
  }
  if(ll>=rr*rr)return
  // Exact closest point on the finite tread. Past a sidewall the normal
  // tips toward the wheel's face instead of following a capsule end.
  const l=Math.hypot(x,z)||.00001,radial=Math.max(0,l-radius)
  const d=Math.hypot(radial,y)
  if(d>=R)return
  const normal=d?radial/d:1,arm=Math.min(l,radius)*boost
  const nx=x/l*normal,nz=z/l*normal,dx=z/l*arm,dz=-x/l*arm
  contact(b,id,nx,d?y/d:0,nz,d?R-d:rr-l,dx*a.w,0,dz*a.w,o.mu, id==='lower'||id==='upper'?o.launchK||9200:o.stiff||5200,17,a,dx,dz)
 }
 function seg(b,id,x,z,X,Z,t=.04,mu=.15,a=null,s=0,ux=0,uz=0){
  const dx=X-x,dz=Z-z,bx=b.x-x,bz=b.z-z,l=dx*dx+dz*dz,r=clamp((dx*bx+dz*bz)/(l||1),0,1),
   A=bx-r*dx,B=bz-r*dz,dist=A*A+B*B
  if(dist>=(R+t)**2)return
  const d=Math.sqrt(dist)||.00001,L=s?Math.sqrt(l):1,sx=s*dx/L,sz=s*dz/L
  contact(b,id,A/d,0,B/d,R+t-d,ux+(a?a.w*sx:0),0,uz+(a?a.w*sz:0),mu,7900,29,a,sx,sz)
 }
 function wall(b,id,y,x,X){
   const dx=b.x-clamp(b.x,x,X),dy=b.y-y,d=Math.sqrt(dx*dx+dy*dy)||.001
   if(d<R+.05)contact(b,id,dx/d,dy/d,0,R+.05-d,0,0,0,.12,6900,23)
 }
 // Closest point on the actual finite polycarbonate sheet. Handle the
 // underside, face ends, long edges and their corners as one solid.
 const roof=arch.roof
 if(!Array.isArray(roof)||roof.length!==6||!roof.every(Number.isFinite)||
    [0,2,4].some(i=>roof[i]>=roof[i+1]))throw Error('Hopper roof CAD bounds required')
 function keeper(b){
   const [x,X,y,Y,z,Z]=roof
   const dx=b.x-clamp(b.x,x,X),dy=b.y-clamp(b.y,y,Y),dz=b.z-clamp(b.z,z,Z)
   const d2=dx*dx+dy*dy+dz*dz
   if(d2>=R*R)return
   if(d2>1e-16){
     const d=Math.sqrt(d2)
     contact(b,'roof',dx/d,dy/d,dz/d,R-d,0,0,0,.13,7900,29)
   }else{
     // A penetrated center in an adverse test must be ejected through
     // its nearest face, not treated as a zero-force contact.
     const gaps=[b.x-x,X-b.x,b.y-y,Y-b.y,b.z-z,Z-b.z]
     const i=gaps.indexOf(Math.min(...gaps))
     contact(b,'roof',+(i===1)-(i===0),+(i===3)-(i===2),+(i===5)-(i===4),R+gaps[i],0,0,0,.13,7900,29)
   }
 }
 function colliders(b,drive){
  if(b.z<R)contact(b,'floor',0,0,1,R-b.z,-drive,0,0,.60,15500,39)
  if(b.x>30||b.x< -18||b.z>26)return
  let j=b.lane,a=belts[j]
  if(b.x>5){
   seg(b,'bumper',15.9,1.32,15.9,6.2,.35,.32)
   seg(b,'bumper top',15.9,6.2,12.9,6.2,.35,.32)
   const theta=(1-arm)*fold.th*follower,u=arch.plate[2]-apX,v=arch.plate[3]-apZ
   seg(b,'apron',apX,apZ,apX+u*Math.cos(theta)-v*Math.sin(theta),apZ+v*Math.cos(theta)+u*Math.sin(theta),.05,.16)
   seg(b,'lip',12.02,9.19,10.34,10.16,.05,.13)
   for(let id of ['nose','bend','crest'])roller(b,id,arch[id],head,1,arch[id][2],10.60)
   // Each roller reflects torque into the same grip shaft. The geared
   // counter-rotation reverses both surface velocity and reaction torque.
   if(o.kicker)roller(b,'kicker',o.kicker,head,-1,o.kicker[2],10.60)
   if(o.bridge)roller(b,'bridge',o.cross||arch.bridge,head,1,arch.bridge[2],10.60)
   roller(b,'meter',arch.meter,meter)
   const a=flap[j],ca=Math.cos(a),sa=Math.sin(a),va=-flapW[j]*clamp(-(b.x-check.x)*sa+(b.z-check.z)*ca,0,check.length)
   seg(b,'inlet',check.x,check.z,check.x-check.length*sa,check.z+check.length*ca,.0225,.10,null,0,va*ca,va*sa)
   const [x0,x1,z0,z1]=arch.guard
   // One contact at the closest face or corner of the actual section.
   // Three independent segments counted each corner up to three times.
   const X=px+c*(b.x-px)+s*(b.z-pz),Z=pz+c*(b.z-pz)-s*(b.x-px)
   const dx=X-clamp(X,x0,x1),dz=Z-clamp(Z,z0,z1),dist=Math.hypot(dx,dz)
   if(dist<R&&dist>0)contact(b,'bash',(c*dx-s*dz)/dist,0,(s*dx+c*dz)/dist,R-dist,0,0,0,.24,7900,29)
  }
  if(b.x<14.5&&b.x> -10.6){
   seg(b,'belt',9.52,10.29975,-6.89,10.29975,.03525,.87,a,.65975)
   seg(b,'idler',9.52,10.29975,10.16,9.65,.03525,.65,a,-.65975)
   keeper(b)
   seg(b,'leaf',-5.62,o.ceiling||17.23,-1.7,o.ceiling||17.23,.055,.52)
   if(b.z>8){wall(b,'fence R',-8.07,-6.8,12.6);wall(b,'fence L',8.07,-6.8,12.6);wall(b,'splitter',0,-6.77,-1.84)}
  }
  if(b.x< -1.25){
   seg(b,'gate',-9.36,7.15-open[j]*4.2,-9.36,15.35-open[j]*4.2,.046875,.13,null,0,0,-slideW[j]*index.radius)
   seg(b,'pitch',...arch.slope,.03525,o.powerRamp?.85:.15,o.powerRamp?a:null,o.powerRamp?.65975:0)
   roller(b,'lower',arch.lower,base);roller(b,'upper',o.upper||arch.upper,top)
  }
 }
 // Use the inlet beam timestamps as a conservative queue alignment check.
 // Only an aligned pair should command paired wheel speed. Once an asymmetric
 // arrival is seen, use the independent gates for the rest of this load.
 const arrival=[[],[]]
 const singles=()=>stats.alternate||o.mode==='single'||(o.count%2===1&&o.count-stats.exits<=3)
 const targetRpm=()=>o.rpm||(singles()?2330:2750)
 const sample=()=>frames.push({t:now,arm,travel,gate,folding,stowLocked,armAmps,flap:[...flap],servoA,open:[...open],phase:stage,volts:bus,amps:supply,drive:cap-stop,ready,trip,
    speed:Object.values(parts).map(p=>p.w/rpm),q:Object.values(parts).map(p=>p.q),current:Object.values(parts).map(p=>p.A),
    balls:balls.map(b=>({id:b.id,x:b.x,y:b.y,z:b.z,angle:b.angle,v:inch*Math.hypot(b.vx,b.vy,b.vz),done:b.done,held:b.held,shot:b.shot,contacts:b.contacts})),...{hits:stats.hits,exits:stats.exits}})
 const {gear,efficiency,maxReturnA}=fold, kT=7.09/366*gear*efficiency, reflectedJ=.000080*gear**2
 // Back-integrate the work available for braking between each CAD pose
 // and full extension. Include gravity, reflected inertia, estimated drag
 // and the actual X60 current limit. A slower end speed reduces stop impact.
 const brake=new Float64Array(fold.table.length),step=fold.th/(brake.length-1)
 let energy=0
 for(let j=brake.length-2;j>=0;j--){
  const [J,t]=fold.table[j],next=fold.table[j+1]
  energy=Math.max(0,energy+step*(maxReturnA*kT+1.3*brake[j+1]-(t+next[1])/2))
  brake[j]=Math.sqrt(2*energy/(J+reflectedJ))
 }

 for(let h=0;h<=Math.ceil(horizon/dt);h++){
  now=h*dt;rollK=now+dt/2>=frames.length/o.fps
  const accel=now>=stopAt&&stop<cap?(o.brake||6.5)/inch:0
  stop=Math.min(cap,stop+dt*accel)
  let drive=cap-stop
  // Fold linkage under gravity, stator current and back-EMF bounds.
  // Inhibit return with any piece in the shared path. Require an
  // accounted-for pickup and exit on every piece plus 80 ms clear dwell.
  const clear=f!=='sensor'&&stats.taken===o.count&&stats.exits===stats.taken&&gate<.001&&drive===0
  clearFor=clear?clearFor+dt:0
  if(now>=o.stowAt&&!folding){
   if(clearFor>=.080){folding=true;stowLocked=false;stats.foldStart=now;log('Stow permitted')}
   else if(!stowLocked){stowLocked=true;stats.lockAt=now;log('Stow inhibited')}
  }
  const n=fold.table.length-1,i=Math.min(n-1,Math.floor(n*arm)),t=n*arm-i
  const [j0,t0]=fold.table[i],[j1,t1]=fold.table[i+1]
  const torque=t0+t*(t1-t0),J=j0+t*(j1-j0)+reflectedJ,gradient=(j1-j0)*n/fold.th
  const w=gear*armW, emf=12*w/(6000*rpm)
  const requested=folding?-Math.min(4,Math.sqrt(14*arm*fold.th)):
   Math.sqrt(brake[i]**2*(1-t)+brake[i+1]**2*t)*.97
  // After the stop is reached gravity seats the arm. Restore its
  // position under ball loads within the same stator and battery limits.
  const seated=stats.deployedAt!==undefined&&!folding
  armAmps=clamp(seated?120*(22*fold.th*(1-arm)-armW):120*(requested-armW)-torque/kT,-maxReturnA,35)
  armAmps=clamp(armAmps,(-bus-emf)*366/12,(bus-emf)*366/12)
  const foldSupply=Math.max(0,armAmps*(emf+armAmps*12/366)/bus)
  stats.maxOpeningNm=Math.max(stats.maxOpeningNm||0,-armLoad)
  armW+=(armAmps*kT+torque+armLoad-1.3*armW-.5*gradient*armW**2)/J*dt
  arm=clamp(arm+armW*dt/fold.th,0,1)
  armLoad=0
  c=Math.cos((1-arm)*fold.th);s=Math.sin((1-arm)*fold.th)
  if(seated)stats.maxReboundDeg=Math.max(stats.maxReboundDeg||0,(1-arm)*foldDeg)
  stats.peakFoldRPM=Math.max(stats.peakFoldRPM||0,Math.abs(w/rpm))
  stats.peakFoldA=Math.max(stats.peakFoldA||0,Math.abs(armAmps))
  if(arm===1||!arm){
   stats.peakStopRadS=Math.max(stats.peakStopRadS||0,Math.abs(armW))
   if(arm===1)stats.deployedAt??=now
   armW=0
  }
  for(let j=0;j<2;j++){
    const torque=flapLoad[j]-check.preload-check.rate*flap[j]-.0014*flapW[j]
    flapW[j]=clamp(flapW[j]+torque*dt/check.inertia,-135,135)
    flap[j]=clamp(flap[j]+dt*flapW[j],0,check.stop*rad)
    if(!flap[j]||flap[j]>=check.stop*rad)flapW[j]=0
    flapLoad[j]=0
    stats.maxFlapDeg=Math.max(stats.maxFlapDeg||0,flap[j]/rad)
  }
  gate=Math.max(...flap);servoA=0
  if(stats.taken===o.count&&armedAt===null){armedAt=now;log('All captured');stats.stored=o.count}
  const on=armedAt!==null&&now>armedAt+.05
  const request=targetRpm()*rpm
  top.cmd=on&&f!=='launcher'?request:0;base.cmd=-top.cmd
  head.cmd=f==='intake'||on?0:(o.surface||Math.max(4.8,o.drive*2.1))/inch/arch.nose[2]
  // The bridge now turns continuously with the pickup. A slower constant
  // meter surface lets the feed belt take over without wedging the last
  // pair against the inlet flap. Verify the speed window on hardware.
  const queueSpeed=3.4
  meter.cmd=f==='meter'||on?0:(o.meter||queueSpeed)/inch/arch.meter[2]
  travel+=drive*dt
  ready=on&&Math.min(top.w,-base.w)>.98*request&&Math.max(top.w,-base.w)<1.02*request
  settled=ready?settled+dt:0
  if(!release&&settled>.04&&gate===0&&drive===0&&o.mode!=='retain'&&f!=='sensor'){
   release=true;log('Release enabled');stats.fire=now
  }
  for(let j=0;j<2;j++){
   let enabled=release&&(!singles()||stats.exits%2===j)
   const wanted=(enabled?1:0),R=index.radius*inch
   const torque=clamp((wanted-open[j])*20-slideW[j]/index.speed,-1,1)*index.stall
   const force=torque*.82/R+.056*9.80665-slideLoad[j]-1.2*Math.tanh(slideW[j])
   slideW[j]=clamp(slideW[j]+dt*force*R/.00024,-index.speed,index.speed)
   open[j]=clamp(open[j]+dt*slideW[j]*index.radius/index.stroke,0,1)
   if(!open[j]||open[j]===1)slideW[j]=0
   servoA+=3.7*Math.abs(torque)/index.stall
   slideLoad[j]=0
   const stored=balls.filter(b=>b.lane===j&&b.held&&!b.shot)
   let pressure=stored.length&&Math.min(...stored.map(b=>b.x))< -5.60
   belts[j].cmd=f==='belt'?0:enabled&&open[j]>.95&&ready?feed/.65975:release?0:pressure?(stats.taken<o.count?o.creep/inch/.65975:0):feed/.65975
  }
  for(let b of balls){
   b.fx=M*accel*inch;b.fy=0;b.fz=-M*9.80665
   if(rollK||o.trace)b.contacts=[]
   if(b.done)continue
   if(!b.shot)colliders(b,drive)
   else{
    let v=Math.hypot(b.vx,b.vy,b.vz),d=.5*1.204*o.drag*pi*(R*inch)**2*inch**2*v
    force(b,-d*b.vx,-d*b.vy,-d*b.vz)
   }
  }
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
   const a=balls[i],b=balls[j];if(a.done||b.done)continue
   let x=a.x-b.x,y=a.y-b.y,z=a.z-b.z,l=x*x+y*y+z*z
   if(l>=4*R*R)continue
   let d=Math.sqrt(l)||.001,n=x/d,p=y/d,q=z/d
   contact(a,'ball '+j,n,p,q,2*R-d,b.vx+R*(b.wy*q-b.wz*p),b.vy+R*(b.wz*n-b.wx*q),b.vz+R*(b.wx*p-b.wy*n),.46,3900,13,null,0,0,b)
  }
  for(let b of balls){
   if(b.done)continue
   let prev=b.x,prevZ=b.z,prevY=b.y
   b.vx+=dt*k*b.fx;b.vy+=dt*k*b.fy;b.vz+=dt*k*b.fz
   b.x+=dt*b.vx;b.y+=dt*b.vy;b.z+=dt*b.vz;b.angle+=dt*b.wy
   if(b.x<8.62&&prev>=8.62&&b.z>12&&b.z<15.5&&!b.held&&Math.abs(b.y)<5.1){
    b.held=true;stats.taken++;log('Beam',b.id,b.x)
    const lane=arrival[b.lane],i=lane.length,other=arrival[1-b.lane][i]
    lane.push(Math.round(now*1000))
    if(other!==undefined&&Math.abs(lane[i]-other)>=1)stats.uneven=true
    if((o.mode==='auto'||o.mode==='stagger')&&!stats.alternate&&stats.uneven){
     stats.alternate=true;log('Asymmetric arrival, alternating feed',b.id)
    }
   }
   if(!b.shot&&prev>=-13.18&&b.x< -13.18&&b.vx<0&&b.z>14&&b.held){
    b.shot=true;stats.exits++
    let a=atan(-b.vx,b.vz),v=Math.hypot(b.vx,b.vy,b.vz)*inch
    stats.shots.push({id:b.id,t:now,speed:v,angle:a,drum:top.w/rpm})
    log('Exit',b.id,v)
   }
   let [target,z,r]=arch.target
   if(b.shot&&prev>target&&b.x<=target){
    let u=(target-prev)/(b.x-prev),y=prevY+u*(b.y-prevY)+(o.aim*rad)*(target+13.18),height=prevZ+u*(b.z-prevZ)
    let hit=Math.abs(height-z)<=r-R&&Math.abs(y)<=r-R
    b.done=true;hit?stats.hits++:stats.misses++
    Object.assign(stats.shots.find(x=>x.id===b.id),{hit,height,y})
    log(hit?'Through opening':'Miss',b.id,height)
   }else if(b.shot&&b.z<R){b.done=true;stats.misses++;log('Short',b.id,b.x)}
   if(o.trace)o.trace(h,now,b,arm,armW)
  }
  stats.peakServoA=Math.max(stats.peakServoA||0,servoA)
  supply=o.other+servoA*index.volt/(bus*.88)+foldSupply
  for(let a of Object.values(parts)){motor(a);supply+=a.amp}
  bus+=clamp(dt/.007,0,1)*(Math.max(0,o.pack-supply*o.packR)-bus)
  stats.minV=Math.min(stats.minV,bus);stats.peakSupplyA=Math.max(stats.peakSupplyA,supply)
  stats.peakDrumA=Math.max(stats.peakDrumA,Math.abs(top.A),Math.abs(base.A))
  if(bus<6.6){trip=true;aborted=true;log('Brownout');sample();break}
  stage=arm<.985?'Deploy':aborted?'Inhibit':!on?'Collect':o.mode==='retain'?'Retention test':!release?f==='sensor'?'Sensor inhibit':'Settle & spin up':stats.exits===o.count?'Flight':ready?'Feed':'Recover'
  if(folding){
   if(arm<.002&&Math.abs(armW)<.02)stats.stowedAt??=now
   stage=stats.stowedAt?'Stowed':'Return intake'
  }
  if(rollK)sample()
  if(balls.every(b=>b.done)&&(o.stowAt==null||stats.stowedAt))break
 }
 stats.duration=now;stats.status=trip?'Brownout':stats.hits===o.count?'All through':stats.exits===o.count?'Miss':stats.taken<o.count?'Pickup incomplete':!release?'Hold':'Feed incomplete'
 if(frames.at(-1).t!==now)sample()
 return {frames,metrics:stats,events,options:o}
}
function atan(x,z){return Math.atan2(z,x)/rad}
G.LowFeed={run,arch}
})(globalThis)
