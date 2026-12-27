 // Reserve broad-phase handles in stable spatial cells on the lift. These
 // have zero collision groups and mass. They are index bounds only. The CAD
 // colliders themselves are activated by swept distance to their surfaces.
 const cells=GRID
 const order=new Map(cad.items.map(([id],i)=>[id,i]))
 for(const l of Object.values(links)){
   for(const b of l.boxes){
     b.order=order.get(b.id)
     if(current.has(b.id)){
       const row=cad.items[b.order]
       b.detail={k:row[3],m:new Gg.Matrix4().makeRotationFromEuler(new Gg.Euler(...row[6],'ZYX')).setPosition(...row[5])}
       b.order+=cad.items.length
     }
   }
 }
 for(const [i,j,p,r,e,c,mesh] of cells){
   const q=We(...r),ax=new Gg.Matrix4().makeRotationFromQuaternion(new Gg.Quaternion(q.x,q.y,q.z,q.w)).elements
   const span=k=>Math.abs(ax[k])*e[0]+Math.abs(ax[4+k])*e[1]+Math.abs(ax[8+k])*e[2]
   const pt=new Gg.Vector3(...c).applyQuaternion(q).addScaledVector(new Gg.Vector3(...p),hI)
   const off=mesh?new Gg.Vector3(...p).multiplyScalar(hI):pt.clone()
   if(links[j].type==="hinge")off.sub(links[j].center)
   links[j].boxes.push({order:i,j,cell:true,on:false,ex:span(0),ey:span(1),ez:span(2),pt,
     desc:(mesh?Pg.ColliderDesc.trimesh(Float32Array.from(mesh[0],a=>a*.0000254),Uint32Array.from(mesh[1])):Pg.ColliderDesc.cuboid(...e)).setTranslation(off.x,off.y,off.z).setRotation(q).setDensity(0).setCollisionGroups(0)})
 }
 for(const l of Object.values(links))l.boxes.sort((a,b)=>a.order-b.order)
