// Sweep supplied faceted geometry. Units in inches. Tests transverse surface
// crossings. Enclosed bodies, coincident surfaces, loaded deflection and
// motion between samples require separate CAD review.
const m=JSON.parse(require('node:zlib').gunzipSync(require('node:fs').readFileSync('model.json.gz'))),{pose}=require('./motion.js')

function part(p,i) {
 const [v,t]=m.mesh[m.parts[i].mesh],a=p.angle
 const [u,w,q]=a.map(Math.cos),[r,s,tz]=a.map(Math.sin)
 const b=[1e4,1e4,1e4,-1e4,-1e4,-1e4],vec=[]
 for(let j=0;j<v.length;j+=3){
  let x=v[j]*p.scale,y=v[j+1],z=v[j+2],x1=q*x-tz*y,y1=tz*x+q*y,z2=w*z-s*x1
  const pt=[p.pos[0]+(w*x1+s*z)*.001,p.pos[1]+(u*y1-r*z2)*.001,p.pos[2]+(r*y1+u*z2)*.001]
  for(let k=0;k<3;k++){b[k]=Math.min(b[k],pt[k]);b[k+3]=Math.max(b[k+3],pt[k])}
  vec.push(pt)
 }
 return {b,vec,t,id:m.parts[i].id,i,pos:p.pos}
}
// Reject provably clear chain pairs before the expensive edge tests.
// A leaf can reach only the hub, while pins and bushes are bounded by
// cylinders about Y. Project the actual sprocket triangles into XZ.
function clearsSprocket(link,gear){
 if(!gear.id.endsWith('.sprocket'))return false
 const [x,,z]=link.pos,[gx,gy,gz]=gear.pos
 if(m.parts[link.i].plate){
  const axial=Math.max(link.b[1]-gy,gy-link.b[4])
  const key=axial.toFixed(6)
  gear.hubs??=new Map()
  if(!gear.hubs.has(key)){
   let outer=0
   for(let i=0;i<gear.t.length;i+=3){
    const a=gear.vec[gear.t[i]],b=gear.vec[gear.t[i+1]],c=gear.vec[gear.t[i+2]]
    if(Math.max(Math.abs(a[1]-gy),Math.abs(b[1]-gy),Math.abs(c[1]-gy))<axial-.000002)continue
    for(const v of [a,b,c])outer=Math.max(outer,Math.hypot(v[0]-gx,v[2]-gz))
   }
   gear.hubs.set(key,outer)
  }
  const dx=x-gx,dz=z-gz,limit=gear.hubs.get(key)*Math.hypot(dx,dz)
  return link.vec.every(v=>(v[0]-gx)*dx+(v[2]-gz)*dz>limit)
 }
 let r=0
 for(const v of link.vec)r=Math.max(r,Math.hypot(v[0]-x,v[2]-z))
 for(let i=0;i<gear.t.length;i+=3){
  const a=gear.vec[gear.t[i]],b=gear.vec[gear.t[i+1]],c=gear.vec[gear.t[i+2]]
  if(Math.min(a[0],b[0],c[0])>x+r||Math.max(a[0],b[0],c[0])<x-r||
     Math.min(a[2],b[2],c[2])>z+r||Math.max(a[2],b[2],c[2])<z-r)continue
  // An edge normal or a ray to a vertex can separate a disc and triangle.
  let clear=false
  for(let j=0;j<3&&!clear;j++){
   const u=j===0?a:j===1?b:c,v=j===0?b:j===1?c:a,w=j===0?c:j===1?a:b
   const dx=u[0]-x,dz=u[2]-z,nx=u[2]-v[2],nz=v[0]-u[0],d=dx*nx+dz*nz
   if(Math.min(Math.abs(d),Math.sign(d)*((w[0]-x)*nx+(w[2]-z)*nz))>r*Math.hypot(nx,nz))clear=true
   else if(Math.min(dx*dx+dz*dz,(v[0]-x)*dx+(v[2]-z)*dz,(w[0]-x)*dx+(w[2]-z)*dz)>r*Math.hypot(dx,dz))clear=true
  }
  if(!clear)return false
 }
 return true
}
const gap=(a,b)=>Math.min(a[3]-b[0],b[3]-a[0],a[4]-b[1],b[4]-a[1],a[5]-b[2],b[5]-a[2])
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const mins=(p,q,r,f)=>[f(p[0],q[0],r[0]),f(p[1],q[1],r[1]),f(p[2],q[2],r[2])]
function prep(a){
 if(a.planes)return
 a.planes=[];a.edges=[]
 for(let j=0;j<a.t.length;j+=3){
  let i=a.t[j],k=a.t[j+1],l=a.t[j+2];
  const p=a.vec[i],q=a.vec[k],r=a.vec[l]
  const e1=sub(q,p),e2=sub(r,p),n=cross(e1,e2)
  a.planes.push({b:[...mins(p,q,r,Math.min),...mins(p,q,r,Math.max)],p,n,s:dot(n,p),e1,e2})
  for(const [u,v] of [[i,k],[k,l],[l,i]])if(u<v){
   const x=a.vec[u],y=a.vec[v]
   a.edges.push({x,y,b:[...mins(x,y,y,Math.min),...mins(x,y,y,Math.max)]})
  }
 }
}
// A toothed pulley can have thousands of faces inside its bearing's box.
// Index the faces once and descend only into nodes touched by this edge.
function faceTree(faces){
 const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
 for(const f of faces)for(let i=0;i<3;i++){
  b[i]=Math.min(b[i],f.b[i]);b[i+3]=Math.max(b[i+3],f.b[i+3])
 }
 if(faces.length<=12)return {b,faces}
 const extent=[0,1,2].map(i=>b[i+3]-b[i]),k=extent.indexOf(Math.max(...extent))
 faces.sort((f,g)=>f.b[k]+f.b[k+3]-g.b[k]-g.b[k+3])
 const j=faces.length>>1
 return {b,left:faceTree(faces.slice(0,j)),right:faceTree(faces.slice(j))}
}
function hit(a,b){
 b.tree??=faceTree(b.planes.slice())
 for(const e of a.edges){
  if(gap(e.b,b.b)<0)continue
  const crossing=intersect(e,b.tree)
  if(crossing)return crossing
 }
}
function intersect(e,node){
 if(gap(e.b,node.b)<0)return
 if(!node.faces)return intersect(e,node.left)||intersect(e,node.right)
 for(const t of node.faces){
   if(gap(e.b,t.b)<0)continue
   const u=dot(e.x,t.n)-t.s,v=dot(e.y,t.n)-t.s
   if(u*v>=0||Math.min(Math.abs(u),Math.abs(v))<1e-10)continue
   const f=u/(u-v),h=sub(e.x,t.p),d=sub(e.y,e.x)
   const j=[h[0]+d[0]*f,h[1]+d[1]*f,h[2]+d[2]*f]
   const l=dot(cross(j,t.e2),t.n),r=dot(cross(t.e1,j),t.n),m=dot(t.n,t.n)
   if(Math.min(l,r,m-l-r)>m*1e-7)return j.map((x,i)=>+(x+t.p[i]).toFixed(3))
 }
}
// Independent orders in the fuel bench. In the hopper-first cycle the
// ram sweeps with the arm deployed and reopens before the arm rotates.
// A partially raised collector still requires the normal wall interlock.
function ramSweep(){
 const {placement}=require('./motion.js')
 const arm=[],wall=[],anchors=[],nearby=[]
 for(const [i,p] of m.parts.entries()){
  if(p.motion==='arm'||p.fourbar||p.shoe)arm.push(i)
  if(p.anchor||/^(?:net_anchor|front_rail|[lr]_anchor_tab)$/.test(p.id))anchors.push(i)
  else if(p.group==='Hopper'&&p.slide)wall.push(i)
  else if(p.edge||p.pos[2]+p.size[2]/2>19.5)nearby.push(i)
 }
 let poses=0
 const clashes=new Map()
 function check(fold,wallX){
  const place=placement(m,{fold,wall:wallX})
  const build=i=>part(place(m.parts[i]),i)
  const intake=arm.map(build).filter(a=>a.b[5]>8)
  const rails=anchors.map(build)
  const carriage=wall.map(build)
  const compare=(aa,bb)=>{
   for(const a of aa)for(const b of bb){
    if(a.i===b.i||gap(a.b,b.b)<.001)continue
    const id=[a.id,b.id].sort().join(' / ')
    if(clashes.has(id))continue
    prep(a);prep(b)
    const at=hit(a,b)||hit(b,a)
    if(at)clashes.set(id,{fold,wall:wallX,at})
   }
  }
  compare(intake,carriage)
  compare(rails,rails.concat(carriage,intake,nearby.map(build)))
  poses++
 }
 for(let fold=0;fold<=108;fold+=.5)check(fold,24.94)
 for(let i=0;i<=116;i++)for(const fold of [0,108])check(fold,24.94-i/10)
 console.log(poses,'independent ram poses,',arm.length,'collector parts,',anchors.length,'net support parts,',clashes.size,'unexpected face crossings')
 for(const [id,c] of clashes)console.log(id,c)
 if(clashes.size)process.exitCode=1
}
if(process.argv.includes('--ram'))return ramSweep()
const rest=pose(m,{}).map(part)
const classOf=p=>p.fourbar?'coupler':p.shoe?'shoe':p.motion==='chain'?'chain':p.spin==='fold'||p.spin==='foldMotor'||p.spin==='trim'?p.spin:p.motion==='arm'||p.motion==='hood'||p.motion==='pinion'?p.motion:p.motion==='warp'||p.motion==='net'?'net':p.slide?'wall'+p.slide:null
const groups=m.parts.map(classOf),tracked=groups.flatMap((g,i)=>g?[i]:[])
const conflicts=new Map(),ext={},saved=new Map()
let poses=0
const max=(key,d,q,p)=>{if(!ext[key]||d>ext[key][0])ext[key]=[+d.toFixed(6),q,p.id]}
function run(fold,pitch,crown){
 poses++
 const q={fold,pitch,crown},r=pose(m,q)
 const parts=rest.slice();
 for(const i of tracked)parts[i]=part(r[i],i)
 for(const p of parts)if(m.parts[p.i].group!=='Bumpers'){
  max(crown?'Loaded Z':pitch?'Hood raised Z':'Trench Z',p.b[5],q,p)
  max('plusX',p.b[3]-13.5,q,p)
  max('minusX',-p.b[0]-13.5,q,p)
  max('Y',Math.max(-p.b[1],p.b[4])-14,q,p)
  if(fold===108)max('stowed',Math.max(-p.b[0]-13.5,p.b[3]-13.5,-p.b[1]-14,p.b[4]-14),q,p)
 }
 for(const i of tracked){
  const a=parts[i]
  for(const b of parts){
   if(groups[b.i]===groups[i]||groups[b.i]&&b.i<i)continue
   if(gap(a.b,b.b)<.001)continue
   const id=a.id+' '+b.id
   if(conflicts.has(id))continue
   const idPose=id+' '+[i,b.i].map(j=>{
    const g=groups[j]
    return !g?'':g==='hood'||g==='pinion'||g==='trim'?pitch:g==='net'?[fold,crown]:fold
   }).join(':')
   if(saved.has(idPose))continue
   saved.set(idPose,true)
   if((groups[i]==='chain'&&clearsSprocket(a,b))||(groups[b.i]==='chain'&&clearsSprocket(b,a)))continue
   prep(a);prep(b)
   const at=hit(a,b)||hit(b,a)
   if(at)conflicts.set(id,[q,at])
  }
 }
}
// Exact tangent of the nominal round urethane profile against the moving
// cheek's projected boundary, including its reliefs and through holes.
function stopGaps(side){
 const disk=i=>m.parts.find(p=>p.id===side+'.stop'+i)
 const ix=m.parts.findIndex(p=>p.id===side+'_cheek')
 const cheek=rest[ix],edges=[]
 for(let j=0;j<cheek.t.length;j+=3){
  const pts=cheek.t.slice(j,j+3).map(k=>cheek.vec[k])
  const cap=pts.filter(v=>Math.abs(v[1]-cheek.b[4])<1e-7)
  if(cap.length===2)edges.push(cap)
 }
 for(let i=0;i<=1;i++){
  let stop=disk(i),min=Infinity,at,entry
  for(let j=0;j<=1080;j++){
   const angle=-j*Math.PI/1800,x=stop.pos[0]-12,z=stop.pos[2]-9
   const u=12+x*Math.cos(angle)-z*Math.sin(angle),v=9+x*Math.sin(angle)+z*Math.cos(angle)
   let g=Infinity
   for(const [[X,,Z],[U,,V]] of edges){
    const dx=U-X,dz=V-Z,f=Math.min(1,Math.max(0,((u-X)*dx+(v-Z)*dz)/(dx*dx+dz*dz)))
    g=Math.min(g,Math.hypot(u-X-f*dx,v-Z-f*dz)-stop.size[0]/2)
   }
   if(j===(i?1080:0))entry=g
   if(g<min){min=g;at=j*.1}
  }
  const overlap=Math.min(cheek.b[4],stop.pos[1]+stop.size[1]/2)-Math.max(cheek.b[1],stop.pos[1]-stop.size[1]/2)
  console.log(stop.id+' axial engagement '+overlap.toFixed(4)+' in, target gap '+entry.toFixed(5)+' in, smallest edge gap '+min.toFixed(5)+' in at '+at.toFixed(1)+' deg')
 }
}
const step=+(process.argv[2]||.5)
if(!(step>0&&step<=10))throw Error('Use a positive increment up to 10 degrees')
for(let i=0;i<108;i+=step)run(i,0,0)
run(108,0,0)
for(let i=step/2;i<10;i+=step/2)run(0,i,0)
run(0,10,0)
run(108,10,0)
for(const height of [1,2,3,4,5,6,6.55])run(0,0,height)
console.log('DUMPER F3   /   Moving interface screen    /    inch units')
console.log(m.parts.length+' bodies   /   '+poses+' poses   /   source model.json.gz + motion.js')
console.log('Fold 0 to 108 by '+step+' degrees with wall following profile. Hood 0 to 10 by '+(step/2)+' degrees at full deployment plus folded endpoint. Shaped net crown offsets 1 to 6.55 at full deployment.')
console.log('Overall maxima excluding bumpers. X and Y values are projection outside the 27 x 28 frame. Stowed checks all four sides.')
for(const [key,[v,q,id]] of Object.entries(ext))console.log(key+'    '+v.toFixed(4)+'    '+id+'    fold '+q.fold+'    pitch '+q.pitch+'    crown '+q.crown)
console.log('\nStop contact from 1,081 poses per cheek. Negative values denote nominal compression.')
for(let s of ['l','r'])stopGaps(s)
const joints=[],contacts=[],others=[]
for(const [k,[q,pt]] of conflicts){
 const item=k+'  '+[q.fold,q.pitch,q.crown].join('/')+'  ('+pt.join(', ')+')'
 if(/\.root\.stub [lr]_(x60\.cap0|reducer)$|\.output\.sprocket [lr]\.pin\d+$/.test(k))joints.push(item)
 else if(/_cheek [lr]\.stop[01]$/.test(k)&&(q.fold===0||q.fold===108))contacts.push(item)
 else others.push(item)
}
console.log('\nMesh surface crossings. Each line gives the first sampled fold/pitch/crown and one crossing point.')
console.log(others.length+' crossings requiring review outside the named shaft, chain and endpoint contacts.')
for(const s of others)console.log(s)
console.log(contacts.length+' urethane endpoint intersections.')
for(const s of contacts)console.log(s)
console.log(joints.length+' nominal shaft or chain interfaces. These need production bore details and drive-tooth fit checks.')
for(const s of joints)console.log(s)
console.log('\nScope includes fold, sliding stages, net, hood and trim pinions. Triangle edges tested against other surfaces after a 0.001 inch broad-phase cutoff. Excludes pairs sharing a motion, static pairs, independent shaft spin, containment without surface crossing, coincident faces, all intermediate motion, floor impacts, payload and elastic distortion. This is a partial geometric screen.')
