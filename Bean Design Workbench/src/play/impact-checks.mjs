import assert from 'node:assert/strict'
import {Match,lineup} from './engine.mjs'
import {loadCargo} from './mechanisms.mjs'
import {syncPayload} from './drive.mjs'
function rig(ids){
 const slots=lineup('rebuilt')
 ids.forEach((id,i)=>slots[i*3].id=id)
 const m=new Match('rebuilt',slots)
 for(const p of m.pieces)m.physics.remove(p)
 m.pieces=[]
 for(const b of m.bots)if(b.i%3||b.i/3>=ids.length)b.body.setEnabled(false)
 m.bots=m.bots.filter(b=>b.body.isEnabled())
 m.ticks=2400;m.t=37
 return m
}
function place(b,x,y,load=0){
 Object.assign(b,{x,y,a:0,live:true,stickRate:0,load:0,cargo:[],vx:0,vy:0,omega:0})
 while(b.load<load){loadCargo(b,true);b.load++}
 syncPayload(b)
 b.body.setTranslation({x,y,z:.134},true)
 b.body.setRotation({x:0,y:0,z:0,w:1},true)
}
function hit(id,n,v,offset=0,hold=false,target='dumper',targetLoad=0,cross=false){
 const m=rig([id,target]),[a,b]=m.bots
 const end=cross?6.95:.05,y=cross?1.68:0
 place(a,cross?-5.95:-2.61,y+offset,n);place(b,end,y,targetLoad)
 let peak=0,contact=-1,approach=0,dist=0
 for(let i=0;i<330;i++){
  if(contact<0)approach=a.vx
  a.requestX=contact<0||hold?v:0
  b.requestX=0
  m.ticks++;m.t+=1/60;m.physics.tick(false)
  if(b.vx>.01&&contact<0)contact=i
  peak=Math.max(peak,b.vx);dist=Math.max(dist,b.x-end)
  if(contact>=0&&i-contact>64)break
 }
 assert(contact>=0)
 console.log(cross?'Across both bumps':'Level',id,n,v,offset,hold,target,targetLoad,...[approach,peak,dist].map(x=>x.toFixed(3)))
 m.dispose()
 return dist
}
const slow=hit('dumper',56,1),moderate=hit('dumper',56,3)
const empty=hit('dumper',0,4.77),full=hit('dumper',56,4.77)
const side=hit('dumper',56,4.77,.72),heavy=hit('dumper',56,4.77,0,false,'dumper',56)
const sustained=hit('dumper',56,4.77,0,true)
assert(slow<.03&&moderate<.13&&full>empty+.02&&full>.28&&full<.38)
assert(side<full&&heavy<full&&sustained>full&&sustained<.69)
assert(hit('reblitz',55,4.8)<.4)
assert(hit('kit26',0,3.35)<.14)
assert(hit('ripcurrent',100,4.76)<.42)

// Start in the far alliance zone and leave space to recover speed after
// landing from the second bump. Measure the target's displacement.
const run=(n,hold=false)=>hit('dumper',n,4.77,0,hold,'dumper',0,true)
const lightRun=run(0),loadedRun=run(56),keepDriving=run(56,true)
assert(lightRun<loadedRun&&loadedRun<.38&&loadedRun>.28)
assert(keepDriving>.51&&keepDriving<.7)
