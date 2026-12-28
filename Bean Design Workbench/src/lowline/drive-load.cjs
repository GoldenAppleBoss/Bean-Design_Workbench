// Generalized mass and gravity of all folding links. Units kg, m, s, rad.
// Catalog parts use installed datums and centroidal inertia estimates.
// Primary coordinate increases in the CAD deployment direction, about +Y.
module.exports=function derive(model){
 const byId=new Map(model.parts.map(p=>[p.id,p]))
 const rad=Math.PI/180,th=byId.get('nose').pivot[2]*rad
 // Polar mass moment per kg, in mm². The thin tubes and tread have
 // most of their mass at the rim. Approximate rounded hex by equal-area
 // cylinders for inertia only. Use measured cross sections for export.
 function polar(p){
  const bore=p.bore||0
  const inner2=p.hexBore?2*Math.sqrt(3)/Math.PI*(25.4*p.hexBore)**2:
             p.vendor==='hex'?(.314*25.4)**2:(25.4*bore)**2
  const outer2=p.vendor==='hex'?2*Math.sqrt(3)/Math.PI*p.size[0]**2:p.size[0]**2
  return (outer2+inner2)/8
 }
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
   const shape=p.shape==='roller'?polar(p):(p.size[0]**2+p.size[2]**2)/12
   j+=p.kg*(vx*vx+vz*vz+shape*1e-6*r*r)
   tau-=p.kg*9.80665*vz
  }
  return [j,tau]
 }
 const table=Array.from({length:129},(_,i)=>state(th*i/128))
 const contact=structuredClone(model.transport)
 contact.roof=require('./hopper.cjs').surface(model)
 contact.bands={}
 for(const [key,id] of Object.entries({nose:'nose',bend:'bend',crest:'crest',kicker:'kick',bridge:'bridge',upper:'Upperdrum',lower:'Lowerdrum',meter:'Q13'})){
  const sleeve=byId.get(id+'-tread'), wheel=byId.get(id+'-W0')
  const b=sleeve||byId.get(id), [x,z]=at(b,th,b.center)
  if(!sleeve&&!wheel&&id!=='Q13')throw Error('No working surface on '+id)
  contact[key]=[x/.0254,z/.0254,(wheel||b).size[0]/50.8].map(v=>+v.toFixed(6))
  if(sleeve||id==='Q13'){
   const half=b.size[1]/2
   contact.bands[key]=[(b.center[1]-half)/25.4,(b.center[1]+half)/25.4,b.spinRatio??1]
  }
 }
 // Reflect the core, tread, plugs, axles and other rotating drive pieces
 // into the common roller speed coordinate. Rotor inertia is added in Q.
 const driveJ={}
 for(const spin of ['grip','meter']){
  const driven=model.parts.filter(p=>p.spin===spin&&p.shape==='roller')
  driveJ[spin]=driven.reduce((j,p)=>j+p.kg*polar(p)*(p.spinRatio??1)**2*1e-6,0)
 }
 const tube=byId.get('Guard-tube'),[x,z]=at(tube,th,tube.center)
 contact.guard=[x/.0254-tube.size[0]/50.8,x/.0254+tube.size[0]/50.8,z/.0254-tube.size[2]/50.8,z/.0254+tube.size[2]/50.8].map(v=>+v.toFixed(6))
 const gear=require('./fold.cjs').ratio(model),efficiency=.79,maxReturnA=30
 const routes=require('./inboard.cjs')
 routes.verifyRoutes(model)
 const peakGravityNm=Math.max(...table.map(row=>Math.abs(row[1])))
 const returnCapacityNm=gear*efficiency*maxReturnA*7.09/366
 return {th,gear,efficiency,maxReturnA,peakGravityNm,returnCapacityNm,kg:moving.reduce((s,p)=>s+p.kg,0),table,contact,driveJ,
  assumption:'Single rigid intake. X60 rotor estimate 80e-6 kg m². Two supplier cartridges and two spur meshes. Estimated loaded efficiency 79%. Bench validation required.'}
}
