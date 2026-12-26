// CAD source: FRCDesignLib Aluminum Box Tube (WCP), full 1/2 in pitch.
// frame.py machines the original B-rep before tessellation. All five part
// datums stay on their original centerlines. No scale or stretch is applied.
'use strict'
const definitions=require('./frame.json')
const members=[
  ['frR','side',[0,-13.5,2.6],[27,1,2],false],
  ['frL','side',[0,13.5,2.6],[27,1,2],true],
  ['frXR','cross',[-13,0,2.6],[1,26,2],false],
  ['frXL','cross',[13,0,2.6],[1,26,2],true],
  ['crash_beam','beam',[23.52,0,8.46],[1,25.8,2],false]
]
function limits(v){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  v.forEach((x,i)=>{const k=i%3;lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)})
  return lo.map((x,i)=>(hi[i]-x)/1000)
}
function same(a,b){return a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<1e-6)}
module.exports=function installFrame(M){
  const defs={}
  for(const [id,kind,pos,size,opposite] of members){
    const p=M.parts.find(p=>p.id===id)
    if(!p||!same(p.pos,pos)||!same(p.size,size)||!same(limits(definitions[kind][0]),size))
      throw Error('Check frame datum or stock dimensions for '+id)
    if(kind==='beam'&&p.motion!=='arm')throw Error('Impact beam must follow the pickup')
    defs[kind]??=M.mesh.push(definitions[kind])-1
    p.mesh=defs[kind]
    p.angle=[0,0,opposite?Math.PI:0]
    p.source='FRCDesignLib · Aluminum Box Tube (WCP)'
    p.label=({side:'27 in side rail',cross:'26 in cross rail',beam:'25.8 in impact beam'})[kind]+' · WCP 2 × 1 × 1/16 in'
    p.material='Aluminum'
  }
  return M
}
