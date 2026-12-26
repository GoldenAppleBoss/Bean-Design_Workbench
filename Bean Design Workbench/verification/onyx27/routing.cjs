'use strict'
// Node-only check. Evaluate the same angles and hose deformation used in the Workbench.
const fs=require('fs'),z=require('zlib'),assert=require('node:assert/strict')
const root=fs.existsSync('cad24/public/Bean Design Workbench/src/crystal')?'cad24/public/Bean Design Workbench/':require('path').resolve(__dirname,'../..')+'/'
const d=JSON.parse(z.gunzipSync(fs.readFileSync(root+'src/crystal/onyx-r9.bin')))
const src=fs.readFileSync(root+'src/crystal/r9.js','utf8').replace(/\r\n/g,'\n')
const {angles,strain27,elastic27}=Function(src.slice(src.indexOf('function angles(e,t)'),src.indexOf('function rig(T,data,'))+'; return {angles,strain27,elastic27:'+src.slice(src.indexOf('function elastic27('),src.indexOf('})(E.Shoulder)')+1)+'}')()
const results=[],samples=400
for(const sign of [-1,1]){
 const ids=['BASE','END','HOSE'].map(k=>'T27-'+(sign<0?'R':'L')+'-'+k)
 const [base,end,hose]=ids.map(id=>d.items.find(row=>row[0]===id))
 assert(base&&end&&hose)
 const ay=base[5][1],rest=d.mesh[hose[3]][0],angle=hose[6][1]
 const attr={array:new Float32Array(rest.length)}
 for(let i=0;i<rest.length;i+=3){
  const [x,y,z]=rest.slice(i,i+3).map(v=>v*.001)
  attr.array.set([x*Math.cos(angle)+z*Math.sin(angle)+hose[5][0],y+ay,-x*Math.sin(angle)+z*Math.cos(angle)+hose[5][2]],i)
 }
 const deform=strain27(),begin=attr.array.slice(),chain=[]
 for(let i=0;i<=samples*2;i++){
  const deploy=1-Math.abs(i-samples)/samples,q=angles({...d.home,deploy},d),a=q.Shoulder,b=elastic27(a)
  const [cx,,cz]=d.links.Shoulder.center,X=end[5][0]-cx,Z=end[5][2]-cz
  const x=X*Math.cos(a)+Z*Math.sin(a)+cx,z=-X*Math.sin(a)+Z*Math.cos(a)+cz
  const phi=angle+q.Tube27Base
  const error=Math.hypot(x-base[5][0]-b.L*Math.sin(phi),z-base[5][2]-b.L*Math.cos(phi))
  assert(error<1e-7&&Math.abs(Math.sin(end[6][1]+q.Tube27End+a-phi))<1e-7)
  assert(b.torque>0&&b.arm>0&&b.ratio>1)
  const deriv=(elastic27(a+1e-6).L-elastic27(a-1e-6).L)/2e-6
  assert(Math.abs(deriv-b.arm)<1e-7)
  deform(attr,b.L)
  let lo=1e3,hi=-1e3,R=0
  for(let k=0;k<rest.length;k+=3){
   const X=attr.array[k]-base[5][0],Y=attr.array[k+1]-ay,Z=attr.array[k+2]-base[5][2]
   const ell=X*Math.sin(angle)+Z*Math.cos(angle)
   lo=Math.min(lo,ell);hi=Math.max(hi,ell)
   if(ell>.415&&ell<b.L-.415)R=Math.max(R,Math.hypot(X*Math.cos(angle)-Z*Math.sin(angle),Y))
  }
  assert(Math.abs(lo-.19)<.00001&&Math.abs(hi-b.L+.19)<.00001)
  assert(Math.abs(2*R-.25/Math.sqrt(b.ratio))<.0001,'wrong tube diameter '+R)
  chain.push({...b,error,OD:2*R})
 }
 assert.deepEqual(begin,attr.array)
 results.push({side:sign,frames:chain.length,stow:chain[0],down:chain[samples],maxNm:Math.max(...chain.map(s=>s.torque)),maxError:Math.max(...chain.map(s=>s.error))})
}
console.log(JSON.stringify(results,null,2))
