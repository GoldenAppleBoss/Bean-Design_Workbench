// Verify after generating the assembly register. All lateral margins include
// the flanges. Reject stale route metadata by moving one live station at a time.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {verifyRoutes}=require('./inboard.cjs')
const m=require(path.resolve(process.argv[2]||path.join(__dirname,'../../dist/assets/lowline/summit-h.json')))
const get=id=>m.parts.find(b=>b.id===id)
const rows=verifyRoutes(m)
assert.equal(rows.length,6)
const U=25.4
const half=p=>p.size[1]/2
const side=p=>Math.sign(p.center[1])
const edge=(p,k=1)=>Math.abs(p.center[1])+k*half(p)
const close=(a,b,e=.01)=>assert(Math.abs(a-b)<e,[a,b])
const checkSeats=(a,b)=>{for(const i of [0,2])close(a.center[i],b.center[i])}
const angle=b=>b.angles[1]*Math.PI/180
const stowed=(b,x,z)=>[b.center[0]+U*(x*Math.cos(angle(b))+z*Math.sin(angle(b))),
 b.center[2]+U*(z*Math.cos(angle(b))-x*Math.sin(angle(b)))]
const inside=(p,[x,z])=>{
 const points=p.web.map(([u,v])=>stowed(p,u,v))
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [x0,z0]=points[i],[x1,z1]=points[j]
  if((z0>z)!==(z1>z)&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)hit=!hit
 }
 return hit&&!(p.holesY||[]).some(([u,v,d])=>{
  const [a,b]=stowed(p,u,v)
  return Math.hypot(a-x,b-z)<U*d/2
 })
}
const label={i115:'nose',i133:'bend',i151:'crest','K-belt-1':'kick','B-belt-1':'bridge',i097:'apron'}
let samples=0,mutations=0
function invalid(id,fn){
 const parts=m.parts.flatMap(p=>p.id!==id?[p]:fn?[fn(structuredClone(p))]:[])
 assert.throws(()=>verifyRoutes({parts}),assert.AssertionError,id)
 mutations++
}
for(const row of rows){
 const id=row.id,b=get(id),L=b.loop,key=label[id],s=side(b),tag=s===1?'L':'R'
 const a=get(L.first),e=get(L.last)
 const outer=get('cheek'+tag)
 const returns=[-1,1].map(k=>get('Shield-'+key+'-lip'+k))
 const planes=key==='apron'?[get('Shield-apron-cover')]:[outer]
 if(key==='kick')planes.push(get('Shield-kick-strip'))
 for(const q of [b,a,e]){
   assert(edge(q)<Math.min(...planes.map(p=>edge(p,-1))))
   for(const edgeReturn of returns)assert(edge(q,-1)>edge(edgeReturn,-1)&&edge(q)<edge(edgeReturn))
 }
 // The belt backing consists of two exterior tangent spans and two wraps.
 // Sample the loaded CAD surface against the protected side, including
 // the cutouts. The unequal apron makes its own fixed external channel.
 const [r,t]=L.inside.map(d=>d+L.backing)
 const bearing=Math.atan2(e.center[2]-a.center[2],e.center[0]-a.center[0])
 const beta=Math.acos((r-t)/L.centers)
 for(let k=0;k<=400;k++){
   const f=k/400
   const arc=(p,theta,R)=>[p.center[0]+R*Math.cos(theta),p.center[2]+R*Math.sin(theta)]
   const pts=[arc(a,bearing+beta+f*(2*Math.PI-2*beta),r),arc(e,bearing-beta+f*2*beta,t)]
   for(const dir of [-1,1]){
    const left=arc(a,bearing+dir*beta,r),right=arc(e,bearing+dir*beta,t)
    pts.push(left.map((value,j)=>value+(right[j]-value)*f))
   }
   for(const pt of pts){
    assert(planes.some(q=>inside(q,pt)),id+' uncovered at '+pt)
    samples++
   }
 }
 for(const name of [id,a.id,e.id]){
   invalid(name)
   for(const k of [0,1,2])invalid(name,p=>{p.center[k]+=2;return p})
 }
}
for(const name of ['nose','kick','bend','crest','bridge','K-stub']){
 const shaft=get(name)
 if(name!=='K-stub')for(const s of [-1,1]){
   const bearing=get(name+'-B'+s),cheek=get(s>0?'cheekL':'cheekR')
   checkSeats(bearing,shaft)
   assert(edge(shaft)>edge(bearing)&&edge(shaft)<=12.875*U)
   const stack=[name+'-tread',name+'-spacer'+(s>0?'L':'R'),name+'-land'+s,
     ...(name==='nose'&&s>0?['nose-seatL','K-reverse0']:[])]
     .map(get).filter(Boolean)
   stack.push(...m.parts.filter(p=>p.axle===name&&side(p)===s),bearing)
   stack.sort((a,b)=>edge(a,-1)-edge(b,-1))
   for(let i=1;i<stack.length;i++)close(edge(stack[i],-1)-edge(stack[i-1]),i===stack.length-1?.005*U:0)
   close(edge(cheek),edge(bearing,-1)+half(bearing)+.0781*U)
 }
 invalid(name)
 invalid(name,p=>{p.center[2]+=1;return p})
}
for(const id of ['K-inner','K-support','K-reverse0','K-reverse1','Hinge-L-cross1-screw','Hinge-R-root','Shield-kick-strip','Shield-apron-cover','pivot-adapter-L','pivot-adapter-R'])invalid(id)
console.table(rows)
console.log(samples+' outside backing samples shielded. '+mutations+' separate interruptions rejected.')
