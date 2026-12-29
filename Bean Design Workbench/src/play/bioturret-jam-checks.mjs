// Live Beforecore / Rapier pickup regression. The only placed objects are
// initial floor bodies. The ordinary driver and simulation own all motion,
// ownership changes, contacts, motor commands, jams and releases thereafter.
import assert from 'node:assert/strict'
import {Match,lineup} from './engine.mjs'
import {syncPayload} from './drive.mjs'
import {inputs} from './input.mjs'

function fixture({offset=0,yaw=0,preload=false,speed=1.15,stop=false,reverse=false,fixed=false}={}){
 const slots=lineup('beforecore')
 slots[0].id=fixed?'bioturret-fixed':'bioturret'
 const m=new Match('beforecore',slots,1833,[],1),b=m.bots[0]
 try{
  m.ticks=1080;m.t=15;m.human=()=>{}
  const drive=m.drive.bind(m)
  m.drive=(bot,u)=>{if(bot===b)drive(bot,u)}
  for(const o of m.bots)if(o!==b)o.body.setEnabled(false)
  if(!preload){m.supply[b.team]+=b.load;b.r2.seeds.length=0;b.load=0;syncPayload(b)}
  b.body.setTranslation({x:-2,y:0,z:.134},true);b.x=-2;b.y=0
  b.r2Manual=!fixed
  m.supply[b.team]--
  const floor=m.drop(-.92,offset,.07366,0,0,0,b.team),id=floor.id
  if(yaw){
   floor.q={x:0,y:0,z:Math.sin(yaw*Math.PI/360),w:Math.cos(yaw*Math.PI/360)}
   floor.body.setRotation(floor.q,true)
  }
  let first,clear,brake=false,seen=false,back=false,transfer=false,peak=0,retained=false,launch
  for(let i=0;i<540;i++){
   const t=i/60,p=b.r2.seeds.find(p=>p.fieldId===id)
   const loose=m.pieces.find(p=>p.id===id)
   if(p&&first==null)first=t
   if(p?.x<=.65||loose?.x-b.x<=.65)brake=true
   if(p?.contact)seen=true
   if(p?.x<.30&&clear==null)clear=t
   if(p?.inPinch)peak=Math.max(peak,p.inPinch)
   back||=b.r2.recovery?.mode==='back'
   transfer||=b.r2.recovery?.mode==='meter'
   const eject=reverse&&first!=null&&t-first>=(offset===0?0:.13)
   const hold=clear!=null||stop&&brake||eject
   m.step(0,{intake:clear==null&&!eject,x:!hold&&b.mouth===1?speed/b.speed:0,
    score:clear!=null&&!reverse,eject})
   assert.equal(m.inventory(),60)
   assert(b.load>=0&&b.load<=2)
   if(eject&&m.pieces.some(f=>f.id===id)){
    retained=!preload||b.r2.seeds.some(p=>p.fieldId==='preload-0')
    break
   }
   if(b.r2LastShot?.q.fieldId===id){launch=t;break}
   if(mouthOnly&&!reverse&&clear!=null)break
  }
  return {offset,yaw,preload,speed,stop,reverse,fixed,first,clear,launch,
   back,transfer,seen,retained,peak,state:b.r2.state,stalled:b.r2Stalled,
   pickupNm:b.r2.pickupNm,count:b.tries,out:b.r2.events.some(e=>e.what==='ejected'),overload:b.r2.overload,collision:b.r2.collision,
   final:b.r2.seeds.map(({fieldId,x,y,z,stage})=>({fieldId,x,y,z,stage}))}
 }finally{m.dispose()}
}

// Run from Workbench with node src/play/bioturret-jam-checks.mjs.
// --quick exercises broadside center, tie and floor faults. --mouth
// stops at the first index entry for isolated commissioning.
const quick=process.argv.includes('--quick'),mouthOnly=process.argv.includes('--mouth')
const failures=[],samples=[]
assert(inputs('beforecore',new Set(['KeyQ']),null).eject)
function check(options){
 const r=fixture(options)
 samples.push(r)
 const travel=r.clear-r.first
 const pass=r.reverse?r.retained&&r.out&&r.count===0:
  travel>0&&travel<2.5&&(mouthOnly||r.launch>r.clear&&r.count===1+Number(r.preload))
 if(!pass||!r.seen||r.overload||r.collision||r.stalled||!(r.peak>0&&r.peak<.035)||
    !(r.pickupNm>0&&r.pickupNm<.55389))failures.push(r)
}
for(const yaw of quick?[0]:[0,30,60,90])
 for(const offset of quick?[0,.02,.12]:[0,.01,.02,.05,.08,.12,-.02,-.08,-.12])
  for(const stop of [false,true])for(const preload of [false,true])check({offset,yaw,stop,preload})
for(const offset of [0,.12,-.12])for(const preload of [false,true])
 check({offset,preload,stop:true,reverse:true})
for(const r of failures)console.error(JSON.stringify(r))
const deliveries=samples.filter(r=>!r.reverse)
console.log(JSON.stringify({pickups:deliveries.length,releases:deliveries.filter(r=>r.launch).length,
 outtakes:samples.filter(r=>r.out).length,regrips:deliveries.filter(r=>r.back).length,
 meters:deliveries.filter(r=>r.transfer).length,failures:failures.length,
 maxMouthSeconds:Math.max(...deliveries.map(r=>r.clear-r.first)),
 peakIndexNm:Math.max(...samples.map(r=>r.pickupNm)),
 sampledPinchMm:1000*Math.max(...samples.map(r=>r.peak))}))
assert.equal(failures.length,0)
