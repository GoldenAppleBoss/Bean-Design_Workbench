// SI calculations except where marked. These are sizing requirements.
function captureDemand(speed,normal=32,mu=.60){
 const mass=.142,effective=1.4*mass,run=.075,grip=mu*normal
 const energy=.5*effective*speed*speed,N=energy/run
 return {speed,normal,mu,grip,N,energy,mm:1000*energy/grip,rpm:speed*60/(Math.PI*1.78*.0254),Nm:N*.89*.0254,usable:N<=grip,ceiling:Math.sqrt(2*run*grip/effective)}
}
function trapezoid(t,d,T,a){
 let v=d/(T-a)
 if(t<=0)return 0
 if(t>=T)return d
 if(t<a)return v*t*t/(2*a)
 if(t>T-a)return d-v*(T-t)**2/(2*a)
 return v*(t-a/2)
}
function liftProfile(time,permit=true){
 const reach=trapezoid(time,40.5,1.45,.23),close=trapezoid(time-1.45,1,.8,.10),lift=permit?trapezoid(time-2.5,36,1.95,.34):0
 const phase=time<1.45?'Extend':time<2.25?'Close jaws':time<2.5?'Verify grip':!permit?'Grip unconfirmed':time<4.45?'Hoist':'Medium hang'
 return {reach,close,lift,phase}
}
function hoistDemand(mass,bus=10.5,ratio=8,cap=80){
 const radius=.552*.0254,eta=.80,travel=36*.0254,v=travel/(1.95-.34),a=v/.34
 const peak=mass*(9.81+a)+62+20+4*a,rpm=v/radius*ratio*30/Math.PI
 const Nm=peak*radius/(eta*ratio),current=2+Nm*(366-2)/7.09,voltage=12*rpm/6000+12*(current-2)/364
 const payout=40.5*.0254/(1.45-.23),payoutRPM=payout*ratio/radius*30/Math.PI
 return {mass,ratio,v,a,peak,rpm,Nm,current,voltage,supply:current*voltage/bus,payout,payoutRPM,payoutV:12*payoutRPM/6000,springNeeded:3.5*(9.81+payout/.23)+10,available:voltage<=bus&&current<=cap&&payoutRPM<=bus*500}
}
// Relative motion of a line of three balls on the belt, positive x toward mouth.
// Soft unilateral contacts, no drag on a moving ball other than assumed rolling resistance.
function carryCase(speed=3.5,brake=8,count=3,direction=1,closed=true,hold=.8){
 const mass=.142,dt=.00025,k=3000,c=20,D=.1778
 const x=Array.from({length:count},(_,j)=>(-5.6+7.2*j)*.0254),v=x.map(()=>0)
 const lo=-5.75*.0254,hi=8.89*.0254
 let maxLoad=0,worst=0,escaped=false,history=[]
 const force=(pen,vel)=>pen>0?Math.max(0,k*pen+c*vel):0
 for(let step=0;step<4000*(speed/brake+.35);step++){
  const t=step*dt,drive=t<speed/brake?brake*direction:0
  let F=x.map((_,j)=>mass*drive-Math.min(hold,Math.max(-hold,v[j]*mass/dt+mass*drive)))
  for(let j=1;j<count;j++){
   const p=force(D-x[j]+x[j-1],v[j-1]-v[j])
   F[j]+=p;F[j-1]-=p
  }
  const back=closed?force(lo-x[0],-v[0]):0,front=closed?force(x[count-1]-hi,v[count-1]):0
  F[0]+=back;F[count-1]-=front
  maxLoad=Math.max(maxLoad,back,front)
  worst=Math.max(worst,x[count-1]-hi,lo-x[0])
  for(let i=0;i<count;i++){v[i]+=dt*F[i]/mass;x[i]+=v[i]*dt}
  if(step%40===0)history.push({t,x:x.map(n=>n/.0254)})
  if(x[0]<-8.85*.0254||x[count-1]>12.15*.0254){escaped=true;break}
 }
 return {speed,brake,count,direction,closed,hold,maxLoad,mm:1000*worst,escaped,history}
}

// Transverse section through the roof. Ball inertia, gravity, wall and corner reactions.
// The assumed rail stiffness acts along the contact normal, never in tension.
function bounceCase(speed=3.5,kick=1.5,radius=1.5,roof=true,diameter=7){
 const dt=.0001,m=.142,inch=.0254,r=diameter*inch/2,wall=3.77*inch,edge=2.57*inch,ceiling=16.27*inch,deck=10.335*inch
 let y=0,z=deck+r,vy=0,vz=kick,peak=z,side=0,normal=0,escaped=false
 const spring=(d,v)=>d<0?Math.max(0,-3000*d-20*v):0
 for(let i=0;i<5000;i++){
  let Fy=m*speed*speed/radius,Fz=spring(z-deck-r,vz)-m*9.81
  for(let sign of [-1,1]){
   const w=spring(wall-sign*y-r,-sign*vy)
   if(z<=15.37*inch){Fy-=sign*w;side=Math.max(side,w)}
   if(roof){
    const dy=y-sign*edge,dz=z-ceiling,L=Math.hypot(dy,dz)
    const n=spring(L-r,(dy*vy+dz*vz)/L)
    normal=Math.max(normal,n);Fy+=n*dy/L;Fz+=n*dz/L
   }
  }
  vy+=Fy*dt/m;vz+=Fz*dt/m;y+=vy*dt;z+=vz*dt;peak=Math.max(peak,z)
  if(z>=ceiling){escaped=true;break}
 }
 return {diameter,speed,kick,radius,roof,peak:peak/inch,side,normal,escaped}
}
