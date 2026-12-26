'use strict'
// Reproduce initial states from a ground-fed, stationary physical fixture.
// All trajectories following T=0 run live. No interpolation or scripted releases.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const DF=require('./motion.js')
require('./contact.js')
require('./fuel.js')
const model=require('../play/pack-dumper-f3.cjs').readModel()
const sim=new Fuel(model)
function trial(count,approach=74,lanes=4,stiffness=1,hardness=12.25,offset=0,index=false){
 sim.reset('pickup',{count,approach,lanes,stiffness,hardness,offset,feeding:false,field:false,compress:false,speed:0})
 let peakPath=0,still=0
 const advance=()=>{
  for(let j=0;j<16;j++){
   if(index&&j%8===0){sim.options.feeding=sim.options.pickup!==false&&!sim.beams[2];sim.options.primer=false}
   sim.tick()
   peakPath=Math.max(peakPath,sim.net.path)
  }
 }
 // Stop the pickup only once the queue has cleared or after a blocked row.
 for(let i=0;i<Math.max(180,60*count);i++){
  advance()
  if(sim.pending&&sim.time-sim.lastRow>2)break
  if(!sim.pending&&sim.time>=Math.max(3,sim.lastRow+1))break
 }
 sim.options.pickup=false
 const queued=sim.pending
 sim.pending=0;sim.queue=[]
 let rms
 for(let i=0;i<240;i++){
  advance()
  rms=Math.sqrt(sim.balls.reduce((s,b)=>s+b.v[0]**2+b.v[1]**2+b.v[2]**2,0)/sim.balls.length)
  still=rms<1.5?still+1:0
  if(i>=119&&still>=15)break
 }
 const s=sim.packing()
 const data={...s,approach,lanes,...(index?{index}:{}),stiffness,hardness,offset,peakPath,queued,rms,seconds:sim.time,requested:count}
 assert.equal(count,queued+sim.balls.length)
 assert(sim.balls.every(b=>b.p.every(Number.isFinite)&&!b.launched))
 console.log([count,approach,lanes,stiffness,hardness,s.hopper,s.throat,s.nip,s.outside,queued,s.contacts,s.peak,s.path,peakPath,rms].map(x=>+x.toFixed(2)).join(' '))
 return {data,fold:sim.fold,foldRate:sim.foldRate,wall:sim.wall,wallRate:sim.wallRate,angles:sim.angles,shafts:sim.shafts,
  balls:sim.balls.map(({p,v,w,patches})=>({p,v,w,patches})),
  armLoad:sim.armLoad,wallLoad:sim.wallLoad,netLoad:sim.netLoad,
  net:{heights:sim.net.heights,v:[...sim.net.v],load:[...sim.net.load],path:sim.net.path}}
}
if(require.main===module){
 const out=path.join(__dirname,'loaded-states.json')
 const store=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)): {}
 const indexed=process.argv.includes("--indexed")
 const list=process.argv.slice(2).filter(x=>x!=="--indexed").map(Number)
 assert(list.every(n=>Number.isInteger(n)&&n>=36&&n<=60))
 console.log('fed approach lanes stiffness hardness hopper throat nip outside queued contacts lift path peakPath rms')
 for(const n of list.length?list:Array.from({length:25},(_,i)=>i+36)){
  if(indexed){trial(n,74,4,1,12.25,0,true);continue}
  const result=trial(n)
  assert.equal(result.data.queued,0)
  store[n]=result
  fs.writeFileSync(out,JSON.stringify(store)+'\n')
 }
}
module.exports=trial
