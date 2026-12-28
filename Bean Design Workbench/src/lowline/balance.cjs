// Summit H quasi-static screen. Run node src/lowline/balance.cjs [model.json].
// X forward, Y left, Z up. Inch ratios cancel in tip acceleration calculations.
'use strict'
const assert=require('node:assert/strict'),path=require('node:path')
const M=require(path.resolve(process.argv[2]||path.join(__dirname,'../../dist/assets/lowline/summit-h.json')))
require('../../dist/assets/lowline/low-vendor-h.js')
require('./transport.js')
const {parts,massBudget:{installed,reserve},retention}=M
const g=9.80665,rad=Math.PI/180,inch=v=>v/25.4
const installedSum=parts.reduce((s,b)=>s+b.kg,0)
assert.ok(Math.abs(installedSum-installed)<1e-7)
const wheels=parts.filter(b=>b.vendor?.startsWith('mk5')).map(b=>b.center.map(inch))
const bounds=i=>[Math.min(...wheels.map(p=>p[i])),Math.max(...wheels.map(p=>p[i]))]
const [rear,front]=bounds(0),[right,left]=bounds(1)
assert.equal(wheels.length,4)
for(const x of [rear,front])for(const y of [right,left])assert.ok(wheels.some(p=>p[0]===x&&p[1]===y))
// CAD material centroids are already in world mm. For purchased components
// use installed vendor bounds centers, except motors use the can (no shaft).
// A swerve's insertion point is at the carpet and is NOT its mass center.
function datum(b){
 const p=(b.cg||b.center).map(inch)
 if(b.cg||!b.vendor)return p
 const [lo,hi]=LowVendor.spec[b.vendor].bounds
 const mid=lo.map((v,i)=>(v+hi[i])/2)
 if(['X60','X60winch','X44'].includes(b.vendor))mid[2]=lo[2]/2
 if(['hex','rail','tube'].includes(b.vendor))mid[2]=0
 return p.map((v,i)=>v+b.rotation[i].reduce((s,c,j)=>s+c*mid[j],0))
}
function posed([x,y,z],b,f){
 for(const pivot of [b.pivot,b.outerPivot,b.hinge])if(pivot){
  const [u,v,d]=pivot,angle=pivot===b.hinge?b.face*(f.unfold||0)*Math.PI/2:d*rad*f.arm
  const dx=x-u,dz=z-v,c=Math.cos(angle),s=Math.sin(angle)
  x=u+c*dx+s*dz;z=v+c*dz-s*dx
 }
 return [x+(b.face||0)*(f.jaw||0),y,z+(f.extension||0)*((b.line||b.tape) ? .5 : (b.stage||0)/7)]
}
const base=parts.map(datum)
const feed=LowFeed.run({deployment:M.deployment,count:6,mass:retention.testMassKg,diameter:retention.diameterIn,mode:'retain',end:6,fps:15})
const balls=feed.frames.at(-1).balls.filter(b=>b.held&&!b.shot)
assert.equal(balls.length,6,'Need an actual six-ball retention sample')
const arm=Array.from({length:101},(_,i)=>({arm:i/100}))
const mast=require('./climb.js').run({parts,deployment:M.deployment,fps:30}).frames.filter(f=>f.mode==='raise'&&f.lift===0&&!f.normalN)
assert.ok(mast.length&&mast.at(-1).extension>0)
function moment(f){
 const p=[0,0,0]
 parts.forEach((b,i)=>posed(base[i],b,f).forEach((x,j)=>p[j]+=b.kg*x))
 return {f,p}
}
const travel=arm.map(moment),rise=mast.map(moment)
const installedCase=[0,0,0,0],nominal=[reserve,0,0,6.5]
const high=[front+2.625,rear-2.625].flatMap(x=>[left+2.625,right-2.625].map(y=>[reserve,x,y,31.61]))
// Rigid, level floor and no external contact. Net load projection for
// braking at 6.5 m/s² shifts toward +X by h*a/g. Axle sums, not wheel loads.
function test({p,f},loaded,extra){
 const [m,...at]=extra,total=installed+m+(loaded?balls.length*retention.testMassKg:0)
 const [x,y,z]=p.map((v,i)=>(v+m*at[i]+(loaded?balls.reduce((s,b)=>s+retention.testMassKg*[b.x,b.y,b.z][i],0):0))/total)
 const margins=[front-x,x-rear,left-y,y-right],d=Math.min(...margins),ratio=d/z
 const unload=(front-x-z*6.5/g)/(front-rear)
 assert.ok(d>0&&z>0&&Number.isFinite(ratio))
 return {kg:total,arm:f.arm,ext:f.extension||0,x,y,z,edge:['front','rear','left','right'][margins.indexOf(d)],
  gapIn:d,tipG:ratio,slopeDeg:Math.atan(ratio)/rad,brakeTipMps2:g*(front-x)/z,rearNAt6_5:unload*total*g}
}
function worst(poses,loaded,cases){
 return poses.flatMap(p=>cases.map(r=>test(p,loaded,r))).reduce((a,b)=>a.tipG<=b.tipG?a:b)
}
const end=travel.at(-1),rows={
 installedStow:test(travel[0],false,installedCase),installedDeploy:test(end,false,installedCase),
 reserveStow:test(travel[0],false,nominal),reserveDeploy:test(end,false,nominal),
 movingWorst:worst(travel,false,[nominal]),movingHigh:worst(travel,false,high),
 sixDeploy:test(end,true,nominal),sixHigh:worst([end],true,high),
 mastBeforeGrip:worst(rise,false,[nominal]),mastHigh:worst(rise,false,high)
}
// A loaded return is not assumed possible. Check the measured settled ball
// centers against the bridge's actual finite tread at each fold step.
const bridge=parts.filter(b=>b.id==='bridge-tread')
const clearance=arm.map(f=>Math.min(...bridge.flatMap(b=>{
 const [x,y,z]=posed(b.center.map(inch),b,f)
 return balls.map(ball=>Math.hypot(Math.max(0,Math.hypot(x-ball.x,z-ball.z)-inch(b.size[0])/2),
  Math.max(0,Math.abs(y-ball.y)-inch(b.size[1])/2))-retention.diameterIn/2)
})))
if(process.argv[3])require('node:fs').writeFileSync(process.argv[3],JSON.stringify({
 assumptions:'Axle rectangle, settled six from retention test, gravity and quasi-static longitudinal braking. Purchase part mass centers estimated. No slip or impact dynamics.',
 axlesIn:{front,rear,left,right}, rows, bridgeClearanceIn:clearance[0],firstClashFraction:arm[clearance.findLastIndex(x=>x<0)]?.arm
},null,2)+'\n')
assert.ok(clearance.at(-1)>0)
assert.ok(Object.values(rows).every(r=>r.gapIn>0&&r.rearNAt6_5>0))
console.log('Axles in', {rear,front,right,left},'Installed kg',installed,'reserve kg',reserve)
console.table(Object.fromEntries(Object.entries(rows).map(([key,r])=>[key,Object.fromEntries(Object.entries(r).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(3):v]))])))
console.log('Settled ball to bridge clearance in at stow',clearance[0].toFixed(3),
 'first interference on return at arm fraction',arm[clearance.findLastIndex(x=>x<0)]?.arm??'none')
console.log('Reserve at center Z6.5 or one high frame corner Z31.61. Excludes slip, floor irregularities, angular inertia, chassis flex, impacts and lift after contact.')
