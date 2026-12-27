/* Independent Roll 2 mesh witness check. Usage: node fit-mesh.cjs onyx-r9.bin */
const assert = require('node:assert/strict')
const bytes = require('node:fs').readFileSync(process.argv[2])
const d=JSON.parse(require('node:zlib').gunzipSync(bytes))
const sha=require('node:crypto').createHash('sha256').update(bytes).digest('hex')
const tab=new Map(d.items.map(row=>[row[0],row]))
const retired=['H0447','H0448',...[684,685,755,756,919,920,990,991].map(i=>'S0'+i),
 ...Array.from({length:12},(_,i)=>'H0'+(188+i)),
 ...['S0615','S0850','S0686','S0921'].flatMap(k=>['BOX-'+k,'BOND-'+k])]
for (const [base,first] of [['V17R2P1',73],['V17R2P2',85]]){
 for(let j=0;j<6;j++)retired.push(base+'_'+'BNW'[j%3]+(first+j))
}
for (const k of retired)assert(!tab.has(k),k)
assert(!d.items.some(r=>/constant force strip|spring arbor|reel cheek|return spring drum|Co-cured ribbed torque box/i.test(r[1])))
const close=(a,b,e=2e-6)=>assert(Math.abs(a-b)<e,a+' vs '+b)
const world=k=>{
 const [,,,m,,p,r]=tab.get(k)
 const [v,faces]=d.mesh[m], points=[]
 for(let j=0;j<v.length;j+=3){
  const t=v.slice(j,j+3).map(x=>x*.001)
  for(let i=0;i<3;i++) {
   const a=(i+1)%3,b=(i+2)%3,c=Math.cos(r[i]),s=Math.sin(r[i])
   ;[t[a],t[b]]=[c*t[a]-s*t[b],s*t[a]+c*t[b]]
  }
  points.push(t.map((x,i)=>x+p[i]))
 }
 return {points,faces}
}
function hits({points,faces},x,z){
 const y=[]
 for(let j=0;j<faces.length;j+=3){
  const [A,B,C]=faces.slice(j,j+3).map(i=>points[i])
  const a=B[0]-A[0],b=B[2]-A[2],c=C[0]-A[0],d=C[2]-A[2]
  const R=x-A[0],S=z-A[2],D=a*d-b*c
  if(Math.abs(D)<1e-11)continue
  const u=(R*d-S*c)/D,v=(a*S-b*R)/D
  if(u>=-1e-10&&v>=-1e-10&&u+v<=1+1e-10)y.push(A[1]+u*(B[1]-A[1])+v*(C[1]-A[1]))
 }
 return y
}
const shaft=world('S2354').points
const span=[0,1,2].map(i=>Math.max(...shaft.map(t=>t[i]))-Math.min(...shaft.map(t=>t[i])))
close(span[1],23.10)
assert.equal(tab.get('S2354')[2],'Roll2')
assert.deepEqual(tab.get('S2354')[5],d.links.Roll2.center)
const fixed=k=>assert.equal(tab.get(k)[2],'Frame',k)
let checks=0
for(const [name,cleat,side,first] of [['V17R2P1','S1536',-1,79],['V17R2P2','S1720',1,91]]){
 fixed(name);fixed(cleat)
 const cheek=world(name),tower=world(cleat)
 assert(Math.min(...cheek.points.map(t=>t[0]))>-6.46)
 for(const [j,z] of [[0,10.63],[1,13.08]]){
  const [b,n,w]=Array.from('BNW',(s,t)=>name+'_'+s+(first+j*3+t))
  for(const k of [b,n,w]){
   fixed(k)
   close(tab.get(k)[5][0],-2.08)
   close(tab.get(k)[5][2],z)
  }
  const washer=world(w).points.map(t=>side*t[1])
  const nut=world(n).points.map(t=>side*t[1])
  close(Math.max(...washer),11.13)
  close(Math.min(...washer),Math.max(...nut),3e-6)
  close(side*tab.get(b)[5][1],11.505)
  for(const [part,low,high] of [[cheek,11.255,11.505],[tower,11.13,11.255]]){
   for(let i=0;i<120;i++){
    const t=2*Math.PI*(i+.35)/120
    for(const r of [.095,.103,.132,.156]){
     const ys=hits(part,-2.08+Math.cos(t)*r,z+Math.sin(t)*r).map(y=>side*y)
     if(r<.096)assert.equal(ys.length,0)
     else {close(Math.min(...ys),low);close(Math.max(...ys),high)}
     checks++
    }
   }
  }
 }
}
console.log(JSON.stringify({sha,removed:retired.length,radialChecks:checks,span}))
