// Run: node src/lowline/panels.test.cjs
// Installed mesh envelopes are conservative. Only the two square tube
// ends per side contact s158 or s183. Never exempt moving hardware.
const assert=require('node:assert/strict'),T=require('../play/node_modules/three/build/three.cjs')
const m=require('../../dist/assets/lowline/summit-h.json')
require('../../dist/assets/lowline/low-vendor-h.js')
require('../../dist/assets/lowline/low-fabricated-h.js')
require('../sponsor-lowline.js')
const faces=globalThis.BeanLowlinePanels, inch=25.4,rad=Math.PI/180
const v=(x,y,z)=>new T.Vector3(x,y,z),bbox=()=>new T.Box3()
function mesh(b){
 const s=new T.Group()
 if(b.vendor)s.add(LowVendor.make(T,b.vendor,['rail','hex','tube'].includes(b.vendor)?Math.max(...b.size)/inch:null))
 else {
  const raw=Buffer.from(LowFabricated.mesh[LowFabricated.byId[b.id]][0],'base64')
  const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4),3))
  s.add(new T.Mesh(g))
 }
 if(b.rotation)s.quaternion.setFromRotationMatrix(new T.Matrix4().set(...b.rotation[0],0,...b.rotation[1],0,...b.rotation[2],0,0,0,0,1))
 else s.rotation.set(...b.angles.map(x=>x*rad),'ZYX')
 s.updateMatrixWorld(true)
 const bounds=bbox(),q=v(),vertices=[],indices=[]
 let radius=0
 s.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry.attributes.position,offset=vertices.length/2
  if(b.pivot||b.hinge||b.outerPivot){
   const ix=o.geometry.index
   for(let k=0;k<(ix?ix.count:a.count);k++)indices.push(offset+(ix?ix.getX(k):k))
  }
  for(let i=0;i<a.count;i++){
   q.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).multiplyScalar(inch)
   bounds.expandByPoint(q)
   if(b.spin||b.foldRate||b.rack||b.spool)radius=Math.max(radius,Math.hypot(q.x,q.z))
   if(b.pivot||b.hinge||b.outerPivot)vertices.push(q.x,q.z)
  }
 })
 if(radius){bounds.min.x=bounds.min.z=-radius;bounds.max.x=bounds.max.z=radius}
 if(b.screw||b.label.includes('opposed thread screw')){
  const r=Math.hypot(Math.max(-bounds.min.z,bounds.max.z),Math.max(-bounds.min.y,bounds.max.y))
  bounds.min.z=bounds.min.y=-r;bounds.max.z=bounds.max.y=r
 }
 return {b,bounds,vertices,radius,indices}
}
const assets=m.parts.map(mesh)
const gap=(a,b)=>Math.hypot(
 Math.max(0,b.min.x-a.max.x,a.min.x-b.max.x),
 Math.max(0,b.min.y-a.max.y,a.min.y-b.max.y),
 Math.max(0,b.min.z-a.max.z,a.min.z-b.max.z))
function live({b,bounds,vertices,radius},f){
 const [x,y,z]=b.center
 let X=x,Z=z,R=0
 const turn=([u,w],r)=>{
  const a=X-u*inch,d=Z-w*inch
  X=u*inch+a*Math.cos(r)+d*Math.sin(r);Z=w*inch+d*Math.cos(r)-a*Math.sin(r);R+=r
 }
 if(b.pivot)turn(b.pivot,b.pivot[2]*f.arm*rad)
 if(b.outerPivot)turn(b.outerPivot,b.outerPivot[2]*f.arm*rad)
 if(b.hinge)turn(b.hinge,b.face*f.unfold*Math.PI/2)
 X+=(b.face||0)*(f.jaw||0)*inch
 Z+=((b.stage||0)*(f.extension||0)/7+(b.pawl?(f.pawlIn||0):0))*inch
 const box=bounds.clone()
 if(R&&!radius){
  const c=Math.cos(R),s=Math.sin(R)
  let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity
  for(let i=0;i<vertices.length;i+=2){
   const xx=vertices[i]*c+vertices[i+1]*s,zz=vertices[i+1]*c-vertices[i]*s
   x1=Math.min(x1,xx);x2=Math.max(x2,xx);z1=Math.min(z1,zz);z2=Math.max(z2,zz)
  }
  box.min.x=x1;box.max.x=x2;box.min.z=z1;box.max.z=z2
 }
 if(b.gate)box.min.z-=4.45*inch
 if(b.line||b.tape)box.max.z+=(f.extension||0)*inch
 box.xy=[X,Z,R]
 return box.translate(v(X,y,Z))
}
function legacy([shape,size,center,angle,,bumper,motion,stored,delta,spin,id,lift]){
 const [a,w,h]=size.map(q=>q/2),b={id,size,center,role:lift?'climb':'match',...lift}
 const rot=new T.Euler(...angle.map(t=>t*rad),'ZYX'),bounds=bbox(),vertices=[]
 for(const x of [-a,a])for(const y of [-w,w])for(const z of [-h,h]){
  const q=v(x,y,z).applyEuler(rot)
  bounds.expandByPoint(q);vertices.push(q.x,q.z)
 }
 if(motion==='pivot'){
  // Invert the stroke from the recorded endpoints, as in play/models.mjs.
  const [x,,z]=center,c=Math.cos(delta*rad),s=Math.sin(delta*rad),d=2*(1-c)
  const dx=stored[0]*1000-c*x-s*z,dz=stored[2]*1000+s*x-c*z
  b.pivot=[((1-c)*dx+s*dz)/d/inch,((1-c)*dz-s*dx)/d/inch,delta]
 }
 const radius=spin&&spin!=='wheel'?Math.hypot(a,h):0
 if(radius){bounds.min.x=bounds.min.z=-radius;bounds.max.x=bounds.max.z=radius}
 return {b,bounds,vertices,radius}
}
const match=JSON.parse(require('node:zlib').gunzipSync(require('node:fs').readFileSync(
 require('node:path').join(__dirname,'../../dist/play/studies.bin')))).summit.map(legacy)
// Derive the accessory masses from the same meshes used by the live solver.
require('../crystal/stickers.js')
require('../sponsor-panels.js')
const kit=faces.flatMap(panel=>{
 const group=new T.Group()
 BeanPanels.install(T,group,panel,.001)
 return group.children.map(o=>{
  const rec=o.userData.records[0]
  return {id:rec.studyId,center:rec.centerMM,kg:rec.g/1000}
 })
})
const kg=kit.reduce((s,p)=>s+p.kg,0)
const solver=require('./climb.js')
const solve=parts=>solver.run({parts,deployment:m.deployment,fps:120})
const base=solve(m.parts),loaded=solve(m.parts.concat(kit))
const climb=loaded.frames
const deployed=run=>run.frames.find(f=>f.arm>=1).t
assert.equal(deployed(base),deployed(loaded))
assert.ok(loaded.metrics.success&&loaded.metrics.outcome==='hold')
assert.equal(solver.masses(m.parts).m1,solver.masses(m.parts.concat(kit)).m1)
assert.equal(solver.masses(m.parts).m2,solver.masses(m.parts.concat(kit)).m2)
console.log({kg,loadedFrames:climb.length,armSeconds:deployed(loaded),
 highLiftIn:loaded.metrics.liftIn,peakTensionN:loaded.metrics.peakTensionN})
const deploy=Array.from({length:601},(_,i)=>({arm:i/600,unfold:0}))
// Conservative approximation of the swept overlap. Expand the plate into
// horizontal slabs at changes of contour. For a close call, a separating
// projection of both solids on any axis proves a lower bound on clearance.
function bands({outline,from,to}){
 const out=[],levels=[...new Set(outline.map(q=>q[1]))].sort((a,b)=>a-b)
 for(let k=1;k<levels.length;k++){
  for(let z=levels[k-1];z<levels[k];z+=6){
   const end=Math.min(levels[k],z+6),xs=[]
   for(let i=0;i<outline.length;i++){
    const [x,u]=outline[i],[y,w]=outline[(i+1)%outline.length]
    if(Math.max(u,w)<=z||Math.min(u,w)>=end)continue
    for(const h of [z,end])xs.push(x+(y-x)*(h-u)/(w-u))
   }
   out.push(new T.Box3(v(Math.min(...xs),from,z),v(Math.max(...xs),to,end)))
  }
 }
 return out
}
function narrow(shape,other,a){
 let d=gap(shape,other)
 if(d>=12||!a.vertices.length||a.radius)return d
 const [X,Z,R]=other.xy,pts=a.vertices,c=Math.cos(R),s=Math.sin(R)
 for(let j=1;j<24&&d<12;j++){
  const q=Math.cos(Math.PI*j/24),r=Math.sin(Math.PI*j/24)
  const u=c*q-s*r,w=c*r+s*q
  let m=Infinity,M=-Infinity
  for(let i=0;i<pts.length;i+=2){
   const proj=pts[i]*u+pts[i+1]*w
   m=Math.min(m,proj);M=Math.max(M,proj)
  }
  const o=X*q+Z*r
  const lo=Math.min(q*shape.min.x,q*shape.max.x)+r*shape.min.z
  const hi=Math.max(q*shape.min.x,q*shape.max.x)+r*shape.max.z
  d=Math.max(d,o+m-hi,lo-o-M)
 }
 // The bridge cheek is concave. If its full convex hull masks clearance,
 // enclose the transformed triangles individually and test each small box.
 if(d<8&&a.indices?.length){
  if(!other.verts){
   const w=other.verts=new Float64Array(pts.length)
   for(let i=0;i<w.length;i+=2){
    w[i]=X+pts[i]*c+pts[i+1]*s;w[i+1]=Z+pts[i+1]*c-pts[i]*s
   }
  }
  const t=a.indices,p=other.verts
  let minXZ=Infinity
  for(let i=0;i<t.length;i+=3){
   const f=2*t[i],g=2*t[i+1],h=2*t[i+2]
   const dx=Math.max(0,shape.min.x-Math.max(p[f],p[g],p[h]),Math.min(p[f],p[g],p[h])-shape.max.x)
   const dz=Math.max(0,shape.min.z-Math.max(p[f+1],p[g+1],p[h+1]),Math.min(p[f+1],p[g+1],p[h+1])-shape.max.z)
   let bound=dx*dx+dz*dz
   if(bound<64){
    // Include triangle edge normals. A long diagonal across the cheek
    // can easily overlap the plate in X and Z without touching its slope.
    for(const [i0,i1] of [[f,g],[g,h],[h,f]]){
     const a=p[i1+1]-p[i0+1],b=p[i0]-p[i1],L=a*a+b*b
     if(L<1e-10)continue
     const U=a*p[f]+b*p[f+1],V=a*p[g]+b*p[g+1],W=a*p[h]+b*p[h+1]
     const lower=Math.min(a*shape.min.x,a*shape.max.x)+Math.min(b*shape.min.z,b*shape.max.z)
     const upper=Math.max(a*shape.min.x,a*shape.max.x)+Math.max(b*shape.min.z,b*shape.max.z)
     const sep=Math.max(0,lower-Math.max(U,V,W),Math.min(U,V,W)-upper)
     bound=Math.max(bound,sep*sep/L)
    }
   }
   minXZ=Math.min(minXZ,bound)
  }
  const dy=Math.max(0,shape.min.y-other.max.y,other.min.y-shape.max.y)
  d=Math.max(d,Math.sqrt(minXZ+dy*dy))
 }
 return d
}
function screen(face,parts,light){
 const {side,from,to,outline,hardware,holes}=face
 const area=[face.art,face.art2,face.art3,face.art4].filter(Boolean).reduce((s,[,,w,h])=>s+w*h,0)
 // Count each square millimetre once, including on the stepped match face.
 const zones=BeanPanels.spaces(face)
 for(const [i,[x,z,w,h]] of zones.entries())for(const [a,b,W,H] of zones.slice(i+1))
  assert.ok(x+w<=a||a+W<=x||z+h<=b||b+H<=z,'overlapping print fields')
 assert.ok(area>=(light?56000:80000))
 const plate=bbox().setFromPoints(outline.flatMap(([x,z])=>[v(x,from,z),v(x,to,z)]))
 const mount=side<0?'s158':'s183'
 const boxes=hardware.map(h=>bbox().setFromCenterAndSize(v(...h.c),v(...(h.size||[2*h.r,h.len,2*h.r]))))
 const installed=[plate,...boxes],slabs=bands(face)
 const summary={},faults=[]
 let contacts=0
 for(const a of parts){
  const b=a.b,arm=b.pivot||b.outerPivot,raising=b.role==='climb'
  const frames=arm?deploy:raising&&(b.stage||b.face||b.line||b.tape||b.pawl)?climb:deploy.slice(0,1)
  const Y=b.center[1]
  if(side*Y+(side<0?-a.bounds.min.y:a.bounds.max.y)<200)continue
  for(let n=0;n<frames.length;n++){
   const other=live(a,frames[n])
   for(const [i,shape] of installed.entries()){
    let dist=gap(shape,other)
    if(dist<12&&i===0)dist=Math.min(...slabs.map(q=>narrow(q,other,a)))
    else if(dist<12&&i)dist=narrow(shape,other,a)
    if(!i&&holes.length===5){
     const [cx,cz,r]=holes[0]
     const port=r-Math.hypot(Math.max(cx-other.min.x,other.max.x-cx),Math.max(cz-other.min.z,other.max.z-cz))
     dist=Math.max(port,dist)
    }
    if(mount===b.id&&i>0&&hardware[i-1].size?.[1]>60){
     contacts++
     assert.ok(!arm&&!raising)
     assert.ok(dist<0.001)
     assert.ok(Math.abs((side<0?-other.min.y:other.max.y)-224.282)<.001)
     assert.ok(other.min.x<shape.min.x&&other.max.x>shape.max.x&&other.min.z<shape.min.z&&other.max.z>shape.max.z)
     continue
    }
    const kind=(arm?'deployment':raising?'climb':'fixed')+(i?' mount':' panel')
    if(!summary[kind]||dist<summary[kind].dist)summary[kind]={dist,id:b.id,i,n}
    if(dist<4&&faults.length<6)faults.push({id:b.id,i,dist,n})
   }
  }
 }
 console.log(light?'Match':'Summit H',side,summary,faults)
 assert.equal(contacts,8)
 assert.equal(holes.length,5)
 if(faults.length)process.exitCode=1
}
// Nominal pre-weld stock mass and service-load estimate. Density kg/mm³.
// A 3 g chassis acceleration is a sizing assumption, not a side-hit rating.
function support(face){
 const {outline,from,to,holes,hardware}=face
 const area=Math.abs(outline.reduce((s,[x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length]
  return s+x*v-u*z
 },0))/2-holes.reduce((s,[,,r])=>s+Math.PI*r*r,0)
 let kg=area*(to-from)*1.20e-6
 for(const {size,r,bore=0,len} of hardware){
  const volume=size?size[0]*size[1]*size[2]:Math.PI*(r*r-bore*bore)*len
  kg+=volume*(size||bore&&len>2?2.70e-6:7.85e-6)
 }
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,[a,b].join(' != '))
 const seat=Math.min(Math.abs(from),Math.abs(to))
 for(const i of [0,13]){
  const strap=hardware[i+4],[x,y,z]=strap.c
  for(const wall of hardware.slice(i,i+4)){
   near(Math.abs(wall.c[1])+wall.size[1]/2,Math.abs(y)-strap.size[1]/2)
   assert.ok(Math.abs(wall.c[0]-x)+wall.size[0]/2<strap.size[0]/2)
   assert.ok(Math.abs(wall.c[2]-z)+wall.size[2]/2<strap.size[2]/2)
  }
  for(const k of [i+5,i+9]){
   const [boss,washer,bolt,head]=hardware.slice(k,k+4)
   assert.ok(Math.abs(boss.c[2]-z)+boss.r<strap.size[2]/2&&boss.r<strap.size[0]/2)
   assert.ok(Math.abs(boss.c[0]-x)+boss.r<strap.size[0]/2)
   const [, ,clear]=holes.find(([u,v])=>u===boss.c[0]&&v===boss.c[2])
   assert.ok(clear>bolt.r&&clear<washer.r&&bolt.r<washer.bore&&head.r>washer.bore)
   for(const row of [boss,washer,bolt,head]){
    near(row.c[0],boss.c[0]);near(row.c[2],boss.c[2])
   }
   near(Math.abs(boss.c[1])-boss.len/2,Math.abs(y)+strap.size[1]/2)
   near(Math.abs(boss.c[1])+boss.len/2,seat)
   near(Math.abs(washer.c[1])-washer.len/2,seat+to-from)
   near(Math.abs(washer.c[1])+washer.len/2,Math.abs(head.c[1])-head.len/2)
   near(Math.abs(bolt.c[1])+bolt.len/2,Math.abs(head.c[1])-head.len/2)
   const depth=seat-Math.abs(bolt.c[1])+bolt.len/2
   assert.ok(depth>1.5*bolt.r*2&&depth<boss.len-1)
  }
 }
 if(face.printPlan==='legacy')return {kg}
 // Illustrative root stress under transverse 3 g. Assume 60% of bending
 // reaches one post through two 12 mm vertical seams, throat 0.9 mm.
 // Does not resolve rail-wall distortion, heat effects or joint fatigue.
 const parts=kit.filter(p=>Math.sign(p.center[1])===face.side)
 const [x,y,z]=[0,1,2].map(axis=>parts.reduce((s,p)=>s+p.kg*p.center[axis],0)/kg)
 const roots=[0,13].map(i=>.5*(hardware[i].c[0]+hardware[i+2].c[0]))
 const share=(x-roots[0])/(roots[1]-roots[0])
 assert.ok(Math.max(share,1-share)<.6)
 assert.ok(roots[1]-roots[0]>=.45*344)
 const lever=Math.hypot(Math.abs(y)-224.282,z-205.232)
 const M=kg*3*9.81*.60*lever,postZ=(12.7**4-10.16**4)/(6*12.7),weldZ=2*.90*12**2/6
 return {kg,lever,postBendingMPa:M/postZ,weldBendingMPa:M/weldZ}
}
const left=support(faces[0]),right=support(faces[1])
assert.ok(Math.abs(kg-left.kg-right.kg)<.0001)
const revisedLb=m.massBudget.dryLb+(left.kg+right.kg)/.45359237
console.log('per side',left,'both installed, before weld filler and vinyl',revisedLb,'lb')
assert.ok(revisedLb<m.massBudget.limitLb)
for(const face of BeanLowlineMatchPanels){support(face);screen(face,match,true)}
for(const face of faces)screen(face,assets,false)
