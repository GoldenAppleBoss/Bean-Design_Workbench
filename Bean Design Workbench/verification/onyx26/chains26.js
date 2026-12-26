// Onyx 26. Tangential dynamics of the driver, two moving wraps and driven shaft.
// SI. All pitch-line displacements have the sign of rotation about the CAD +Y axis.
function BeanChains26(){
 const P=.00635,TAU=2*Math.PI
 // Pitch count and sections from the stowed B-rep. Mirrored drives share the shaft pair.
 const drives={
  low:[16,138,2,'T0018','T0023'],high:[16,122,2,'T0029','T0035'],
  slap:[22,218,1,'T0064'],tray:[16,178,1,'T0075'],fold:[16,40,1,'T0085'],index:[16,36,1,'R0020']
 }
 function make(key,Ji,Jo,angle=0){
  const [n,N,parallel]=drives[key],double=n===22,rows=parallel*(double?2:1)
  const R=P/(2*Math.sin(Math.PI/n)),mass=N*parallel*(double?.0018908:.0009814),length=P*(N-n)/2
  const x=new Float64Array(4).fill(angle*R),v=new Float64Array(4)
  // Effective axial rigidity includes the pins, bushings and plate eyes in series.
  // EA, seating compliance, damping and installation slack are commissioning inputs.
  const K=rows*570000/length,seat=rows*6800000
  return {key,x,v,R,n,rows,mass,Ji,Jo,inv:[R*R/Ji,2/mass,2/mass,R*R/Jo],
    stiffness:[seat,K,seat],damping:[650*rows,350*rows,650*rows],
    play:[.0008*.0254,.00004*length,.0008*.0254],imp:new Float64Array(3),base:new Float64Array(3),
    A:new Float64Array(3),D:new Float64Array(3),peak:0,skips:0,tooth:[0,0,0]}
 }
 function run(s,input,load,dt){
  const {x,v,inv,R,imp,base,A,D,play}=s
  const steps=Math.max(1,Math.ceil(dt*3600-1e-8)),h=dt/steps
  let torque=0
  for(let step=0;step<steps;step++){
   v[0]+=h*input/R*inv[0];v[3]-=h*load/R*inv[3]
   for(let i=0;i<3;i++){
    let d=x[i]-x[i+1]
    if(i!==1){
     const pocket=Math.round(d/P)
     if(pocket!==s.tooth[i]){s.skips+=Math.abs(pocket-s.tooth[i]);s.tooth[i]=pocket}
     d-=P*pocket
    }
    const k=s.stiffness[i]
    base[i]=d
    A[i]=h*(s.damping[i]+h*k)
    D[i]=1/(1+A[i]*(inv[i]+inv[i+1]))
    imp[i]=0
   }
   // Backward Euler complementarity solve. A link pulls on one strand only.
   // Each bushing can load either tooth flank, with free travel between flanks.
   for(let it=0;it<14;it++){
    let residual=0
    for(let j=0;j<3;j++){
     const i=(it&1)?2-j:j,k=h*s.stiffness[i],delta=base[i],w=v[i]-v[i+1]
     const bias=k*delta+A[i]*(w+(inv[i]+inv[i+1])*imp[i])
     const next=D[i]*(Math.max(0,bias-k*play[i])+Math.min(0,bias+k*play[i]))
     const change=next-imp[i]
     v[i]-=inv[i]*change;v[i+1]+=inv[i+1]*change
     imp[i]=next;residual=Math.max(residual,Math.abs(change))
    }
    if(residual<1e-9)break
   }
   for(let i=0;i<4;i++)x[i]+=h*v[i]
   torque+=imp[2]*R
   s.tight=Math.max(imp[1],0)/h/s.rows;s.returnN=Math.max(-imp[1],0)/h/s.rows
   s.peak=Math.max(s.peak,s.tight,s.returnN)
  }
  s.out=torque/dt
  return s.out
 }
 function frame(s,sign=1){
  const r=sign/s.R,x=s.x
  return [r*(x[0]-x[3]),r*(x[1]-x[3]),r*(x[2]-x[3]),s.tight,s.returnN,s.skips]
 }
 function pose(q,a){
  const c=q.chain26||{}
  return {T0018:[a.LowPivotDrive,c.low],T0023:[a.LowPivotDrive,c.low],
    T0029:[a.HighPivotDrive,c.high],T0035:[a.HighPivotDrive,c.high],
    T0064:[a.Shoulder+.309,c.slap],T0075:[a.Tray,c.tray],T0085:[a.Elbow-.588,c.fold],R0020:[a.TransferOut,c.index]}
 }
 // Closed equal-sprocket polygon. A common angular phase gives exactly 0.25 in
 // between adjacent pins, including over the transition from a span to a wrap.
 function path(spec,angle,state){
  const {n,links:N,centerIn:L}=spec,l=(N-n)/2,a=TAU/n,R=.125/Math.sin(Math.PI/n)
  // First wrap is the driven side for the four pivot paths.
  const left=angle+(state?.[['T0085','T0064','T0075','R0020'].includes(spec.id)?1:2]||0),right=angle+(state?.[['T0085','T0064','T0075','R0020'].includes(spec.id)?2:1]||0)
  const t=Math.round((right+left)*.5/a),b=left-t*a,c=right-t*a
  const X=R*Math.sin(b),Y=R*Math.cos(b),U=R*Math.sin(c),V=R*Math.cos(c)
  return (i,p)=>{
   let j=((i+t)%N+N)%N
   if(j<l){p.x=X+(L+U-X)*j/l;p.y=-Y+(Y-V)*j/l}
   else if((j-=l)<n/2){p.x=L+R*Math.sin(j*a+c);p.y=-R*Math.cos(j*a+c)}
   else if((j-=n/2)<l){p.x=L-U+(U-X-L)*j/l;p.y=V+(Y-V)*j/l}
   else {j-=l;p.x=-R*Math.sin(j*a+b);p.y=R*Math.cos(j*a+b)}
   return p
  }
 }
 function layout(T,d,parts){
  const records=new Map(d.items.map(i=>[i[0],i])),left={},right={},matrix=new T.Matrix4()
  const rows=d.chain25.map(spec=>{
   const root=records.get(spec.id),frame=new T.Matrix4().makeRotationFromEuler(new T.Euler(...root[6],'ZYX'))
   frame.setPosition(...root[5]);const R=.125/Math.sin(Math.PI/spec.n)
   frame.multiply(new T.Matrix4().makeTranslation(0,R,0))
   const nodes=Array.from({length:spec.links},(_,i)=>{
    const id=i?spec.id+'-L'+String(i+1).padStart(3,'0'):spec.id
    const a=records.get(id),inv=new T.Matrix4().makeRotationFromEuler(new T.Euler(...a[6],'ZYX')).setPosition(...a[5]).invert()
    return {id,part:parts.get(id),inv,i}
   })
   return {frame,nodes,spec}
  })
  return function(q,a,apply){
   const phases=pose(q,a)
   for(const row of rows){
    const [angle,state]=phases[row.spec.id]
    if(row.last===angle&&row.e1===state?.[1]&&row.e2===state?.[2])continue
    row.last=angle;row.e1=state?.[1];row.e2=state?.[2]
    const pin=path(row.spec,angle,state)
    for(const node of row.nodes){
     if(!node.part)continue
     pin(node.i,left);pin(node.i+1,right)
     matrix.makeRotationZ(Math.atan2(right.y-left.y,right.x-left.x)).setPosition(left.x,left.y,0).premultiply(row.frame)
     apply(node,matrix)
    }
   }
  }
 }
 return {drives,make,run,frame,path,layout,pose}
}
