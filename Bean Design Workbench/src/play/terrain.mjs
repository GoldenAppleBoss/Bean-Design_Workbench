// REBUILT manual, BUMP. Metres, radians, seconds. The short bevel at
// the carpet edge and the rounded crown approximate a finite tire patch.
const {min,max,abs,sin,cos,sign}=Math
const G=9.81,S=Math.tan(Math.PI/12),H=.1654,W=.564,edge=.048
export function bumpHeight(game,x,y){
 if(game!=='rebuilt')return 0
 const a=abs(abs(x)-3.645),d=W-a
 if(d<=0||abs(abs(y)-1.693)>=.927)return 0
 const height=H-S*(a<.024?a*a/.048:a-.012)
 return d<edge?height*d/edge:height
}
function fresh(){
 return {lift:0,vz:0,pitch:0,roll:0,wp:0,wr:0,air:0,airborne:false,contacts:4,
  normal:[0,0,0,0],loads:[0,0,0,0],lastAir:0,landing:0,load:1}
}
// Integrate vertical translation and body-axis angular velocities. Rapier
// retains horizontal translation, yaw and collisions. Tire forces can push
// but never pull. No force, velocity reset or prescribed arc in free flight.
export function ride(b,dt,locked=false){
 const x=b.x,y=b.y,a=b.a,c=cos(a),s=sin(a)
 const vx=locked?0:b.vx,vy=locked?0:b.vy,omega=locked?0:b.omega
 const far=abs(abs(x)-3.645)>W+b.radius+.09||abs(abs(y)-1.693)>.927+b.radius+.09
 if(!b.ride&&far)return
 const r=b.ride??=fresh()
 const mass=b.mass,weight=mass*G,I=b.inertia*.67,halfX=b.axleX,halfY=b.axleY
 // Effective tire + frame compliance, with four independently loaded pods.
 const k=48000*(b.note?.55:1),springSag=weight/(4*k),damper=1.14*Math.sqrt(k*mass*.25)
 const n=6,h=dt/n,com=b.note?.12:.22
 let ix=0,iy=0,tau=0,onRamp=false,total=0
 r.normal.fill(0);r.landing=max(0,r.landing-dt)
 for(let j=0;j<n;j++){
  const t=(j+.5)*h
  let fz=0,mx=0,my=0,feet=0
  const C=cos(a+omega*t),A=sin(a+omega*t),P=sin(r.pitch),R=sin(r.roll)
  for(let l=0;l<4;l++){
   const u=l<2?-halfX:halfX,v=l%2?halfY:-halfY
   const dx=C*u-A*v,dy=A*u+C*v,xx=x+vx*t+dx,yy=y+vy*t+dy
   const X=abs(xx)-3.645,d=W-abs(X),lip=.927-abs(abs(yy)-1.693)
   let z=0,gx=0,gy=0
   if(d>0&&lip>0){
    const height=H-S*(abs(X)<.024?X*X/.048:abs(X)-.012)
    // Partial support as the contact patch crosses the lateral edge.
    const blend=min(1,lip/.095),base=height*min(1,d/edge)
    z=blend*base
    gx=-sign(xx)*sign(X)*blend*(d<edge?(height+S*d)/edge:S*min(1,abs(X)/.024))
    if(lip<.095)gy=-sign(yy)*sign(abs(yy)-1.693)*base/.095
    onRamp=true
   }
   const compression=z+springSag-(r.lift+v*R-u*P)
   const approach=gx*(vx-omega*dy)+gy*(vy+omega*dx)-r.vz-v*r.wr+u*r.wp
   const load=compression>0?max(0,(compression*k+damper*approach)/(1+gx*gx+gy*gy)):0
   r.loads[l]=load
   if(!load)continue
   feet++;fz+=load;r.normal[l]+=load/n
   // Reaction normal to the sloped surface costs horizontal momentum.
   // Include its pitch/roll lever about the estimated mass center.
   const fx=-load*gx,fy=-load*gy
   mx+=v*load+com*(C*fy-A*fx)
   my-=u*load+com*(C*fx+A*fy)
   ix+=fx*h;iy+=fy*h;tau+=(dx*fy-dy*fx)*h
  }
  // The bumper can touch carpet before the axle on a nose-first
  // landing. Compress its foam without giving the wheels any grip.
  let skid=false
  if(r.lift+.06<b.hx*abs(P)+b.hy*abs(R)){
   for(let l=0;l<4;l++){
    const u=l<2?-b.hx:b.hx,v=l%2?b.hy:-b.hy
    const depth=u*P-v*R-r.lift-.06
    if(depth<=0)continue
    const push=max(0,.65*k*depth+damper*(u*r.wp-v*r.wr-r.vz))
    if(push){fz+=push;mx+=v*push;my-=u*push;skid=true}
   }
  }
  if(!feet&&!skid)r.air+=h
  else if(r.air){
   if(r.air>.025){
    r.lastAir=r.air;r.landing=.32;r.touchSpeed=max(0,-r.vz)
    b.impact=max(b.impact||0,min(1,r.touchSpeed*.29))
   }
   r.air=0
  }
  r.contacts=feet;r.airborne=!feet&&!skid
  const az=fz/mass-G
  r.lift+=r.vz*h+az*h*h*.5;r.vz+=az*h
  // Rates are expressed in the rotating chassis frame.
  const wr=r.wr,wp=r.wp
  r.wr+=(mx/I+omega*wp)*h;r.wp+=(my/I-omega*wr)*h
  r.roll+=r.wr*h;r.pitch+=r.wp*h
  total+=fz/n
 }
 r.load=total/weight;r.ramp=onRamp
 if(!locked&&(ix||iy)){
  b.body.applyImpulse({x:ix,y:iy,z:0},true)
  b.body.applyTorqueImpulse({x:0,y:0,z:tau},true)
 }
 if(!onRamp&&!r.landing&&abs(r.lift)<.0001&&abs(r.vz)<.002&&
   abs(r.pitch)+abs(r.roll)<.00035&&abs(r.wr)+abs(r.wp)<.004){
  b.ride=null
  return
 }
 return r
}
