// Build a surface hierarchy in rail coordinates. Model inches throughout.
function railTree(T,d,k,m){
 const [v,faces]=d.mesh[k],u=d.links.Carriage.axis,P=[]
 for(let i=0;i<v.length;i+=3){
   const p=new T.Vector3(v[i]*.001,v[i+1]*.001,v[i+2]*.001).applyMatrix4(m)
   P.push([p.x*u[0]+p.z*u[2],p.y,p.z*u[0]-p.x*u[2]])
 }
 const leaves=[]
 for(let i=0;i<faces.length;i+=3){
   const a=P[faces[i]],b=P[faces[i+1]],c=P[faces[i+2]]
   const lo=a.map((x,j)=>Math.min(x,b[j],c[j])),hi=a.map((x,j)=>Math.max(x,b[j],c[j]))
   leaves.push({lo,hi,n:1,a,b,c})
 }
 function build(A){
   if(A.length===1)return A[0]
   const lo=A[0].lo.slice(),hi=A[0].hi.slice()
   for(const t of A)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],t.lo[j]);hi[j]=Math.max(hi[j],t.hi[j])}
   let j=0
   for(let i=1;i<3;i++)if(hi[i]-lo[i]>hi[j]-lo[j])j=i
   A.sort((a,b)=>a.lo[j]+a.hi[j]-b.lo[j]-b.hi[j])
   const n=A.length,h=n>>1
   return {lo,hi,n,l:build(A.slice(0,h)),r:build(A.slice(h))}
 }
 return build(leaves)
}
function nearRail(t,p,r){
 let sum=0
 for(let k=0;k<3;k++){const v=Math.max(t.lo[k]-p[k],p[k]-t.hi[k],0);sum+=v*v}
 if(sum>r*r)return false
 if(t.n>1)return nearRail(t.l,p,r)||nearRail(t.r,p,r)
 const point=new Gg.Vector3(...p),tri=new Gg.Triangle(new Gg.Vector3(...t.a),new Gg.Vector3(...t.b),new Gg.Vector3(...t.c))
 return tri.closestPointToPoint(point,new Gg.Vector3()).distanceToSquared(point)<=r*r
}
// A separating interval in any of (along rail, transverse, normal) is
// sufficient to reject a false hit from a large contact bin.
// Test both normals and the nine pairwise edge products. Also test
// in-plane edge normals so coplanar triangles can separate. Coordinates
// come directly from the installed meshes, including the actual slide.
function overlapFaces(a,b,delta){
 const sub=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]]
 const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
 const edges=t=>[sub(t.b,t.a),sub(t.c,t.b),sub(t.a,t.c)]
 const A=edges(a),B=edges(b),u=cross(A[0],A[1]),v=cross(B[0],B[1])
 function clear(w){
   const dot=p=>w[0]*p[0]+w[1]*p[1]+w[2]*p[2]
   const d=delta*w[0],e=1e-7*Math.hypot(...w)
   const p=dot(a.a)+d,q=dot(a.b)+d,r=dot(a.c)+d,x=dot(b.a),y=dot(b.b),z=dot(b.c)
   return Math.max(p,q,r)+e<Math.min(x,y,z)||Math.max(x,y,z)+e<Math.min(p,q,r)
 }
 if(clear(u)||clear(v))return false
 for(const i of A){
   if(clear(cross(u,i)))return false
   for(const j of B)if(clear(cross(i,j)))return false
 }
 for(const j of B)if(clear(cross(v,j)))return false
 return true
}
function railOverlap(a,b,delta){
 for(let k=0;k<3;k++){
   const off=k===0?delta:0
   if(a.hi[k]+off<b.lo[k]||b.hi[k]<a.lo[k]+off)return false
 }
 if(a.n>b.n)return railOverlap(a.l,b,delta)||railOverlap(a.r,b,delta)
 if(b.n>1)return railOverlap(a,b.l,delta)||railOverlap(a,b.r,delta)
 return overlapFaces(a,b,delta)
}
