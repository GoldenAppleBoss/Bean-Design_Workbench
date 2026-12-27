// Summit C mass rollup. Component library masses applied last in stock.cjs.
// Densities here are design inputs in kg/m³, never a physical weigh-in.
module.exports=m=>{
 const parts=m.parts,mm=d=>25.4*d,get=id=>parts.find(b=>b.id===id)
 const volume=size=>size.reduce((v,d)=>v*d/1000,1)
 const add=(id,label,p,size,material,kg,attrs={})=>{
  const b={id,role:'bumper',label,shape:'box',material,color:'#a7b7c6',kg,center:p.map(mm),size:size.map(mm),angles:[0,0,0],...attrs};parts.push(b);return b
 }
 const mass=(b,density,material)=>Object.assign(b,{kg:volume(b.size)*density,material})
 // Two continuous fiberglass skins bonded to a full-height aramid core.
 // 4.80-in height, 2.60-in foam, unchanged upper face and pickup radius.
 for(const [id,n,ax,s] of [['b002','b003',1,-1],['b036','b037',1,1],['b004','b005',0,-1],['b038','b039',0,1]]){
  const foam=get(id),core=get(n),H=4.8,centerZ=6.55-H/2
  for(const b of [foam,core]){b.size[2]=mm(H);b.center[2]=mm(centerZ)}
  const L=foam.size[1-ax]*.001
  const cloth=(L+.05)*.46*.225
  foam.kg=volume(foam.size)*25.63+cloth+.016
  foam.budget={PE_kg_m3:25.63,clothKg:cloth,trimKg:.016}
  core.label=core.label.replace('plywood','bonded sandwich · aramid core')
  core.size[ax]=mm(.745)
  mass(core,32,'Aramid honeycomb');core.color='#ab945d'
  const xy=(a,t,z)=>ax?[a,t,z]:[t,a,z]
  const dims=(a,t,z)=>ax?[a,t,z]:[t,a,z]
  const len=core.size[1-ax]/25.4
  for(const j of [-1,1]){
   const skin=add(n+'skin'+j,'Glass laminate face and bond film',xy(0,13.2625*s+j*.38,centerZ),dims(len,.015,H),'G10 · .015 in',0,{color:'#465973'})
   skin.kg=volume(skin.size)*1850+len*H*.00064516*.12
  }
  // Captive inserts spread shear through the backer onto the lower
  // perimeter tube face. Two independent attachment stations per rail.
  let rail=get(['f001','f035','f000','f034'][2*ax+Number(s>0)])
  for(const j of [-1,1]){
   const a=j*3.375,key=n+'mount'+j
   rail.holes.push(a)
   const foot=add(key,'Bonded corner bracket foot',xy(a,12.375*s,1.6875),dims(.75,1,.125),'6061-T6',.00402,{holesZ:[[0,0,.196]]})
   add(key+'ear','Backer load spreader',xy(a,12.8125*s,1.1875),dims(.75,.125,.875),'6061-T6',.00363)
   add(key+'flange','Bottom saddle bridge',xy(a,13.2625*s,1.6875),dims(.75,.775,.125),'6061-T6',.00321)
   add(key+'fast','Through bolt and captive locking insert',xy(a,12.375*s,2.69),[.19,.19,2.32],'Steel',.0091,{shape:'post',bore:0})
   add(key+'cap','Button head',xy(a,12.375*s,1.49),[.351,.351,.08],'Steel',.001,{shape:'post',bore:0})
   add(key+'nut','Locking insert',xy(a,12.375*s,3.855),[.36,.36,.21],'Steel',.00155,{shape:'post',bore:.191})
  }
 }
 // Matched light hollow shafts, stock half-width rollers and split spacers.
 const map={nose:'nose',bend:'bend',crest:'crest',kick:'kicker',bridge:'bridge',Lowerdrum:'lower',Upperdrum:'upper'}
 for(const [name,k] of Object.entries(map)){
  const offsets=m.transport.wheels[k],w=name.endsWith('drum')?1:.5
  const saved=parts.filter(p=>p.id.startsWith(name+'-W')).sort((a,b)=>+a.id.split('-W')[1]-b.id.split('-W')[1])
  const spacer=parts.find(p=>p.id.startsWith(name+'-D'))
  for(let i=parts.length-1;i>=0;i--)if(parts[i].id.startsWith(name+'-D')||saved.slice(offsets.length).includes(parts[i]))parts.splice(i,1)
  offsets.forEach((v,i)=>{
   const wheel=saved[i];wheel.center[1]=mm(v);wheel.size[1]=mm(w)
   if(wheel.work_center)wheel.work_center[1]=mm(v)
   if(i&&v-offsets[i-1]>w+.001){
    const gap=v-offsets[i-1]-w
    let d={...wheel,id:name+'-D'+i,label:name+' · acetal spacer',material:'Acetal',shape:'roller',center:[...wheel.center],size:[.685,gap,.685].map(mm),hexBore:.502,color:'#394757',kg:.00343*gap}
    d.center[1]=mm((v+offsets[i-1])/2)
    if(d.work_center){d.work_center=[...d.work_center];d.work_center[1]=d.center[1]}
    delete d.vendor;delete d.rotation
    parts.push(d)
   }
  })
 }
 for(let b of parts){
  if(b.vendor==='rail')b.kg=.27328
  if(/^f0(68|69|72|73)$/.test(b.id)){
   const depth=mm(.0625)
   b.center[2]+=(b.size[2]-depth)/2;b.size[2]=depth
   mass(b,1200,'Polycarbonate')
  }
  if(/backing platen/.test(b.label)){
   b.center[2]+=(b.size[2]-mm(.04))/2;b.size[2]=mm(.04);mass(b,955,'UHMW-PE')
  }
  if(b.id==='lip'||b.id==='apron'){mass(b,b.id==='lip'?955:1200,b.id==='lip'?'UHMW-PE':'Polycarbonate')}
  if(/frame riser/.test(b.label)){b.wall=.0625;b.kg=(b.size[0]+b.size[1]-2*mm(b.wall))*2*mm(b.wall)*b.size[2]*2.7e-6}
  if(/upper beam/.test(b.label)){b.wallX=.05118;b.kg=.119}
  if(/sill return|Bed cross tie/.test(b.label)){
   b.wallY=.063;b.kg=(b.size[0]+b.size[2]-2*mm(b.wallY))*2*mm(b.wallY)*b.size[1]*2.7e-6
  }
  if(/belt cheek/.test(b.label)){
   for(let i=-5;i<=8;i++)if(i!==-2&&i!==5)b.holesY.push([i+.22,9.61,.815])
   b.kg=.176
  }
 }
}
