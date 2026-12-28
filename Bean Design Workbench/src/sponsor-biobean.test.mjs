// Workbench display retrofit. Millimetres, z up. Tests the installed mesh,
// not an updated STEP or material rating. Run node --test src/sponsor-biobean.test.mjs.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import './sponsor-biobean.js'

const raw=readFileSync(new URL('../dist/play/biobean6.7.bin',import.meta.url))
const model=JSON.parse(raw[0]===31?gunzipSync(raw):raw),eps=.011
const near=(a,b)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const range=a=>[Math.min(...a),Math.max(...a)]
const radial=(p,q,i,j)=>Math.hypot(p[i]-q[i],p[j]-q[j])
const service=new Map(model.service.groups.flatMap(g=>g.ids.map(id=>[id,g])))
const bodies=model.parts.map(([id,name,,mesh,,,link,spin,m])=>{
 const v=model.mesh[mesh][0],ax=model.axes[spin],tool=service.get(id)
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 const face=name==='Barn shield removable face',pts=[]
 const yaw=name.match(/^(Front|Rear) ([RL]) .*MK5n[AB] (steering fork|wheel and tread)$/)
 const pivot=yaw&&[yaw[1]==='Front'?288.925:-288.925,yaw[2]==='L'?288.925:-288.925,50.8]
 let r=0,roll=0
 for(let i=0;i<v.length;i+=3){
  const p=[0,4,8].map(j=>(v[i]*m[j]+v[i+1]*m[j+1]+v[i+2]*m[j+2])/100+m[j+3])
  for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}
  if(face)pts.push(p)
  if(id==='6260')r=Math.max(r,Math.hypot(p[0]+24,p[2]-372))
  if(yaw){
   const dx=ax?radial(p,pivot,0,2):p[0]-pivot[0]
   r=Math.max(r,Math.hypot(dx,p[1]-pivot[1]))
  }else if(ax)roll=Math.max(roll,radial(p,ax[0],ax[1]==='x'?1:0,2))
  else if(tool?.axis==='z')r=Math.max(r,radial(p,tool.pivot,0,1))
 }
 // Full rotations about each active shaft. Bounding a circle conservatively
 // includes the off-axis vertices at every intermediate rotation.
 if(yaw||tool?.axis==='z'){
  const q=yaw?pivot:tool.pivot
  for(const j of [0,1]){lo[j]=q[j]-r;hi[j]=q[j]+r}
  lo[2]=-Infinity;hi[2]=Infinity
 }else if(ax)for(const j of [ax[1]==='x'?1:0,2]){
  lo[j]=ax[0][j]-roll;hi[j]=ax[0][j]+roll
 }
 if(tool){ // the pack rotates around y, keepers rotate about z
  lo[0]=lo[2]=-Infinity;hi[0]=hi[2]=Infinity
  assert.ok(tool.frames.every(f=>!f[2]))
 }
 return {id,name,lo,hi,link,mesh,pts,r}
})
const area=poly=>Math.abs(poly.reduce((s,[x,z],i)=>{
 const [u,v]=poly[(i+1)%poly.length]
 return s+x*v-z*u
},0))/2
// Clip actual coplanar face triangles to each adhesive footprint, keeping
// the center opening, edge scallops and holes out of the contact area.
function footprint(face,[x0,x1,z0,z1],side){
 const idx=model.mesh[face.mesh][1]
 let total=0
 for(let i=0;i<idx.length;i+=3){
  let p=idx.slice(i,i+3).map(k=>face.pts[k])
  if(!p.every(q=>Math.abs(side*q[1]-355)<eps))continue
  p=p.map(([x,,z])=>[x,z])
  for(const [j,sign,limit] of [[0,1,x0],[0,-1,x1],[1,1,z0],[1,-1,z1]]){
   const out=[]
   for(let k=0;k<p.length;k++){
    const a=p[k],b=p[(k+1)%p.length],u=sign*(a[j]-limit),v=sign*(b[j]-limit)
    if(u>=0)out.push(a)
    if((u>=0)!==(v>=0))out.push(a.map((c,h)=>c+(b[h]-c)*u/(u-v)))
   }
   p=out
  }
  total+=area(p)
 }
 return total
}
function gap(a,b,x,y){return Math.max(0,x-b,a-y)}
for(const panel of globalThis.BeanBioPanels)test('BioBean truck '+panel.link+' sponsor panel seats and travel',()=>{
 const {side,mountId,link,outline,hardware}=panel
 const [inner,outer]=range([panel.from*side,panel.to*side])
 const [x0,x1]=range(outline.map(p=>p[0])),[z0,z1]=range(outline.map(p=>p[1]))
 const mount=bodies.find(t=>t.id===mountId)
 assert.equal(mount.link,link)
 assert.equal(mount.name,'Barn shield removable face')
 near(outer-inner,25.4/16)
 near(355+4*.25+2*.22*25.4+25.4/16,inner)
 const [[cx,cz,radius]]=panel.holes
 const R=radius*Math.cos(Math.PI/128) // least inscribed radius of rendered port
 const stacks=[],materials={Polycarbonate:(outer-inner)*(area(outline)-Math.PI*radius**2)}
 let areaBond=0,usable=0
 // The new skins are inside the mounted drive motors on both faces.
 const endBody=bodies.find(t=>t.id===(side>0?'6260':'4205'))
 assert.ok(outer<Math.max(side*endBody.hi[1],side*endBody.lo[1]))
 function clearRectangle(l,r,u,v){
  // The silhouette is convex and counter-clockwise.
  for(const x of [l,r])for(const z of [u,v])for(let k=0;k<outline.length;k++){
   const [a,b]=outline[k],[c,d]=outline[(k+1)%outline.length]
   assert.ok((x-a)*(d-b)<(z-b)*(c-a),'outside sheet '+[x,z])
  }
  assert.ok(Math.hypot(gap(l,r,cx,cx),gap(u,v,cz,cz))>radius,'port intrusion')
 }
 for(const [x,z,w,h] of [panel.art,panel.art2,panel.art3,panel.art4]){
  clearRectangle(x,x+w,z,z+h)
  usable+=w*h
 }
 assert.ok(usable>=110000)
 for(const part of hardware){
  const {c:[x,y,z],size:[w,t,h],label,material}=part
  const bounds=[x-w/2,x+w/2,z-h/2,z+h/2],back=side*y-t/2
  clearRectangle(...bounds)
  assert.ok(back>=355-eps&&back+t<=inner+eps)
  if(label==='Land bond'){
   near(back,355)
   const contact=footprint(mount,bounds,side)
   near(contact,w*h)
   areaBond+=contact
  }
  if(label==='Skin bond')near(back+t,inner)
  materials[material]=(materials[material]||0)+w*t*h
  stacks.push([...bounds,back])
 }
 assert.equal(hardware.filter(p=>p.label==='Land bond').length,9)
 assert.equal(hardware.filter(p=>p.label==='Skin bond').length,4)
 // Every bond film gets its complete bearing area on both faces.
 for(const {c:[x,y,z],size:[w,t,h],material} of hardware){
  if(material!=='Bond film')continue
  for(const sign of [-1,1]){
   const plane=side*y+sign*t/2
   if(Math.abs(plane-inner)<eps||Math.abs(plane-355)<eps)continue
   const contacts=hardware.filter(({c:[a,b,c],size:[u,v,k]})=>
    Math.abs(side*b-sign*v/2-plane)<eps&&Math.abs(a-x)+w/2<=u/2+eps&&Math.abs(c-z)+h/2<=k/2+eps)
   assert.equal(contacts.length,1,'bond support '+[x,y,z,sign])
  }
 }
 const stops=bodies.filter(t=>t.link===link&&t.name==='Barn shield standoff')
 const screws=bodies.filter(t=>t.link===link&&t.name==='Barn shield screw')
 assert.equal(stops.length,5)
 assert.equal(screws.length,5)
 for(const post of stops){
  near(Math.max(side*post.hi[1],side*post.lo[1]),354)
  assert.ok(screws.some(b=>[0,2].every(i=>b.lo[i]<post.lo[i]+5.35&&b.hi[i]>post.lo[i]+5.35)))
 }
 // Sweep in the translating truck frame. For each angular interval bound
 // both displacement extrema, including sin(theta)=1 at the turning point.
 const margins={}
 const check=(label,d,id)=>{
  assert.ok(d>0,label+' intersects '+id)
  if(!margins[label]||d<margins[label].mm)margins[label]={mm:d,id}
 }
 const plates=[...stacks,[x0,x1,z0,z1,inner]]
 const L=218,end=Math.acos(1-258/L)
 for(const part of bodies){
  const {id,lo,hi,name}=part
  let ymax=Math.max(side*lo[1],side*hi[1])
  const same=part.link===link
  if(part.link.startsWith('Truck')&&!same)continue
  if(part.link.startsWith('Link')){
   // Relative lateral coordinate is P+(y-P)cos(t)+(z-Q-L)sin(t).
   // sin(t)>=0. Bound a cos(t)+b sin(t) by hypot(a,b), clipping the
   // unhelpful sign of b to zero on this half-turn.
   const [P,Q]=part.link[4]==='0'?[267,240]:[294,194]
   const s=part.link.endsWith('L')?1:-1
   const delta=Math.max(Math.abs(s*lo[1]-P),Math.abs(s*hi[1]-P))
   const upper=P+Math.hypot(delta,Math.max(0,hi[2]-Q-L))
   const lower=P-Math.hypot(delta,Math.min(0,lo[2]-Q-L))
   check('arms',355-(side===s?upper:-lower),id)
   continue
  }
  if(!same&&part.link!=='Base'){
   // Lift and pitch rotate about y. Dogs move vertically. The tread
   // mechanism translates with its truck and cannot come closer.
   check(part.link==='Lift'||part.link==='Pitch'?part.link:'locks',355-ymax,id)
   continue
  }
  const intervals=same||ymax<330?1:240
  for(let k=0;k<intervals;k++){
   const a=k*end/intervals,b=(k+1)*end/intervals
   const dy=same?0:L*Math.min(Math.sin(a),Math.sin(b))
   const rangeLow=same?0:L*(1-Math.cos(a)),rangeHigh=same?0:L*(1-Math.cos(b))
   for(const [l,r,u,v,y] of plates){
    if(y<=355+eps&&id===mountId)continue
    // Fixed X60 escapes the moving sheet through its clearance port.
    // First bound the full projection while axially engaged. Once out,
    // separation on y alone remains positive even as z drops by 258 mm.
    if(id==='6260'&&side>0&&y===inner){
     assert.deepEqual([cx,cz],[-24,372])
     check('X60 port',Math.hypot(Math.max(0,y+dy-ymax),Math.max(0,R-part.r-rangeHigh)),id)
     continue
    }
    const d=Math.hypot(gap(l,r,lo[0],hi[0]),Math.max(0,y+dy-ymax),gap(u,v,lo[2]+rangeLow,hi[2]+rangeHigh))
    const label=!same?'chassis':id===mountId?'bond gap':name.startsWith('Barn shield')?'cassette':y===inner?'sheet to drive':'support to drive'
    check(label,d,id)
   }
  }
 }
 const tool=model.service.groups.find(g=>g.pin).pin
 if(side<0){
  const [x,,z]=tool.center,grip=Math.max(...tool.segments.map(s=>s[2]))
  check('service pin',R-Math.hypot(x-cx,z-cz)-grip,'shop')
  for(const [l,r,u,v] of stacks)check('service pin',Math.hypot(gap(l,r,x,x),gap(u,v,z,z))-grip,'shop')
 }
 const treads=bodies.filter(p=>p.link===link&&p.name==='Barn traction loop')
 assert.equal(treads.length,2)
 check('above tread',z0-Math.min(...treads.map(b=>b.lo[2])),'tread')
 console.log(link,'contact mm2',areaBond.toFixed(1),'usable mm2',usable,'materials mm3',materials,
  Object.fromEntries(Object.entries(margins).map(([n,t])=>[n,[+t.mm.toFixed(3),t.id]])))
 assert.ok(margins.arms.mm>35&&margins[side<0?'service pin':'X60 port'].mm>=10)
 assert.ok(margins['sheet to drive'].mm>10&&margins['support to drive'].mm>5)
 assert.ok(margins.chassis.mm>10&&margins['above tread'].mm>15)
 // Fixed mount stack is intentionally seated. The guards and supports
 // additionally tolerate 3 mm of relative displacement toward moving
 // parts. This is a swept perturbation, not a prediction of flex.
 for(const [label,{mm}] of Object.entries(margins)){
  if(label!=='cassette'&&label!=='bond gap')assert.ok(mm-3>0,label)
 }
})
