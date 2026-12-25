import * as T from 'three'
// Two intersecting families of narrow straps. Rails stay pinned while
// the interior rests on the upper envelope of the moving balls.
export function cover(root,updates,rim,half,axis=null,offset=0,back=null){
 const high=axis!=null,rows=high?36:26,cols=30,n=(rows+1)*(cols+1)
 const pos=new T.BufferAttribute(new Float32Array(n*12),3)
 const plane=new T.BufferGeometry(),index=[],last=new Float32Array(n)
 last.fill(rim)
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const a=4*(i*(cols+1)+j)
  for(const [u,v] of [[a,a+4*(cols+1)],[a+2,a+6]]){
   if(u===a?i<rows:j<cols)index.push(u,u+1,v,v,v+1,u+1)
  }
 }
 plane.setIndex(index);plane.setAttribute('position',pos)
 plane.setAttribute('color',new T.BufferAttribute(new Float32Array(n*12).fill(.006),3))
 const net=new T.Mesh(plane,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 net.name='Tensioned retainer';net.frustumCulled=false;root.add(net)
 updates.push(b=>{
  const h=b.hopper,top=b.cargo.filter(c=>c.ball?.z>rim-.083&&!c.passing&&!c.pick)
  const front=back??(h.front-.006)
  for(let j=0;j<=cols;j++){
   const v=j/cols,y=(2*v-1)*half
   // Circular throat cutout with a tangent return to the rear crossbar.
   const dy=Math.abs(y-offset)
   const rear=offset<0&&dy>.199?-.31:back!=null?axis-Math.sqrt(Math.max(0,.199**2-dy*dy)):high?axis+Math.sqrt(Math.max(0,(h.dye?.199:.189)**2-dy*dy))-(h.dye?0:Math.min(.146,Math.max(0,dy-.189))):.042164
   for(let i=0;i<=rows;i++){
    const u=i/rows,x=rear+u*(front-rear),k=i*(cols+1)+j
    const edge=Math.min(1,Math.min(i,rows-i,j,cols-j)*.23)
    const rise=Math.max(0,h.crown-rim)
    let z=rim+rise*edge*(high?.23:.49)
    if(edge)for(const {ball:a} of top){
     const d=.00616-(x-a.x)**2-(y-a.y)**2
     // Continue with a tangent beyond the pole, then bridge to
     // neighbouring balls. Avoid unsupported high corners of the mesh.
     if(d>-.043)z=Math.max(z,d>.0031?a.z+Math.sqrt(d):a.z+.111-Math.sqrt(.00616-d))
    }
    // Ease unloading only. A rising ball cannot tunnel through the cover.
    last[k]=z=Math.min(Math.max(rim,h.crown)+.003,Math.max(z,last[k]-.003))
    const w=.00105
    pos.setXYZ(k*4,x,y-w,z);pos.setXYZ(k*4+1,x,y+w,z)
    pos.setXYZ(k*4+2,x-w,y,z);pos.setXYZ(k*4+3,x+w,y,z)
   }
  }
  pos.needsUpdate=true
 })
}
