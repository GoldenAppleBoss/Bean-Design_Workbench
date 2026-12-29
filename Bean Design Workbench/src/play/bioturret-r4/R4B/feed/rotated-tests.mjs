import {bench} from './rotate.mjs'
import {setup} from './spec.mjs'
import fs from 'node:fs'
const rows=[],sample=[],ingress=[],delta=[],converge=[],waiting=[],tuned=setup
for(const m of [.170,.200])for(const layer of [1,5]){
 for(let heading=-180;heading<=180;heading++){
  // Pick the closer of the two tips. The receiver turns at most a quarter revolution.
  const deg=heading>90?heading-180:heading< -90?heading+180:heading
  const trace=[0,-90,90].includes(heading)?[]:null
  const r=bench({m,layer,deg,trace,...tuned})
  rows.push({heading,...r})
  if(trace)sample.push({cfg:{case:'center'},...r,trace})
 }
 for(const deg of [-90,0,90]){
  for(const dt of [1/4800,1/9600])converge.push({dt,...bench({m,layer,deg,dt,...tuned})})
  for(const wait of [.35,.6,1.2])waiting.push({wait,...bench({m,layer,deg,wait,...tuned,span:wait-.045})})
 }
 for(const off of [-.018,-.010,-.005,.005,.010,.018]){
 delta.push(bench({m,layer,deg:0,delta:off,...tuned}))
 ingress.push(bench({m,layer,deg:0,delta:off,early:true,...tuned}))
 }
}
fs.writeFileSync('feed/rotated-tests.json',JSON.stringify({rows,delta,ingress,converge,waiting}))
fs.writeFileSync('feed/rotated-paths.json',JSON.stringify({rows:sample}))
for(const a of [rows,delta,ingress,converge,waiting]){
 const ok=a.filter(i=>i.exit)
 const range=fn=>[Math.min(...ok.map(fn)),Math.max(...ok.map(fn))]
 console.log(a.length,ok.length,'time',range(i=>i.t),'minimum',range(i=>i.holdZ[0]),'max offset',range(i=>i.maxOff),'pitching',range(i=>i.spin),'flight',range(i=>i.unguided),'v',range(i=>Math.hypot(i.v,i.vz)))
}
