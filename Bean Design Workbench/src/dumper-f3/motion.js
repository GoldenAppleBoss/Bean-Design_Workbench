;(function(root){
 const D=Math.PI/180
 // Four-bar closure in the moving collector frame. The coupler anchors at
 // the grounded cheek stop. Follow the open branch through the whole stroke.
 const shoe={x:17.57,z:6.596456692913386,ax:12.64,az:7.64988,lever:1.8,link:5.806638687597998,phase:1.0775917633884216}
 function linkage(a){
   const {x,z,ax,az,lever:l,link:L,phase}=shoe,c=Math.cos(a),s=Math.sin(a)
   const u=x-12-(ax-12)*c-(az-9)*s,v=z-9+(ax-12)*s-(az-9)*c
   const phi=Math.atan2(v,u)+Math.acos((L*L-l*l-u*u-v*v)/(2*l*Math.hypot(u,v)))
   const start=Math.atan2(z+l*Math.sin(phase)-az,x+l*Math.cos(phase)-ax)
   return {toe:phi-phase,rod:a+Math.atan2(v+l*Math.sin(phi),u+l*Math.cos(phi))-start}
 }
 // Both 44-pitch #25 loops run on the same fold shaft. Use the actual
 // 18T and 12T pitch polygons, with straight reaches between seated pins.
 // A short blend lets a pin enter or leave its tooth without a pose jump.
 const jackX=8.770965,chainAxis=Math.atan2(1.63,12-jackX)
 function chainPath(angle){
  const advance=angle*9/Math.PI,whole=Math.floor(advance),t=advance-whole
  const big=.125/Math.sin(Math.PI/18),small=.125/Math.sin(Math.PI/12)
  const span=Math.hypot(12-jackX,1.63),delta=Math.asin((big-small)/span)
  const c=Math.cos(chainAxis),s=Math.sin(chainAxis),points=[]
  function seat(i,q){
   const drive=i>16,r=drive?small:big
   const a=drive?Math.PI/2+(i+q-24)*Math.PI/6:(i+q-5)*Math.PI/9
   return [(drive?0:span)+r*Math.cos(a),r*Math.sin(a)]
  }
  function reach(q,side){
   const blend=n=>Math.min(1,Math.max(0,n/.06+.5))
   const u=blend(q-delta*9/Math.PI),v=blend(q-.5-delta*6/Math.PI)
   const a=seat(9,q),b=seat(10,q),d=seat(23,q),e=seat(24,q)
   for(let i=10;i<=23;i++){
    const p=[]
    for(let k=0;k<2;k++){
     const start=b[k]+(e[k]-b[k])*(i-10)/14
     const middle=a[k]+(e[k]-a[k])*(i-9)/15
     const end=a[k]+(d[k]-a[k])*(i-9)/14
     p[k]=(1-u)*start+u*((1-v)*middle+v*end)
    }
    p[1]*=side
    points[side>0?i:53-i]=p
   }
  }
  for(let i=0;i<10;i++)points[i]=seat(i,t)
  for(let i=24;i<30;i++)points[i]=seat(i,t)
  reach(t,1);reach(1-t,-1)
  const result=[]
  for(let i=0;i<44;i++){
   const [x,z]=points[i],[u,v]=points[(i+1)%44],a=chainAxis+Math.atan2(v-z,u-x)
   const X=jackX+c*x-s*z,Z=7.37+s*x+c*z
   result[(i-whole%44+44)%44]={x:X,z:Z,cx:X+.125*Math.cos(a),cz:Z+.125*Math.sin(a),angle:-a}
  }
  return result
 }
 // Net geometry is shared by the authored assembly, sphere contacts, CAD
 // viewer and match model. Dimensions in inches. Nine stations per direction.
 // Preserve shorter returns beside the rails so a loaded pocket can rise
 // around the outside column of fuel. The stitched perimeter stays at the
 // lashing height. Only the forward crossmember translates with the ram.
 const netZ=21.85,cord=4.4/25.4,netEdges=[]
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
  const a=9*i+j
  if(i<8)netEdges.push([a,a+9])
  if(j<8)netEdges.push([a,a+1])
 }
 function netPoints(wall=24.94,crown=0,net){
  const out=new Array(81)
  for(let i=0;i<=8;i++){
   const x=i===0?1.52:i===8?wall:2.02+(wall-2.52)*(i-1)/6
   for(let j=0;j<=8;j++){
    const k=9*i+j,y=j===0?-13.16:j===8?13.16:(j-4)*12.16/3
    const lift=i&&i<8&&j&&j<8?(net?.[k]??crown):0
    out[k]=[x,y,netZ+lift]
   }
  }
  return out
 }
 function roof(p,nodes){
  const [a,b]=p.edge,[x,y,z]=nodes[a],[X,Y,Z]=nodes[b]
  const dx=X-x,dy=Y-y,dz=Z-z
  // All strands use local X as their length axis, including the cross cords.
  const angle=dy?[Math.atan2(dz,dy),0,Math.PI/2]:[0,-Math.atan2(dz,dx),0]
  return {pos:[(X+x)/2,(Y+y)/2,(Z+z)/2],angle,scale:Math.hypot(dx,dy,dz)/p.size[0]}
 }
 function wallAt(m,fold=0){
  const i=m.profile.findIndex(p=>p[0]>=fold)
  if(i<=0)return m.profile[i===0?0:m.profile.length-1][1]
  const a=m.profile[i-1],b=m.profile[i]
  return a[1]+(b[1]-a[1])*(fold-a[0])/(b[0]-a[0])
 }
 function pose(m,q){return m.parts.map(placement(m,q))}
 function shaft(p){
  return p.spin==='idler'&&p.id.startsWith('throat')?'throat':p.spin
 }
 function placement(m,q){
  const {fold=0,pitch=0,spin=0,crown=0}=q
  const wall=q.wall??wallAt(m,fold),nodes=netPoints(wall,crown,q.net)
  const {toe,rod}=linkage(fold*D),chain=chainPath(fold*D),drum=-1590*6*D
  const rate={pickup:382/1.375,kicker:-382/1.375,bank1:-2050*6*D,bank2:-2250*6*D,idler:-108,tower:108,primer:-1100*6*D,drum,motor:-drum*80/48,live:-2*drum}
  return p=>{
   if(p.edge)return roof(p,nodes)
   let [x,y,z]=p.pos,[u,v,w]=p.angle
   const turn=(ang,X,Z)=>{
    const c=Math.cos(ang),s=Math.sin(ang),dx=x-X,dz=z-Z
    x=X+c*dx-s*dz;z=Z+s*dx+c*dz;v-=ang
   }
   if(p.fourbar)turn(rod,shoe.ax,shoe.az)
   if(p.shoe)turn(toe,shoe.x,shoe.z)
   if(p.motion==='arm')turn(fold*D,12,9)
   if(p.motion==='chain'){
    const link=chain[p.pitchIndex]
    x=p.plate?link.cx:link.x;z=p.plate?link.cz:link.z;v=link.angle
   }
   if(p.motion==='hood')turn(pitch*D,-8.24,14.96)
   if(p.motion==='pinion')turn(-17.5*pitch*D,1.02859,14.79822)
   if(p.slide)x+=(wall-24.94)*p.slide
   if(p.spin==='fold')v-=fold*D*1.5
   if(p.spin==='foldMotor')v-=fold*D*30
   if(p.spin==='trim')v+=17.5*pitch*D
   if(p.spin==='drive')w+=100*spin
   if(p.spin==='steer')w+=30*spin
   if(rate[p.spin]){
     const t=['motor','drum','live'].includes(p.spin)?q.flywheel??spin:spin
     // Unity pitch ratio about the moving pivot preserves absolute speed.
     v+=(q.angles?.[shaft(p)]??(t*rate[p.spin]))+(p.shoe&&p.spin==='kicker'?toe:0)
   }
   return {pos:[x,y,z],angle:[u,v,w],scale:1}
  }
 }
 function forStep(m,poses){
  let mesh=m.mesh.slice(),parts=m.parts.map((p,i)=>{
   if(poses[i].scale===1)return p
   const [v,t]=mesh[p.mesh]
   const ix=mesh.push([v.map((x,j)=>j%3===0?x*poses[i].scale:x),t])-1
   return {...p,mesh:ix}
  })
  return {parts,mesh}
 }
 const load=[]
 for(let x of [5,11.1,17.2])for(let y of [-9.3,-3.1,3.1,9.3])for(let z of [13.08,19.075,25.07])load.push([x,y,z])
 root.DF={shaft,placement,roof,shoe,linkage,pose,forStep,load,chainPath,chainAxis,
  wallAt,netPoints,netEdges,netZ,cord}
 if(typeof module!=='undefined')module.exports=root.DF
})(globalThis)
