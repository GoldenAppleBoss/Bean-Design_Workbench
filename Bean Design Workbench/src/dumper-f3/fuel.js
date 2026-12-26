/* Dumper F contact bench. Inches, seconds, right-handed +Z up. No external dependencies.
 * Rigid carpet, chassis, hopper and HUB. Compliant roller contacts, reservoir balls,
 * no-slip nip constraint after positive capture, finite tangential drive, ballistic flight.
 * Contact stiffness, slip, drag and wheel recovery are estimates, not measured values. */
;(() => {
'use strict'
if(typeof module!=='undefined'&&module.exports&&!globalThis.DF)require('./motion.js')
const G=386.09, R=2.955, D=2*R, DT=1/960, rad=Math.PI/180, twopi=2*Math.PI
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const norm=Math.hypot
// Rotate a ball into a local component frame including the instantaneous
// velocity of the rigid material at its center, then undo the transform.
function local(b,x,z,c,s,w,contactAt){
  const p=b.p,v=b.v,u=p[0]-x,t=p[2]-z
  p[0]=x+c*u+s*t;p[2]=z-s*u+c*t
  const vx=v[0]+w*t,vz=v[2]-w*u
  v[0]=c*vx+s*vz;v[2]=-s*vx+c*vz
  contactAt(b)
  const a=p[0]-x,h=p[2]-z,j=v[0],k=v[2]
  p[0]=x+c*a-s*h;p[2]=z+s*a+c*h
  v[0]=c*j-s*k-w*(p[2]-z);v[2]=s*j+c*k+w*(p[0]-x)
}
const schedule=[[0,25.34],[24,25.34],[36,24.55],[48,23.42],[60,22],[72,20.1],[84,18],[96,15.62],[102,14.45],[108,13.34]]
function wallX(fold){
  for(let i=1;i<schedule.length;i++){
    const [a,x]=schedule[i-1],[b,y]=schedule[i]
    if(fold<=b)return 13.34+(x-13.34+(y-x)*(fold-a)/(b-a))*11.6/12
  }
  return 13.34
}
const rollers=[
  [22.51938336,6.05,1,12.375,-382/1.375*.59,'pickup'],
  [17.57,3.25,.5625,11.20,382/1.375*.5625,'kicker'], [16.57098486305,7.28,.5625,11.75,382/1.375*.5625,'kicker'],
  [22.97,9.84,.315,12.9,0], [22.32,10.86,.315,12.9,0],
  [12,9,.44,9.18,0],
  ...Array.from({length:8},(_,i)=>[10.02-1.51*i,9.06-.254*i,.625,12.16,
    (i<4?2050:2250)*twopi/60*.625*.47,'bank']),
  [-1.95,7.22,.625,12.15,0],[-3.35,7.48,.625,12.15,0],
  [-.21,14.04,.625,12.15,0],
  [-5.47,8.832565535,1.125,12,1100*twopi/60*1.125*.76,'primer']
]
// Face-normal restitution. tangential damping for a sliding contact.
function contact(b,nx,ny,nz,depth,bounce=.18,loss=.015){
  if(depth<=0)return
  const {p,v}=b, vn=v[0]*nx+v[1]*ny+v[2]*nz
  p[0]+=depth*nx; p[1]+=depth*ny; p[2]+=depth*nz
  if(vn>=0)return
  const drag=1-loss
  v[0]=drag*v[0]-(drag+bounce)*vn*nx
  v[1]=drag*v[1]-(drag+bounce)*vn*ny
  v[2]=drag*v[2]-(drag+bounce)*vn*nz
}
function box(b,x,y,z,l,w,h,bounce){
  const [px,py,pz]=b.p,dx=px-clamp(px,x-l,x+l),dy=py-clamp(py,y-w,y+w),dz=pz-clamp(pz,z-h,z+h)
  const q=dx*dx+dy*dy+dz*dz
  if(q>=R*R)return
  if(q===0){
    const a=[l-Math.abs(px-x),w-Math.abs(py-y),h-Math.abs(pz-z)]
    const i=a.indexOf(Math.min(...a)),s=b.p[i]<[x,y,z][i]?-1:1
    contact(b,i===0?s:0,i===1?s:0,i===2?s:0,R+a[i],bounce)
    return
  }
  const d=Math.sqrt(q)
  contact(b,dx/d,dy/d,dz/d,R-d,bounce)
}
function roll(b,c){
  const [x,z,r,width,speed,drive]=c,p=b.p,v=b.v
  const dx=p[0]-x,dz=p[2]-z,dy=p[1]-clamp(p[1],-width,width)
  const q=dx*dx+dy*dy+dz*dz
  if(q>=(R+r)*(R+r)||!q)return
  const d=Math.sqrt(q),nx=dx/d,ny=dy/d,nz=dz/d,depth=R+r-d
  const vn=nx*v[0]+ny*v[1]+nz*v[2]
  const normal=Math.max(0,depth*16000-88*vn)*DT
  const vt=-nz*v[0]+nx*v[2]
  const du=drive?clamp((speed-vt)*.22,-normal*1.8,normal*1.8):0
  v[0]+=nx*normal-nz*du;v[1]+=ny*normal;v[2]+=nz*normal+nx*du
  if(drive==='pickup') b.intake=true
  if(drive==='kicker'){
    b.kickerWork=(b.kickerWork||0)+du*speed
    b.kicker=true
    if(z<5)b.lower=true
    else b.upper=true
  }
  if(drive==='bank') b.bank=true
  if(drive==='primer'){b.primer=true;b.primerWork=(b.primerWork||0)+du*speed}
  const max=drive==='pickup'?1.25:.64
  if(depth>max)contact(b,nx,ny,nz,depth-max,0,0)
}
function pair(a,b){
  if(a.done||b.done||a.held&&b.held)return
  let x=a.p[0]-b.p[0],y=a.p[1]-b.p[1],z=a.p[2]-b.p[2]
  const q=x*x+y*y+z*z
  if(q>D*D)return
  const d=Math.sqrt(q)||1
  if(q===0)y=1
  x/=d;y/=d;z/=d
  const va=a.v,vb=b.v,u=x*(va[0]-vb[0])+y*(va[1]-vb[1])+z*(va[2]-vb[2])
  const k=a.held||b.held?1:.5
  for(let i=0;i<3;i++){
    const n=(i===0?x:i===1?y:z)*k
    const dv=-1.34*Math.min(0,u)*n,dp=(D-d)*n
    if(!a.held){a.p[i]+=dp;va[i]+=dv}
    if(!b.held){b.p[i]-=dp;vb[i]-=dv}
  }
}
class Fuel{
  constructor(model){this.model=model;this.reset('pickup')}
  reset(mode='pickup',options={}){
    this.mode=mode;this.options={offset:0,pitch:mode==='pass'?10:0,field:true,speed:1,range:118,...options}
    const {offset,range,speed,pitch}=this.options
    // A disabled drive holds zero surface speed with finite friction. No
    // enable flags gate capture or release. A passive idler has no drive tag.
    const configured=rollers.map(c=>options[c[5]]===false?[...c.slice(0,4),0,c[5]]:c)
    this.arm=configured.slice(0,5)
    this.bed=configured.slice(5)
    this.hub={x:-range,y:0,z:72.05,r:20.51,outer:23.11,base:56.30,baseH:53.15,neck:19.37,lipZ:62.91}
    this.balls=[];this.time=0;this.left=0;this.log=[]
    this.angle=(30+clamp(pitch,0,10))*rad
    this.targetRPM=1590*speed
    const tire=this.targetRPM*twopi/60*2
    this.drum=[-8.24,14.96,2,12.15,tire,'drum']
    this.hood=[this.angle-.227,this.angle].map(phi=>[-8.24+7.96*Math.cos(phi),14.96+7.96*Math.sin(phi),.75,12.82,-.75*tire,'hood'])
    this.toe=0;this.toeRate=0
    this.fold=0;this.wall=wallX(0);this.wallSpeed=this.angular=0;this.c=1;this.s=0
    this.stats={captured:0,shots:0,scored:0,misses:0,passes:0,blocked:0,exitSpeed:0,rpm:this.targetRPM,minRPM:this.targetRPM}
    this.status='Ready'
    this.beams=[false,false,false];this.beamLog=[]
    if(mode==='pickup')this.add([34,offset,R],[-74,0,0])
    if(mode==='drop')this.add([8,offset,18.85])
    if(mode==='burst'){
      for(const x of [3.2,9.5,15.8])for(const y of [-9.2,-3.07,3.07,9.2])
        this.add([x,y,12.75+x*.18])
    }
    if(mode==='close'||mode==='pass')this.add([8,offset,13.2])
    return this
  }
  add(p,v=[0,0,0]){
    const b={id:this.balls.length+1,p:p.slice(),v:v.slice(),held:false,phase:'Loose',age:0}
    this.balls.push(b)
    return b
  }
  event(b,phase){
    if(b.phase===phase)return
    b.phase=phase
    this.log.push({time:this.time,id:b.id,phase,p:b.p.slice(),v:b.v.slice()})
    this.status=phase
  }
  step(dt){
    if(!Number.isFinite(dt)||dt<=0)return
    this.left+=dt
    while(this.left>=DT-1e-12){
      this.left-=DT;this.time+=DT
      if(this.mode==='burst'&&this.options.compress!==false){
        const fold=Math.min(108,105*this.time),wall=wallX(fold)
        this.wallSpeed=(wall-this.wall)/DT
        this.angular=(fold-this.fold)*rad/DT
        const toe=globalThis.DF.linkage(fold*rad).toe
        this.toeRate=(toe-this.toe)/DT;this.toe=toe
        this.fold=fold;this.wall=wall;this.c=Math.cos(fold*rad);this.s=Math.sin(fold*rad)
      }
      const s=this.stats
      s.rpm+=(this.targetRPM-s.rpm)*DT/.105
      this.energyStep=0
      for(const b of this.balls)if(!b.done&&!b.held)this.advance(b)
      // Simultaneous shots see the same angular speed. Charge the energy loss once per tick.
      if(this.energyStep){
        s.rpm=Math.sqrt(Math.max(0,(s.rpm*twopi/60)**2-this.energyStep))*60/twopi
        s.minRPM=Math.min(s.minRPM,s.rpm)
      }
      for(let i=0;i<this.balls.length;i++)for(let j=i+1;j<this.balls.length;j++)pair(this.balls[i],this.balls[j])
      for(const [i,[x,z]] of [[10.74,10.86],[2.81,10.02],[-3.05,9.04]].entries()){
        const on=this.balls.some(({p,done})=>!done&&Math.abs(p[1])<12.75&&(p[0]-x)**2+(p[2]-z)**2<=R*R)
        if(on!==this.beams[i])this.beamLog.push({time:this.time,i,on})
        this.beams[i]=on
      }
    }
  }
  // Return supporting planes for the displayed foam at the solved ball
  // center. Measure after projection, including the secondary moving shoe.
  // These planes only deform the display mesh. roll() integrates impulses.
  contactPatches(b){
    if(!b||b.done||b.launched||b.p[2]>26||b.p[0]>29)return []
    const out=[],[x,y,z]=b.p
    const test=([u,w,r,width],arm=false,shoe=false)=>{
      if(shoe){
        const q=globalThis.DF.shoe,c=Math.cos(this.toe),s=Math.sin(this.toe),a=u-q.x,h=w-q.z
        u=q.x+a*c-h*s;w=q.z+a*s+h*c
      }
      if(arm){
        const a=u-12,h=w-9
        u=12+a*this.c-h*this.s;w=9+a*this.s+h*this.c
      }
      const dx=u-x,dy=clamp(y,-width,width)-y,dz=w-z,d=norm(dx,dy,dz)
      if(d>r&&d<r+R)out.push([dx/d,dy/d,dz/d,d-r])
    }
    this.arm.forEach((c,i)=>test(c,true,i===1))
    for(const c of this.bed)test(c)
    test(this.drum)
    for(const c of this.hood)test(c)
    return out
  }
  advance(b){
    const {p,v}=b
    b.age+=DT
    const oldZ=p[2]
    v[2]-=G*DT
    if(b.launched){
      const damping=1-.00084*norm(...v)*DT
      for(let i=0;i<3;i++)v[i]*=damping
    }
    for(let i=0;i<3;i++)p[i]+=v[i]*DT
    const [x,y,z]=p
    if(z<R){
      contact(b,0,0,1,R-z,v[2]<-5?.32:0,.001)
      if(b.launched&&!b.scored&&!b.landed){
        b.landed=true
        if(this.mode==='pass'&&x<-118&&Math.abs(y)<30){
          this.stats.passes++;this.event(b,'Pass landed')
        }else{this.stats.misses++;this.event(b,'Landed outside target')}
      }
    }
    if(this.options.field&&this.mode!=='pass'&&x<this.hub.x+36)this.target(b,oldZ)
    if(this.mode==='pickup'&&b.id===1&&!b.received&&!b.lost&&b.age>1.3){
      this.event(b,'Capture missed');b.lost=true
    }
    if(x<-19||x>28||Math.abs(y)>21||z>34)return
    if(b.nip&&!b.launched){this.nip(b);return}
    // Guides and contact surfaces in working attitude.
    local(b,12,9,this.c,this.s,this.angular,q=>{
      box(q,23.52,0,8.46,.5,12.9,1,.1)
      local(q,14.495,8.395,.8574929257125442,-.5144957554275265,0,w=>box(w,14.495,0,8.395,1.137,11.95,.055,.05))
      for(const side of [-1,1])box(q,17.55,side*13.025,8.345,6.53,.125,3.515,.08)
      for(let i=0;i<this.arm.length;i++)if(i!==1)roll(q,this.arm[i])
      // Resolve the rigid backstop after the compliant tire impulses. The
      // shield belongs to the folding cheeks and cannot push from the bumper.
      const {x,z}=globalThis.DF.shoe,angle=this.toe
      local(q,x,z,Math.cos(angle),Math.sin(angle),this.toeRate,w=>{
        roll(w,this.arm[1])
        box(w,17.24,0,5.255,.0625,11.17,1.425,.03)
      })
    })
    if(!b.received)b.bumperGap=Math.min(b.bumperGap??Infinity,Math.hypot(Math.max(0,Math.abs(p[0])-16.875),Math.max(0,p[2]-6.55))-R)
    box(b,0,0,3.8,16.875,15.69,2.75,.05)
    box(b,(this.wall+1.66)/2,0,21.85,(this.wall-1.66)/2,13.85,.04,.19)
    box(b,1.52,0,17.84,.06,12.79,3.575,.05)
    v[0]-=this.wallSpeed
    box(b,this.wall-.059,0,16.885,.03125,13.87,4.475,.08)
    v[0]+=this.wallSpeed
    for(const side of [-1,1]){
      box(b,2.95,side*13.82875,12.5,6.25,.03125,4.4,.08)
      box(b,5.425,side*13.82875,19.05,3.775,.03125,2.15,.08)
      v[0]-=this.wallSpeed
      box(b,this.wall-8.115,side*13.98125,14.945,8.205,.015,6.645,.08)
      v[0]+=this.wallSpeed
    }
    for(const c of this.bed)roll(b,c)
    if(!b.launched){
      this.drum[4]=this.stats.rpm*twopi/60*2
      roll(b,this.drum)
      for(const c of this.hood){c[4]=-.75*this.drum[4];roll(b,c)}
      if(this.mode!=='burst'&&b.intake&&b.phase==='Loose')this.event(b,'Intake contact')
      if(b.kicker&&b.phase==='Intake contact')this.event(b,'Kicker lift')
      if(this.mode!=='burst'&&!b.received&&b.intake&&x<14&&z>10&&z<22&&Math.abs(y)<11.5){
        b.received=true;this.stats.captured++;this.event(b,'Captured')
      }
      if(b.bank&&!b.feeding){b.feeding=true;this.event(b,'Feeding')}
      if(b.bank&&b.primer&&!b.engaged){
        b.engaged=true;this.event(b,'Primer engaged')
      }
      if(b.primer&&b.bank&&z>10.05&&z<15.9&&x<-2.6&&x>-5.2&&Math.abs(y)<10.2&&norm(x+8.24,z-14.96)<=R+2){
        b.nip=true;this.event(b,'Drum contact')
      }else if(!b.blocked&&b.age>1.25&&Math.abs(y)<13&&x>-7&&x<25&&z<21&&norm(...v)<6){
        b.blocked=true;this.stats.blocked++;this.event(b,'Blocked')
      }
    }
  }
  nip(b){
    const {p,v}=b
    // Constrained drum contact starts only on the actual tire. Limit acceleration
    // and compress the ball progressively against the opposed live hood.
    const dx=p[0]+8.24,dz=p[2]-14.96,d=norm(dx,dz),nx=dx/d,nz=dz/d
    const compression=.35*clamp((nz+.48)/.69,0,1)
    const vt=nx*v[2]-nz*v[0],command=this.stats.rpm*twopi/60*2*.875
    // Estimated maximum combined tire traction of 55 N on a 215 g ball.
    const dv=55/.215/.0254*DT
    const speed=Math.max(0,vt+clamp(command-vt,-dv,dv))
    p[0]=-8.24+nx*(R+2-compression);p[2]=14.96+nz*(R+2-compression)
    v[0]=-speed*nz;v[2]=speed*nx;v[1]*=.985
    if(nz>=Math.sin(this.angle)){
      // Sub-tick departure at the last hood tangent. Carry the remaining
      // fraction of this 960 Hz step into free flight.
      const over=(Math.atan2(dz,dx)-this.angle)*(R+2-compression)
      const c=Math.cos(this.angle),s=Math.sin(this.angle)
      p[0]=-8.24+c*(R+2-compression)-s*over
      p[2]=14.96+s*(R+2-compression)+c*over
      v[0]=-s*speed;v[2]=c*speed
      b.launched=true;this.stats.shots++
      this.stats.exitSpeed=speed/12
      // Energy removed from a 0.009 kg·m² effective rotating assembly.
      const delta=.215*(speed*.0254)**2*1.2/.009
      this.energyStep+=delta
      this.event(b,'Released')
    }
  }
  target(b,oldZ){
    const h=this.hub,dx=b.p[0]-h.x,dy=b.p[1]-h.y,d=norm(dx,dy)||1
    const z=b.p[2]
    if(oldZ>h.z&&z<=h.z&&b.launched&&!b.scored&&!b.landed&&d<h.r-R){
      b.scored=true;this.stats.scored++;this.event(b,'Hub entry')
    }
    if(b.scored&&z<h.lipZ){b.done=true;return}
    const dr=d-clamp(d,h.r,h.outer),dz=z-clamp(z,h.lipZ,h.z)
    const q=norm(dr,dz)
    if(q&&q<R)contact(b,dr*dx/(q*d),dr*dy/(q*d),dz/q,R-q,.42)
    box(b,h.x,0,h.baseH/2,h.base/2,h.base/2,h.baseH/2,.4)
    if(z>h.baseH&&z<h.lipZ)contact(b,dx/d,dy/d,0,h.neck+R-d,.34)
  }
}
Fuel.radius=R
globalThis.Fuel=Fuel
})()
