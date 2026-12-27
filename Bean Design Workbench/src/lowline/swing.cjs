// Lowline Summit E deployment sweep. Run with node src/lowline/swing.cjs [model.json] [--strict]
// Positive values are clearance in inches. Negative values identify solid
// envelope overlaps for review. Axial joints and omitted bores need CAD checks.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const rad=Math.PI/180,dim=c=>c/25.4
const model=JSON.parse(fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||path.join(__dirname,'../../dist/assets/lowline/summit-e.json')))
// Swerve centers are wheel contact datums. Their collision boxes must use
// the asymmetric installed solid extent, not the stock span around zero.
function steeringEnvelope(){
 const assets=path.join(__dirname,'../../dist/assets'),dir=path.join(assets,'robots')
 const T=require(path.join(dir,fs.readdirSync(dir).find(n=>/^three-[a-f0-9]+\.js$/.test(n))))
 require(path.join(assets,'lowline/low-vendor.js'))
 const assembly=globalThis.LowVendor.make(T,'swerve')
 assembly.updateMatrixWorld(true)
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 let radius=0
 assembly.traverse(o=>{
  if(!o.isMesh)return
  const pts=o.geometry.attributes.position,v=new T.Vector3()
  for(let i=0;i<pts.count;i++){
   v.fromBufferAttribute(pts,i).applyMatrix4(o.matrixWorld)
   for(let n=0;n<3;n++){lo[n]=Math.min(lo[n],v.getComponent(n));hi[n]=Math.max(hi[n],v.getComponent(n))}
   if(o.name==='wheel')radius=Math.max(radius,Math.hypot(v.x,v.y,v.z-2))
   if(o.name==='fork')radius=Math.max(radius,Math.hypot(v.x,v.y))
  }
 })
 console.log('Local X2i bounds',lo,hi,'steering radius',radius)
 for(let i=0;i<2;i++){lo[i]=Math.min(lo[i],-radius);hi[i]=Math.max(hi[i],radius)}
 return {mid:lo.map((x,i)=>(x+hi[i])/2),half:lo.map((x,i)=>(hi[i]-x)/2)}
}
const steer=steeringEnvelope()
const parts=model.parts.map(b=>{
 let [x,y,z]=b.center.map(dim),[a,w,d]=b.size.map(c=>dim(c)*.5)
 if(b.vendor==='swerve'){
  const tr=(i,q)=>b.rotation[i].reduce((sum,m,j)=>sum+m*q[j],0)
  x+=tr(0,steer.mid);y+=tr(1,steer.mid);z+=tr(2,steer.mid)
  a=Math.abs(tr(0,steer.half));w=Math.abs(tr(1,steer.half));d=Math.abs(tr(2,steer.half))
 }
 if(b.vendor==='X44'){w=2.9375/2;a=d=.868;y-=b.rotation[1][2]*w}
 if(b.vendor==='X60'){
  const [lo,hi]=globalThis.LowVendor.spec.X60.bounds
  y+=b.rotation[1][2]*(lo[2]+hi[2])/2
  w=(hi[2]-lo[2])/2
  a=d=Math.max(...[lo[0],lo[1],hi[0],hi[1]].map(Math.abs))
 }
 // The local origin of this screw is the mounting surface.
 if(b.interfaceCAD==='screw')y+=b.side*(.095-w)
 assert.ok(!b.angles?.[0]&&!b.angles?.[2],b.id+' needs 3D SAT')
 const [px,pz,A]=b.pivot||[0,0,0]
 const disc=(b.shape==='roller'||!!b.teeth)&&Math.abs(a-d)<1e-4
 return {b,x,y,z,a,w,d,disc,angle:(b.angles?.[1]||0)*rad,px,pz,A,group:b.pivot?.join(',')||''}
})
function pose(p,t,climb){
 const {x,y,z,px,pz,angle,A,b}=p
 let X=x,Z=z,R=angle,deltaD=0
 if(A){
  const r=t*A*rad,c=Math.cos(r),s=Math.sin(r)
  X=px+(x-px)*c+(z-pz)*s
  Z=pz+(z-pz)*c-(x-px)*s
  R+=r
 }
 if(b.outerPivot){
  const [cx,cz,F]=b.outerPivot,phi=t*F*rad,co=Math.cos(phi),si=Math.sin(phi),dx=X-cx,dz=Z-cz
  X=cx+dx*co+dz*si;Z=cz+dz*co-dx*si;R+=phi
 }
 if(climb){
  if(b.hinge){
   const [u,v]=b.hinge,r=b.face*Math.PI*.5*climb.unfold,c=Math.cos(r),s=Math.sin(r)
   X=u+(x-u)*c+(z-v)*s; Z=v+(z-v)*c-(x-u)*s;R+=r
  }
  X+=(b.face||0)*climb.jaw
  Z+=(b.stage||0)*climb.extension/7
  if(b.line||b.tape){deltaD=climb.extension/2;Z+=deltaD}
 }
 const c=Math.cos(R),s=Math.sin(R)
 const web=!b.teeth&&b.web?b.web.map(([dx,dz])=>[X+dx*c+dz*s,Z-dx*s+dz*c]):null
 return {...p,x:X,y,z:Z,d:p.d+deltaD,c,s,web}
}
// Cylinders along Y are exact, including end faces. Rotated boxes use
// the separating axes in XZ and fixed Y. Other shapes use enclosing boxes.
function outline(b){
 return b.web||[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*b.a*b.c+v*b.d*b.s,b.z+v*b.d*b.c-u*b.a*b.s])
}
function discWeb(a,b){
 let d2=Infinity,inside=false,p=b.web
 for(let j=p.length-1,i=0;i<p.length;j=i++){
  const [x,y]=p[j],[u,v]=p[i],dx=u-x,dy=v-y
  if((y>a.z)!==(v>a.z)&&a.x<x+dx*(a.z-y)/dy)inside=!inside
  const f=Math.max(0,Math.min(1,((a.x-x)*dx+(a.z-y)*dy)/(dx*dx+dy*dy||1)))
  d2=Math.min(d2,(a.x-x-f*dx)**2+(a.z-y-f*dy)**2)
 }
 const outer=(inside?-1:1)*Math.sqrt(d2)-a.a
 if(outer>=0)return outer
 for(const [x,z,d]of b.b.holesY||[]){
  const q=d/2-a.a-Math.hypot(a.x-b.x-x*b.c-z*b.s,a.z-b.z-z*b.c+x*b.s)
  if(q>=-1e-6)return q
 }
 return outer
}
function bounds(p,x,z){
 let lo=Infinity,hi=-Infinity
 for(const [u,v]of p){const d=u*x+v*z;lo=Math.min(lo,d);hi=Math.max(hi,d)}
 return [lo,hi]
}
function polyWeb(a,b){
 const p=outline(a),q=outline(b)
 let g=-Infinity
 for(const shape of [p,q])for(let j=shape.length-1,i=0;i<shape.length;j=i++){
  const dx=shape[j][0]-shape[i][0],dz=shape[j][1]-shape[i][1],r=Math.hypot(dx,dz)
  if(!r)continue
  const [u,v]=bounds(p,dz/r,-dx/r),[l,h]=bounds(q,dz/r,-dx/r)
  g=Math.max(g,u-h,l-v)
  if(g>.20)return g
 }
 // A folded apron has a rolled root and is non-convex. Reject hull-only
 // contacts if the polygons are disjoint and no vertex is enclosed.
 if(g<0&&(a.web||b.web)){
  let d=Infinity
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  for(let i=0;i<p.length;i++)for(let j=0;j<q.length;j++){
   const A=p[i],B=p[(i+1)%p.length],C=q[j],D=q[(j+1)%q.length]
   if(cross(A,B,C)*cross(A,B,D)<0&&cross(C,D,A)*cross(C,D,B)<0)return g
  }
  for(const [points,boundary] of [[p,q],[q,p]])for(const [x,z]of points){
   d=Math.min(d,discWeb({x,z,a:0},{web:boundary,b:{}}))
   if(d<=0)return g
  }
  return d
 }
 return g
}
function gap(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,axial=Math.abs(a.y-b.y)-a.w-b.w
 // Verify the five concentric hub fits by axis position, bore type and
 // local section. A shifted journal falls through to the overlap screen.
 const mid=Math.hypot(dx,dz)
 if(b.b.loop?.axis==='Y'&&!a.b.loop)return gap(b,a)
 if(a.b.loop?.axis==='Y'&&b.disc){
  const loop=a.b.loop
  for(let i=0;i<2;i++){
   const k=(i-.5)*dim(loop.centers)
   const e=Math.hypot(dx-a.c*k,dz+a.s*k)
   // Clear bore of an endless belt. A pulley touches only across its
   // driving land. Reject a belt which rides on either larger flange.
   const engaged=[loop.first,loop.last][i]===b.b.id
   if(engaged&&e<1e-5){
    const halfFace=b.b.vendor==='pulley18'?5.14375:b.b.faceMM/2
    const land=b.b.vendor==='pulley18'?13.751883:b.b.contactRadiusMM
    if(Number.isFinite(halfFace)&&Number.isFinite(land))
     return Math.min(dim(halfFace)-a.w-Math.abs(a.y-b.y),dim(loop.inside[i]-land)-e)
   }
   const g=dim(loop.inside[i])-e-b.a
   if(g>=0)return Math.max(g,axial)
  }
 }
 // Round journal penetrations and registered concentric running fits.
 if(a.disc&&b.disc&&mid<1e-5){
  const inner=Math.max((a.b.bore||0)/2-b.a,(b.b.bore||0)/2-a.a)-mid
  if(inner>=0)return Math.max(inner,axial)
 }
 if(a.b.vendor==='bearing'&&b.b.eye==='both')return gap(b,a)
 if(mid<1e-5&&a.b.id.startsWith('K-meter-bearing')&&b.b.id==='Q14'){
  assert.ok(b.b.vendor==='hex'&&a.b.vendor==='bearing'&&Math.abs(b.a-.25)<1e-6)
  return Math.max(0,axial)
 }
 if(mid<1e-5&&b.b.vendor==='hex'&&a.b.vendor==='pulley18'&&a.b.id==='K-P0'){
  assert.ok(Math.abs(b.a-.25)<1e-6)
  return Math.max(0,axial)
 }
 if(Math.hypot(a.x-a.c*a.a-b.x,a.z+a.s*a.a-b.z)<1e-5&&a.b.eye==='both'&&a.b.id.startsWith('K-rocker')&&['hex','bearing'].includes(b.b.vendor)){
  assert.ok(b.b.vendor!=='bearing'||Math.abs(b.a-.4825)<1e-6)
  assert.ok(b.b.vendor!=='hex'||b.a<.4375)
  return Math.max(0,axial)
 }
 let v
 if(a.web||b.web)v=a.disc?discWeb(a,b):b.disc?discWeb(b,a):polyWeb(a,b)
 else if(a.disc&&b.disc)v=Math.hypot(dx,dz)-a.a-b.a
 else if(a.disc||b.disc){
  const k=a.disc?b:a
  const q=Math.abs(dx*k.c-dz*k.s)-k.a,r=Math.abs(dx*k.s+dz*k.c)-k.d
  v=Math.min(0,Math.max(q,r))+Math.hypot(Math.max(0,q),Math.max(0,r))-(a.disc?a.a:b.a)
 }else{
  const C=Math.abs(a.c*b.c+a.s*b.s),S=Math.abs(a.s*b.c-a.c*b.s)
  v=Math.max(Math.abs(a.c*dx-a.s*dz)-a.a-C*b.a-S*b.d,
   Math.abs(a.s*dx+a.c*dz)-a.d-S*b.a-C*b.d,
   Math.abs(b.c*dx-b.s*dz)-b.a-C*a.a-S*a.d,
   Math.abs(b.s*dx+b.c*dz)-b.d-S*a.a-C*a.d)
 }
 return v>0&&axial>0?Math.hypot(v,axial):Math.max(v,axial)
}
const moving=parts.filter(p=>p.A),climb=parts.filter(p=>p.b.role==='climb')
function run(name,candidates,frames){
 const pairs=[]
 for(const a of moving)for(const b of candidates){
  if(a.group===b.group||b.A&&a.b.id>=b.b.id||Math.abs(a.y-b.y)-a.w-b.w>.12)continue
  pairs.push({a,b,min:Infinity,at:0})
 }
 const include=[...new Set(pairs.flatMap(p=>[p.a,p.b]))]
 for(const f of frames){
  for(const p of include)p.live=pose(p,f.arm,f)
  for(const pair of pairs){
   const g=gap(pair.a.live,pair.b.live)
   if(g<pair.min){pair.min=g;pair.at=f.t}
  }
 }
 const rows=pairs.map(p=>({a:p.a.b.id,b:p.b.b.id,gap:+p.min.toFixed(5),at:+p.at.toFixed(4)})).sort((a,b)=>a.gap-b.gap)
 const hits=rows.filter(x=>x.gap<-.001)
 console.log(name,'pairs',pairs.length,'poses',frames.length,'overlap candidates',hits.length)
 console.log(hits.slice(0,39).map(h=>h.a+' × '+h.b+' '+h.gap+' @ '+h.at).join('\n'))
 return rows
}
const deploy=run('Deploy',parts,Array.from({length:601},(_,i)=>({t:i/600,arm:i/600,extension:0,unfold:0,jaw:0})))
const {frames}=require('./climb.js').run({parts:model.parts,fps:120})
const raised=run('Lift',climb,frames.filter(f=>f.arm>=1))
const roller=id=>parts.find(p=>p.b.id===id)
for(const id of ['nose','bend','crest','kick','bridge','Q13','apron']){
 const p=pose(roller(id),1)
 const target=model.transport[id==='kick'?'kicker':id==='Q13'?'meter':id]
 if(Array.isArray(target))assert.ok(Math.hypot(p.x-target[0],p.z-target[1])<.001,id+' datum mismatch')
 console.log(id,p.x.toFixed(4),p.z.toFixed(4))
}
for(const [u,v]of [['kick-W6','bridge-W5'],['kick-W6','apron'],['crest-W6','bridge-W5'],['crest-W6','Q13'],['nose-W6','kick-W6'],['bend-W6','kick-W6'],['crest-W6','kick-W6']]){
 const a=roller(u),b=roller(v)
 const a0=pose(a,0),b0=pose(b,0),a1=pose(a,1),b1=pose(b,1)
 let min=Infinity,at=0
 for(let i=0;i<=2400;i++){
  const t=i/2400,g=gap(pose(a,t),pose(b,t))
  if(g<min){min=g;at=t}
 }
 assert.ok(min>.1,u+' × '+v+' no running clearance')
 console.log(u,v,'stowed',+gap(a0,b0).toFixed(4),'deployed',+gap(a1,b1).toFixed(4),'minimum',+min.toFixed(4),'at',+at.toFixed(4))
}
// Independently compare projected endpoints to the nominal drive geometry.
const one=roller('K-reverse0'),two=roller('K-reverse1')
const spacing=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
assert.equal(one.b.teeth,two.b.teeth)
assert.equal(one.b.dp,two.b.dp)
assert.ok(Math.abs(spacing(one,two)-(one.b.teeth+two.b.teeth)/2/one.b.dp)<1e-5)
const runLength=spacing(roller('K-P0'),roller('K-P1'))
assert.ok(Math.abs(2*runLength*25.4+18*5-720)<.001,'Check K loop pitch length')
const sign=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function teeth(g,other,phi){
 phi-=g.angle
 const c=Math.cos(phi),s=Math.sin(phi)
 const pts=g.b.web.map(([u,v])=>[g.x+u*c-v*s,g.z+u*s+v*c])
 const out=[]
 for(let j=pts.length-1,i=0;i<pts.length;j=i++){
  const near=p=>Math.hypot(p[0]-other.x,p[1]-other.z)<other.a+.08
  if(near(pts[i])||near(pts[j]))out.push([pts[i],pts[j]])
 }
 return out
}
for(let k=0;k<=60;k++){
 const r=k/60*2*Math.PI/one.b.teeth,u=teeth(one,two,r),v=teeth(two,one,-r)
 assert.ok(u.length&&v.length)
 for(const [a,b]of u)for(const [c,d]of v){
  if(sign(a,b,c)*sign(a,b,d)<0&&sign(c,d,a)*sign(c,d,b)<0)throw Error('Overlapping K tooth outlines at '+r+' rad')
 }
}
for(const [id,b,limit] of [['K-belt-1','b038',.10],['K-rocker1','b038',.15],['K-carrier-1','Q19',.020],['K-post-1','Z37',.10],['K-post1','Z123',.10],['bridge-W6','apron',.06],['cheekL','tie',.06],['crest-W0','Q19',.06]]){
 const a=roller(id),q=roller(b)
 let min=Infinity
 for(let i=0;i<=2400;i++)min=Math.min(min,gap(pose(a,i/2400),pose(q,i/2400)))
 console.log(id,b,'minimum',+min.toFixed(4))
 assert.ok(min>limit,id+' lost clearance to '+b)
}
for(const [key,start,end] of [['cheekL','i200','i197'],['cheekR','i175','i172']]){
 for(const [id,t]of [[start,0],[end,1]])assert.ok(Math.abs(gap(pose(roller(key),t),pose(roller(id),t)))<.0001,'Check '+key+' stop '+id)
}
console.log('Verified both stop angles, 720 mm pitch, 1.10 in pitch axes and 61 reversing tooth phases.')
// Check all moving intake bodies individually, including production tread
// diameters and protruding shaft ends. This is not a full R02 ruling.
let xmax=-Infinity,ymax=0,zmax=0
for(const p of moving){
 const a=pose(p,0)
 const xs=a.disc?[a.x+a.a]:outline(a).map(row=>row[0])
 const zs=a.disc?[a.z+a.d]:outline(a).map(row=>row[1])
 xmax=Math.max(xmax,...xs);ymax=Math.max(ymax,Math.abs(a.y)+a.w);zmax=Math.max(zmax,...zs)
}
console.log('Intake bounds X, |Y|, Z',xmax.toFixed(4),ymax.toFixed(4),zmax.toFixed(4))
assert.ok(xmax<=12.875&&ymax<=12.875&&zmax<=42,'Intake exceeds the stow envelope')
// The crossmember and nose are on the same link, so gap is invariant.
const guard=parts.filter(p=>p.b.id.startsWith('Guard-'))
const nose=parts.filter(p=>p.b.id.startsWith('nose-W'))
const noseGap=Math.min(...guard.flatMap(a=>nose.map(b=>gap(pose(a,1),pose(b,1)))))
assert.ok(noseGap>.30&&noseGap<1,'Guard gap or missing bar')
const section=guard.filter(p=>p.b.id==='Guard-tube')
const low=Math.min(...section.flatMap(p=>outline(pose(p,1)).map(([x,z])=>z)))
assert.ok(low>=7.4,'Guard blocks the approach')
console.log('Nose to guard and deployed guard lower edge',noseGap.toFixed(4),low.toFixed(4))
// Simply supported center and off-center X load on the installed tube.
const tube=section[0],L=2*tube.w*.0254,h=2*tube.a*.0254,b=2*tube.d*.0254
const wall=tube.b.wallY*.0254,E=69e9,I=(b*h**3-(b-2*wall)*(h-2*wall)**3)/12
for(const fraction of [.25,.50,.75]){
 const P=400,a=L*fraction,c=L-a
 const moment=P*a*c/L,deflection=P*a*a*c*c/(3*E*I*L)
 const netGap=noseGap-deflection/.0254
 console.log('400 N beam, span fraction',fraction,'section MPa',+(moment*h/2/I*1e-6).toFixed(2),
  'load-point deflection mm',+(deflection*1e3).toFixed(3),'gap in',+netGap.toFixed(4),'strain energy J',+(P*deflection/2).toFixed(4))
 assert.ok(netGap>.25)
}
const frame=[]
for(const p of parts.filter(p=>p.b.role!=='bumper')){
 const a=pose(p,0),xz=a.disc?Math.abs(a.x)+a.a:Math.max(...outline(a).map(pt=>Math.abs(pt[0])))
 // A rotated rectangle around an endless loop includes fictitious square
 // corners. Support each end of the actual two-radius tangent envelope.
 const loop=p.b.loop
 const extent=loop?.axis==='Y'?Math.max(...loop.inside.map((r,i)=>
    Math.abs(a.x+(i-.5)*a.c*dim(loop.centers))+dim(r+loop.backing))):xz
 const limit=Math.max(extent,Math.abs(a.y)+a.w)
 if(limit>12.87501)frame.push([a.b.id,+limit.toFixed(4)])
}
console.log('Stowed frame candidates, excluding bumpers',frame)
if(process.argv.includes('--strict'))assert.equal(frame.length,0,'Check stowed frame envelope')
// Sweep a vertical opposing bumper edge across the deployed mouth. A low
// bumper can pass below the center tube. Report coverage, not a load rating.
for(const top of [6.55,7.75,8.50]){
 let contact={cheek:0,bar:0,roller:0,clear:0}
 for(let i=-48;i<=48;i++){
  const y=i/4
  let hit='clear',first=-Infinity
  for(const p of [...section,...nose,roller('cheekL'),roller('cheekR')]){
   const a=pose(p,1)
   if(Math.abs(y-p.y)>p.w+.125)continue
   let x=-Infinity
   if(a.disc){
    const dz=Math.max(0,a.z-top)
    if(dz<a.a)x=a.x+Math.sqrt(a.a*a.a-dz*dz)
   }else{
    const q=outline(a)
    for(let j=q.length-1,k=0;k<q.length;j=k++){
     const [u,v]=q[j],[w,h]=q[k]
     if(v<=top)x=Math.max(x,u)
     if((v<=top)!==(h<=top))x=Math.max(x,u+(w-u)*(top-v)/(h-v))
    }
   }
   if(x>first){first=x;hit=a.disc?'roller':a.b.id.startsWith('cheek')?'cheek':'bar'}
  }
  contact[hit]++
 }
 console.log('First contact at '+top+' in top',contact)
 if(top>=7.75)assert.equal(contact.roller,0)
}
if(process.argv.includes('--strict'))assert.ok([...deploy,...raised].every(x=>x.gap>=-.001),'Unresolved envelope contacts. Inspect joints before release.')
