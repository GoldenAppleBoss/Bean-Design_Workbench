'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
require('./transport.js')
const folder=path.join(__dirname,'../../dist/assets/lowline/')
const traces=process.argv[3]
if(traces)fs.mkdirSync(traces,{recursive:true})
const robot=require(folder+'summit-h.json')
require(folder+'low-vendor-h.js')
assert.deepEqual(robot.transport,{...LowFeed.arch,guard:robot.deployment.contact.guard,foldPivot:findPart('nose').pivot,apronPivot:findPart('apron').pivot})
function findPart(id){return robot.parts.find(p=>p.id===id)}
assert.throws(()=>LowFeed.run({dt:0,deployment:robot.deployment}))
assert.throws(()=>LowFeed.run(),/CAD/)
assert.deepEqual(robot.deployment,require('./drive-load.cjs')(robot))
const {gear,efficiency,maxReturnA,peakGravityNm,returnCapacityNm,contact}=robot.deployment
assert(peakGravityNm>0 && returnCapacityNm>peakGravityNm)
const find=id=>robot.parts.find(p=>p.id===id)
const rollerIDs=['nose','bend','crest','kick','bridge']
for(const id of rollerIDs){
 const p=find(id),cover=find(id+'-tread'),core=find(id+'-tube'),key=id==='kick'?'kicker':id
 assert(!robot.parts.some(x=>x.id.startsWith(id+'-W')||x.id.startsWith(id+'-D')))
 assert.equal(p.spin,'grip')
 assert.equal(cover.spinRatio,id==='kick'?-1:1)
 assert.equal(cover.spinRatio,p.spinRatio)
 assert.equal(contact.bands[key][2],cover.spinRatio)
 assert.equal(cover.shape,'roller')
 assert(cover.size[1]>500&&Math.abs(cover.size[1]-core.size[1])<.01)
 assert(Math.abs(cover.bore*25.4-core.size[0])<.001)
 assert(Math.abs(cover.size[0]/50.8-contact[key][2])<1e-5)
 assert(Math.abs(cover.size[1]/25.4-(contact.bands[key][1]-contact.bands[key][0]))<1e-5)
 for(const q of [p,cover,core,find(id+'-hubR'),find(id+'-hubL')]){
  assert(!q.outerPivot)
  assert.deepEqual(q.pivot,find('nose').pivot)
  assert(Math.hypot(q.center[0]-p.center[0],q.center[2]-p.center[2])<.001)
 }
}

const ids=new Set(robot.parts.map(p=>p.id))
assert.equal(ids.size,robot.parts.length)
assert.equal(robot.drives.reduce((s,d)=>s+d.count,0),20)
assert.equal(robot.parts.filter(p=>['X60','X60winch','X44','gateServo'].includes(p.vendor)).length+8,20)
const {installed,reserve}=robot.massBudget
assert(Math.abs(installed-robot.parts.reduce((s,b)=>s+b.kg,0))<1e-6)
{
 const excluded=robot.parts.filter(p=>p.id==='battery'||p.role==='bumper').reduce((a,b)=>a+b.kg,0)
 const dry=(installed+reserve-excluded)/.45359237
 assert.ok(Math.abs(dry-robot.massBudget.dryLb)<1e-7&&dry<100)
}
for(const row of robot.drives)for(const id of row.bodies)assert(ids.has(id),id)
const summary={},results={}
let defaults
function test(name,options,expected){
 const {frames,events,metrics:m,options:actual}=LowFeed.run({...options,deployment:robot.deployment})
 if(name==='centered'){
  const {deployment,...settings}=actual
  defaults=settings
  assert.equal(settings.ratio,1)
 }
 assert(m.peakFoldA<=35.001 && m.peakFoldRPM<=6000)
 const lead=actual.approachLead
 assert(Math.abs(frames[0].balls[0].x-(26+actual.drive/.0254*(lead-actual.dt)))<.001)
 if(expected>0){
  assert(m.deployedAt<lead && m.firstRollerAt>=m.deployedAt,name+' approach timing')
  assert(m.peakStopRadS<1,name+' deployment stop speed')
 }
 if(traces&&['centered','halfStep','returnClear','offset0.75-auto','sensorLock','intake'].includes(name))
   fs.writeFileSync(path.join(traces,name+'.json.gz'),require('node:zlib').gzipSync(JSON.stringify({options,frames,events,metrics:m})))
 for(const f of frames){
  assert(f.balls.every(b=>[b.x,b.y,b.z,b.v].every(Number.isFinite)))
  assert(f.current.every((i,k)=>Math.abs(i)<=[48,40,28,28,60,60][k]+1e-6))
  assert(f.hits<=f.exits)
  if(f.folding)assert.equal(f.exits,options.count||6)
  if(f.stowLocked)assert(f.arm>.985&&!f.folding)
 }
 assert.equal(events.filter(e=>e.type==='Through opening').length,m.hits)
 assert.equal(new Set(m.shots.map(s=>s.id)).size,m.exits)
 assert(m.exits<=m.taken)
 const all=frames.find(f=>f.phase==='Retention test')
 if(options.mode==='retain')assert(all&&frames.at(-1).balls.every(b=>b.x> -10&&b.x<14&&b.z>10))
 if(expected!==undefined)assert.equal(m.hits,expected,name)
 const record=results[name]={options,...m}
 delete record.driveA;delete record.loss;delete record.maxByPart
 summary[name]=[m.taken,m.exits,m.hits,m.duration.toFixed(3),m.alternate?'alternating':'']
 return m
}
let nominal=test('centered',{},6)
assert.equal(nominal.shots.length,6)
assert(nominal.maxFlapDeg>0 && nominal.maxFlapDeg<=robot.transport.check.stop+.001)
assert(nominal.peakServoA>0 && nominal.peakServoA<=7.401)
let fine=test('halfStep',{dt:1/3600},6)
assert(Math.abs(fine.duration-nominal.duration)<.04)
let slow=test('display30',{fps:30},6)
assert.deepEqual(slow,nominal)
for(let count=1;count<6;count++)test('load'+count,{count},count)
for(let drive of [1.6,2.8,3.5])test('approach'+drive,{drive},6)
for(let diameter of [6.9,7.1])test('size'+diameter,{diameter},6)
for(let drive of [1.2,2.1,3.0])for(const bridge of [false,true])test('bridge'+drive+'-'+bridge,{drive,count:2,bridge})
for(const mode of ['single','stagger','retain'])test(mode,{mode},mode==='retain'?0:6)
for(const offset of [.4,-.4,.75,-.75])for(const mode of ['auto','pair'])test('offset'+offset+'-'+mode,{offset,mode})
for(const fault of ['sensor','launcher','meter','belt','intake'])test(fault,{fault},0)
for(const [name,opts] of Object.entries({aimOff:{aim:2},tiredBattery:{pack:11.5},lossOfGrip:{mu:.69},counterOff:{kicker:false},passiveRamp:{powerRamp:false},beltStop:{creep:0},slowQueue:{creep:.45},lowVoltage:{pack:7.2}}))test(name,opts)
// With the lower bash bar some balls coast past an unpowered kicker.
assert(results.counterOff.taken<nominal.taken && results.counterOff.hits<nominal.hits)
assert.equal(results.passiveRamp.exits,0)
for(const offset of [.4,-.4,.75,-.75]){
 const a=results['offset'+offset+'-auto'],forced=results['offset'+offset+'-pair']
 assert(a.hits===6 && a.alternate && a.hits>=forced.hits)
}
// A mild offset can succeed on both modes. Check the largest forced
// offset in each direction to expose the loss in straight paired feed.
for(const offset of [.75,-.75])assert(results['offset'+offset+'-auto'].hits>results['offset'+offset+'-pair'].hits)
assert.equal(results.tiredBattery.hits,6)
assert.equal(results.lossOfGrip.hits,6)
assert.equal(results.stagger.alternate,true)

const returning=test('returnClear',{stowAt:3},6)
assert(returning.lockAt && returning.stowedAt>returning.foldStart)
assert(returning.foldStart-returning.shots.at(-1).t>=.0799)
for(const [key,opts] of Object.entries({loadedLock:{mode:'retain'},sensorLock:{fault:'sensor'}})){
 const m=test(key,{...opts,stowAt:3},0)
 assert(m.lockAt&&!m.foldStart&&!m.stowedAt)
}
const supplierParts=robot.parts.filter(b=>b.vendor)
const skus={}
for(const p of supplierParts){
 const v=LowVendor.spec[p.vendor]
 assert(v.source&&v.sku&&v.sha256,p.id)
 skus[v.sku]=(skus[v.sku]||0)+1
}
const inspection={revision:robot.revision,count:ids.size,stockInstances:supplierParts.length,skus,estimatedKg:robot.parts.reduce((s,p)=>s+p.kg,0),allocationCount:robot.drives.reduce((s,d)=>s+d.count,0)}
inspection.reserveKg=reserve
inspection.dryLb=robot.massBudget.dryLb
inspection.withReserveLb=(installed+reserve)/.45359237
inspection.withSixLb=(installed+reserve+.142*6)/.45359237
// Give the slower candidate the same extra approach distance so it can
// deploy fully before the first contact. Compare only the physical ratio.
const foldComparison=[48,gear].map(ratio=>{
 const deployment={...robot.deployment,gear:ratio}
 const {metrics:m,frames}=LowFeed.run({deployment,approachLead:2.1,stowAt:4,end:12})
 const available=7.09/366*ratio*efficiency*maxReturnA
 assert(m.deployedAt<m.firstRollerAt && m.hits===6 && m.foldStart>4)
 if(available<peakGravityNm)assert(!m.stowedAt && frames.at(-1).arm>.98)
 else assert(m.stowedAt>m.foldStart && frames.at(-1).arm<.002)
 return {ratio,returnCapacityNm:available,peakGravityNm,deployedAt:m.deployedAt,firstRollerAt:m.firstRollerAt,
  foldStart:m.foldStart,stowedAt:m.stowedAt??null,finalArm:frames.at(-1).arm,hits:m.hits,peakStopRadS:m.peakStopRadS}
})
const run={inspection,defaults,cases:results,foldComparison}
if(process.argv[2]){
 run.climb=JSON.parse(fs.readFileSync(process.argv[2])).summary
 fs.writeFileSync(path.join(folder,'results-h.json'),JSON.stringify(run,(k,v)=>typeof v==='number'?+v.toFixed(9):v,2)+'\n')
}
console.log('Captured / released / through / time / automatic fallback')
for(const [k,v] of Object.entries(summary))console.log(k,...v)
console.log(Object.keys(summary).length,'transport cases,',Object.keys(skus).length,'supplier SKUs')
