/* Discrete element solver for Dumper F3. Positions in inches and time in
   seconds as in the CAD. Forces in N, torque in N m, angular rates in rad/s.
   Damped compressible contacts, Coulomb traction and rolling resistance. */
;(function(root){
'use strict'
const G=386.09,R=2.955,D=2*R,DT=1/960,inch=.0254,rad=Math.PI/180,rpm=Math.PI/30
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),norm=Math.hypot
const zero=[0,0,0]
// Curvature at the tread for the foam surface reconstruction only.
const tread={pickup:1,kicker:.5625,primer:1.125,bank1:.625,bank2:.625,drum:2,live:.75,tower:.625,idler:.625,throat:.625}
const floor={id:'carpet',material:'Carpet'},hub={id:'HUB',material:'Field'}
function plane(nx,ny,nz,d,part){
 return {nx,ny,nz,d,vx:0,vy:0,vz:0,part}
}
// Flat press calibration. One half inch of diametral compression equals two
// opposed 0.25 inch patches. The power law beyond that point is estimated.
function elastic(depth,lbf=12.25){return 4.44822*lbf*Math.pow(Math.max(0,depth)*4,1.2)}
function props(p){
 if(p===floor)return [.73,.028,1]
 if(p===hub)return [.31,.012,1]
 if(p.edge)return [.36,.018,.62]
 if(p.material==='35A elastomer')return [1.14,.032,.52]
 if(p.material==='Urethane'||p.material==='Silicone'||p.material==='Elastomer')return [1.08,.024,.89]
 if(p.id.startsWith('pad'))return [.5,.04,.55]
 return [.27,.012,1]
}
// Reduce nearly parallel patches at roller seams. Nested cores, tread,
 // adhesive and a second sleeve cannot all support the same foam twice.
function manifold(src){
 if(src.length<2)return src
 src.sort((a,b)=>a.d-b.d)
 const result=[]
 for(const c of src){
  // A buried contact point already displaced by an outer skin cannot
  // transmit another force, even if it belongs to the chassis underneath.
  if(result.some(u=>c.d*(c.nx*u.nx+c.ny*u.ny+c.nz*u.nz)>u.d+.01))continue
  const same=result.find(u=>c.nx*u.nx+c.ny*u.ny+c.nz*u.nz>.84)
  if(!same){result.push(c);continue}
  if(c.part.edge||same.part.edge)continue
  if(c.d-same.d>.025||c.part.spin!==same.part.spin)continue
  const f=(1-(c.d-same.d)/.025)/((same.count||1)+1)
  for(const k of ['nx','ny','nz','vx','vy','vz'])same[k]+=(c[k]-same[k])*f
  same.count=(same.count||1)+1
  const s=1/norm(same.nx,same.ny,same.nz)
  same.nx*=s;same.ny*=s;same.nz*=s
 }
 return result
}
function impulse(b,nx,ny,nz,dx,dy,dz,r,drag){
 if(b.held)return
 const v=b.v,w=b.w
 v[0]+=dx;v[1]+=dy;v[2]+=dz
 const k=-2.5*r/(R*R)
 w[0]+=k*(ny*dz-nz*dy);w[1]+=k*(nz*dx-nx*dz);w[2]+=k*(nx*dy-ny*dx)
 const wn=w[0]*nx+w[1]*ny+w[2]*nz
 const f=Math.min(1,drag/(norm(w[0]-wn*nx,w[1]-wn*ny,w[2]-wn*nz)+1e-9))
 w[0]-=f*(w[0]-wn*nx);w[1]-=f*(w[1]-wn*ny);w[2]-=f*(w[2]-wn*nz)
}
function solve(sim,a,c,b){
 const {nx:x,ny:y,nz:z,d:r,part:p}=c
 const pair=!!b,depth=R-r, mass=sim.options.mass,free=pair&&!a.held&&!b.held?2:1
 const [mu,rr,scale]=pair?[.59,.024,1]:props(p)
 const spin=p&&root.DF.shaft(p)
 const u=a.v,v=b?.v||zero,A=a.w,B=b?.w||zero
 const wx=A[0]+B[0],wy=A[1]+B[1],wz=A[2]+B[2]
 const vx=u[0]-v[0]-c.vx-r*(wy*z-wz*y),vy=u[1]-v[1]-c.vy-r*(wz*x-wx*z),vz=u[2]-v[2]-c.vz-r*(wx*y-wy*x)
 const vn=x*vx+y*vy+z*vz,tx=vx-vn*x,ty=vy-vn*y,tz=vz-vn*z
 const force=elastic(depth,sim.options.hardness)*scale
 const k=1.2*force/(Math.max(depth,.00001)*inch*(pair?2:1))
 const mobility=p?.edge?sim.net.mobility(c):0
 const damp=2*sim.options.damping*Math.sqrt(k/(free/mass+mobility*z*z))
 const normal=Math.max(0,force-damp*vn*inch)
 const dv=normal*DT/(mass*inch)
 const inertia=I[spin]||Infinity
 const rx=spin?(a.p[0]-r*x-p.pos[0])*inch:0,rz=spin?(a.p[2]-r*z-p.pos[2])*inch:0
 const slip=norm(tx,ty,tz)
 const lever=(rz*tx-rx*tz)/(slip+1e-10)
 const f=-Math.min(1/((1+2.5*(r/R)**2)*free+mass*(lever*lever/inertia+mobility*(tz/(slip+1e-10))**2)),dv*mu/(slip+1e-10))
 const dx=dv*x+f*tx,dy=dv*y+f*ty,dz=dv*z+f*tz,drag=2.5*rr*dv/R
 impulse(a,x,y,z,dx,dy,dz,r,drag)
 const radius=tread[spin]&&Math.abs(y)<.12?tread[spin]:0
 a.patches.push([-x,-y,-z,r,radius])
 const s=sim.stats
 if(!pair){
  const reaction=-mass*inch/DT
  if(p.edge){
   sim.net.push(c,dz*reaction);sim.netLoad+=dz*reaction
   s.netContacts++;s.netPeak=Math.max(s.netPeak,normal)
  }
  if(p.slide)sim.wallLoad+=dx*reaction*p.slide
  if(p.motion==='arm')sim.armLoad+=reaction*inch*((a.p[0]-r*x-12)*dz-(a.p[2]-r*z-9)*dx)
 }
 if(depth>s.instant){s.instant=depth;s.surface=pair?'Fuel':p.id}
 s.peakN=Math.max(s.peakN,normal);s.peakDepth=Math.max(s.peakDepth,depth);s.contacts++
 if(pair){
  impulse(b,-x,-y,-z,-dx,-dy,-dz,r,drag)
  b.patches.push([x,y,z,r]);s.pairs++;return
 }
 if(p===floor)a.floor=true
 if(p.id.startsWith('pad'))a.bumperContact=true
 if(!spin||!normal)return
 if(I[spin]){
  const J=mass*inch*(rz*dx-rx*dz)
  if(spin==='kicker')sim.load.pickup+=J
  else sim.load[spin]-=J
 }
 const work=mass*inch*inch*(dx*c.vx+dy*c.vy+dz*c.vz)
 if(spin==='pickup')a.intake=true
 if(spin==='kicker'){
  a.kickerWork+=work;a.kicker=true
  if(p.shoe)a.lower=true
  else a.upper=true
 }
 if(spin==='bank1'||spin==='bank2')a.bank=true
 if(spin==='primer'){a.primer=true;a.primerWork+=work}
 if(spin==='drum'||spin==='live'){
  sim.energy+=work
  if(spin==='drum')a.drum=true
  a.touching=true
 }

}
function pair(sim,a,b){
 if(a.done||b.done||a.held&&b.held)return
 let x=a.p[0]-b.p[0],y=a.p[1]-b.p[1],z=a.p[2]-b.p[2]
 const q=x*x+y*y+z*z
 if(q>=D*D)return
 const d=Math.sqrt(q)||1e-9
 if(!q)y=d
 solve(sim,a,plane(x/d,y/d,z/d,d*.5),b)
}
// Effective shaft inertias include reflected rotors, tubes and sleeves.
// The two reversed kickers share the pickup drive. Zero torque = idler.
const I={pickup:.00073,kicker:.00073,bank1:.00029,bank2:.00029,primer:.00032,tower:.000054,idler:.000054,throat:.000054}
const limits={pickup:2.25,bank1:1.125,bank2:1.125,primer:2.25}
function speeds(o){
 const feed=o.feeding!==false
 return {pickup:o.pickup===false?0:382/1.375,bank1:feed&&o.bank!==false?-2050*rpm:0,bank2:feed&&o.bank!==false?-2250*rpm:0,primer:feed&&o.primer!==false?-1100*rpm:0,idler:0,throat:0,tower:0}
}
// Vertical degrees of freedom on the laced grid. Rail stations constrain
// the in-plane coordinates. Loads act back on both ends of each struck
// span. In-plane motion is prescribed by the panel and the rim guides.
const knotMass=.0069
const interior=k=>k>8&&k<72&&k%9!==0&&k%9!==8
class Cover{
 constructor(lift,stiffness=1){
  this.slopes=new Float64Array(8);this.path=26.32;this.stiffness=stiffness
  this.heights=Array.from({length:81},(_,i)=>interior(i)?lift:0)
  this.v=new Float64Array(81);this.load=new Float64Array(81)
  this.points=root.DF.netPoints()
 }
 mobility(c){
  const [a,b]=c.part.edge,t=c.fraction
  return ((interior(a)?(1-t)**2:0)+(interior(b)?t*t:0))/knotMass
 }
 push(c,force){
  const [a,b]=c.part.edge,t=c.fraction
  this.load[a]+=force*(1-t);this.load[b]+=force*t
 }
 step(wall){
  const h=this.heights,f=this.load,v=this.v,points=root.DF.netPoints(wall)
  // Stitched grid. Estimate strain along each complete cord, with a
  // progressively rising tangent stiffness near the 30 in stretch screen.
  // Local heights and forces differ. The fitted ends slide with the gate.
  let longest=0
  for(let k=1;k<=9;k+=8)for(let j=0;j<9;j++){
   const start=j*9/k,axis=k===1?1:0
   let length=0,rate=0
   const slopes=this.slopes
   for(let i=0,a=start;i<8;i++,a+=k){
    const b=a+k,x=points[b][axis]-points[a][axis],z=h[b]-h[a]
    const span=Math.sqrt(x*x+z*z)
    length+=span;slopes[i]=z/span
    const dx=(x-(this.points[b][axis]-this.points[a][axis]))/DT
    rate+=slopes[i]*(v[b]-v[a])+dx*x/span
   }
   longest=Math.max(longest,length)
   if(j===0||j===8)continue
   const excess=Math.max(0,length-27)
   const tension=clamp(this.stiffness*(.24*Math.max(0,length-15)+1.35*excess**2)+rate*inch*.45,0,48)
   for(let i=0,a=start;i<8;i++,a+=k){
    const b=a+k,n=tension*slopes[i]+(v[b]-v[a])*inch*.4
    f[a]+=n;f[b]-=n
   }
  }
  this.path=longest
  let peak=0
  for(let i=10;i<=70;i++)if(interior(i)){
   v[i]+=DT*((f[i]-1.1*v[i]*inch)/(knotMass*inch)-G)
   h[i]+=v[i]*DT
   peak=Math.max(peak,h[i])
  }
  f.fill(0);this.points=points
  return peak
 }
}
class Fuel{
 constructor(model){
  if(!model?.mesh||!model?.parts||!model?.profile)throw Error('Load the F3 CAD assembly before starting fuel physics')
  this.model=model
  this.geometry=new root.DF.Contacts(this.model)
  this.reset()
 }
 reset(mode='pickup',options={},loaded){
  this.mode=mode
  this.options={offset:0,pitch:mode==='pass'?10:0,field:true,speed:1,range:118,mass:.2164,hardness:12.25,damping:.32,fold:0,crown:0,...options}
  if(mode==='load')Object.assign(this.options,{preload:clamp(Math.round(options.preload||36),36,60),
   feeding:false,speed:0,field:false,pitch:0,compress:false,hardness:12.25})
  this.peakPath=0
  const {offset,range,speed}=this.options
  this.hub={x:-range,y:0,z:72.05,r:20.51,outer:23.11,base:56.30,baseH:53.15,neck:19.37,lipZ:62.91}
  this.balls=[];this.time=0;this.left=0;this.log=[]
  this.targetRPM=1590*speed
  this.fold=this.options.fold;this.wall=this.options.wall??root.DF.wallAt(this.model,this.fold)
  this.netLoad=this.armLoad=this.wallLoad=this.foldRate=this.wallRate=this.stage=this.startPress=0
  this.pending=this.nextRow=this.lastRow=this.pressSince=0;this.queue=[]
  this.unwinding=false;this.lastExit=0;this.relief=0;this.jogs=0
  this.settled=null;this.pulses=0;this.pressStarted=false;this.bulk=false
  this.pid={amplitude:0,target:0,torque:0,resistance:0,backing:false,cycles:0,elapsed:0,integral:0,phase:0,running:false,interlock:false}
  this.net=new Cover(this.options.crown,this.options.stiffness)
  this.angles={};this.shafts=speeds(this.options);this.load={}
  this.geometry.last=null;this.geometry.at=null
  this.stats={backoffs:0,maxResistance:0,purges:0,netContacts:0,netPeak:0,stranded:0,captured:0,shots:0,scored:0,misses:0,passes:0,blocked:0,exitSpeed:0,rpm:this.targetRPM,minRPM:this.targetRPM,peakN:0,peakDepth:0,contacts:0,pairs:0}
  this.status='Ready';this.beams=[false,false,false];this.beamLog=[]
  if(mode==='full')this.preload(options.preload,loaded)
  if(mode==='load'){this.enqueue(this.options.preload,4,74,0);this.feedGround()}
  if(mode==='pickup')this.enqueue(options.count??1,options.lanes,options.approach,offset)
  if(mode==='drop')this.add([8,offset,18.5])
  if(mode==='burst')for(const x of [5,11.1,17.2])for(const y of [-9.2,-3.07,3.07,9.2])this.add([x,y,13.08])
  if(mode==='close'||mode==='pass')this.add([8,offset,13.2])
  if(mode==='full'||mode==='burst')for(const b of this.balls)b.preloaded=true
  return this
 }
 // The initial state is a reproducible 960 Hz draw from capacity.cjs.
 // It contains no motion after t=0. Resume the integrator with the stored
 // contact reactions and velocities instead of imposing an initial crown.
 // Carry the actual fill across the time reset. Small differences between
 // JS engines and hand edits can change the packing of an entire layer.
 captureLoad(){
  if(this.mode!=='load'||this.pending||this.balls.some(b=>b.held))return null
  const {fold,foldRate,wall,wallRate,angles,shafts,armLoad,wallLoad,netLoad,net}=this
  return structuredClone({data:{...this.packing(),requested:this.balls.length,peakPath:this.peakPath,seconds:this.time},
   fold,foldRate,wall,wallRate,angles,shafts,armLoad,wallLoad,netLoad,
   balls:this.balls.map(({p,v,w,patches})=>({p,v,w,patches})),
   net:{heights:net.heights,v:[...net.v],load:[...net.load],path:net.path}})
 }
 preload(requested,loaded){
  const count=clamp(Math.round(+requested||36),36,60)
  const load=loaded?.data.requested===count?loaded:this.model.fixtures?.[count]
  if(!load)throw Error('Missing '+count+'-ball ground fixture. Run node capacity.cjs.')
  const o=this.options
  this.fold=load.fold;this.wall=load.wall
  this.foldRate=load.foldRate;this.wallRate=load.wallRate
  this.net.heights=load.net.heights.slice()
  this.net.v.set(load.net.v);this.net.load.set(load.net.load)
  this.net.path=load.net.path;this.net.points=root.DF.netPoints(this.wall)
  o.crown=Math.max(0,...this.net.heights)
  this.angles={...load.angles}
  this.shafts={...load.shafts}
  for(const k of ['netLoad','armLoad','wallLoad'])this[k]=load[k]
  for(const {p,v,w,patches} of load.balls){
   const b=this.add(p,v)
   b.w=w.slice();b.patches=patches.map(t=>t.slice());b.preloaded=true
  }
  const prime=()=>this.geometry.update({fold:this.fold,wall:this.wall,pitch:o.pitch,crown:o.crown,angles:this.angles,net:this.net.heights},this.shafts,DT)
  prime()
  this.settled={...load.data,...this.packing()}
  this.stats.netContacts=this.settled.contacts
  o.preload=count
 }
 // Meter complete rows onto clear carpet. A jam at the release line
 // pauses the next row. No inference of capture from the queue.
 enqueue(count=1,lanes=1,approach=74,offset=0){
  const n=clamp(Math.floor(+count||0),0,96)
  lanes=clamp(Math.floor(+lanes||1),1,4)
  approach=clamp(+approach||74,40,105)
  const room=lanes===1?16:10-3.05*(lanes-1)
  if(n)this.queue.push({n,lanes,approach,offset:clamp(+offset||0,-room,room)})
  this.pending+=n
  if(this.mode==='pickup')this.feedGround()
  return n
 }
 feedGround(){
  if(!this.pending||this.time<this.nextRow)return
  if(this.stage||this.fold>10||this.wall<24)return // Reopen before a late addition.
  const row=this.queue[0],{lanes,approach,offset}=row,n=Math.min(lanes,row.n)
  for(let i=0;i<n;i++){
   const y=offset+6.1*(i-(n-1)/2)
   if(this.balls.some(b=>!b.done&&(b.p[0]-34)**2+(b.p[1]-y)**2+(b.p[2]-R)**2<6.01**2))return
  }
  for(let i=0;i<n;i++)this.add([34,offset+6.1*(i-(n-1)/2),R],[-approach,0,0])
  this.pending-=n;row.n-=n
  if(!row.n)this.queue.shift()
  this.lastRow=this.time;this.nextRow=this.time+8.8/approach
 }
 add(p,v=zero){
  const b={id:this.balls.length+1,p:p.slice(),v:v.slice(),w:[0,0,0],held:false,phase:'Loose',age:0,patches:[],kickerWork:0,primerWork:0}
  this.balls.push(b);return b
 }
 event(b,phase){
  if(b.phase===phase)return
  b.phase=phase
  this.log.push({time:this.time,id:b.id,phase,p:b.p.slice(),v:b.v.slice()})
  this.status=phase
 }
 // A pointer may not teleport a piece through a thin wall. Sweep the
 // commanded displacement and slide along occupied faces. This is a
 // kinematic edit while paused. Release hands the ball back to the DEM.
 drag(b,goal){
  const g=this.geometry
  if(!g.last)g.update({fold:this.fold,wall:this.wall,net:this.net.heights.slice(),pitch:this.options.pitch,crown:this.options.crown,angles:this.angles},{},DT)
  const delta=goal.map((x,k)=>x-b.p[k]),steps=clamp(Math.ceil(norm(...delta)/.16),1,3200)
  b.w.fill(0);b.v.fill(0)
  for(let i=0;i<steps;i++){
   const p=b.p.map((x,k)=>x+delta[k]/steps)
   for(let j=0;j<4;j++){
    const hits=g.query(p,R)
    for(const q of this.balls)if(q!==b&&!q.done){
     const x=p[0]-q.p[0],y=p[1]-q.p[1],z=p[2]-q.p[2],d=norm(x,y,z)
     if(d<D&&d>0)hits.push(plane(x/d,y/d,z/d,d-R,floor))
    }
    if(!hits.length)break
    for(const {nx,ny,nz,d} of manifold(hits)){
     const push=Math.min(R-.14-d,.18)
     if(push>0){p[0]+=nx*push;p[1]+=ny*push;p[2]+=nz*push}
    }
   }
   p[2]=Math.max(R,p[2]);b.p=p
  }
  b.patches=manifold(g.query(b.p,R)).map(c=>[-c.nx,-c.ny,-c.nz,c.d])
 }
 step(dt){
  if(!Number.isFinite(dt)||dt<=0)return
  this.left+=dt
  while(this.left>=DT-1e-12){this.left-=DT;this.tick()}
 }
 // Separate stored fuel from balls staged at the rear, trapped in the
 // active pickup or left on the carpet. Count by sphere center at rest.
 packing(){
  let hopper=0,throat=0,nip=0,outside=0,contacts=0,balls=0
  for(const b of this.balls){
   const [x,y,z]=b.p
   if(b.launched||b.done||x< -7||x>this.wall||Math.abs(y)>13.8||z<5)outside++
   else if(x<1.52)throat++
   else if(x>13&&z<10.25)nip++
   else hopper++
   const hits=this.geometry.query(b.p,R).filter(c=>c.part.edge)
   if(hits.length){balls++;contacts+=hits.length}
  }
  return {hopper,throat,nip,outside,retained:hopper+throat,contacts,balls,peak:this.options.crown,path:this.net.path}
 }
 contactPatches(b){return b&&!b.done?b.patches:[]}
 // Command a progressive stroke from the first discharge tick, including
 // the high-load phase. A wall-first sweep has mechanical priority. The
 // demand continues through interlock but the integral cannot wind up.
 pulse(active,locked){
  const c=this.pid,dt=DT
  c.running=active;c.interlock=active&&locked
  const resistance=Math.max(0,-this.armLoad)
  c.resistance+=(resistance-c.resistance)*(1-Math.exp(-dt/.024))
  if(!active){
   c.amplitude=c.integral=c.elapsed=c.phase=0
   c.backing=false;c.target=0;c.torque=0
   return 0
  }
  c.elapsed+=dt
  const limit=this.bulk?Math.min(106,c.elapsed*90):Math.min(47,c.elapsed*28)
  {
   const blocked=c.resistance>(this.bulk?16.5:12)||c.resistance>(this.bulk?14:7)&&this.foldRate<6&&c.target-this.fold>8
   if(blocked&&!c.backing){
    this.stats.backoffs++;c.backing=true;c.recover=c.elapsed+.105;c.integral=0
    c.amplitude=Math.min(c.amplitude,Math.max(2,this.fold-2))
   }
   if(c.backing&&c.elapsed>c.recover&&(c.resistance<8||c.elapsed>c.recover+.13))c.backing=false
   c.amplitude=clamp(c.amplitude+dt*(c.backing?-66:this.bulk?115:42),0,locked?Math.min(1.5,limit):limit)
   // Reduce frequency as the commanded stroke grows. This bounds peak
   // sinusoidal speed without constraining the ball motion.
   const freq=Math.min(1.78,118/(Math.PI*Math.max(1,c.amplitude)))
   c.phase+=dt*freq
   if(c.phase>=1){c.phase--;this.jogs++;if(!locked&&c.amplitude>8)this.pulses++;c.cycles++}
  }
  const wave=Math.cos(2*Math.PI*c.phase)
  // Unload the beam before the net pins a second layer against it.
  // Command the retract through the same cam clearance and PID loop.
  if(!this.bulk||locked)c.returning=false
  else if(this.fold>84)c.returning=true
  else if(this.fold<14)c.returning=false
  c.target=c.backing?0:c.returning?10:this.bulk&&!locked?
   c.amplitude*(.99-.01*wave):c.amplitude*(.5-.5*wave)
  return c.target
 }
 // Position commands are rate and load limited. A wall-first sweep can
 // only return through the arm envelope with the pickup on its down stop.
 actuate(){
  const o=this.options,m=this.model,minimum=a=>root.DF.wallAt(m,clamp(a,0,108))
  let left=0,stuck=0
  for(const b of this.balls){
   if(b.done||b.launched||b.escaped)continue
   const [x,y,z]=b.p
   if(Math.abs(y)>16||x< -12||x>31||z>36)continue
   left++
   if((x>=10&&z>=10||x>3&&z>18.5)&&Math.abs(y)<13.85){
    if(!b.dwell||norm(x-b.dwell[0],y-b.dwell[1],z-b.dwell[2])>1.5){
     b.dwell=b.p.slice();b.since=this.time
    }
    if(this.time-b.since>.55)stuck++
   }else b.dwell=null
  }
  this.stats.stranded=stuck
  const auto=o.compress??(this.mode==='full'||this.mode==='burst')
  const clear=!this.pending&&(this.mode!=='pickup'||this.time-this.lastRow>.52)
  if(!auto||!clear)this.pressSince=this.time
  // Start one force-limited press on the first discharge tick, even
  // with a full hopper or a pending stream. Reopen to admit later rows.
  if(!auto)this.pressStarted=false
  const starting=auto&&!this.pressStarted
  const initialPress=starting&&o.hopperFirst
  if(!auto)this.bulk=false
  if(starting){
   this.swept=false
   this.pressStarted=true
   // Latch for one discharge, not during ground collection or indexing.
   this.bulk=left>=40&&!this.pending&&o.jog!==false
  }
  const pressing=auto&&o.hopperFirst&&(initialPress||this.stage===1||this.stage===2)
  const active=pressing||auto&&clear&&(this.stage||left<=20||this.time-Math.max(this.lastExit,this.pressSince||0)>1.2)
  let goal=auto?0:clamp(o.fold||0,0,108),front=auto?24.94:clamp(o.wall??minimum(goal),13.34,24.94)
  const moving=auto&&clear&&left>0&&o.jog!==false
  if(!active){
   this.stage=0;this.startPress=0
   if(!moving)this.pulses=0
  }else if(!this.stage)this.stage=o.hopperFirst?1:3
  // Intake-first leads with a short lift. Return to the clearance
  // stop before the first pressure stroke can pass the intake.
  if(this.bulk&&!o.hopperFirst&&!this.swept&&this.pid.elapsed>.16){
   this.stage=1;this.swept=true
  }
  if(this.stage===1){
   front=13.34
   if(!this.startPress&&this.fold<=1.5)this.startPress=this.time
   // Leave room for the next incoming row during continuous pickup.
   // A loaded discharge has no pending ground queue and gets full travel.
   const pressTime=this.pending ? .16 : this.bulk ? 1.2 : 1.05
   if(this.wall<(this.bulk?17.5:13.36)||this.startPress&&this.time-this.startPress>pressTime){
    this.stage=2;this.startPress=0;this.pulses=0
   }
  }else if(this.stage===2){
   if(this.wall>24.93){this.stage=3;this.pulses=0}
  }else if(this.stage===3){
   goal=left&&this.fold<78?47:108
   front=minimum(goal)
  }
  const lock=this.stage===1||this.stage===2
  const pulse=this.pulse(moving,lock)
  if(moving){
   goal=pulse
   if(!lock){
    front=minimum(goal)
    if(this.stage===3&&this.pulses>=2&&this.time-this.lastExit>.35&&this.pid.phase<.08){
     this.pulses=0;this.stage=1
    }
   }
  }
  // Slider force limit in N and effective translating mass in kg.
  // Start extending before unfolding. Stay on the up side of the cam.
  // The ram can pass over a 1.5° microstroke (minimum measured
  // clearance 4.4 mm). It must clear a larger stroke before the lift.
  const passAngle=moving?1.5:0
  if(this.fold>passAngle||goal>passAngle)front=Math.max(front,minimum(this.fold))
  const diff=front-this.wall
  const target=Math.sign(diff)*Math.min(27,Math.sqrt(2*210*Math.abs(diff)))
  const external=this.wallLoad/(1.6*inch)
  // Peak inward effort only during a commanded press. Keep the original
  // holding and return limits and let measured contact forces stall the ram.
  const inward=this.stage===1&&diff<0?80/(1.6*inch):1180
  const a=clamp(clamp((target-this.wallRate)/DT,-240,240)-external,-inward,1180)+external
  this.wallRate=clamp(this.wallRate+a*DT,-27,27)
  this.wall=clamp(this.wall+this.wallRate*DT,13.34,24.94)
  if(this.wall===13.34||this.wall===24.94)this.wallRate=0
  if(Math.abs(this.wall-front)<.001&&Math.abs(this.wallRate)<.6){this.wall=front;this.wallRate=0}
  const err=goal-this.fold
  const vel=Math.sign(err)*Math.min(err<0?168:122,Math.sqrt(2*1780*Math.abs(err)))
  let torque
  if(moving){
   // Angle loop, radians and seconds. Derivative acts on measured rate.
   // Motor torque is limited after gravity compensation. Stop integrating
   // while saturated, resisting the fuel or waiting for the wall.
   const c=this.pid,e=err*rad
   const u=225*e+54*c.integral-16*this.foldRate*rad+Math.min(8,c.resistance)*Math.min(1,c.target/4)
   if(!c.backing&&!lock&&(Math.abs(u)<18||e*u<0))c.integral=clamp(c.integral+e*DT,-.08,.08)
   c.torque=clamp(u,-18,18)
   torque=c.torque+this.armLoad
   this.stats.maxResistance=Math.max(this.stats.maxResistance,c.resistance)
  }else torque=clamp((vel-this.foldRate)*rad*.45/DT-this.armLoad,-18,18)+this.armLoad
  this.foldRate=clamp(this.foldRate+DT*torque/(.45*rad),-168,this.bulk&&this.fold<38?75:122)
  let next=clamp(this.fold+DT*this.foldRate,0,108)
  if(next>passAngle&&this.wall+1e-7<minimum(next)){
   if(this.fold<=passAngle)next=passAngle
   else{
    if(next<this.fold)next=this.fold
    this.wall=minimum(next);this.wallRate=Math.max(0,this.wallRate)
   }
   this.foldRate=0
  }
  if(moving&&goal===0&&next<.035&&Math.abs(this.foldRate)<1)next=0
  this.fold=next
  if(next===108||next===0)this.foldRate=0
  this.wallLoad=this.armLoad=this.netLoad=0
 }
 tick(){
  // The bench controller samples its stop command once per 60 Hz frame.
  if(this.mode==='load'&&!this.pending&&Math.round(this.time/DT)%16===0&&this.time>=Math.max(3,this.lastRow+1))this.options.pickup=false
  this.time+=DT
  const o=this.options,s=this.stats
  s.instant=0;s.surface=''
  if(this.pending)this.feedGround()
  this.actuate()
  o.crown=this.net.step(this.wall)
  this.peakPath=Math.max(this.peakPath,this.net.path)
  s.rpm+=clamp((this.targetRPM-s.rpm)*DT/.105,-7200*DT,7200*DT)
  const goal=speeds(o),drum=-s.rpm*rpm
  // Direct-drive setpoints only. The shaft integrator still applies torque,
  // inertia and contact reactions; spin-up and release remain physical.
  if(this.bulk){
   if(goal.bank1)goal.bank1=-4500*rpm
   if(goal.bank2)goal.bank2=-4700*rpm
   if(goal.primer)goal.primer=-1500*rpm
  }
  // At the throat the arm cannot reach a ball between the two idlers.
  // With the entry beam clear, back off the live match feeder after a
  // stalled shot train. The bench has no live trigger input. Use
  // the normal shaft inertia/torque limits in both directions.
  const wait=this.time-this.lastExit-.45
  const unwind=this.lastExit>0&&o.jog!==false&&o.feeding===true&&!this.beams[0]&&this.beams[2]&&wait>0&&wait<4*.68&&wait%.68<.188
  if(unwind){
   if(!this.unwinding)s.purges++
   goal.primer*=-.9;goal.bank2*=-.85;goal.bank1*=-.85
  }
  this.unwinding=unwind
  for(const key in goal){
   const cap=limits[key]*DT/I[key]
   this.shafts[key]+=cap?clamp((goal[key]-this.shafts[key])*DT/.009,-cap,cap):-.002*this.shafts[key]
   this.load[key]=0
  }
  const rates={...this.shafts,kicker:o.kicker===false?0:-this.shafts.pickup,drum,live:-2*drum,motor:-drum*80/48}
  for(const k in rates)this.angles[k]=(this.angles[k]||0)+rates[k]*DT
  this.energy=0
  this.geometry.update({fold:this.fold,wall:this.wall,net:this.net.heights,pitch:o.pitch,crown:o.crown,angles:this.angles},rates,DT)
  const accel=o.accel||zero
  for(const ball of this.balls){
   ball.patches.length=0
   if(ball.held||ball.done)continue
   const {p,v}=ball
   ball.age+=DT;ball.touching=false;ball.floor=false
   const oldZ=p[2],loss=1-.0006*norm(...v)*DT
   for(let k=0;k<3;k++){
    v[k]=v[k]*loss+(accel[k]-(k===2?G:0))*DT
    p[k]+=v[k]*DT
   }
   if(p[2]<R){
    const c=plane(0,0,1,p[2],floor)
    if(o.carpet){c.vx=o.carpet[0];c.vy=o.carpet[1]}
    solve(this,ball,c)
   }
   if(o.field&&this.mode!=='pass'&&p[0]<this.hub.x+36)this.target(ball,oldZ)
   const surfaces=this.geometry.query(p,R),hits=manifold(surfaces)
   for(const h of hits)solve(this,ball,h)
   // A nearby backing plate can bound the edge of a curved imprint
   // even when the same contact patch already loaded its roller.
   if(surfaces.length>hits.length)for(const h of surfaces){
    if(!h.part.spin&&!hits.includes(h)&&hits.some(q=>q.part.spin&&q.nx*h.nx+q.ny*h.ny+q.nz*h.nz>.82))
     ball.patches.push([-h.nx,-h.ny,-h.nz,h.d])
   }
   this.observe(ball)
  }
  for(let i=0;i<this.balls.length;i++){
   if(!this.balls[i].done)for(let j=i+1;j<this.balls.length;j++)pair(this,this.balls[i],this.balls[j])
  }
  for(const key in goal)this.shafts[key]+=this.load[key]/I[key]
  // Sum simultaneous contact work before applying the common flywheel load.
  s.rpm=Math.sqrt(Math.max(0,(s.rpm*rpm)**2-2*this.energy/.009))/rpm
  s.minRPM=Math.min(s.minRPM,s.rpm)
  for(const [i,[x,z]] of [[10.74,10.86],[2.81,10.02],[-3.05,9.04]].entries()){
   const on=this.balls.some(({p,done})=>!done&&Math.abs(p[1])<12.75&&(p[0]-x)**2+(p[2]-z)**2<=R*R)
   if(on!==this.beams[i])this.beamLog.push({time:this.time,i,on})
   this.beams[i]=on
  }
 }
 observe(b){
  const [x,y,z]=b.p
  if(b.launched){
   if(b.floor&&!b.landed&&!b.scored){
    b.landed=true
    if(this.mode==='pass'&&x<-118&&Math.abs(y)<30){this.stats.passes++;this.event(b,'Pass landed')}
    else{this.stats.misses++;this.event(b,'Landed outside target')}
   }
   return
  }
  if(this.mode==='pickup'&&(Math.abs(y)>29||x>51||x< -29)&&z<8)b.escaped=true
  if(b.intake&&b.phase==='Loose')this.event(b,'Intake contact')
  if(b.kicker&&b.phase==='Intake contact')this.event(b,'Kicker lift')
  if(!b.preloaded&&!b.received&&b.intake&&x<14&&z>10&&z<25&&Math.abs(y)<12){
   b.received=true;this.stats.captured++;this.event(b,'Captured')
  }
  if(b.bank&&!b.feeding){b.feeding=true;this.event(b,'Feeding')}
  if(b.primer&&!b.engaged){b.engaged=true;this.event(b,'Primer engaged')}
  if(b.drum&&!b.nip){b.nip=true;this.event(b,'Drum contact')}
  // Instrumentation only. No change to position, spin, or linear velocity.
  if(b.nip&&!b.touching&&z>17&&x<-3&&b.v[2]>0){
   b.launched=true;this.lastExit=this.time;this.stats.shots++;this.stats.exitSpeed=norm(...b.v)/12;this.event(b,'Released')
  }
  if(this.mode!=='load'&&!b.blocked&&b.age>1.25&&Math.abs(y)<13&&x>-7&&x<25&&z<21&&norm(...b.v)<6){
   b.blocked=true;this.stats.blocked++;this.event(b,'Blocked')
  }
  if(this.mode==='pickup'&&!b.received&&!b.lost&&b.age>1.3){this.event(b,'Capture missed');b.lost=true}
 }
 target(b,oldZ){
  const h=this.hub,x=b.p[0]-h.x,y=b.p[1],z=b.p[2],d=norm(x,y)||1
  if(oldZ>h.z&&z<=h.z&&b.launched&&!b.scored&&!b.landed&&d<h.r-R){
   b.scored=true;this.stats.scored++;this.event(b,'Hub entry')
  }
  if(b.scored&&z<h.lipZ&&d<h.neck){b.done=true;return}
  function radial(sim,inner,outer,bottom,top){
   const dr=d-clamp(d,inner,outer),dz=z-clamp(z,bottom,top),q=norm(dr,dz)
   if(q&&q<R)solve(sim,b,plane(dr*x/(q*d),dr*y/(q*d),dz/q,q,hub))
  }
  radial(this,h.r,h.outer,h.lipZ,h.z);radial(this,h.neck-.7,h.neck,h.baseH,h.lipZ)
  // Field pedestal and corner posts match the geometry in arena().
  const slab=(u,v,w)=>{
   const dx=u-clamp(u,-w,w),dy=v-clamp(v,-w,w),dz=z-clamp(z,0,h.baseH)
   const q=norm(dx,dy,dz)
   if(q&&q<R)solve(this,b,plane(dx/q,dy/q,dz/q,q,hub))
  }
  slab(x,y,h.base/2)
  slab(x-Math.sign(x)*h.base/2,y-Math.sign(y)*h.base/2,.7)
 }
}
Fuel.radius=R;Fuel.elastic=elastic;Fuel.dt=DT
root.Fuel=Fuel
})(globalThis)
