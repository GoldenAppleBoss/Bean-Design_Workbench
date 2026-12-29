// Regenerate the contact-only browser module and RPM observations from the same local installation.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {bench} from '../feed/rotate.mjs'
import {bank} from '../feed/barrel-test.mjs'
import {feed,settings} from './hardware.mjs'
import {launch} from './trajectory.mjs'
const inputs={}
function read(name){
 const s=fs.readFileSync(name,'utf8')
 inputs[name]=createHash('sha256').update(s).digest('hex')
 return s
}
read('../feed/spec.mjs')
const original=read('../feed/barrel-test.mjs')
if(!original.includes('export function shot('))throw Error('Review new solver export')
fs.writeFileSync('contact.mjs',original.split('export function shot(')[0].replace("if(s.priming&&s.state!=='fire'){","if(s.priming){"))
const params=read('../feed/rotate.mjs')
read('hardware.mjs')
const {beltz,entry,r,inertiaU,inertiaL}=settings
const setup={variant:'drive',ref:.398,seconds:1.1,layout:{...bank,beltz,entry,r},inertiaL,inertiaU,dur:.50,pairs:0,recvK:.65,low:1.6,high:4.8,draw:.001,span:.155,guide:.127,wallMu:.30,tipK:2500,creep:.12}
const init={}
for(const mass of [170,200])for(const layer of [1,5]){
 const name='../feed/capture-drive-nominal-'+mass+'-'+layer+'.csv'
 init[mass+'-'+layer]=read(name).trim().split('\n').at(-1).split(',').slice(0,24).map(Number)
}
const rows=[],rejected=[]
for(const ratio of [1.2,1.35,1.5,1.6])for(let rpm=1550;rpm<=2100;rpm+=50){
 const ks=[.17,.2].map(m=>launch(bench({...setup,m,motor:feed,layer:1,deg:0,rpm,ratio})))
 if(ks.every(q=>q&&q.bore>.001))rows.push({rpm,ratio,ks})
 else rejected.push({rpm,ratio})
}
fs.writeFileSync('calibration.json',JSON.stringify({inputs,setup,init,rows,rejected}))
console.log(rows.length,'accepted',rejected.length,'rejected')

