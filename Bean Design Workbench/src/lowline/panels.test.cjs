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
 const bounds=bbox(),q=v(),vertices=[]
 let radius=0
 s.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry.attributes.position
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
 return {b,bounds,vertices,radius}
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
const climb=require('./climb.js').run({parts:m.parts,deployment:m.deployment,fps:120}).frames
const deploy=Array.from({length:601},(_,i)=>({arm:i/600,unfold:0}))
function screen(face,parts,light){
 const {side,from,to,outline,hardware,holes}=face
 const plate=bbox().setFromPoints(outline.flatMap(([x,z])=>[v(x,from,z),v(x,to,z)]))
 const mount=side<0?'s158':'s183'
 const boxes=hardware.map(h=>bbox().setFromCenterAndSize(v(...h.c),v(...(h.size||[2*h.r,h.len,2*h.r]))))
 const installed=[plate,...boxes]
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
    if(!i&&b.vendor==='X44'&&holes.length===5){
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
 assert.equal(holes.length,light?4:5)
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
   const [, ,clear]=holes.find(([u,v])=>u===x&&v===boss.c[2])
   assert.ok(clear>bolt.r&&clear<washer.r&&bolt.r<washer.bore&&head.r>washer.bore)
   for(const row of [boss,washer,bolt,head]){
    near(row.c[0],x);near(row.c[2],boss.c[2])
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
 // Put the entire cover inertia onto one root, with a 130 mm arm in
 // vertical/lateral section. Two 10 mm seams, 0.7 mm effective throat.
 // Does not resolve rail-wall distortion, heat effects or joint fatigue.
 const M=kg*3*9.81*130,postZ=(12.7**4-10.16**4)/(6*12.7),weldZ=2*.70*10**2/6
 return {kg,postBendingMPa:M/postZ,weldBendingMPa:M/weldZ}
}
const left=support(faces[0]),right=support(faces[1])
const revisedLb=m.massBudget.dryLb+(left.kg+right.kg)/.45359237
console.log('per side',left,'both installed, before weld filler and vinyl',revisedLb,'lb')
assert.ok(revisedLb<m.massBudget.limitLb)
for(const face of BeanLowlineMatchPanels){support(face);screen(face,match,true)}
for(const face of faces)screen(face,assets,false)
