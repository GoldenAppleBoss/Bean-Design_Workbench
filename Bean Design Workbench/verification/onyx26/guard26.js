// Closest point between the continuous 4.5 in ring spine and a guide OBB.
// Rapier resolves momentum. Reconcile residual overlap after the wheel solve,
// including the scallops between the 36 sphere colliders on the rigid body.
function plate26(f,body,tol){
 const p=body.translation(),q=body.rotation(),R=4.5*hI,r=hI
 let best=tol,n=null,spine=null,plate=''
 for(const b of f.guides26){
  if(!b.on)continue
  const col=b.c,c=col.translation(),o=col.rotation()
  const limit=R+r+b.r+.001
  if((c.x-p.x)**2+(c.y-p.y)**2+(c.z-p.z)**2>limit*limit)continue
  const inv=new Gg.Quaternion(o.x,o.y,o.z,o.w).invert()
  const a=new Gg.Vector3(p.x-c.x,p.y-c.y,p.z-c.z).applyQuaternion(inv)
  const x=new Gg.Vector3(R,0,0).applyQuaternion(q).applyQuaternion(inv)
  const y=new Gg.Vector3(0,R,0).applyQuaternion(q).applyQuaternion(inv)
  const e=col.halfExtents()
  let dx,dy,dz
  function gap(t){
    const u=Math.cos(t),v=Math.sin(t),l=a.x+u*x.x+v*y.x,m=a.y+u*x.y+v*y.y,h=a.z+u*x.z+v*y.z
    dx=l-pC(l,-e.x,e.x);dy=m-pC(m,-e.y,e.y);dz=h-pC(h,-e.z,e.z)
    return dx*dx+dy*dy+dz*dz
  }
  let low=Infinity,t=0,inc=Math.PI/32
  for(let i=0;i<64;i++){let z=gap(i*inc);if(z<low){low=z;t=i*inc}}
  if(low>(r+R*inc/2)**2)continue
  for(let k=0;k<11;k++){inc*=.5;let l=gap(t-inc),u=gap(t+inc);if(Math.min(l,u)<low){t+=l<u?-inc:inc;low=Math.min(l,u)}}
  let d=Math.sqrt(gap(t))
  if(r-d>best&&d>1e-9){
    best=r-d;plate=b.id
    spine=new Gg.Vector3(R*Math.cos(t),R*Math.sin(t),0).applyQuaternion(q); n=new Gg.Vector3(dx/d,dy/d,dz/d).applyQuaternion(o)
  }
 }
 return n&&{n,d:best,id:plate,at:spine}
}
