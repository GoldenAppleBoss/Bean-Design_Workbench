// Vertical opposition corners are 4.8 in tall. Sweep straight and oblique
// lines through both tread envelopes. Only drilled structural cheeks and
// the actual aluminum front tube may intercept a ray. No belt cover credit.
'use strict'
const assert=require('node:assert/strict'),path=require('node:path')
const m=require(path.resolve(process.argv[2]||path.join(__dirname,'../../dist/assets/lowline/summit-h.json')))
const by=new Map(m.parts.map(p=>[p.id,p])),get=id=>{assert(by.has(id),id);return by.get(id)}
const U=25.4,rad=Math.PI/180,inch=v=>v/U,near=(a,b,e=.00002)=>assert(Math.abs(a-b)<e,[a,b])
const tube=get('Guard-tube'),nose=get('nose-tread'),kick=get('kick-tread')
const [px,pz,A]=tube.pivot
function position(p){
 assert.deepEqual(p.pivot,tube.pivot)
 const [x,y,z]=p.center.map(inch),c=Math.cos(A*rad),s=Math.sin(A*rad)
 const at=[px+(x-px)*c+(z-pz)*s,y,pz+(z-pz)*c-(x-px)*s]
 at.forEach((v,i)=>near(v,p.work_center[i]/U))
 return at
}
const [x,y,z]=position(tube),[w,length,H]=tube.size.map(inch),[nx,,nz]=position(nose)
near(y,0);near(tube.angles[1]+A,0)
const lo=z-H/2,hi=z+H/2,front=x+w/2,back=x-w/2,half=length/2
const cheeks=[get('cheekR'),get('cheekL')]
for(const p of cheeks){
 const [a,b,e]=position(p),side=Math.sign(b)
 near(a,px);near(e,pz);near(Math.abs(b)-p.size[1]/(2*U),half)
 const lug=get('Guard-lug'+side),[u,v,q]=position(lug)
 near(u,x);near(q,z);near(Math.abs(v)+lug.size[1]/(2*U),half)
 for(const n of [-1,1]){
  const id='Guard-bolt'+side+'_'+n
  const bolt=get(id),[X,Y,Z]=position(bolt),[hx,hy,hz]=position(get(id+'-head'))
  near(X,hx);near(Z,hz);near(Z,z)
  near(Math.abs(Y)+bolt.size[1]/(2*U),half+p.size[1]/U)
  near(Math.abs(hy)-get(id+'-head').size[1]/(2*U),half+p.size[1]/U)
  assert(p.holesY.some(([i,j,d])=>Math.hypot(a+i-X,e+j-Z)<.0001&&d>bolt.size[0]/U))
  assert(lug.holesY.some(([i,j,d])=>Math.hypot(u+i-X,q+j-Z)<.0001&&d>=bolt.size[0]/U))
  assert(bolt.size[1]/U-p.size[1]/U>.25)
 }
}
// Check actual material at a vertical corner. Remove every bore from the
// intersected section. A hole cannot take an impact load.
function web(p,x,top){
 const a=x-px,Z=top-pz,edges=[]
 for(let i=0,j=p.web.length-1;i<p.web.length;j=i++){
  const [u,v]=p.web[i],[r,s]=p.web[j]
  if((u>a)!==(r>a))edges.push(v+(a-u)*(s-v)/(r-u))
 }
 edges.sort((a,b)=>a-b)
 let solid=[]
 for(let i=1;i<edges.length;i+=2)solid.push([Math.max(Z-4.8,edges[i-1]),Math.min(Z,edges[i])])
 for(const [u,v,d] of p.holesY){
  const h=(d/2)**2-(u-a)**2
  if(h<=0)continue
  const q=Math.sqrt(h)
  solid=solid.flatMap(([l,r])=>[[l,Math.min(r,v-q)],[Math.max(l,v+q),r]]).filter(([l,r])=>r>l)
 }
 return solid.some(([l,r])=>r>l+.0001)
}
function scan(top,low){
 // Support the bars on each end. Deduct the full centre deflection
 // everywhere, which is conservative for the metal section alone.
 let probes=0,exposed=0,minimum=Infinity
 for(let angle=-90;angle<=90;angle+=5){
  const c=Math.cos(angle*rad),s=Math.sin(angle*rad)
  const box=(u,left,right,y0,y1)=>{
   let t=-Infinity,T=Infinity
   for(const [p,d,a,b] of [[-u*s,c,left,right],[u*c,s,y0,y1]]){
    if(Math.abs(d)<1e-8){if(p<a||p>b)return -Infinity;continue}
    const h=(a-p)/d,k=(b-p)/d
    t=Math.max(t,Math.min(h,k));T=Math.min(T,Math.max(h,k))
   }
   return t<=T?T:-Infinity
  }
  for(const p of [nose,kick]){
   const [X,Y,Z]=position(p),r=p.size[0]/(2*U),span=p.size[1]/(2*U)
   const dx2=r*r-Math.max(0,Z-top,top-4.8-Z)**2
   if(dx2<=0)continue
   const dx=Math.sqrt(dx2),off=-X*s+Y*c,extent=Math.abs(dx*s)+span*c
   for(let i=0;i<=200;i++){
    const u=off+extent*(i/100-1)
    const hit=box(u,X-dx,X+dx,Y-span,Y+span)
    if(!Number.isFinite(hit))continue
    probes++
    let first=low<=top&&top-4.8<=low+H?box(u,back-flex,front-flex,-half,half):-Infinity
    if(Math.abs(s)>1e-8){
     const t=(Math.sign(s)*half-u*c)/s
     if(t>hit&&web(cheeks[+(s>0)],t*c-u*s,top))first=Math.max(t,first)
    }
    if(first<=hit)exposed++
    else minimum=Math.min(minimum,first-hit)
   }
  }
 }
 return {top,probes,exposed,minimum}
}
const wall=tube.wallY,I=(H*w**3-(H-2*wall)*(w-2*wall)**3)/12
const flex=400*length**3/(48*69e9*I*.0254**2)
const gap=Math.hypot(Math.max(0,back-nx,nx-front),Math.max(0,lo-nz,nz-hi))-nose.size[0]/(2*U)
assert(gap-flex>.25)
const results=[6.55,7.75,8.50].map(top=>scan(top,lo+.03))
console.log({barBottom:lo,static400NdeflectionIn:flex,loadedNoseGapIn:gap-flex,results})
assert(results.every(r=>r.probes>3000&&r.exposed===0&&r.minimum>.10))
assert(scan(6.55,7.73).exposed>100)
require('./transport.js')
const derive=require('./drive-load.cjs'),d=derive(m)
;[back,front,lo,hi].forEach((v,i)=>near(v,d.contact.guard[i]))
for(const [speed,diameter] of [[1.2,7.1],[2.1,7],[3.5,7.1]]){
 const {metrics:s}=LowFeed.run({deployment:d,count:2,drive:speed,diameter})
 console.log({speed,diameter,score:s.hits,guardN:s.maxGuardForceN,guardMm:s.maxGuardDepthMM,
  reboundDeg:s.maxReboundDeg,peakOpeningNm:s.maxOpeningNm})
 assert(s.hits===2&&s.maxGuardForceN>0&&s.firstGuardAt>=s.deployedAt&&s.firstGuardAt<s.firstRollerAt)
 assert(s.peakStopRadS<1&&s.maxReboundDeg>0&&s.maxReboundDeg<2)
}
// Deliberately move the fitted tube upwards in the deployed frame.
// Leave the configuration copy untouched. Its contact load must disappear.
const altered=structuredClone(m),raised=altered.parts.find(p=>p.id===tube.id)
raised.center[0]-=U*1.37*Math.sin(A*rad);raised.center[2]+=U*1.37*Math.cos(A*rad)
delete raised.cg
const tall=derive(altered)
near(tall.contact.guard[2],lo+1.37)
assert(!LowFeed.run({deployment:tall,count:2}).metrics.maxGuardForceN)
