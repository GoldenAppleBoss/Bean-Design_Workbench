import {setup} from './spec.mjs'
import {bench} from './rotate.mjs'
import fs from 'node:fs'
const prep=[],trace=[]
const q=bench({...setup,m:.170,layer:1,deg:0,prep,trace})
if(!q.exit)throw Error('No verified exit')
fs.writeFileSync('feed/trigger-replay.json',JSON.stringify({prep,trace,...q}))
console.log(q.t,q.vx,q.vz,q.x,q.z,prep.length,trace.length)
