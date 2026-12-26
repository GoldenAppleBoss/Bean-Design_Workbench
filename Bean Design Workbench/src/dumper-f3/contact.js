/* Dumper F3. Two-level BVH: conservative bounds for rejection only.
   Use finite round cord spans between the live net knots. Resolve other
   occurrences on their indexed CAD triangles, in thousandths of an inch. */
;(function(root){
'use strict'
const cache=new WeakMap()
const inf=Infinity
const empty=()=>[inf,inf,inf,-inf,-inf,-inf]
function grow(b,x,y,z){
 if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(z<b[2])b[2]=z
 if(x>b[3])b[3]=x;if(y>b[4])b[4]=y;if(z>b[5])b[5]=z
}
function join(b,l,r){
 for(let i=0;i<3;i++){b[i]=Math.min(l[i],r[i]);b[i+3]=Math.max(l[i+3],r[i+3])}
 return b
}
function dist(b,x,y,z){
 const i=Math.max(b[0]-x,0,x-b[3]),j=Math.max(b[1]-y,0,y-b[4]),k=Math.max(b[2]-z,0,z-b[5])
 return i*i+j*j+k*k
}
function split(list,size){
 const b=empty()
 for(const o of list)join(b,b,o.b)
 if(list.length<=size)return {b,list}
 let i=0
 for(let j=1;j<3;j++)if(b[j+3]-b[j]>b[i+3]-b[i])i=j
 list.sort((a,d)=>(a.b[i]+a.b[i+3])-(d.b[i]+d.b[i+3]))
 const n=list.length>>1
 return {b,l:split(list.slice(0,n),size),r:split(list.slice(n),size)}
}
function refit(n){
 if(!n.list)return join(n.b,refit(n.l),refit(n.r))
 const b=n.b
 for(let i=0;i<6;i++)b[i]=n.list[0].b[i]
 for(let i=1;i<n.list.length;i++)join(b,b,n.list[i].b)
 return b
}
function mesh([v,t]){
 const b=empty()
 let radius=0
 for(let i=0;i<v.length;i+=3){
  grow(b,v[i]*.001,v[i+1]*.001,v[i+2]*.001)
  radius=Math.max(radius,v[i]**2+v[i+2]**2)
 }
 return {b,r:Math.sqrt(radius)*.001,v,t,tree:null}
}
function build(g){
 const {v,t}=g,tri=[]
 for(let i=0;i<t.length;i+=3){
  const b=empty()
  for(let j=i;j<i+3;j++){const k=t[j]*3;grow(b,v[k]*.001,v[k+1]*.001,v[k+2]*.001)}
  tri.push({b,i})
 }
 return split(tri,8)
}
// Orthogonal projection onto a triangle or its three finite edges. Local
// scaling is applied to geometry, never to the spherical query radius.
function near(n,g,h,x,y,z,s){
 if(!n.list){
  const a=dist(n.l.b,x,y,z),b=dist(n.r.b,x,y,z)
  if(Math.min(a,b)<h.limit)near(a<b?n.l:n.r,g,h,x,y,z,s)
  if(Math.max(a,b)<h.limit)near(a<b?n.r:n.l,g,h,x,y,z,s)
  return
 }
 const {v,t}=g,k=.001*s
 for(const f of n.list){
  if(dist(f.b,x,y,z)>=h.limit)continue
  const i=f.i,A=3*t[i],B=3*t[i+1],C=3*t[i+2]
  const ax=(v[A]*.001-x)*s,ay=v[A+1]*.001-y,az=v[A+2]*.001-z
  const bx=(v[B]-v[A])*k,by=(v[B+1]-v[A+1])*.001,bz=(v[B+2]-v[A+2])*.001
  const cx=(v[C]-v[A])*k,cy=(v[C+1]-v[A+1])*.001,cz=(v[C+2]-v[A+2])*.001
  const ab=-(ax*bx+ay*by+az*bz),ac=-(ax*cx+ay*cy+az*cz)
  const bb=bx*bx+by*by+bz*bz,cc=cx*cx+cy*cy+cz*cz,bc=bx*cx+by*cy+bz*cz
  const det=bb*cc-bc*bc,u=ab*cc-ac*bc,w=ac*bb-ab*bc
  let j=0,l=0
  if(det>1e-20&&u>=0&&w>=0&&u+w<=det){j=u/det;l=w/det}
  else{
   j=Math.max(0,Math.min(1,ab/(bb||1)))
   let best=j*(2*ab-j*bb)
   const p=Math.max(0,Math.min(1,ac/(cc||1))),q=p*(2*ac-p*cc)
   if(q>best){j=0;l=p;best=q}
   const d=bb+cc-2*bc,e=ac-ab+bb-bc,r=Math.max(0,Math.min(1,e/(d||1)))
   if(2*ab-bb+r*(2*e-r*d)>best){j=1-r;l=r}
  }
  const X=ax+bx*j+cx*l,Y=ay+by*j+cy*l,Z=az+bz*j+cz*l,d=X*X+Y*Y+Z*Z
  if(d<h.d){h.d=d;h.limit=d*h.inv;h.x=X;h.y=Y;h.z=Z;h.face=i/3}
 }
}
function matrix({pos,angle:[a,b,c],scale}){
 const A=Math.cos(a),B=Math.cos(b),C=Math.cos(c),u=Math.sin(a),v=Math.sin(b),w=Math.sin(c)
 return [B*C,A*w+u*v*C,u*w-A*v*C, -B*w,A*C-u*v*w,u*C+A*v*w, v,-u*B,A*B,...pos,scale]
}
function bound(o,pose,pad){
 const m=o.m=matrix(pose),q=o.g.b,b=o.b
 if(o.p.edge){
  // Exact support of a radius-r disk perpendicular to the world axis.
  // Use the knot distance, not the rounded endpoints of the display mesh.
  const half=.5*m[12]*o.p.size[0],r=root.DF.cord*.5
  for(let i=0;i<3;i++){
   const extent=Math.abs(m[i])*half+r*Math.sqrt(Math.max(0,1-m[i]*m[i]))
   b[i]=m[9+i]-extent;b[i+3]=m[9+i]+extent
  }
  return
 }
 let [x,y,z,u,v,w]=q
 if(o.spin){
  x=z=-o.g.r;u=w=o.g.r
  if(o.p.angle[2]||['drive','steer'].includes(o.p.spin)){
   const r=Math.hypot(o.g.r,Math.max(-y,v))
   for(let i=0;i<3;i++){b[i]=m[9+i]-r-pad;b[3+i]=m[9+i]+r+pad}
   return
  }
 }
 const s=m[12]
 for(let i=0;i<3;i++){
  const a=m[i]*s,c=m[i+3],d=m[i+6]
  b[i]=m[i+9]+a*(a<0?u:x)+c*(c<0?v:y)+d*(d<0?w:z)-pad
  b[i+3]=m[i+9]+a*(a<0?x:u)+c*(c<0?y:v)+d*(d<0?z:w)+pad
 }
}
// Exact closest point on the capped cylinder. All local coordinates here
// are stretched inches. A cap ends at the shared knot, with no spherical
// overhang that would load the next span early. The returned vector points
// to the surface from the center of the fuel.
function cordContact(x,y,z,half,r2){
 const radius=root.DF.cord*.5,rho=Math.sqrt(y*y+z*z)
 const axial=Math.abs(x)-half,radial=rho-radius,sign=x<0?-1:1
 const u=rho?y/rho:1,v=rho?z/rho:0
 let d,nx,ny,nz
 if(axial>0&&radial>0){
  d=Math.sqrt(axial*axial+radial*radial)
  nx=sign*axial/d;ny=u*radial/d;nz=v*radial/d
 }else if(axial>=radial){
  d=axial;nx=sign;ny=nz=0
 }else{
  d=radial;nx=0;ny=u;nz=v
 }
 if(d>=0&&d*d>=r2)return null
 return {x:-nx*d,y:-ny*d,z:-nz*d,nx,ny,nz,d,face:null}
}
// At a coincident center, the distance vector carries no direction.
// Preserve the triangle normal so the contact cannot silently disappear.
function faceNormal(g,h,s){
 const {v,t}=g,i=3*h.face,a=3*t[i],b=3*t[i+1],c=3*t[i+2]
 const x=(v[b]-v[a])*s,y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
 const u=(v[c]-v[a])*s,w=v[c+1]-v[a+1],r=v[c+2]-v[a+2]
 const X=y*r-z*w,Y=z*u-x*r,Z=x*w-y*u,length=Math.hypot(X,Y,Z)
 if(!length)return false
 h.nx=X/length;h.ny=Y/length;h.nz=Z/length
 return true
}
function resolve(o,state,p,r2,out){
 const {g}=o
 if(o.tick!==state.tick){
  if(o.spin||o.moves)o.m=matrix(state.place(o.p))
  o.tick=state.tick
 }
 const m=o.m,dx=p[0]-m[9],dy=p[1]-m[10],dz=p[2]-m[11],s=m[12]
 const x=(dx*m[0]+dy*m[1]+dz*m[2])/s,y=dx*m[3]+dy*m[4]+dz*m[5],z=dx*m[6]+dy*m[7]+dz*m[8]
 let h
 if(o.p.edge){
  h=cordContact(x*s,y,z,o.p.size[0]*s*.5,r2)
  if(!h)return
 }else{
  const inv=Math.max(1,1/(s*s))
  if(dist(g.b,x,y,z)>=r2*inv)return
  if(!g.tree)g.tree=build(g)
  h={d:r2,limit:r2*inv,inv}
  near(g.tree,g,h,x,y,z,s)
  if(h.d>=r2)return
  h.d=Math.sqrt(h.d)
  if(h.d>1e-9){
   h.nx=-h.x/h.d;h.ny=-h.y/h.d;h.nz=-h.z/h.d
  }else if(!faceNormal(g,h,s))return
 }
 const {d,x:X,y:Y,z:Z,nx:i,ny:j,nz:k}=h
 const nx=m[0]*i+m[3]*j+m[6]*k,ny=m[1]*i+m[4]*j+m[7]*k,nz=m[2]*i+m[5]*j+m[8]*k
 const cx=dx-d*nx,cy=dy-d*ny,cz=dz-d*nz
 let vx=0,vy=0,vz=0
 // Exact instantaneous speed of a rotating surface. For the coupled
 // linkage, differentiate the pose of the same material point separately.
 if(o.moves&&state.prev){
  if(o.oldTick!==state.tick){o.old=matrix(state.prev(o.p));o.oldTick=state.tick}
  const a=o.old,i=(x+X/s)*a[12],j=y+Y,k=z+Z
  vx=(m[9]+cx-a[9]-a[0]*i-a[3]*j-a[6]*k)/state.dt
  vy=(m[10]+cy-a[10]-a[1]*i-a[4]*j-a[7]*k)/state.dt
  vz=(m[11]+cz-a[11]-a[2]*i-a[5]*j-a[8]*k)/state.dt
 }
 if(o.spin){
  const rate=state.rates[root.DF.shaft(o.p)]||0
  vx+=rate*(m[4]*cz-m[5]*cy);vy+=rate*(m[5]*cx-m[3]*cz);vz+=rate*(m[3]*cy-m[4]*cx)
 }
 // Strand reaction uses the material coordinate of this exact surface
 // contact. Nodes stay at either end even when the cord stretches.
 const fraction=o.p.edge?Math.max(0,Math.min(1,.5+(x+X/s)/o.p.size[0])):0
 out.push({nx,ny,nz,d,vx,vy,vz,part:o.p,face:h.face,fraction})
}
function visit(n,state,p,r2,out){
 const [x,y,z]=p
 if(dist(n.b,x,y,z)>=r2)return
 if(n.list){
  for(const o of n.list)if(dist(o.b,x,y,z)<r2)resolve(o,state,p,r2,out)
 }else{visit(n.l,state,p,r2,out);visit(n.r,state,p,r2,out)}
}
class Contacts{
 constructor(model){
  this.model=model
  if(!cache.has(model.mesh))cache.set(model.mesh,model.mesh.map(mesh))
  const shapes=cache.get(model.mesh)
  const place=root.DF.placement(model,{})
  this.place=place;this.rates={}
  this.items=model.parts.map(p=>{
   const spin=p.spin&&!['fold','foldMotor','trim'].includes(p.spin)
   const moves=!!(p.motion||p.slide||p.shoe||p.fourbar||p.spin&&!spin)
   const o={p,g:shapes[p.mesh],b:empty(),spin,moves,tick:-1}
   bound(o,place(p),0)
   return o
  })
  this.cords=this.items.filter(o=>o.p.edge)
  this.cordTree=this.cords.length?split(this.cords.slice(),4):null
  this.moving=this.items.filter(o=>o.moves&&!o.p.edge)
  this.tree=split(this.items.filter(o=>!o.p.edge),4);this.tick=0
 }
 update(input,rates,dt){
  const last=this.last,m=this.model
  // The caller can reuse the same pose and height buffer every tick.
  // Snapshot motion before refitting or differentiating the previous pose.
  const q={...input,fold:input.fold??0,pitch:input.pitch??0,net:input.net?.slice()}
  q.wall??=root.DF.wallAt(m,q.fold)
  const move=!last||last.fold!==q.fold||last.pitch!==q.pitch||last.wall!==q.wall
  this.dt=dt;this.rates=rates;this.tick++
  this.place=root.DF.placement(m,q)
  if(this.cordTree){
   for(const o of this.cords){bound(o,this.place(o.p),0);o.tick=this.tick}
   refit(this.cordTree)
  }
  this.prev=last&&(move||this.cordTree)?root.DF.placement(m,{...last,angles:q.angles}):null
  // Refit on large motion, or every eight ticks during a sweep. The extra
  // margin bounds travel between refits. Narrow phase always uses this tick.
  const prev=this.at
  if(move&&(!prev||this.tick-this.refit>=8||Math.abs(prev.fold-q.fold)>.7||Math.abs(prev.pitch-q.pitch)>.7||Math.abs(prev.wall-q.wall)>.5||prev.fold<96&&q.fold>=96)){
   for(const o of this.moving)bound(o,this.place(o.p),.8)
   refit(this.tree);this.at=q;this.refit=this.tick
  }
  this.last=q
 }
 query(p,r){
  const out=[]
  visit(this.tree,this,p,r*r,out)
  if(this.cordTree)visit(this.cordTree,this,p,r*r,out)
  return out
 }
}
root.DF.Contacts=Contacts
})(globalThis)
