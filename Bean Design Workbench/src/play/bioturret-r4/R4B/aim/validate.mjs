// Stationary, moving, held-out and negative controls. No position changes by the planner.
import {trial} from './experiment.mjs'
import {reset,control} from './arena.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const {min,max,PI,hypot}=Math
const out=process.argv[2]||'initial'
mkdirSync(out,{recursive:true})
const save=(f,data)=>writeFileSync(out+'/'+f+'.json',JSON.stringify(data))
const files=['hardware.mjs','trajectory.mjs','launcher.mjs','lead.mjs','arena.mjs','experiment.mjs','validate.mjs','calibration.json','contact.mjs','../../R4/play/bioturret-flight.mjs','../../R4/play/bio-layout.json']
const digest=Object.fromEntries(files.map(f=>[f,createHash('sha256').update(readFileSync(f)).digest('hex')]))
function summary(name,rows){
 const count={}
 for(const r of rows)count[r.outcome]=(count[r.outcome]||0)+1
 const released=rows.filter(t=>t.delay),hits=rows.filter(t=>t.outcome==='hit')
 const bounds=(xs,f)=>xs.length?[min(...xs.map(f)),max(...xs.map(f))]:null
 const metric={n:rows.length,count,delay:bounds(released,q=>q.delay),margin:bounds(hits,q=>q.end.margin),
  bore:bounds(released,q=>q.bore),rpm:bounds(released,q=>q.feed.rpm),speed:bounds(released,q=>hypot(q.feed.pose.vx,q.feed.pose.vy)),
  guideForce:bounds(rows,q=>q.tipN),guidePower:bounds(rows,q=>q.tipP),grip:bounds(rows,q=>q.yawNm[1]),head:bounds(rows,q=>q.yawNm[0])}
 assert(Number.isFinite(metric.head[1]+metric.grip[1]))
 save(name,rows)
 console.log(name,rows.length,count)
 return metric
}
const base=[],adverse=[],negative=[],offset=[]
for(const mass of [.17,.2])for(const [d,e,u,v]of [[2,0,0,0],[2,-3,0,2],[2,3,0,-2],[2,-4.5,0,3],[1.7,-3.5,0,2.5],[3.5,0,-1,0],[.8,0,.65,0],[3.1,-2.1,-.7,1.45]]){
 const k={d,e,u,v,mass}
 base.push(trial({...k,trace:!u&&v===2}))
 if(v&&v!==1.45)negative.push(trial({...k,manual:true}))
}
for(const mass of [.17,.20])for(const layer of [1,5])for(const delta of [-.018,-.010,-.005,.005,.010,.018])offset.push(trial({mass,layer,delta,d:2,e:-2,v:1.2}))
for(const mass of [.17,.2])for(const fault of [{stale:true},{brake:-5},{mu:.8},{mu:1.1},{wind:[.75,.4,0]},{air:{cpFraction:-.06,crossCd:.67}},{air:{axialCd:.48,liftSlope:.7}},{d:4.75}])
 adverse.push({fault,...trial({d:2,e:-2,v:1.2,mass,...fault})})
const report={digest,base:summary('base',base),offset:summary('offset',offset),adverse:summary('adverse',adverse),negative:summary('negative',negative)}
const drives=[]
for(const mass of [.17,.2])for(const manual of [false,true]){
 const w=reset({mass,manual})
 for(let i=0;i<530&&!w.result;i++)control(w,{x:1,trigger:true,prime:true})
 drives.push({mass,manual,result:w.result,margin:w.flight?.margin,speed:w.h.fire?.pose.vx,feed:w.h.fire?.feed,delay:w.h.delay})
}
report.drives=drives
const matrix=[]
if(!process.argv.includes('--quick')){
 for(let deg=-180;deg<=180;deg++){
  for(const mass of [.17,.2])for(const layer of [1,5]){
   const index=layer===1?0:3
   const r=trial({mass,layer,da:deg*PI/180,d:2,e:-2,v:1.2,index})
   matrix.push({deg,...r})
  }
 }
 report.sweep=summary('heading',matrix)
}
writeFileSync(out+'/report.json',JSON.stringify(report,null,1))
if(base.some(x=>x.outcome!=='hit')||matrix.some(x=>x.outcome!=='hit')||offset.some(x=>x.outcome!=='hit')||negative.some(x=>x.outcome!=='miss')||drives.some(x=>x.result!==(x.manual?'miss':'hit')))process.exitCode=1

