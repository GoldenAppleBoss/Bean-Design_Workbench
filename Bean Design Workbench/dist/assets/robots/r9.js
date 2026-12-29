;(()=>{
const systems=['','Chassis','Swerve','Electrical','Guards','Elevator','Arm','Gripper','Climber','Intake','Transfer']
const cache=new Map(),templates=new Map()
// The streaming launcher resolves URLs within one pinned build and has four
// upstream slots. Leave one available for other resources while loading CAD.
async function request(url,read,attempts=3){
 for(let i=0;i<attempts;i++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000)
  try{
   const res=await fetch(url,{signal:controller.signal,cache:i?'reload':'default'})
   if(!res.ok)throw Object.assign(Error('Onyx v27 asset '+res.status),{status:res.status})
   return await read(res)
  }catch(e){
   if(i+1===attempts||e.status===404||e.status===403)throw e
  }finally{clearTimeout(timer)}
  await new Promise(resolve=>setTimeout(resolve,300*2**i))
 }
}
async function assembled(url){
 const dir=url.replace(/onyx-r9\.bin(?:\?.*)?$/,'onyx-r9-parts/')
 const suffix=url.includes('?')?url.slice(url.indexOf('?')):''
 const {size,parts}=await request(dir+'index.json'+suffix,r=>r.json(),2)
 if(!Array.isArray(parts)||!parts.length||parts.length>64||
    parts.some(p=>!Number.isInteger(p.size)||p.size<1||p.size>2097152||!/^[a-f0-9]{64}$/.test(p.sha256))||
    size!==parts.reduce((n,p)=>n+p.size,0))throw Error('Invalid Onyx assembly manifest')
 const buffers=new Array(parts.length)
 let next=0,done=0,failed
 const notice=globalThis.document?.getElementById('notice')
 async function worker(){
  while(!failed&&next<parts.length){
   const index=next++,part=parts[index]
   try{
    buffers[index]=await request(dir+String(index).padStart(3,'0')+'.bin'+suffix,async res=>{
     const data=await res.arrayBuffer()
     if(data.byteLength!==part.size)throw Error('Truncated Onyx part')
     if(globalThis.crypto?.subtle){
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
      if(Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('')!==part.sha256)
       throw Error('Onyx part failed integrity check')
     }
     return data
    })
    done++
    if(notice)notice.textContent='Loading Onyx v27 · '+done+' / '+parts.length
   }catch(e){failed=e}
  }
 }
 await Promise.all(Array.from({length:Math.min(3,parts.length)},worker))
 if(failed)throw failed
 if(notice)notice.textContent='Opening Onyx v27…'
 return new Blob(buffers)
}
async function decode(blob){
 const compressed=new Uint8Array(await blob.slice(0,1).arrayBuffer())[0]===31
 const data=await new Response(compressed?blob.stream().pipeThrough(new DecompressionStream('gzip')):blob).json()
 if(data.items.length!==3697)throw Error('Onyx assembly incomplete')
 return data
}
async function download(url){
 const full=/(?:^|\/)onyx-r9\.bin(?:\?.*)?$/.test(url)
 if(full){
  try{return await decode(await assembled(url))}
  catch(error){console.warn('Onyx parts unavailable, trying the single file',error)}
 }
 return request(url,async res=>decode(await res.blob()),2)
}
function load(url){
 if(!cache.has(url))cache.set(url,download(url).catch(e=>{cache.delete(url);throw e}))
 return cache.get(url)
}
function panelArt23(T,geo,side){
 const fallback=()=>new T.MeshStandardMaterial({color:0x121519,roughness:.61,metalness:.015,side:T.DoubleSide})
 if(typeof document==='undefined'||!document.createElement||!T.CanvasTexture||!globalThis.BeanStickers)return fallback()
 geo.computeBoundingBox()
 const {min,max}=geo.boundingBox,sx=max.x-min.x,sz=max.z-min.z
 if(!geo.attributes.uv){
  // v27 carries separate CAD vertices at the cap and rim. Map ONLY outside
  // cap triangles. Inner skin, bolt-hole walls and perimeter use blank texel 0.
  const p=geo.attributes.position,index=geo.index.array,uv=new Float32Array(2*p.count)
  const outer=i=>side*(p.getY(i)-(min.y+max.y)/2)>0
  for(let j=0;j<index.length;j+=3){
   if(!outer(index[j])||!outer(index[j+1])||!outer(index[j+2]))continue
   for(let k=j;k<j+3;k++){
    const i=index[k]
    uv[i*2]=(p.getX(i)-min.x)/sx
    uv[i*2+1]=(p.getZ(i)-min.z)/sz
   }
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 }
 if(!panelArt23[side]){
  const canvas=document.createElement('canvas')
  canvas.width=3072;canvas.height=Math.round(canvas.width*sz/sx)
  const ctx=canvas.getContext('2d')
  if(!ctx)return fallback()
  ctx.fillStyle='#121519';ctx.fillRect(0,0,canvas.width,canvas.height)
  const dx=canvas.width/sx,dz=canvas.height/sz
  ctx.fillStyle='#ffffff'
  for(const {x,z,w,h,paths} of globalThis.BeanStickers.onyx(side)){
   ctx.setTransform(w*dx,0,0,-h*dz,(x-min.x)*dx,(max.z-z)*dz)
   ctx.beginPath()
   for(const path of paths){
    ctx.moveTo(...path[0])
    for(let i=1;i<path.length;i++)ctx.lineTo(...path[i])
    ctx.closePath()
   }
   ctx.fill('evenodd')
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
  panelArt23[side]=tex
 }
 const mat=new T.MeshStandardMaterial({map:panelArt23[side],roughness:.61,metalness:.015,flatShading:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 mat.userData.shield23=true
 return mat
}
// Onyx 27. Tangential dynamics of the driver, two moving wraps and driven shaft.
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
  // Two passive roller chains run clockwise in the arm's local X/Z plane.
  // A stationary 21T register turns backwards relative to the rotating arm.
  const wrist=d.armLoop
  const runners=wrist?.rows.map(ids=>ids.map(id=>{
   const a=records.get(id),inv=new T.Matrix4().makeRotationFromEuler(new T.Euler(...a[6],'ZYX')).setPosition(...a[5]).invert()
   return {part:parts.get(id),inv,y:a[5][1]}
  }))
  let lastArm
  function driveArm(angle,apply){
   if(!wrist||angle===lastArm)return
   lastArm=angle
   const phase=-angle*21/(2*Math.PI),A=.16021326359249233,c=Math.cos(A),s=Math.sin(A)
   const pts=wrist.pins.map((_,i)=>{
    const u=(i+phase%90+90)%90,j=Math.floor(u),f=u-j
    const [x,y]=wrist.pins[j],[X,Y]=wrist.pins[(j+1)%90]
    // Roll around each pitch circle. Straight spans interpolate between seats.
    if(j>=81||j>=36&&j<45){
     const a=-f*2*Math.PI/(j>=81?21:22),t=j>=81?0:8.4
     return [t+(x-t)*Math.cos(a)-y*Math.sin(a),(x-t)*Math.sin(a)+y*Math.cos(a)]
    }
    return [x+(X-x)*f,y+(Y-y)*f]
   })
   for(const row of runners)row.forEach((node,i)=>{
    if(!node.part)return
    const [x,y]=pts[i],[X,Y]=pts[(i+1)%90]
    matrix.makeRotationFromEuler(new T.Euler(Math.PI/2,A-Math.atan2(Y-y,X-x),0,'ZYX')).setPosition(-8.29244895+x*c+y*s,node.y,15.68999111-x*s+y*c)
    apply(node,matrix)
   })
  }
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
   driveArm(a.Arm||0,apply)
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


function prepare(T,data,lite){
 const batches=new Map(),v=new T.Vector3(),rot=new T.Euler()
 for(const [id,label,k,index,color,p,a,mat,sys] of data.items){
  const [vs,fs]=data.mesh[index],side23=/^Sponsor graphic/.test(label)?Math.sign(vs[1]):0
  const skin=/^(?:K-?1s[01]|T0121|T0130)$/.test(id)
  const glass=!skin&&!side23&&/polycarbonate|shield040/i.test(mat),bumper=sys==='A01'&&['#1052c3','#073d9d'].includes(color.toLowerCase())
  const strand=label.startsWith('WCP-0764 #25 ')?'armDrive':/#25 (single|duplex) (Inner|Outer) link/.test(label)?id.slice(0,5):''
  const key=[k,sys,glass,bumper,side23,strand].join('/')
  if(!batches.has(key))batches.set(key,{k,sys,glass,bumper,side23,strand,pts:[],rgb:[],faces:[],records:[]})
  const b=batches.get(key),base=b.pts.length/3,c=new T.Color(bumper?0xffffff:skin||side23?0x121519:color)
  rot.set(...a,'ZYX')
  const start=b.faces.length*3
  for(let i=0;i<vs.length;i+=3){
   v.fromArray(vs,i).multiplyScalar(.001).applyEuler(rot)
   b.pts.push(v.x+p[0],v.y+p[1],v.z+p[2]);b.rgb.push(c.r,c.g,c.b)
  }
  for(const j of fs)b.faces.push(j+base)
  b.records.push({start,base,count:vs.length/3,id,label:id+' · '+label})
 }
 for(const b of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
  g.setIndex(b.faces);g.computeVertexNormals();g.computeBoundingBox()
  b.geometry=g;delete b.pts;delete b.rgb;delete b.faces
 }
 return [...batches.values()]
}
function angles(e,t){
    let o = t.home, E = {}, a = e.belt || 0, s = e.spin || 0, n = (e.sx - o.sx) * Math.hypot(1, 0.65);
    E.Mast1 = E.Mast2 = Math.max(0, n - 18.45) / 2, E.Carriage = n - 2 * E.Mast1, E.Arm = o.a - e.a, E.Wrist = e.pitch - o.pitch - E.Arm, E.Shoulder = -.309-1.631*e.deploy + (e.shoulder || 0), E.Elbow = .588-.418*e.deploy+(e.elbow || 0), E.TrayInput = E.Tray = -(e.tray??(e.deploy * 2.445)), E.TrayIdler = -E.Tray, E.IntakeInput = E.IntakeHub = E.Roll2 = s, E.Roll1 = s - E.Shoulder, E.Roll0 = E.Roll1 - E.Elbow;
    for (let [r, l] of [["Right", -1], ["Left", 1]]) {
      E[r] = l * (Math.asin(Math.max(-1, Math.min(1, (e.gap - 4.26) / 6.65))) - Math.asin((o.gap - 4.26) / 6.65));
      for (let h = 1; h <= 4; h++) E[r + h] = (e.drop || 0) / 4;
      E[r + "Spin"] = E[r + "HTD0"] = E[r + "HTD1"] = l*(e.gripAngle??a), E[r + "Aperture"] = -E[r], E[r + "Lift"] = (e.drop || 0) / .405;
    }
    for (let [r, l, h, c, w] of [["Low", 2, "hook", "lean", -1], ["High", 3, "reach", "tilt", 1]]) {
      E[r] = e[c], E[r + "PivotDrive"] = -e[c] * 48 / 18;
      let D = (e[h] - o[h]) / l;
      for (let S = 1; S <= l; S++) E[r + S] = D;
      E[r + "Drum"] = w * ((r==="Low"?e.lowDrum23:e.highDrum23)??D) / .569, E[r + "Pinion"] = -3 * E[r + "Drum"];
    }
    E.FoldReturn=E.Elbow-.588; E.Index = a % 0.71, E.TransferIn = E.TransferOut = E.Return = a * Math.PI * 25.4 / 50, E.Feed = -(e.feed??a)/.89, E.FeedGear = -E.Feed, E.HoistOut = n * Math.PI * 25.4 / 85, E.HoistIn = -E.HoistOut;
    for (let r in t.links) r.includes("Pulley") && (E[r] = r.startsWith("Mast2Pulley") ? -E.Carriage*Math.PI*25.4/85 : E.HoistOut * (r.startsWith("Frame") ? 1 : 0.5));
    // Twelve positive dogs share eight slide links. Pins on each rail move in pairs.
    for(const [key,link] of Object.entries(t.links)){
      if(!key.startsWith('Hold'))continue
      const i=key.startsWith('HoldFrame')?0:key.startsWith('HoldMast1')?1:2
      E[key]=(e['dogs'+i]||0)*link.stroke
    }

    const drive26=e.chain26||{}
    E.TransferIn+=drive26.index?.[0]||0
    E.FoldReturn+=drive26.fold?.[0]||0
    for (let [r, [l, h]] of Object.entries(t.followers)) {
      let delta=r==='LowBridge'?drive26.low:r==='HighBridge'?drive26.high:r==='Output788'?drive26.slap:r==='Output796'?drive26.tray:null
      E[r] = (E[l] || 0) * h + (delta?.[0]||0)
    }
    for (const side of ['L','R']){
      const drive=E.Return*.689+E.Tray*.5883
      E['RampRoll'+side+'0']=-drive/.5883
      E['RampRoll'+side+'1']=E['RampRoll'+side+'2']=drive/.460
      E.Bridge2=E.Return;E.Roll0=s;E.Roll1=s*32/18;E.Bridge1=E.Relay=-E.Roll1;E.GearA=E.Tray;E.GearB=-E.Tray
    }
    E.CommonLift=(e.drop||0)/.405; E.LiftInput=-6*E.CommonLift; for(let i=0;i<4;i++){E["Wheel"+i]=e["wheel"+i]||0; E["Steer"+i]=e["steer"+i]||0} 
    {
      function dogTravel24(angle,low){
       const pitch=Math.PI/(low?28:22),a=(angle%pitch+pitch)%pitch
       let r=1.16
       for(let j=-2;j<=1;j++){
         const c=Math.cos(a+j*pitch),s=Math.sin(a+j*pitch)
         const C=Math.cos(a+(j+1)*pitch),S=Math.sin(a+(j+1)*pitch)
         let x=-.042*c+1.15*s,z=-.042*s-1.15*c
         function edge(b,d){
           let l=0,h=1
           if(Math.abs(b-x)<1e-12){if(Math.abs(x)>.042)h=-1}
           else{
             const p=(-.042-x)/(b-x),q=(.042-x)/(b-x)
             l=Math.max(l,Math.min(p,q));h=Math.min(h,Math.max(p,q))
           }
           if(l<h-1e-10)r=Math.max(r,-z-(d-z)*(d>z?l:h))
           x=b;z=d
         }
         edge(.048*c+1.15*s,.048*s-1.15*c)
         edge(-.058*C+1.21*S,-.058*S-1.21*C)
         edge(-.042*C+1.21*S,-.042*S-1.21*C)
       }
       return Math.max(0,r-1.16)
      }
      for(let [K,w,open,free] of [['Low',-1,e.lowRelease23,e.lowRim24],['High',1,e.highRelease23,e.highRim24]]){
        const theta=E[K+'Rim24']=free==null?(E[K+'Drum']||0):w*free/.569;
        if(K==='Low')E.LowCollar27=(E.LowDrum||0)+(e.lowSlip27||0); E[K+'Dog23']=Math.max(.088*Math.min(1,Math.max(0,open||0)),dogTravel24(theta*w,K==='Low'));
      }
    }

    {
      const k=(function elastic27(a){
 const c=Math.cos(a),s=Math.sin(a)
 const x=.711262286563838*c+2.076733571062576*s,z=2.076733571062576*c-.711262286563838*s
 const dx=x+1.85,dz=z+2.22,L=Math.hypot(dx,dz)
 // Subtract both rigid barb lengths. Uniaxial incompressible rubber.
 // Nominal area in mm², assumed shear modulus in MPa. No compressive force.
 const ratio=Math.max(1,(L-.70)/1.30),area=Math.PI*(6.35**2-3.175**2)/4
 const N=area*.28*(ratio-1/(ratio*ratio)),arm=(z*dx-x*dz)/L
 return {L,ratio,N,arm,torque:2*.0254*arm*N,theta:Math.atan2(dx,dz)-.40566171626811015}
})(E.Shoulder)
      E.Tube27Base=E.Tube27Hose=k.theta
      E.Tube27End=k.theta-E.Shoulder-.309
      E.span27=k.L
    }
    E.chainState26=e.chain26;return E;
}
function strain27(){
 const t=.40566171626811015,c=Math.cos(t),s=Math.sin(t),L0=4.804609962497707
 const table=new WeakMap()
 return (attr,L)=>{
   let data=table.get(attr)
   if(!data)table.set(attr,data={rest:attr.array.slice()})
   if(Math.abs(L-data.last)<1e-7)return
   data.last=L
   const v=attr.array,r=data.rest,ratio=Math.sqrt((L0-.7)/Math.max(1.3,L-.7))
   for(let i=0;i<r.length;i+=3){
     const x=r[i]+13.20,z=r[i+2]-7,y=r[i+1]>0?11.99:-11.99
     const u=x*s+z*c,dist=Math.min(u,L0-u)
     // Captured ends stay over their barbs. Taper stations follow their ends.
     const w=dist<.415?1:ratio
     const a=dist<.425?(u<L0/2?u:L-(L0-u)):.42+(u-.42)*(L-.84)/(L0-.84)
     const b=w*(x*c-z*s)
     v[i]=-13.20+a*s+b*c;v[i+1]=y+(r[i+1]-y)*w;v[i+2]=7+a*c-b*s
   }
   attr.needsUpdate=true
 }
}

// Six-robot views sample a posed torus rather than running six inspector solvers.
// Resolve local interference with each finite-width roller. Keep the hub rigid.
// Instance-local position attributes avoid coupling two Onyx robots in a match.
function matchTreads27(T,data,meshes,links,inspect){
 const byId=new Map(data.items.map(r=>[r[0],r]))
 const rows=[],temp=new T.Vector3(),q=new T.Matrix4(),inverse=new T.Matrix4()
 for(const [o] of meshes){
  const r=o.userData.records
  if(!r?.length||!/^Roll[012]$/.test(o.parent.name))continue
  const wheels=[]
  for(let i=0;i<r.length;i++){
   const row=byId.get(r[i].id)
   if(!row||!(/Straight Flex|Continuous drum/.test(row[1])||/^V19-Sleeve/.test(row[0])))continue
   const first=inspect?r[i].start:3*r[i].base
   wheels.push({first,end:inspect?(r[i+1]?.start??o.geometry.attributes.position.array.length):first+3*r[i].count,
     center:row[5],half:row[2]==='Roll2'?.5:row[2]==='Roll1'?11.99625:12.1919,r:row[2]!=='Roll2'?(row[2]==='Roll1'?.625:1):Math.abs(Math.abs(row[5][1])-3.87)<.001?1.21875:1})
  }
  if(wheels.length)rows.push({o,wheels,rest:o.geometry.attributes.position})
 }
 const x=new Float32Array(96),y=new Float32Array(96),z=new Float32Array(96)
 const arc=Array.from(x,(_,i)=>[4.5*Math.cos(i*Math.PI/48),4.5*Math.sin(i*Math.PI/48)])
 return pose=>{
  const ring=pose.ring,angle=pose.angle||0
  for(const row of rows){
   const {o,wheels,rest}=row
   if(!ring&&!row.changed)continue
   if(ring){
    q.identity()
    for(let g=o.parent;g&&g!==links.Frame;g=g.parent)q.premultiply(g.matrix)
    inverse.copy(q).invert()
    for(let i=0;i<arc.length;i++){
     const [u,v]=arc[i]
     temp.set(ring[0]+u*Math.cos(angle),ring[1]+v,ring[2]-u*Math.sin(angle)).applyMatrix4(inverse)
     x[i]=temp.x;y[i]=temp.y;z[i]=temp.z
    }
   }
   let touched=false
   for(const w of wheels){
    const [cx,cy,cz]=w.center
    let radial=0,ux=0,uz=0,side=0
    if(ring)for(let i=0;i<x.length;i++){
     const dy=cy-y[i]
     if(Math.abs(dy)>=w.half+1)continue
     const dx=x[i]-cx,dz=z[i]-cz,r=Math.hypot(dx,dz),h=Math.max(0,Math.abs(dy)-w.half)
     const depth=Math.sqrt(1-h*h)+w.r-r
     if(r>1e-6&&depth>radial){radial=depth;ux=dx/r;uz=dz/r;side=dy*.5/w.half}
    }
    if(!radial&&!w.active)continue
    if(!row.attr){
      // Share the immutable index, color and normal buffers.
      const geo=new T.BufferGeometry(),base=o.geometry
      geo.setIndex(base.index)
      for(const [k,a] of Object.entries(base.attributes))geo.setAttribute(k,k==='position'?a.clone():a)
      row.attr=geo.attributes.position
      o.geometry=geo;o.frustumCulled=false
    }
    const v=row.attr.array,a=rest.array
    w.active=radial>0;touched=true
    v.set(a.subarray(w.first,w.end),w.first)
    if(!radial)continue
    const crush=Math.min(.12,radial),bend=Math.min(.075,crush*.62)*Math.max(-1,Math.min(1,side*2))
    for(let j=w.first;j<w.end;j+=3){
     const dx=a[j]-cx,dz=a[j+2]-cz,r2=dx*dx+dz*dz
     if(r2<.575*.575)continue
     const r=Math.sqrt(r2),score=(dx*ux+dz*uz)/r
     if(score<.40)continue
     const g=Math.min(1,(r-.575)/(Math.min(w.r,1.50)-.575)),f=(score-.40)/.60
     const weight=g*g*(3-2*g)*f*f*(3-2*f)
     v[j]-=weight*crush*ux;v[j+1]+=weight*bend;v[j+2]-=weight*crush*uz
    }
   }
   if(touched){row.attr.needsUpdate=true;o.geometry.boundingSphere=null}
   row.changed=wheels.some(w=>w.active)
  }
 }
}

function rig(T,data,{color=0x1052c3,lite=false,inspect=false}={}){
 const root=new T.Group(),links={},meshes=[],mats={},chains=new Map()
 for(const [k,d] of Object.entries(data.links)){
  const g=links[k]=new T.Group();g.name=k;g.matrixAutoUpdate=false
  ;(links[d.parent]||root).add(g)
 }
 if(!templates.has(data))templates.set(data,prepare(T,data,lite))
 for(const b of templates.get(data)){
  const key=b.side23?'panel'+b.side23:b.bumper?'b':b.glass?'g':'m'
  const mat=mats[key]??=b.side23?panelArt23(T,b.geometry,b.side23):new T.MeshStandardMaterial({vertexColors:true,color:b.bumper?color:0xffffff,roughness:.52,metalness:.23,flatShading:true,side:T.DoubleSide,transparent:b.glass,depthWrite:!b.glass,opacity:b.glass?.38:1})
  const obj=new T.Mesh(inspect?b.geometry.toNonIndexed():(b.strand||b.k==='Tube27Hose')?b.geometry.clone():b.geometry,mat);obj.name=b.sys+' '+b.k;obj.userData.records=b.records;links[b.k].add(obj);meshes.push([obj,b.sys])
  if(b.strand){
    const attr=obj.geometry.attributes.position,rest=attr.array.slice()
    obj.frustumCulled=false
    for(let i=0;i<b.records.length;i++){
      const {id,start,base,count}=b.records[i],first=inspect?start:3*base
      const end=inspect?(b.records[i+1]?.start??rest.length):first+3*count
      chains.set(id,{attr,rest,first,end,obj})
    }
  }
 }
 const axis=new T.Vector3(),center=new T.Vector3(),temp=new T.Vector3()
 const stretch27=strain27(),tread27=matchTreads27(T,data,meshes,links,inspect)
 const walk26=BeanChains26().layout(T,data,chains),delta=new T.Matrix4()
 root.updatePose=(pose,filter='')=>{
  const q={...data.home,...pose},v=angles(q,data)
  for(const m of links.Tube27Hose?.children||[]){
   stretch27(m.geometry.attributes.position,v.span27)
   m.frustumCulled=false;m.geometry.boundingSphere=null
  }
  walk26(q,v,({part:{attr,rest,first,end,obj},inv},m)=>{
   const a=delta.multiplyMatrices(m,inv).elements,b=attr.array
   for(let i=first;i<end;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2]
    b[i]=a[0]*x+a[4]*y+a[8]*z+a[12]
    b[i+1]=a[1]*x+a[5]*y+a[9]*z+a[13]
    b[i+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
   }
   attr.needsUpdate=true
   obj.geometry.boundingSphere=null
  })
  for(const [k,d] of Object.entries(data.links)){
   const g=links[k],a=Number.isFinite(v[k])?v[k]:0
   axis.fromArray(d.axis);center.fromArray(d.center)
   if(d.type==='hinge'){g.matrix.makeRotationAxis(axis,a);g.matrix.setPosition(temp.copy(center).sub(center.applyMatrix4(g.matrix)))}
   if(d.type==='slide')g.matrix.makeTranslation(...axis.multiplyScalar(a).toArray())
   g.matrixWorldNeedsUpdate=true
  }
  tread27(q)
  for(const [obj,sys] of meshes)obj.visible=!filter||sys===filter
 }
 root.updatePose(data.home);return root
}
// Playground supplies the arm and index trajectories. Solve the driving sprocket,
// both wraps and the opposing span load with those moving output constraints.
// This observer is separate for each match robot. Scrubbing resets the drive.
function matchChains26(){
 const system=BeanChains26(),states={}
 const spec={low:[.421,36],high:[.421,36],slap:[.0375,17.2],tray:[.01408,6.7],index:[.000495,1.56],fold:[.000055,.05]}
 let last
 return (pose,tick)=>{
  if(!Number.isFinite(tick))return pose
  const frames=tick-last
  const goal={low:-(pose.lean||0)*48/18,high:-(pose.tilt||0)*48/18,
   slap:-1.631*(pose.deploy||0)+(pose.shoulder||0),
   tray:-(pose.tray??(pose.deploy||0)*2.445),
   fold:-.418*(pose.deploy||0)+(pose.elbow||0),
   index:(pose.belt||0)*Math.PI*25.4/50}
  const q={...pose,chain26:{}}
  for(const [key,angle] of Object.entries(goal)){
   const [J,max]=spec[key]
   let s=states[key]
   if(!s||frames<0||frames>15||Math.abs(angle-s.x[3]/s.R)>4){
    s=states[key]=system.make(key,J,Infinity,angle)
   }else if(frames>0&&(Math.abs(angle-s.x[3]/s.R)>1e-7||s.v.some(v=>Math.abs(v)>1e-5))){
    const rate=(angle-s.x[3]/s.R)*60/frames
    s.v[3]=rate*s.R
    for(let i=0;i<frames*5;i++){
     const torque=J*(rate-s.v[0]/s.R)*60
     system.run(s,Math.min(max,Math.max(-max,torque)),0,1/300)
    }
   }
   q.chain26[key]=system.frame(s)
  }
  last=tick
  return q
 }
}

globalThis.BeanR9={load,rig,systems,matchChains26}
})()
