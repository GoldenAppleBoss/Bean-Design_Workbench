/* Dumper F3. Two-level BVH: conservative swept bounds for rejection only.
   Each leaf resolves against the indexed triangles of its own CAD occurrence.
   Shared parts share local trees. Input mesh coordinates are in thousandths. */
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
function resolve(o,state,p,r2,out){
 const {g}=o
 if(o.tick!==state.tick){
  if(o.spin||o.moves)o.m=matrix(state.place(o.p))
  o.tick=state.tick
 }
 const m=o.m,dx=p[0]-m[9],dy=p[1]-m[10],dz=p[2]-m[11],s=m[12]
 const x=(dx*m[0]+dy*m[1]+dz*m[2])/s,y=dx*m[3]+dy*m[4]+dz*m[5],z=dx*m[6]+dy*m[7]+dz*m[8]
 const inv=Math.max(1,1/(s*s))
 if(dist(g.b,x,y,z)>=r2*inv)return
 if(!g.tree)g.tree=build(g)
 const h={d:r2,limit:r2*inv,inv}
 near(g.tree,g,h,x,y,z,s)
 if(h.d>=r2||h.d<1e-18)return
 const d=Math.sqrt(h.d),X=h.x,Y=h.y,Z=h.z
 const nx=-(m[0]*X+m[3]*Y+m[6]*Z)/d,ny=-(m[1]*X+m[4]*Y+m[7]*Z)/d,nz=-(m[2]*X+m[5]*Y+m[8]*Z)/d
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
 // Strand reaction uses the material coordinate of this exact triangle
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
 update(q,rates,dt){
  const last=this.last,m=this.model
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
  if(move&&(!prev||this.tick-this.refit>=8||Math.abs(prev.fold-q.fold)>.7||Math.abs(prev.pitch-q.pitch)>.7||Math.abs((prev.wall??root.DF.wallAt(m,prev.fold))-(q.wall??root.DF.wallAt(m,q.fold)))>.5||prev.fold<96&&q.fold>=96)){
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
