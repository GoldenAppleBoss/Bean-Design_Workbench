// Run with Node from the folder containing chains26.js.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8').replace(/^\ufeff/,'')
const chain=Function(read('chains26.js')+';return BeanChains26()')()
const rows=fs.existsSync(path.join(__dirname,'chain-layout.json'))?JSON.parse(read('chain-layout.json')).runs:JSON.parse(require('zlib').gunzipSync(fs.readFileSync('onyx26.bin'))).chain25
let tests=[]
for(const [key,[n,N,parallel,...ids]] of Object.entries(chain.drives)){
 const s=chain.make(key,.007,.012),h=1/120
 const stopped=chain.make(key,.007,Infinity)
 let distance=0,elastic=0,reverse=false,returnLoad=false,firstOutput
 for(let i=0;i<240;i++){
  const torque=i<5?0:i<65?1.7:i<180?-1.7:0
  const next=chain.run(s,torque,.002*s.v[3]/s.R,h)
  assert(Number.isFinite(next))
  if(i<5)assert(s.x.every(x=>x===0))
  if(!firstOutput&&Math.abs(next)>1e-6)firstOutput=i
  if(s.v[3]<0)reverse=true
  if(s.returnN>1)returnLoad=true
  const f=chain.frame(s)
  for(let id of ids){
   const spec=rows.find(r=>r.id===id)
   assert(spec.n===n&&spec.links===N&&.25*(N-n)/2===spec.centerIn)
   for(let loaded of [true,false]){
    const at=chain.path(spec,s.x[3]/s.R,loaded?f:null),a={},b={}
    for(let k=0;k<N;k++){
      at(k,a);at(k+1,b)
      const err=Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-.25)
      if(loaded)elastic=Math.max(err,elastic)
      else distance=Math.max(distance,err)
    }
   }
  }
  chain.run(stopped,i<60?1.7:0,0,h)
 }
 assert(reverse&&returnLoad&&s.skips===0&&stopped.skips===0&&s.peak>0)
 assert.equal(stopped.x[3],0)
 assert(stopped.peak>1.7/stopped.R/stopped.rows*.8)
 assert(distance<1e-10&&elastic<.001)
 // Isolated driver impulse. The output must first take up flank clearance.
 const z=chain.make(key,.007,.012)
 chain.run(z,.15,0,1/3600)
 assert(z.x[0]>0&&z.x[3]===0)
 // External impulse equals the momentum change of both shafts and both wraps.
 for(let j=1;j<360;j++)chain.run(z,.15,0,1/3600)
 const budget=z.v.reduce((total,v,i)=>total+v/z.inv[i],0)*z.R
 assert(Math.abs(budget-.015)<1e-7)
 const tooth=chain.make(key,.007,.012)
 tooth.x[0]=.00635;chain.run(tooth,0,0,h);assert.equal(tooth.skips,1)
 tests.push({key,ids,n,N,parallel,massKg:s.mass,firstOutput,nominalPitchErrorIn:distance,elasticPitchDeltaIn:elastic,stallPeakPerRowN:stopped.peak,skips:s.skips})
}
assert.equal(tests.reduce((sum,r)=>sum+r.N*r.ids.length,0),992)
console.log(JSON.stringify(tests,null,2))
