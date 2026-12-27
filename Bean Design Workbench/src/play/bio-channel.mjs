// BioBean v6.3. Sagittal contact in mm. Retain the carpet and receiver
// stations and follow the powered roller arcs through the lift.
import profile from './bio-channel.json' with {type:'json'}
const {track,rollers_mm:[lead,lift,elbow,pivot],bridge_mm,crown_mm,lip_mm}=profile
export const approach=[...track.filter(([x])=>x>550),
 ...[[550,113],[545,121],[540,137],[535,158],[530,171],[525,180],[520,187],[515,192],[510,197],[505,201],[500,204],[490,209],[480,213],[470,216],[460,217],[450,218],[440,220],[430,223],[420,226],[410,229],[400,232]].map(([x,z])=>[x,1,z]),
 ...track.filter(([x])=>x<400)],diameter=147.32
export const leadRoller=lead
// Working faces of the bolt-on liners, in robot coordinates (SI).
// The leading edge sits behind the roller, entirely within the truss.
export const liner=Object.freeze({half:.1535,open:.1535+.070*48.5/85,knee:.530,tip:.600,end:.490})
// Centers in millimetres, +Y robot left. The +15 mm Rise lane breaks
// symmetry on an end-on pickup. The matching Bend lane is at ÃƒÂ¢Ã‹â€ Ã¢â‚¬â„¢4 mm.
export const riseLanes=Object.freeze([-175,-137,-99,-61,-23,15,57,95,133,171])
// Archived v6 lead-driven upper drum, metres in the deployed intake frame.
export const drum=Object.freeze({x:.680522625,z:.1594,radius:.0225,half:.202})
export const drumSpeed=(tread=2.25)=>tread*24/15*drum.radius/.024199
// Archived v5.7 shared Lead axle. Allow 0.6 mm running clearance beside each 15 mm
// belt and keep both outer ends inside the original truss.
export const rollerSections=Object.freeze(Array.from({length:riseLanes.length+1},(_,i)=>
 Object.freeze([i?riseLanes[i-1]+8.1:-202,i<riseLanes.length?riseLanes[i]-8.1:202])))
export const bendLanes=Object.freeze([-118,-42,-4,38,114])
export const indexLanes=Object.freeze([-99,-23,19,95])
const lowerLanes=[-92,0,92],meterLanes=[-95,-23,23,95]
// Continuous intake faces span the full internal opening. Only the
// independent magazine still runs on narrow index strips.
export function beltOverlap(roof,above,side=0,size=diameter){
 if(roof==null||roof<2)return above
 return acrossStrip(indexLanes,7.5,above,side,size)
}
function acrossStrip(lanes,r,above,side,size){
 let offset=Infinity
 for(const y of lanes)offset=Math.min(offset,Math.abs(y-side))
 const dy=Math.max(0,offset-r)/126.8
 return above-size*.5*(1-Math.sqrt(Math.max(0,1-dy*dy)))
}
const {hypot,min,max,atan2}=Math
export const leadSlope=.2/404
export const rollers=[[lead,24.199],[[411.474566,312.934351],22.5]]
const upper=[...rollers.map(([o,r])=>[o,o,r]),[pivot,pivot,24.199],[...crown_mm,0]]
export const transferRoller=[[455,137.569719],18.5]
const [second,r2]=transferRoller
const lower=[[lift,lift,15.875],[...bridge_mm,0],[lip_mm,lip_mm,17.037],[second,second,r2]]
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
// Station increases toward the Door along the 4Ãƒâ€šÃ‚Â° rail. At the split, use
// the closer of each fixed magazine surface and the rear pair of idlers.
// 36T pulleys with rubber backing. The rear axes are 103 mm from the path.
const {base_mm:base,rear_mm:rear,floor_mm}=profile
const railRoof=[[...crown_mm,0],[rear,rear,33.748],[pivot,pivot,24.199]]
const railBed=[[...floor_mm,0],[base,base,33.748],[lip_mm,lip_mm,17.037],[second,second,r2]]
const slope=4*Math.PI/180
export const stationAt=x=>(x+1)/Math.cos(slope)
// Finite rear pulleys and the two 4 in launch wheels, millimetres.
// Extending the straight belt past its last pulley hid a short free span.
export const meterEnd=-190,wheelCenter=-275
export function rearSpan(size=diameter){
 const reach=(r,h)=>Math.sqrt(max(0,(size/2+r)**2-h*h))
 const leave=meterEnd-reach(33.748,103),enter=wheelCenter+reach(50.8,115.8)
 return {leave,enter,gap:max(0,leave-enter)}
}
export function railContact(s,size=diameter,side){
 const x=-1+s*Math.cos(slope),z=269-s*Math.sin(slope)
 const stage=min(hypot(max(0,s+30,meterEnd-s),103)-33.748,hypot(s-wheelCenter,115.8)-50.8)
 const top=nearest(x,z,railRoof,false)[0],bed=nearest(x,z,railBed,false)[0]
 if(side!=null&&s>=-105){
  // At the split the nearest fore and aft strips need not be at the
  // same lateral coordinate. Equalize their two elastic reactions
  // locally and taper back to the CAD centerline away from the split.
  const rear=acrossStrip(meterLanes,7.5,size/2-stage,side,size)
  const upper=max(rear,acrossStrip(indexLanes,7.5,size/2-top,side,size))
  const lower=max(rear,acrossStrip(lowerLanes,7.5,size/2-bed,side,size))
  const rise=(lower-upper)*.5*min(1,max(0,(6-Math.abs(s))/2))
  return {above:upper+rise,below:lower-rise,pinch:upper+lower,rise}
 }
 const above=size/2-min(stage,top),below=size/2-min(stage,bed)
 return {above,below,pinch:above+below,rise:0}
}
