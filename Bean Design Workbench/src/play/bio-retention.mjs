// Mounted contact through the receiver, measured support in the magazine,
// then unconstrained flight across the gap between meter and shooter.
// The post-receiver path is a kinematic clearance screen, not a force solver.
import assert from 'node:assert/strict'
import {startPassive} from './mounted.mjs'
import {railContact,meterEnd,wheelCenter} from './bio-channel.mjs'
import {rearFeed,rail,advancePickup,feedRPM,alignedSeed} from './bio-pick.mjs'
import {intakeTread2910} from './beforecore.mjs'

const {sin,cos,hypot,sqrt,abs,min,max,PI}=Math
const pitch=37*PI/180,feed=rearFeed()
function support(side,centres,width){
 const outside=max(0,min(...centres.map(y=>abs(y-side)))-width)
 return .07366*sqrt(max(0,1-(outside/.1268)**2))
}
function lastContact(offset){
 const radius=support(offset,[-.023,.023],.0075)
 return meterEnd/1000-sqrt((radius+.033748)**2-.103**2)
}
function flight(offset,speed,sideSpeed=0,upSpeed=0){
 const start=lastContact(offset)
 for(let n=0;n<4800;n++){
  const t=n/24000,v=speed-9.81*sin(pitch)*t
  if(v<=0)return {fault:'rollback'}
  const s=start-speed*t+.5*9.81*sin(pitch)*t*t
  const z=upSpeed*t-.5*9.81*cos(pitch)*t*t,y=offset+t*sideSpeed
  const tire=support(y,[-.059,0,.059],.01277)+.0508
  if(abs(y)+.127>.1452)return {fault:'side web'}
  if(hypot(s-wheelCenter/1000,.1158-abs(z))<=tire)return {t,sag:abs(z),span:start-s}
  if(s<wheelCenter/1000)return {fault:'miss'}
 }
 return {fault:'timeout'}
}
const stats={pickups:0,rails:0,flights:0,delay:Infinity,side:0,deflection:0,coast:0,sag:0}
const faults={}
function fail(reason){faults[reason]=(faults[reason]||0)+1}
for(let deg=-90;deg<=90;deg+=5)for(let fraction of [-1,-.75,-.5,-.25,0,.25,.5,.75,1])for(let speed of [1.15,2.3,3.3]){
 const yaw=deg*PI/180,side=fraction*((fraction<0?.1921:.19375)-hypot(.127*cos(yaw),.07366*sin(yaw)))
 const tread=intakeTread2910({vx:speed,vy:0,a:0})
 const p=startPassive({forward:.87,yaw,side,speed,tread,loadRecovery:true})
 p.mounted2910=true
 const f={j:0,forward:.87,side,z:.07366,age:0,yaw,roll:0,size:147.32,entered:false,reverse:false,passive:p}
 const b={m:{id:'biobean'},acquiring:f,load:1,seedCenters:[rail.door],seedSides:[side],seedYaws:[yaw],mouth:1,deploy:0,rpm:feedRPM}
 let result
 for(let i=0;i<150;i++){
  result=advancePickup(b,1/60)
  if(['seated','timeout','hold','release'].includes(result))break
 }
 stats.pickups++
 if(result!=='seated'||!alignedSeed(b,0)){console.error({deg,fraction,speed,issue:p.fault});fail(p.fault||result);continue}
 if(p.freeTicks||p.unopposed)fail('lost pinch')
 if(p.peakClosure>.020||p.sideDeflection>.020)fail('compression')
 if(p.guideTick!=null)stats.delay=min(stats.delay,(p.guideTick-p.firstPinch)/1200)
 stats.side=max(stats.side,abs(p.side))
 stats.deflection=max(stats.deflection,p.sideDeflection)
 const hit=flight(b.seedSides[0],feed.speed)
 if(hit.fault)fail(hit.fault)
}
for(let mm=-18;mm<=18;mm++){
 // The ballistic calculation above starts at the same finite-band release.
 const leave=lastContact(mm*.001)
 for(let x=3022;x/10000>leave;x--){
  const {above,below,pinch}=railContact(x/10,147.32,mm,true)
  stats.rails++
  if(above<=0||below<=0||pinch>20)fail('rail contact')
 }
 for(let factor of [.8,1,1.2])for(let up of [-.05,0,.05]){
  const hit=flight(mm*.001,feed.speed*factor,0,up)
  stats.flights++
  if(hit.fault)fail(hit.fault)
  else {stats.coast=max(stats.coast,hit.t);stats.sag=max(stats.sag,hit.sag)}
 }
}
assert.equal(flight(0,.1).fault,'rollback')
assert.equal(flight(.018,feed.speed,.1).fault,'side web')
console.log({stats,faults})
assert(stats.delay>0)
assert.deepEqual(faults,{})
