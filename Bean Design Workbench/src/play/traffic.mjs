// Resolve teammate conflicts after all six drivers have submitted their
// commands. This only changes AI translation. Keep real contact in Rapier.
const {abs,min,max,hypot,cos,sin,sign}=Math
const clamp=(x,lo,hi)=>min(hi,max(lo,x))
const distance=(b,o)=>hypot(o.x-b.x,o.y-b.y)
function priority(b){
 if(b.live)return 100
 if(b.engaged||b.placing||b.feeding||b.pickup)return 90
 if(b.indexing||b.shotSpot&&distance(b,b.shotSpot)<.28)return 70
 if(b.acquiring||b.runIn&&b.seek&&distance(b,b.seek)<1.25)return 55
 if(b.goal&&b.load)return 40
 return b.seek?20:10
}
// Stable pass side for the duration of an encounter. Prefer a route
// behind a crossing robot, and leave enough space for both bumper boxes.
function yieldTo(m,b,o){
 // Adjacent cage lanes are only 1.09 m apart. The passing buffer is
 // wider than that, so it must yield to the final square approach.
 if(m.key==='reef'&&b.seek===b.dock&&(o.engaged||o.action==='Climb'||o.seek===o.dock)&&
    abs(b.y-b.dock.y)<.18&&abs(o.y-o.dock.y)<.18&&abs(o.y-b.y)>max(o.hx,o.hy)+max(b.hx,b.hy)+.035)return
 const rx=o.x-b.x,ry=o.y-b.y,d=hypot(rx,ry)
 if(d>3.9||d<.001)return
 const nx=rx/d,ny=ry/d
 const ox=o.vx*.45+o.requestX*.55,oy=o.vy*.45+o.requestY*.55
 const vx=b.requestX-ox,vy=b.requestY-oy
 const approach=vx*nx+vy*ny,cross=vy*nx-vx*ny
 const closing=max(0,(b.vx-o.vx)*nx+(b.vy-o.vy)*ny,approach)
 const size=max(b.hx,b.hy)+max(o.hx,o.hy)
 const radius=size+.26
 const t=clamp(d*approach/(vx*vx+vy*vy||1),0,.68)
 const closest=hypot(rx-vx*t,ry-vy*t)
 if(d>radius+.12&&(closest>=radius||d>radius+.21+closing*.68))return
 if(approach<=0&&d>=radius&&closing<.4)return
 const around=o.i===b.passBot&&m.t<b.passUntil
 const along=ox*nx+oy*ny
 const transverse=oy*nx-ox*ny
 let side=around?b.passSide:abs(transverse)>.6?-sign(transverse):abs(cross)>.32?sign(cross):1
 const available=s=>{
  const x=b.x-ny*s*.85,y=b.y+nx*s*.85
  if(abs(x)>m.g.x-b.hx||abs(y)>m.g.y-b.hy)return false
  if(m.faces?.some(w=>{
   const u=x-w.x,v=y-w.y
   return abs(u*w.c+v*w.s)<w.u+b.hx&&abs(v*w.c-u*w.s)<w.v+b.hy
  }))return false
  return !m.bots.some(q=>q!==b&&q!==o&&hypot(q.x-x,q.y-y)<.87)
 }
 let slide=available(side)
 if(!slide&&available(-side)){side=-side;slide=true}
 b.passBot=o.i;b.passUntil=m.t+.42;b.passSide=side
 const free=max(0,d-radius)
 // Match a leading partner. Brake for crosses and let the other robot
 // clear the lane instead of accelerating alongside it.
 const limit=clamp(along+min(3.5*free,Math.sqrt(11*free))-max(0,radius-d)*4,-2.5,b.speed)
 const inward=min(b.requestX*nx+b.requestY*ny,limit)
 const raw=b.requestY*nx-b.requestX*ny
 const crossing=abs(transverse)>1&&abs(transverse)>abs(along)
 const sidestep=slide&&(!crossing||d<radius+.14)?
  clamp((radius+.05-closest)*3.5+.3,.36,2.55):0
 const tangent=side*max(side*raw,sidestep)
 const scale=min(1,b.speed/(hypot(inward,tangent)||1))
 b.requestX=(inward*nx-tangent*ny)*scale
 b.requestY=(inward*ny+tangent*nx)*scale
}
export function shareLanes(m,driverOnly=false){
 for(let start=0;start<6;start+=3){
  const group=m.bots.slice(start,start+3).filter(b=>b.body.isEnabled())
  for(const b of group)b.rightOfWay=priority(b)
  group.sort((a,b)=>b.rightOfWay-a.rightOfWay||a.i-b.i)
  for(let i=1;i<group.length;i++){
   const b=group[i]
   if(b.live||b.engaged||b.placing||b.feeding||b.pickup)continue
   for(let j=i-1;j>=0;j--)if(!driverOnly||group[j].live)yieldTo(m,b,group[j])
  }
 }
}
// The driver owns the pickup lane even before the arm finishes deploying.
export function driverLane(o,p){
 const dx=p.x-o.x,dy=p.y-o.y,c=cos(o.a),s=sin(o.a)
 const front=dx*c+dy*s,side=dy*c-dx*s
 return front>.05&&front<max(2.0,hypot(o.vx,o.vy)*.55+1)&&abs(side)<.64
}
