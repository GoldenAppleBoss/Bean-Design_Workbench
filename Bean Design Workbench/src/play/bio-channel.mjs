// BioBean v3.1 sagittal contact model in millimetres. Each belt is the offset
// of its pulley centerline. Deck and finger coordinates are working faces.
import profile from './bio-channel.json' with {type:'json'}
const {track,rollers_mm:[lead,lift,elbow,pivot],ramp_mm:[heel,knee,toe],bridge_mm,crown_mm,lip_mm}=profile
export const approach=track,diameter=147.32
export const leadRoller=lead
const {hypot,min,max,atan2}=Math
const upper=[[lead,elbow,24.199],[elbow,pivot,20.199],[pivot,pivot,24.199],[...crown_mm,0]]
const lower=[[lift,lift,15.875],[toe,knee,0],[knee,heel,0],[...bridge_mm,0],[lip_mm,lip_mm,17.037]]
function nearest(x,z,surfaces,ground){
 let gap=ground?z:Infinity,face=ground?0:-1
 for(let i=0;i<surfaces.length;i++){
  const [[a,b],[c,d],r]=surfaces[i],dx=c-a,dz=d-b
  const u=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  const distance=hypot(x-a-u*dx,z-b-u*dz)-r
  if(distance<gap){gap=distance;face=i+(ground?1:0)}
 }
 return [gap,face]
}
// Signed overlap of a round undeformed section. A positive sum alone
// cannot prove restraint. Both surfaces must touch the same section.
export function contact(x,z,size=diameter){
 const [top,roof]=nearest(x,z,upper,false),[bottom,bed]=nearest(x,z,lower,true)
 const above=size/2-top,below=size/2-bottom,pinch=above+below
 return {above,below,pinch,roof,bed}
}
export function height(x){
 let lo=0,hi=approach.length-1
 while(hi-lo>1){
  const i=(lo+hi)>>1
  if(approach[i][0]>x)lo=i
  else hi=i
 }
 const a=approach[lo],b=approach[hi]
 return a[2]+(b[2]-a[2])*(x-a[0])/(b[0]-a[0])
}
export function section(x,z=height(x)){
 const {pinch,bed}=contact(x,z)
 // At the carpet the lower surface stays on the floor. Above the carpet
 // orient the local compression axis normal to the center path.
 if(!bed)return [0,min(1,2*z/diameter)]
 const angle=atan2(height(x-5)-height(x+5),10)
 return [angle,1-max(0,pinch)/diameter]
}
// Station increases toward the Door along the 4° rail. At the split, use
// the closer of each fixed magazine surface and the rear pair of idlers.
// 36T pulleys with rubber backing. The rear axes are 103 mm from the path.
const {base_mm:base,rear_mm:rear,floor_mm}=profile
const railRoof=[[...crown_mm,0],[rear,rear,33.748],[pivot,pivot,24.199]]
const railBed=[[...floor_mm,0],[base,base,33.748],[lip_mm,lip_mm,17.037]]
const slope=4*Math.PI/180
export const stationAt=x=>(x+1)/Math.cos(slope)
export function railContact(s,size=diameter){
 const x=-1+s*Math.cos(slope),z=269-s*Math.sin(slope)
 const stage=hypot(max(0,s+30),103)-33.748
 const above=size/2-min(stage,nearest(x,z,railRoof,false)[0])
 const below=size/2-min(stage,nearest(x,z,railBed,false)[0])
 return {above,below,pinch:above+below}
}
