;(function(root){
 const D=Math.PI/180
 function pose(m,q){
  const {fold=0,pitch=0,spin=0,crown=0}=q
  const i=m.profile.findIndex(p=>p[0]>=fold),a=m.profile[Math.max(0,i-1)],b=m.profile[Math.max(0,i)]
  const wall=a[1]+(b[1]-a[1])*(fold-a[0])/(b[0]-a[0]||1)
  const rate={pickup:382/1.375,bank1:-2050*6*D,bank2:-2250*6*D,idler:-108,tower:108,primer:-1100*6*D,drum:1590*6*D,motor:-2650*6*D,live:-3180*6*D}
  return m.parts.map(p=>{
   let [x,y,z]=p.pos,[u,v,w]=p.angle
   const turn=(ang,X,Z)=>{
    const c=Math.cos(ang),s=Math.sin(ang),dx=x-X,dz=z-Z
    x=X+c*dx-s*dz;z=Z+s*dx+c*dz;v-=ang
   }
   if(p.motion==='arm')turn(fold*D,12,9)
   if(p.motion==='hood')turn(pitch*D,-8.24,14.96)
   if(p.motion==='pinion')turn(-17.5*pitch*D,1.02859,14.79822)
   if(p.slide)x+=(wall-24.94)*p.slide
   if(p.motion==='warp'||p.motion==='net')z+=crown
   const run=(wall-2.06)/8
   const gather=Math.sqrt(Math.max(0,(15/8)**2-run**2))
   if(p.motion==='net'&&p.zig)y+=p.zig*gather/2
   if(p.motion==='warp')w-=p.zig*Math.atan2(gather,run)
   if(p.spin==='fold')v-=fold*D*1.5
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
 root.DF={pose,forStep,load}
 if(typeof module!=='undefined')module.exports=root.DF
})(globalThis)
