// Summit F. All machine coordinates below are inches, X forward and Z up.
// The measured outer wire and roller bores are from the local STEP reports.
'use strict'
const ref=require('./source-2910.json')
const wire=ref.common_moving_plates.outline_mm
const inv=require('./bridge.cjs').involute
module.exports=function slapdown(m){
 const U=25.4,dim=v=>v.map(x=>x*U),rad=Math.PI/180
 const by=new Map(m.parts.map(b=>[b.id,b]))
 const get=id=>{if(!by.has(id))throw Error(id);return by.get(id)}
 const [nx,nz]=m.transport.nose,[kx,kz]=m.transport.kicker
 const z=9.65,A=115*25/32,x=nx-Math.sqrt(((216-18)*5/(2*U))**2-(nz-z)**2)
 const pivot=[x,z,A], c=Math.cos(A*rad),s=Math.sin(A*rad)
 const fold=(u,v)=>[x+(u-x)*c-(v-z)*s,z+(u-x)*s+(v-z)*c]
 const pose=(part,u,v,angle=0)=>{
  const y=part.center[1]/U,[X,Z]=fold(u,v)
  part.center=dim([X,y,Z]);part.angles=[0,angle-A,0]
  part.work_center=dim([u,y,v]);part.work_angles=[0,angle,0]
  part.pivot=pivot;delete part.outerPivot;delete part.cg
  return part
 }
 const translate=(b,dx)=>{b.center[0]+=dx*U;delete b.cg}
 const fixed=(b,X,Z)=>{b.center[0]=X*U;b.center[2]=Z*U;delete b.cg}
 const add=(id,label,u,v,y,size,extra)=>{
  const b={id,label,center:dim([u,y,v]),role:'intake',size:dim(size),shape:'roller',
    material:'6061-T6',kg:.014,color:'#98a8b4',tasks:['acquire'],...extra}
  m.parts.push(b);by.set(id,b)
  return pose(b,u,v)
 }
 // Re-register the original end hardware, keeping the supplier axes coaxial.
 const dx=x-10.999
 for(const b of m.parts){
  if(b.pivot?.[0]===10.999){
   const [X,,Z]=(b.work_center||b.center).map(n=>n/U)
   const root=/^(pivot-|Hinge-|i095|i113|cheek[LR])/.test(b.id)
   const hardware=/^(pivot-|Hinge-|i095|i113)/.test(b.id)
   pose(b,root?X+dx:X,Z,hardware?b.angles[1]+A:b.work_angles?.[1]||0)
  }else if(/^(fold$|pickup$|[LR]motor-pillar|pivot-|Hinge-|i(160|163|185|188)$)/.test(b.id))translate(b,dx)
 }
 // Clock the dowel pair against the changed folded angle. The flange
 // hex remains aligned to the supplier's installed 6 degree adapter.
 get('Hinge-L-drive').holesY=[-1,1].map(j=>[j*.519*Math.cos((A+6)*rad),j*.519*Math.sin((A+6)*rad),.125])
 const cross=get('s362')
 cross.center[0]=6.25*U;cross.size[1]=16.42*U;cross.label='Bed cross tie · welded between upper beams'
 const stop=fold(x+3.22,z+1.72)
 for(const side of [-1,1]){
  const left=side===1,hand=left?'L':'R',n=left?197:172,plate=get(left?'i188':'i163')
  const rib=get('Hinge-'+hand+'-return')
  const a=x+.946
  fixed(rib,x-1.08,9.45)
  for(const i of [0,1]){fixed(get('i'+(n+i)),a,8.84);fixed(get('i'+(n+3+i)),...stop)}
  const rel=([u,v,...d])=>[u-x,v-z,...d]
  plate.web=[[x-2.10,8.37],[x+1.14,8.37],[x+1.24,8.6],[x+1.24,10.69],[x+1,10.99],
    [x-.34,10.99],[stop[0]+.43,stop[1]+.1],[stop[0]+.16,stop[1]+.39],[stop[0]-.19,stop[1]+.39],
    [x-2.10,stop[1]+.12]].map(rel)
  plate.holesY=plate.holesY.slice(0,5).concat([[a,8.84,.322],[...stop,.322],[x-1.42,11.58,.48]].map(rel))
  plate.size=dim([3.34,.25,stop[1]+.39-8.37])
  for(const [i,X,Z] of [[2,a,8.84],[5,...stop]]){
    const ear=get('i'+(n+i))
    fixed(ear,X,Z);ear.size=dim([.64,.17,Z+.32-8.37])
    ear.web=[[-.32,8.37-Z],[.32,8.37-Z],[.32,.17],[.15,.32],[-.15,.32],[-.32,.17]]
    ear.holesY=[[0,0,.322]]
  }
  // The motor bracket and the apron bearing each seat on the upper beam.
  const fence=get(left?'t261':'t205')
  const [fx,,fz]=fence.center.map(q=>q/U)
  const [half,,height]=fence.size.map(q=>q/(2*U))
  fence.web=[[-half,-height],[3.38-fx,-height],[3.38-fx,10.98-fz],[5.81-fx,10.98-fz],
    [5.81-fx,-height],[half,-height],[half,height],[-half,height]]
  const base=get(left?'s184':'s159'),y=base.center[1]/U
  fixed(base,x,z)
  base.web=[[-1.05,-1.28],[1.16,-1.28],[1.16,1.08],[.96,1.22],[-.9,1.22],[-1.05,1.02]]
  base.holesY=[[.946,-.81,.322],[0,0,1.54],[-.665,.925,.15],[.9,.845,.15]]
  base.size=dim([2.21,.19,2.5])
  m.parts.push({...base,id:'apron-seat-'+hand,label:hand+' apron bearing pedestal',center:dim([12.39,y,8.94]),
    size:dim([1.45,.19,1.12]),web:[[-1,-.57],[.43,-.57],[.43,.33],[.21,.55],[-.54,.55],[-1,.05]],holesY:[[0,0,.61]]})
 }
 // The 2910 plate wraps beneath the low shaft and curves up under the nose.
 // Keep its full measured vertical drop. Stretch only the fore-aft run for
 // a 7 inch ball. Give the .875 bearing a .90 radius load-bearing boss.
 const low=ref.rollers.find(q=>q.location==='floor').center_mm
 const high=ref.rollers.find(q=>q.location==='nose').center_mm
 if(Math.abs((nz-kz)*U-(high[1]-low[1]))>.002)throw Error('Recheck source drop')
 const relief=wire.slice(15,26).map(([u,v])=>[kx+(nx-kx)*(u-low[0])/(high[0]-low[0]),kz+(v-low[1])/U])
 const boss=Array.from({length:12},(_,i)=>[kx-.90*Math.cos(i*Math.PI/12),kz-.90*Math.sin(i*Math.PI/12)])
 const [bx,bz]=m.transport.bridge,[cx,cz]=m.transport.crest,[tx,tz]=m.transport.bend
 // Locate the 1:1 reversing pair on the moving plate. Solve the jackshaft
 // position from the two fixed link lengths, 40T at 20 DP and 80T at 5M.
 const length=(400-90)/(2*U),D=Math.hypot(nx-kx,nz-kz)
 const phi=Math.atan2(nz-kz,nx-kx)-Math.acos((D*D+4-length*length)/(4*D))
 const jx=nx-2*Math.cos(phi),jz=nz-2*Math.sin(phi)
 const outline=[[x-.71,z-.38],[x-.45,z-.71],[x+.47,z-.71],[x+.68,9.14],[x+1.34,9.14],
   [x+2,8.78],[10.55,8.78],[11.22,9.27],[12.62,9.27],[13.92,7.59],[16.43,7.24],[kx-.90,6.92],...boss,...relief,
   [24.33,6.18],[24.99,5.72],[26.2,5.72],[26.49,6.06],[26.49,8.76],[24.93,11.90],
   [20.52,14.95],[bx+.35,bz+.92],[bx-.36,bz+.92],[bx-.91,bz+.31],[bx-.91,bz-.54],
   [13.32,12.36],[x+7.05,z+1.35],[x+2.12,z+1.35],[x-.42,z+.72],[x-.71,z+.43]]
 const relative=([u,v,...d])=>[u-x,v-z,...d]
 for(const hand of ['L','R']){
   const q=get('cheek'+hand)
   const old=q.holesY
   q.label=hand+' common cheek · five live roller seats · 6 mm'
   q.size=dim([26.49-x+.71,6/U,bz+.92-kz+.9])
   q.center[1]=q.work_center[1]=(hand==='L'?1:-1)*(11.6275+3/U)*U
   q.web=outline.map(relative)
   q.holesY=[[0,0,.85],...[ [nx,nz],[tx,tz],[cx,cz],[kx,kz],[bx,bz] ].map(([u,v])=>[u-x,v-z,.875]),
      ...[[24.530386,11.594326,.201],[25.43,8.23,.201],[26.13,8.23,.201],
      [10.25,10.08,1.06],[13.2,10.39,1.44],[15.61,10.54,2.88],[19.14,10.55,3.40],[21.90,9.39,1.10],
      [16.48,13.76,1.41],[18.04,5.51,.86]].map(relative)]
   if(hand==='L')q.holesY.push([jx-x,jz-z,.875],...old.slice(-2))
 }
 for(const [id,key] of [['nose','nose'],['bend','bend'],['crest','crest'],['kick','kicker'],['bridge','bridge']]){
  const [u,v]=m.transport[key]
  for(const p of m.parts.filter(b=>b.id===id||b.id.startsWith(id+'-'))){
   pose(p,u,v)
   if(p.spin){p.spin='grip';p.spinRatio=id==='kick'?-1:1}
  }
  const shaft=get(id)
  shaft.kg*=25.16*U/shaft.size[1]
 }
 const rev={spin:'grip',spinRatio:-1},rigid={spin:'grip',spinRatio:1}
 const axis=[[1,0,0],[0,0,1],[0,-1,0]]
 const stock=(key,kg)=>({vendor:key,rotation:axis,material:'Supplier model',kg})
 add('K-stub','Kicker reverse shaft · 1/2 hex',jx,jz,11.65,[.5,1.86,.5],{...stock('hex',.011),...rev})
 add('K-seat','Kicker input bearing',jx,jz,11.6275+6/U-.0781,[.965,.2812,.965],stock('bearing',.014))
 for(const [i,[u,v]] of [[nx,nz],[jx,jz]].entries()){
  const phase=Math.atan2(jz-nz,jx-nx)+Math.PI*i
  const p=add('K-reverse'+i,'Kicker reversing spur · 40T 20 DP',u,v,10.855,[2.1,.21,2.1],
   {...i?rev:rigid,material:'7075-T6',teeth:40,dp:20,hexBore:.502,web:inv(40,!!i,20,phase)})
  // Broach the installed hex at zero degrees, rotate only the tooth outline.
  p.web=p.web.map(([u,v])=>[u*c-v*s,u*s+v*c])
  p.angles[1]=0;p.work_angles[1]=A
 }
 add('K-spacer','Jackshaft clamping spacer',jx,jz,11.297,[.729,.674,.729],{...rev,hexBore:.502,material:'Acetal'})
 get('K-spacer').angles[1]=0;get('K-spacer').work_angles[1]=A
 for(const [id,u,v,key] of [['K-P0',jx,jz,'K-stub'],['K-P1',kx,kz,'kick'],['B-P0',cx,cz,'crest'],['B-P1',bx,bz,'bridge']]){
  const p=pose(get(id),u,v)
  p.center[1]=p.work_center[1]=12.24*U
  Object.assign(p,id.startsWith('K')?rev:rigid,{axle:key,label:(key==='K-stub'?'Kicker driver':key)+' · 18T HTD 5M'})
 }
 for(const id of ['B-belt-1','B-belt1','K-belt-1','K-belt1']){const p=get(id);p.pivot=pivot;p.kg=id[0]==='K'?.011:.010}
 for(const [id,k] of [['i113','nose'],['i114','nose'],['i131','bend'],['i132','bend'],['i149','crest'],['i150','crest']])
  get(id).label=k+' drive · 18T HTD 5M'
 const foldMotor=m.drives.find(d=>d.bodies.includes('fold'))
 foldMotor.packaging='96:1 fold reduction target (physical reducer open), 32:25 timing drive to apron'
 const meter=m.drives.find(d=>d.bodies.includes('Q13'))
 meter.bodies=['Q13','Q14','Q19','B-gear16','B-gear40']
 meter.packaging='Meter only · 16:40 spur pair'
 const train=m.drives.find(d=>d.bodies.includes('pickup'))
 train.function='Continuous intake rollers'
 train.bodies=['pickup','nose','bend','crest','bridge','kick','K-stub','K-reverse0','K-reverse1']
 train.packaging='Five live rollers on two continuous cheeks. Four driven forward, kicker reversed at 1:1.'
 m.intakeInterfaces.source={outline:ref.source.sha256,construction:require('./source-1678.json').source.sha256,pivot,
   stations:[[nx,nz],[kx,kz],[tx,tz],[cx,cz],[bx,bz]],reverser:[jx,jz],relief}
}
