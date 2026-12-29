// Additional moving regressions. Keep these distinct from the original 24.
import {trial} from './experiment.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const dir=process.argv[2]||'turn'
mkdirSync(dir,{recursive:true})
const reverse=[],angular=[]
const check=(cases,s)=>{
 const q=trial({d:2,...s})
 cases.push({...s,outcome:q.outcome,twist:q.twist,delay:q.delay,rim:q.end?.margin,bore:q.bore,lower:q.lowerGap,upper:q.upperGap})
}
for(const mass of [.17,.2])for(const layer of [1,5])for(const delta of [-.018,-.01,-.005,.005,.01,.018])
 check(reverse,{e:3,v:-2,mass,layer,delta})
for(let deg=-180;deg<180;deg+=3)for(const delta of [-.01,.01])
 check(angular,{e:-2,v:1.2,mass:.2,layer:1,delta,da:deg*Math.PI/180})
for(const rows of [reverse,angular]){
 const bad=rows.filter(q=>q.outcome!=='hit')
 console.log(rows.length,'failed',bad.length,'min lower',Math.min(...rows.map(t=>t.lower)))
 if(bad.length){console.log(bad.slice(0,2));process.exitCode=1}
}
writeFileSync(dir+'/offset-turn.json',JSON.stringify({reverse,angular}))

