// Installation and failure cases for the hand-specific A/B catalog.
'use strict'
const assert=require('node:assert/strict'),path=require('node:path')
const model=require(path.resolve(process.argv[2]||path.join(__dirname,'../../dist/assets/lowline/summit-h.json')))
const inch=25.4
const close=(x,y)=>assert(Math.abs(x-y)<.001,x+' vs '+y)
function verify(parts){
 const by=new Map(parts.map(p=>[p.id,p]))
 const get=id=>{assert(by.has(id),id);return by.get(id)}
 assert(!parts.some(p=>['moduleBolt','swerve'].includes(p.vendor)))
 assert(!parts.some(p=>p.role==='hopper'&&/woven|mesh|spool/i.test(p.label+' '+p.material)))
 for(const x of [1,-1])for(const y of [1,-1]){
  const tag=(y<0?'R':'L')+(x<0?'R':'F'),s=get(tag+'mod')
  assert.equal(s.vendor,x===y?'mk5nB':'mk5nA')
  assert.deepEqual(s.rotation,[[0,-y,0],[y,0,0],[0,0,1]])
  close(s.center[0],x*10.25*inch);close(s.center[1],y*10.25*inch);close(s.center[2],0)
  for(const [id,side] of [[y>0?'f034':'f000',y],[x>0?'f035':'f001',x]]){
   const rail=get(id)
   assert.equal(rail.innerEdge,-side*(id==='f035'||id==='f001'?-1:1))
   close(rail.cornerTrim,.2)
   close(rail.center[2]-rail.size[2]/2,1.75*inch)
   for(const pos of [6.875,8.375,-6.875,-8.375])assert(rail.holes.includes(pos))
   assert(!rail.holes.some(t=>[7.375,6.375].includes(Math.abs(t))))
  }
 }
 for(const row of model.sds.gateSupports){
  const [foot,post,link,stay]=row.map(get)
  const overlap=(a,b,k)=>(a.size[k]+b.size[k])/2-Math.abs(a.center[k]-b.center[k])
  for(const [a,b,k] of [[foot,post,2],[post,link,2],[link,stay,1]]){
   close(overlap(a,b,k),0)
   for(const i of [0,1,2])if(i!==k)assert(overlap(a,b,i)>2.5)
  }
 }
}
verify(model.parts)
for(const [id,fn] of [['LFmod',p=>p.vendor='mk5nA'],['LRmod',p=>p.center[0]+=3],
 ['f034',p=>p.holes.splice(p.holes.indexOf(6.875),1)],['f035',p=>p.innerEdge*=-1],
 ['R-guide-offset',p=>p.center[2]+=2],['Q112',p=>p.center[1]+=24]]){
 const parts=structuredClone(model.parts)
 fn(parts.find(p=>p.id===id))
 assert.throws(()=>verify(parts),assert.AssertionError,id)
}
console.log('Four MK5n orientations, four rail patterns and two rear supports checked. Six substitutions rejected.')
