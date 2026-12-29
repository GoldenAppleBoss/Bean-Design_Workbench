// Retain control-loop rates while halving the contact integration interval.
// This exercises a private module instance. Published launcher.mjs stays intact.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {pose} from './experiment.mjs'
import {goals,advance,release} from './trajectory.mjs'
const dir=process.argv[2]||'convergence'
mkdirSync(dir,{recursive:true})
const original=readFileSync('launcher.mjs','utf8')
const rows=[],cases=[]
for(const [deg,delta] of [[-46,0],[0,0],[0,.018],[24,.01]])for(const mass of [.17,.2])cases.push({deg,delta,mass,layer:1})
const [names,...table]=readFileSync(dir+'/crossings.csv','utf8').trim().split('\n').map(s=>s.split(','))
for(const r of table){
 const value=k=>Number(r[names.indexOf(k)])
 if(!value('load_over_ms'))continue
 const deg=value('deg'),mass=value('mass_g')*.001,layer=value('layer')
 if(!cases.some(q=>q.mass===mass&&q.layer===layer&&q.deg===deg&&!q.delta))cases.push({deg,mass,layer,delta:0})
}
for(const n of [1,2,4]){
 const source=original.replace('step=1/2400','step=1/'+(2400*n)).replace('h.n%12','h.n%'+(12*n)).replace('h.n%40','h.n%'+(40*n)).replace('i<20;i++','i<'+(20*n)+';i++')
  .replaceAll(/from '([.][^']+)'/g,(_,r)=>"from '"+new URL(r,import.meta.url).href+"'")
 const {mount,update,shotTimeStep:dt}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
 for(const {deg,delta,mass,layer} of cases){
  const g=goals[layer===1?0:3],b=pose(g,2,-2,0,1.2,deg*Math.PI/180),h=mount(b,{mass,delta,layer})
  for(let i=0;i<4/dt&&!h.exit&&h.phase!=='Fault';i++){
   update(h,b,g,{prime:true,trigger:true})
   Object.assign(b,advance(b,dt))
  }
  const shot=h.exit&&release(h.exit,g)
  const max=k=>Math.max(h.head[k],h.grip[k])
  const row={Hz:n*2400,deg,delta,mass,layer,outcome:shot?.outcome??h.reason,margin:shot?.margin,delay:h.delay,peak:max('peakReaction'),excess:max('excess'),drift:max('drift'),bore:h.p.bore,upper:h.upperGap,lower:h.lowerGap,guide:h.s.peakTip,power:h.s.tipP}
  rows.push(row)
  console.log(row.Hz,deg,delta,mass,row.outcome,row.margin?.toFixed(4),row.peak.toFixed(4),row.drift.toFixed(7))
 }
}
writeFileSync(dir+'/convergence.json',JSON.stringify(rows,null,2))
if(rows.some(r=>r.outcome!=='hit'))process.exitCode=1

