'use strict'
// Run node Library/kicker-check.cjs [increment in degrees] from src/dumper-f3.
// The existing sweep measures inter-group pairs. Add a local arm-only pass
// over the rebuilt geometry, because ordinary sweeps assume a rigid arm.
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const m=JSON.parse(zlib.gunzipSync(fs.readFileSync('model.json.gz')))
if(process.env.REBUILD){
 m.parts=m.parts.filter(p=>!(/\.kick\.|^kicker\./.test(p.id)&&!/^kicker\.plug/.test(p.id)))
 m.drives.find(d=>d.function==='Pickup').bodies=['pickup','r_x60','l_x60']
}
if(!m.parts.some(p=>p.id==='kicker.low'))require('./kicker.cjs')(m)
const ids=new Map(m.parts.map(p=>[p.id,p]))
assert.equal(ids.size,m.parts.length)
const changed=p=>(p.motion==='arm'||p.fourbar)&&/^([rl](_cheek|_stub2|\.kick\.|\.pickup\.plug|\.nose\.stub)|kicker|pickup)/.test(p.id)
const drive=require('../motion.js')
const [P,J,L,H,Q]=require('./kicker.json').layout
const project=([x,z],[u,v],a)=>[u+Math.cos(a)*(x-u)-Math.sin(a)*(z-v),v+Math.sin(a)*(x-u)+Math.cos(a)*(z-v)]
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
let maxErr=0,minGap=Infinity,minLever=Infinity,minBumper=Infinity
for(let i=0;i<=1080;i++){
  const a=i*Math.PI/1800,{toe,rod}=drive.linkage(a)
  const A=[12.64,7.64988],B=[18.422211725197315,8.181933017377496],C=[12,9]
  const l=project(L,Q,toe),b=project(project(B,Q,toe),C,a),q=project(Q,C,a),lw=project(l,C,a)
  minGap=Math.min(minGap,dist(P,l)-1.5625)
  minBumper=Math.min(minBumper,Math.hypot(lw[0]-16.875,Math.max(0,lw[1]-6.55))-.5625)
  minLever=Math.min(minLever,Math.abs((b[0]-q[0])*(b[1]-A[1])-(b[1]-q[1])*(b[0]-A[0]))/dist(A,b))
  maxErr=Math.max(maxErr,dist(b,project(B,A,rod)),Math.abs(dist(Q,l)-dist(Q,L)))
}
for(const [u,v,teeth] of [[H,J,70],[Q,J,61],[L,Q,49]])assert.ok(Math.abs(dist(u,v)*50.8+75-5*teeth)<1e-6)
assert.ok(maxErr<1e-7&&minGap>.15&&minBumper>.12&&minLever>.95)
console.log('1,081 linkage poses, inches', {maxErr,minGap,minLever,minBumper})
const src=fs.readFileSync('sweep.cjs','utf8')
const defs=src.slice(src.indexOf('function part('),src.indexOf('const rest=pose('))
const run=new Function('m','pose','changed',defs+`
const tracked=m.parts.map((p,i)=>changed(p)?i:-1).filter(i=>i!==-1)
const rest=pose(m,{}).map((p,i)=>(m.parts[i].motion==='arm'||m.parts[i].fourbar)?part(p,i):null)
let n=0
for(let i of tracked){
 const a=rest[i]
 for(let j=0;j<rest.length;j++){
  const b=rest[j]
  if(!b||i===j||j<i&&changed(m.parts[j])||gap(a.b,b.b)<.0005)continue
  prep(a);prep(b)
  const at=hit(a,b)||hit(b,a)
  if(at){n++;console.log('arm',a.id,b.id,at)}
 }
}
for(let i=0;i<24;i++){
 const q=pose(m,{spin:i*2*Math.PI/34/24/(382/1.375)})
 for(const side of ['l','r']){
   const [a,b]=['drive','reverse'].map(id=>{
    const j=m.parts.findIndex(p=>p.id===side+'.kick.'+id)
    return part(q[j],j)
   })
   prep(a);prep(b)
   if(hit(a,b)||hit(b,a)){n++;console.log('gear interference',side,i)}
 }
}
console.log('48 involute pair poses')
const inc=+process.argv[2]||2
let count=0
if(inc>0){
 const conflicts=new Set()
 for(let j=0;j<=Math.ceil(108/inc);j++){
  const fold=Math.min(j*inc,108),poses=pose(m,{fold}),other=[]
  for(let k=0;k<poses.length;k++){
   const ref=m.parts[k]
   if(ref.pos[0]<3&&ref.size[0]<8||Math.abs(ref.pos[1])>15)continue
   if(ref.motion==='chain'||ref.spin==='fold'||ref.spin==='foldMotor')continue
   const [x,y,z]=poses[k].pos
   if(x+Math.hypot(...ref.size)*.5<8)continue
   const half=Math.hypot(...ref.size)*.55
   other.push({k,b:[x-half,y-half,z-half,x+half,y+half,z+half]})
  }
  for(let i of tracked){
   const a=part(poses[i],i)
   if(fold===108&&a.b[3]>13.49)console.log('stow',a.id,a.b[3])
   for(let entry of other){
    if(gap(a.b,entry.b)<-.001)continue
    const t=m.parts[i],otherPart=m.parts[entry.k]
    if(otherPart.motion==='arm'&&t.motion==='arm'&&!!t.shoe===!!otherPart.shoe||otherPart.fourbar&&t.fourbar)continue
    if(changed(otherPart)&&i>entry.k)continue
    const b=entry.part??=part(poses[entry.k],entry.k)
    if(gap(a.b,b.b)<.001)continue
    const key=a.id+' '+b.id
    if(conflicts.has(key))continue
    prep(a);prep(b)
    const at=hit(a,b)||hit(b,a)
    if(at&&!(/_cheek$/.test(a.id)&&/stop/.test(b.id))){
      console.log('sweep',fold,key,at)
      conflicts.add(key);n++
    }
   }
  }
  count++
 }
}
console.log(tracked.length,'intake bodies;',count,'fold samples;',n,'crossings')
return n
`)
if(run(m,require('../motion.js').pose,changed))process.exitCode=1
