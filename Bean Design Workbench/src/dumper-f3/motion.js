;(function(root){
 const D=Math.PI/180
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
 function pose(m,q){
  const {fold=0,pitch=0,spin=0,crown=0}=q
  const i=m.profile.findIndex(p=>p[0]>=fold),a=m.profile[Math.max(0,i-1)],b=m.profile[Math.max(0,i)]
  const wall=a[1]+(b[1]-a[1])*(fold-a[0])/(b[0]-a[0]||1)
  const chain=chainPath(fold*D),drum=1590*6*D
  const rate={pickup:382/1.375,bank1:-2050*6*D,bank2:-2250*6*D,idler:-108,tower:108,primer:-1100*6*D,drum,motor:-drum*80/48,live:-2*drum}
  return m.parts.map(p=>{
   let [x,y,z]=p.pos,[u,v,w]=p.angle
   const turn=(ang,X,Z)=>{
    const c=Math.cos(ang),s=Math.sin(ang),dx=x-X,dz=z-Z
    x=X+c*dx-s*dz;z=Z+s*dx+c*dz;v-=ang
   }
   if(p.motion==='arm')turn(fold*D,12,9)
   if(p.motion==='chain'){
    const link=chain[p.pitchIndex]
    x=p.plate?link.cx:link.x;z=p.plate?link.cz:link.z;v=link.angle
   }
   if(p.motion==='hood')turn(pitch*D,-8.24,14.96)
   if(p.motion==='pinion')turn(-17.5*pitch*D,1.02859,14.79822)
   if(p.slide)x+=(wall-24.94)*p.slide
   if(p.motion==='warp'||p.motion==='net')z+=crown
   const run=(wall-2.06)/8
   const gather=Math.sqrt(Math.max(0,(15/8)**2-run**2))
   if(p.motion==='net'&&p.zig)y+=p.zig*gather/2
   if(p.motion==='warp')w-=p.zig*Math.atan2(gather,run)
   if(p.spin==='fold')v-=fold*D*1.5
   if(p.spin==='foldMotor')v-=fold*D*30
   if(p.spin==='trim')v+=17.5*pitch*D
   if(p.spin==='drive')w+=100*spin
   if(p.spin==='steer')w+=30*spin
   if(rate[p.spin])v+=spin*rate[p.spin]
   return {pos:[x,y,z],angle:[u,v,w],scale:p.motion==='warp'&&Math.abs(wall-24.94)>1e-8?Math.hypot(run,gather)/(22.88/8):1}
  })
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
 for(let x of [5,11.1,17.2])for(let y of [-9.3,-3.1,3.1,9.3])for(let z of [13,19.1,25.2])load.push([x,y,z])
 root.DF={pose,forStep,load,chainPath,chainAxis}
 if(typeof module!=='undefined')module.exports=root.DF
})(globalThis)
