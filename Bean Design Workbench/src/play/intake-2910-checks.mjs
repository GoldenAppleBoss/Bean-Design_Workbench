// node src/play/intake-2910-checks.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {advancePickup,feedRPM,rail,rollerReach,alignedSeed,sectionEnvelope,sectionFits} from './bio-pick.mjs'
import {intakeTread2910} from './beforecore.mjs'
import {railContact} from './bio-channel.mjs'
import {startPassive,stepPassive} from './mounted.mjs'
import {loadCargo,advanceCargo,cargoPos,channels} from './mechanisms.mjs'

// Bind the native export, inventory and the two viewer packs. A mesh may be
// supplied by the host only for the four existing Lowline receiver keepers.
function assembly(name,count){
 const get=ext=>readFileSync(new URL('../../dist/play/2910/'+name+'.'+ext,import.meta.url))
 const digest=createHash('sha256').update(gunzipSync(get('step.gz'))).digest('hex')
 const pack=JSON.parse(gunzipSync(get('bin')))
 const lines=get('csv').toString('utf8').trimEnd().split(/\r?\n/).slice(1)
 assert.equal(lines.length,count)
 const key=(label,group)=>group+' / '+label.replace(/^2910 solid /,'2910 · ')
 const labels=[],keepers=[],supplier=new Map()
 for(const [i,line] of lines.entries()){
  // Only the family field may contain quoted commas in these inventories.
  const fields=line.split(',')
  assert.equal(+fields[0],i+1)
  assert.equal(fields.at(-1),digest,name+' STEP mismatch at row '+(i+1))
  assert(+fields.at(-2)>0)
  if(name==='biobean'&&i===187){
   assert.equal(fields[1],'4205 part 1')
   assert(Math.abs(+fields.at(-2)-2516.120839)<.00001,'Vendor motor volume changed')
  }
  if(name==='lowline'&&fields[2]==='receiver keeper')keepers.push(fields[1])
  else labels.push(key(fields[1],fields.at(-3)))
  if(name==='lowline'&&fields[2]==='supplier CAD'){
   assert(!supplier.has(fields[1]))
   supplier.set(fields[1],{group:fields.at(-3),volume:+fields.at(-2)})
  }
 }
 if(name==='lowline'){
  assert.deepEqual(keepers,['Keeper R rail','Keeper L rail','Keeper Rear sheet','Keeper Front sheet'])
  // The two original X44 solids are rigid. Each guide spline rotates
  // independently of its case. Check volume in mm³ after the STEP round trip.
  const volume=(label,group)=>{
   const row=supplier.get(label)
   assert(row,label+' absent from supplier CAD')
   assert.equal(row.group,group,label+' motion')
   return row.volume
  }
  assert.equal(supplier.size,6)
  assert(Math.abs(volume('Divider WCP-0941 X44 body and shaft','fixed')-112107.30835)<.1)
  // STEP export/import shifts the terminal by about 0.1664 mm³.
  // Bound that drift to 0.01 percent of the original supplier volume.
  assert(Math.abs(volume('Divider WCP-0941 X44 terminal','fixed')-2515.77115)<2515.77115*1e-4)
  for(const side of ['L','R']){
   const prefix=side+' Guide REV-41-3336 '
   const rotor=volume(prefix+'output spline','guide')
   assert(rotor<100)
   assert(Math.abs(volume(prefix+'housing','input')+rotor-25755.75704)<.1)
  }
  assert(!pack.parts.some(p=>/X44 motor envelope|Guide servo housing envelope/.test(p.label)))
  assert.equal(new Set(pack.parts.map(p=>p.key)).size,pack.parts.length)
 }
 assert.deepEqual(pack.parts.map(p=>key(p.label,p.group)).sort(),labels.sort())
 return pack
}
const installed=assembly('biobean',445)
assert.equal(assembly('lowline',392).parts.length,388)
assert.equal(installed.parts.length,445)
assert.deepEqual(new Set(installed.parts.map(p=>p.group)),new Set(['fixed','input']))
assert.equal(new Set(installed.parts.map(p=>p.key)).size,installed.parts.length)
assert(!('poses' in installed)&&!('K' in installed))
assert.deepEqual(installed.J,[207.44,223.82675102667])
assert.equal(installed.stroke,101.5)
const matching=re=>installed.parts.filter(p=>re.test(p.label))
assert.equal(matching(/swing cheek|H E C carrier|R E rocker|Orbit reverse|Flared entry|Tie inner shoe/i).length,0)
assert.equal(matching(/Rigid upper bearing rail/).length,2)
assert.equal(matching(/Rigid fixed lower bearing plate/).length,2)
assert.equal(matching(/Continuous transfer tie tube/).length,1)
assert.equal(matching(/Receiver bulkhead/).length,2)
assert.equal(matching(/Pickup belt/).length,7)
assert.equal(matching(/fixed lower M5x85/).length,4)
assert.equal(matching(/Tower welded doubler/).length,1)
assert.equal(matching(/upper rail [01] 24 mm distance tube/).length,4)
assert.equal(matching(/upper rail [01] M5x45/).length,4)
const guides=matching(/Internal transfer cheek/)
assert.equal(guides.length,2)
assert.equal(matching(/Internal tube saddle/).length,2)
assert.equal(matching(/guide post|guide flat|Short formed|guide top flange/i).length,0)
assert.equal(matching(/H interference hub/).length,2)
// Clearance over a broadside Seed resting on the upper tangent of L.
// The saddle is behind the tangent. The incoming Seed crosses the nip
// under power, so this clearance alone cannot establish pickup.
const crest=.0381481+.0175+.14732
for(const p of installed.parts){
 if(p.spin)assert(installed.axes[p.spin]?.length===3)
 const v=Buffer.from(p.v,'base64')
 let maxX=-Infinity
 for(let i=0;i<v.length;i+=12){
  let x=v.readFloatLE(i),y=v.readFloatLE(i+4),z=v.readFloatLE(i+8)
  assert(Number.isFinite(x+y+z)&&z>.015)
  if(guides.includes(p)){
   assert(x>=.40099&&x<=.58501&&Math.abs(y)<=.20167&&Math.abs(y)>=.13799)
   if(z>=.20499){
    assert(z<=.28001&&z>crest+.002)
   }else{
    assert(x>=.48499&&z>=.10799)
    assert(Math.abs(y)>=Math.max(.159,.304-z)-.00001)
   }
  }
  const rad=installed.stroke*Math.PI/180
  const [jx,jz]=installed.J.map(a=>a*.001)
  maxX=Math.max(maxX,jx+(x-jx)*Math.cos(rad)-(z-jz)*Math.sin(rad))
 }
 if(p.group==='input')assert(maxX<.3556, 'Stow protrusion '+p.label+' '+maxX)
}
assert(Math.abs(installed.axes.N[0]-622.15647)<.001)
assert(Math.abs(installed.axes.N[1]-161.33537)<.001)
assert.deepEqual(installed.axes.R,[336.44,324,24/14])
const limits=sectionEnvelope(true)
assert(Math.abs(limits.minimum-147.15649)<.001)
assert(Math.abs(limits.maximum-147.73642)<.001)
assert(sectionFits(147.32,true)&&!sectionFits(147.74,true))
assert(sectionFits(147.70,true)&&!sectionFits(147.70,false))
for(let i=-1050;i<=3040;i++){
 const {above,below,pinch}=railContact(i/10,147.32,undefined,true)
 assert(above>0&&below>0&&pinch<20)
}
// The earlier square guide snagged these oblique approaches. Model the
// same loaded speed response as the field controller from both start planes.
for(const [speed,deg,mm] of [[2.5,32.5,52.5],[2.7,32.5,52.5],[2.9,35,45],[2.9,32.5,67.5],
 [3.1,30,60],[3.1,32.5,67.5],[3.3,27.5,52.5],[3.3,90,-45],[3.3,-90,75]]){
 const yaw=deg*Math.PI/180
 for(const forward of [.87,rollerReach(yaw,.07366,.07366,true)]){
  const tread=intakeTread2910({a:0,vx:speed,vy:0})
  const s=startPassive({speed,tread,forward,side:mm/1000,yaw,loadRecovery:true})
  assert.equal(stepPassive(s,1.21),'ready',JSON.stringify({speed,deg,mm,forward,fault:s.fault}))
  assert(s.peakClosure<=.020&&s.sideDeflection<=.020)
  assert(!s.freeTicks&&!s.unopposed)
  if(speed===3.3)assert(s.loadTick!=null&&s.driveTravel>tread*s.age)
 }
}
// All nine pre-repair jams. Fix the actual tread speed, bypass load recovery,
// and verify the entry beam and selected seat with and without a rear Seed.
const underpoweredYaw=27.5*Math.PI/180
const atRoller=rollerReach(underpoweredYaw,.07366,.07366,true)
for(const [side,speed,tread,forward] of [
 ...[1.15,1.275,1.40].flatMap(v=>[atRoller,.87].map(x=>[.0525,v,2.05,x])),
 [.0675,1.15,2.05,atRoller],[.0675,1.15,2.05,.87],[.0675,1.15,2.10,.87]
])for(const j of [0,1]){
 const yaw=underpoweredYaw,z=.07366
 const passive=startPassive({forward,z,speed,tread,yaw,side,loadRecovery:false})
 passive.mounted2910=true
 const f={j,forward,side,z,age:0,yaw,roll:0,size:147.32,entered:false,reverse:false,passive}
 const b={m:{id:'biobean'},acquiring:f,load:j+1,seedCenters:j?[rail.rear,rail.door]:[rail.door],
  seedSides:j?[0,side]:[side],seedYaws:j?[0,yaw]:[yaw],mouth:1,deploy:0,rpm:feedRPM}
 let result
 for(let frame=0;frame<120;frame++){
  result=advancePickup(b,1/60)
  if(['seated','timeout','release','hold'].includes(result))break
 }
 assert.equal(result,'seated',JSON.stringify({side,speed,tread,forward,j,result,fault:f.fault}))
 assert(alignedSeed(b,j))
 if(j)assert.equal(b.seedCenters[0],rail.rear)
 assert.equal(passive.tread,tread)
 assert(!passive.freeTicks&&!passive.unopposed)
 assert(passive.peakClosure<=.020&&passive.sideDeflection<=.020)
}

// Bound the piece by the ends of the actual lower tread, allowing for
// its small lateral offset. The lead roller must engage before steering.
const [tread]=matching(/^L tread sleeve$/)
const verts=Buffer.from(tread.v,'base64')
let left=-Infinity,right=Infinity
for(let i=0;i<verts.length;i+=12){
 const y=verts.readFloatLE(i+4)
 left=Math.max(left,y)
 right=Math.min(right,y)
}
assert(Math.abs(left-.19375)<1e-5&&Math.abs(right+.19210)<1e-5)
// Check the complete cross-section of a flat incoming Seed at the two
// tread limits. The end-on ellipse has the least clearance at a given z.
for(let mm=108;mm<=147.32;mm+=.01){
 const z=mm*.001, radius=.07366
 const edge=Math.max(left,-right)-radius+Math.sqrt(Math.max(0,radius**2-(z-radius)**2))
 assert(Math.max(.159,.304-z)>edge,'Guard intrudes into the pickup opening')
}
for(let degrees=-90;degrees<=90;degrees+=5){
 const yaw=degrees*Math.PI/180
 const reach=Math.hypot(.127*Math.cos(yaw),.07366*Math.sin(yaw))
 for(const side of [right+reach,left-reach])for(const speed of [1.15,2.3,3.3]){
  const p=startPassive({yaw,side,forward:.87,speed,tread:intakeTread2910({vx:speed,vy:0,a:0}),loadRecovery:true})
  const result=stepPassive(p,1.21)
  const report=JSON.stringify({speed,degrees,side,result,fault:p.fault,first:p.firstRoller,guide:p.guideTick})
  assert.equal(result,'ready',report)
  assert(p.firstRoller<=p.firstPinch&&p.firstPinch<p.guideTick,report)
  assert(!p.freeTicks&&!p.unopposed&&p.peakClosure<=.020&&p.sideDeflection<=.020,report)
 }
}

const stopped=startPassive({forward:.635,speed:0,grip:0,lower:0})
assert.equal(stepPassive(stopped,1.3),'fault')
for(const j of [0,1])for(const degrees of [0,30,60,90,-30,-60,-90])for(const side of [-.06,0,.06]){
 const yaw=degrees*Math.PI/180,forward=rollerReach(yaw,.07366,.07366,true)
 const passive=startPassive({forward,z:.07366,speed:1.4,tread:2.15,yaw,side})
 passive.mounted2910=true
 const f={j,forward,side,z:.07366,age:0,yaw,roll:0,size:147.32,entered:false,reverse:false,passive}
 const b={m:{id:'biobean'},acquiring:f,load:j+1,seedCenters:j?[rail.rear,rail.door]:[rail.door],
  seedSides:j?[0,side]:[side],seedYaws:j?[0,yaw]:[yaw],mouth:1,deploy:0,rpm:feedRPM}
 let result
 for(let frame=0;frame<120;frame++){
  result=advancePickup(b,1/60)
  if(['seated','timeout','release','hold'].includes(result))break
 }
 assert(result==='seated'&&alignedSeed(b,j),JSON.stringify({j,degrees,side,result,fault:f.fault}))
}

// Check the two lanes from the installed entry trace into the first
// magazine station using the actual Playground cargo controller.
const bot={m:{id:'summit',game:'heist'},type:'bubble',cargo:[]}
for(const y of [-.10795,.10795])loadCargo(bot,false,[.729,y,.0889])
assert.equal(bot.cargo.length,2)
for(let i=0;i<90;i++){
 advanceCargo(bot,1/60)
 for(const piece of bot.cargo)assert(cargoPos(bot,piece).every(Number.isFinite))
}
for(const c of bot.cargo){
 const guide=channels(bot)[c.lane]
 assert(guide.mountedSamples>10)
 assert(Math.abs(c.s-guide.stage)<.0001)
}
