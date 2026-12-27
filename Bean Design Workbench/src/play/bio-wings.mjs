// Both vanes lie inside the arms, behind the 590 mm powered tread.
export const drum={x:.780,z:.169,radius:.030,half:.295,speed:4.6}
import {liner} from './bio-channel.mjs'
export const surfaceSpeed=v=>Math.min(drum.speed,Math.max(2,Math.abs(v)+.25))
const {abs,cos,sin,hypot,sqrt,sign}=Math
export const wing={tip:.744,half:.285,bottom:.054,top:.103,thickness:.003,edge:.006}
// Right vane is 10 mm shorter.
export const tipFor=side=>side<0?.734:wing.tip
export const entry=yaw=>wing.half-wing.edge-hypot(.127*cos(yaw),.07366*sin(yaw))
// Support point of the horizontal Seed ellipse against the nearer wing.
// Contact is confined to the vane behind the powered tread.
function flank(yaw,side,a,b){
 const tip=tipFor(side),slope=(wing.half-liner.open)/(tip-.616)
 const k=a*a-b*b,u=sin(yaw),v=cos(yaw),xx=b*b+k*u*u,xy=sign(side)*k*u*v
 const width=sqrt(b*b+k*v*v-2*slope*xy+slope*slope*xx)
 const x=(xy-slope*xx)/width
 return {tip,slope,x,y:sign(side)*(width+slope*x),limit:.616+(abs(side)+width-liner.open)/slope}
}
export function wingReach(yaw,side,b=.07366){
 const {x,limit,tip}=flank(yaw,side,.127,b)
 return limit+x>=liner.tip&&limit+x<=tip?limit:0
}
export function steer(s){
 if(!s.side||s.forward<liner.tip-s.a||s.z>wing.top)return
 const {x,y,limit,slope,tip}=flank(s.yaw,s.side,s.a,s.b)
 const inv=1/hypot(1,slope),pos=s.forward+x,g=(limit-s.forward)*inv
 if(g<=0||pos<.616||pos>tip)return
 // The internal vanes redirect the Seed under the moving tread. Use
 // the same contact velocity convention as the downstream liner.
 const nx=slope*inv,ny=-sign(s.side)*inv
 const vx=s.v*s.tx+s.omega*y,vy=s.vy-s.omega*x
 // Internal vanes are supported at their forward ends.
 const k=s.stiffness
 const N=Math.max(0,g*k-s.damping*Math.sqrt(k/s.stiffness)*(vx*nx+vy*ny))
 const slip=vy*nx-vx*ny,friction=.10*N*slip/Math.max(s.creep,abs(slip))
 const fx=N*nx+ny*friction,fy=N*ny-nx*friction
 s.force+=fx*s.tx
 s.lateralForce+=fy
 s.torque+=y*fx-x*fy
 s.wingLoad=Math.max(s.wingLoad||0,N)
 s.wingFlex=Math.max(s.wingFlex||0,g)
}
