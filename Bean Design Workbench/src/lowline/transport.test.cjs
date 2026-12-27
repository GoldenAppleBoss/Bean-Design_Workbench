'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
require('./transport.js')
const folder=path.join(__dirname,'../../dist/assets/lowline/')
const robot=require(folder+'summit-b.json')
require(folder+'low-vendor.js')
assert.deepEqual(robot.transport,LowFeed.arch)
assert.throws(()=>LowFeed.run({dt:0}))
const ids=new Set(robot.parts.map(p=>p.id))
assert.equal(ids.size,robot.parts.length)
for(const row of robot.drives)for(const id of row.bodies)assert(ids.has(id),id)
const summary={},results={}
function test(name,options,expected){
 const {frames,events,metrics:m}=LowFeed.run(options)
 for(const f of frames){
  assert(f.balls.every(b=>[b.x,b.y,b.z,b.v].every(Number.isFinite)))
  assert(f.current.every((i,k)=>Math.abs(i)<=[48,40,28,28,60,60][k]+1e-6))
  assert(f.hits<=f.exits)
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
assert.equal(results.counterOff.taken,0)
assert.equal(results.passiveRamp.exits,0)
assert(results['offset0.4-auto'].hits>results['offset0.4-pair'].hits)
const supplierParts=robot.parts.filter(b=>b.vendor)
const skus={}
for(const p of supplierParts){
 const v=LowVendor.spec[p.vendor]
 assert(v.source&&v.sku&&v.sha256,p.id)
 skus[v.sku]=(skus[v.sku]||0)+1
}
const inspection={revision:robot.revision,count:ids.size,stockInstances:supplierParts.length,skus,estimatedKg:robot.parts.reduce((s,p)=>s+p.kg,0),allocationCount:robot.drives.reduce((s,d)=>s+d.count,0)}
const run={inspection,defaults:LowFeed.run().options,cases:results}
if(process.argv[2]){
 run.climb=JSON.parse(fs.readFileSync(process.argv[2])).summary
 fs.writeFileSync(path.join(folder,'results.json'),JSON.stringify(run,(k,v)=>typeof v==='number'?+v.toFixed(9):v,2)+'\n')
}
console.log('Captured / released / through / time / automatic fallback')
for(const [k,v] of Object.entries(summary))console.log(k,...v)
console.log(Object.keys(summary).length,'transport cases,',Object.keys(skus).length,'supplier SKUs')
