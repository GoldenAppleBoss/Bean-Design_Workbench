// Playground checks exercise the live Match and Rapier world, including the
// actual entrance pose, first contact, two-piece control, exit and flight.
import assert from 'node:assert/strict'
import {Match,lineup,library} from './engine.mjs'
import {syncPayload} from './drive.mjs'
import {inputs} from './input.mjs'
import {r2Controls} from './bioturret-ui.mjs'
const close=(a,b,tol=.00001)=>assert(Math.abs(a-b)<tol,[a,b].join(' vs '))
const match=(id='bioturret',second=false)=>{
 const slots=lineup('beforecore')
 slots[0].id=id
 if(second)slots[3].id='bioturret-fixed'
 return new Match('beforecore',slots,1833,[],1)
}
function frozenInventory(m,count){
 assert.equal(m.inventory(),count)
 for(const b of m.turretBots){
  assert.equal(b.load,b.r2.seeds.length)
  assert(b.load>=0&&b.load<=2)
  for(const v of [b.x,b.y,b.a,b.turretYaw,b.shuttleYaw,b.rpm,b.mass,b.inertia])assert(Number.isFinite(v))
  if(b.fixed){close(b.turretYaw,0);close(b.shuttleYaw,0)}
  if(!b.engaged)close(b.mass,b.empty+.17*b.load)
 }
}
function identity(){
 const original=lineup('beforecore')
 assert(original.every(s=>s.id==='biobean'))
 const normal=new Match('beforecore',original)
 assert(!normal.bots.some(b=>b.r2))
 assert.equal(normal.constructor.name,'BeforeCore')
 normal.dispose()
 for(const [id,empty] of [['bioturret',63.502861],['bioturret-fixed',61.985451]]){
  assert.equal(library[id].game,'beforecore')
  const m=match(id),b=m.bots[0]
  assert.equal(b.m.id,id);close(b.empty,empty);close(b.top,.878)
  close(b.r2.seeds[0].x,.159)
  assert.equal(m.inventory(),60)
  m.previewClimb(0)
  for(let i=0;i<600&&!m.done;i++)m.step()
  assert(m.done&&b.lift&&b.barnLocked&&!b.barnPower)
  assert.equal(b.end,10);assert.equal(b.load,0);assert.equal(m.inventory(),60)
  m.dispose()
 }
 assert.equal(inputs('beforecore',new Set(['BracketLeft']),null).r2Yaw,1)
 assert.equal(inputs('beforecore',new Set(['BracketRight']),null).r2Yaw,-1)
 assert(r2Controls(false).includes('D-pad'))
 assert(!r2Controls(true).includes('D-pad'))
 console.log('Independent selection, mass, control mapping and both Barn previews verified')
}
export function pair(heading=0,id='bioturret',initial=1,spacing=2.48){
 const m=match(id),b=m.bots[0]
 try{
  // Practice fixture only. Stage two real, broadside floor bodies on a
  // clear lane. Return unused preloads to supply. No piece is positioned
  // or attributed to a pickup after the initial state.
  m.ticks=1080;m.t=15;m.human=()=>{}
  const drive=m.drive.bind(m)
  m.drive=(bot,u)=>{if(bot===b)drive(bot,u)}
  for(const o of m.bots)if(o!==b)o.body.setEnabled(false)
  m.supply[b.team]+=b.load;b.r2.seeds.length=0;b.load=0;syncPayload(b)
  b.body.setTranslation({x:-2.0,y:0,z:.134},true);b.x=-2;b.y=0
  b.r2Heading=heading*Math.PI/180;b.r2Manual=!b.fixed
  const floor=[-.25,-.25+spacing].map(x=>{m.supply[b.team]--;return m.drop(x,0,.07366,0,0,0,b.team).id})
  const releases=[],tags=new Set()
  for(let i=0;i<900;i++){
   const full=b.load===2||b.tries>0
   m.step(0,{intake:!full,x:!full&&b.mouth===1?initial/b.speed:0,score:full})
   frozenInventory(m,60)
   for(const p of b.r2.seeds)if(p.contact)tags.add(p.fieldId)
   for(const f of m.flights)if(f.b===b&&!releases.some(r=>r.id===f.id))releases.push({id:f.id,t:m.t,heading:b.turretYaw*180/Math.PI,v:f.velocity})
   if(b.tries===2&&!m.flights.length)break
  }
  const result={heading,id,initial,spacing,floor,contact:[...tags],releases,hits:b.hits,misses:b.misses,
   retained:b.r2.seeds.map(p=>({stage:p.stage,x:p.x,y:p.y,z:p.z})),events:b.r2.events.slice(1).map(e=>e.what)}
  console.log(JSON.stringify(result))
  for(const f of releases){
   assert(floor.includes(f.id)&&tags.has(f.id))
   if(!b.fixed)close(f.heading,heading,.27)
  }
  return result
 }finally{m.dispose()}
}
function whole(){
 const m=match('bioturret',true)
 try{
  for(let k=0;k<9360;k++){
   m.step();frozenInventory(m,60)
  }
  assert(m.done)
  console.log(JSON.stringify({mixed:m.turretBots.map(b=>({id:b.m.id,hits:b.hits,releases:b.tries,end:b.end,events:b.r2.events.reduce((d,e)=>(d[e.what]=(d[e.what]||0)+1,d),{})})),inventory:m.inventory()}))
 }finally{m.dispose()}
}
if(process.argv[1]?.endsWith('bioturret-match-checks.mjs')){
 const index=process.argv.indexOf('--sweep')
 if(index!==-1){
  const start=Number(process.argv[index+1]),step=Number(process.argv[index+2])
  assert(Number.isInteger(start)&&Number.isInteger(step)&&step>0)
  for(let angle=start;angle<=180;angle+=step)pair(angle)
 }else identity()
 if(index===-1&&!process.argv.includes('--identity')){
  for(const a of [-180,-90,0,90,180])pair(a)
  pair(0,'bioturret-fixed')
  pair(90,'bioturret',.9,1.5)
  if(!process.argv.includes('--pairs'))whole()
 }
}
