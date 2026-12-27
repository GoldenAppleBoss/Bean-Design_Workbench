// Independent counterfactuals using recovered translations. Units follow model in mm, in, s.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const [src,modelFile]=process.argv.slice(2)
const m=JSON.parse(fs.readFileSync(modelFile)),derive=require(path.resolve(src,'drive-load.cjs'))
require(path.resolve(src,'transport.js'))
const q=JSON.parse(fs.readFileSync('shifts.json','utf8'))
const out={source:crypto.createHash('sha256').update(fs.readFileSync(modelFile)).digest('hex'),controls:q,samples:{}}
let maxError=0
const ref=derive(m)
for(let i=0;i<=128;i++){
 let tau=0
 for(const p of m.parts)if(p.pivot){
  let [x,,z]=(p.cg||p.center).map(x=>x*.001)
  let vx=0,vz=0
  for(const [X,Z,degrees] of [p.pivot,p.outerPivot].filter(Boolean)){
   const a=degrees*Math.PI/180*i/128,c=Math.cos(a),s=Math.sin(a),r=degrees*Math.PI/180/ref.th
   const dx=x-.0254*X,dz=z-.0254*Z
   x=.0254*X+c*dx+s*dz;z=.0254*Z-s*dx+c*dz
   ;[vx,vz]=[vx*c+vz*s+r*(z-.0254*Z),-vx*s+vz*c-r*(x-.0254*X)]
  }
  tau-=9.80665*p.kg*vz
 }
 maxError=Math.max(maxError,Math.abs(ref.table[i][1]-tau))
}
out.gravityMaxNmError129=maxError
for(const [id,opt] of [['baseline',{}],['Guard-tube',{}],['Lowerdrum',{}],['cheekL',{}],['friction',{mu:.23}],['refinement',{dt:1/3600}]]){
 const clone=structuredClone(m)
 if(q[id]){
  let p=clone.parts.find(x=>x.id===id)
  const change=q[id].recovered_mm
  for(let key of ['center','cg'])if(p[key])p[key]=p[key].map((x,i)=>x+change[i])
 }
 const deployment=derive(clone)
 const [x,z,r]=deployment.contact.target,prev=new Map(),cross={},force={bash:0,lower:0,upper:0}
 function trace(h,t,b){
  for(const [kind,N] of b.contacts){
   const tag=kind.includes('bash')?'bash':kind
   if(tag in force)force[tag]=Math.max(force[tag],N)
  }
  const a=prev.get(b.id)
  if(a&&a.x>x&&b.x<=x){
   const u=(x-a.x)/(b.x-a.x),Y=a.y+u*(b.y-a.y),Z=a.z+u*(b.z-a.z)
   cross[b.id]=[Y,Z,Math.abs(Y)<=r-3.5&&Math.abs(Z-z)<=r-3.5]
  }
  prev.set(b.id,{x:b.x,y:b.y,z:b.z})
 }
 const result=LowFeed.run({deployment,trace,...opt})
 const rec=Object.values(cross).filter(x=>x[2]).length
 const reported=result.events.filter(x=>x.type==='Through opening').length
 const row=out.samples[id]={force_N:force,reported,rec,cross,gravityNm:deployment.table.at(-1)[1],foldSample:result.frames[10]?.arm,openTime:result.frames.find(x=>x.arm>=.985)?.t,minV:result.metrics.minV}
 console.log(id,force,reported,rec,row.foldSample,row.gravityNm)
 if(rec!==reported)throw Error('Crossing mismatch')
}
fs.writeFileSync('sensitivity.json',JSON.stringify(out,null,1)+'\n')
