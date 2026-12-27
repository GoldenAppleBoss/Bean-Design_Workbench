// Generalized mass and gravity of all folding links. Units kg, m, s, rad.
// Catalog parts use installed datums and centroidal inertia estimates.
// Primary coordinate increases in the CAD deployment direction, about +Y.
module.exports=function derive(model){
 const byId=new Map(model.parts.map(p=>[p.id,p]))
 const rad=Math.PI/180,th=byId.get('nose').pivot[2]*rad
 const moving=model.parts.filter(p=>p.pivot)
 function at(b,angle,c=b.cg||b.center){
  let x=c[0]*.001,z=c[2]*.001
  for(let q of [b.pivot,b.outerPivot])if(q){
   let a=angle*q[2]*rad/th,dx=x-.0254*q[0],dz=z-.0254*q[1]
   x=.0254*q[0]+dx*Math.cos(a)+dz*Math.sin(a)
   z=.0254*q[1]-dx*Math.sin(a)+dz*Math.cos(a)
  }
  return [x,z]
 }
 function state(t){
  let j=0,tau=0
  for(const p of moving){
   const eps=1e-5,[x0,z0]=at(p,t-eps),[x1,z1]=at(p,t+eps)
   const vx=(x1-x0)/(2*eps),vz=(z1-z0)/(2*eps)
   const r=(p.pivot[2]+(p.outerPivot?.[2]||0))*rad/th
   const shape=p.shape==='roller'?p.size[0]**2/8:(p.size[0]**2+p.size[2]**2)/12
   j+=p.kg*(vx*vx+vz*vz+shape*1e-6*r*r)
   tau-=p.kg*9.80665*vz
  }
  return [j,tau]
 }
 const table=Array.from({length:129},(_,i)=>state(th*i/128))
 const contact=structuredClone(model.transport)
 for(const [key,id] of Object.entries({nose:'nose',bend:'bend',crest:'crest',kicker:'kick',bridge:'bridge',upper:'Upperdrum',lower:'Lowerdrum',meter:'Q13'})){
  const b=byId.get(id)
  const [x,z]=at(b,th,b.center)
  const wheel=byId.get(id+'-W0')
  contact[key]=[x/.0254,z/.0254,wheel?wheel.size[0]/50.8:contact[key][2]].map(v=>+v.toFixed(6))
 }
 const tube=byId.get('Guard-tube'),[x,z]=at(tube,th,tube.center)
 contact.guard=[x/.0254-tube.size[0]/50.8,x/.0254+tube.size[0]/50.8,z/.0254-tube.size[2]/50.8,z/.0254+tube.size[2]/50.8].map(v=>+v.toFixed(6))
 return {th,kg:moving.reduce((s,p)=>s+p.kg,0),table,contact,
  assumption:'Prescribed synchronized linkage. Motor rotor estimate 55e-6 kg m², folding reduction 48:1 at 79% efficiency. Verify drivetrain before use.'}
}
