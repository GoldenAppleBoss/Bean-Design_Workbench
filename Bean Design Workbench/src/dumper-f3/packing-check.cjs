'use strict'
// Deliberately generous gravity loading control. A fixture opens the net
// for an arranged stack and gradually transfers tension to the installed
// cover. Initial clearance does not imply that a stock net can stretch this
// far. Compare settled path to the stretch screen even if every ball stays.
// This run never uses the intake or writes a preload file.
const assert=require('node:assert/strict')
const DF=require('./motion.js')
require('./contact.js')
require('./fuel.js')
const model=require('../play/pack-dumper-f3.cjs').readModel()
const sim=new Fuel(model),R=Fuel.radius,dt=Fuel.dt
function stack(count){
 const extra=count-48,pts=[]
 // Stagger adjacent rows in Y. Raise the leading column to clear the
 // collector bridge and move it 0.095 in toward the middle of the robot.
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  pts.push([4.765+i*5.645-(i===3?.095:0),(j-1.5)*5.92+(i%2?.90:-.90)-.075,
    13.08+5.925*k+(i===3?1.05:0)])
 }
 // Additional fuel in a centered regular polygon up to eight pieces.
 // For larger stacks use three columns. Leave opposite corners empty
 // for ten pieces. For eleven, omit the center column at Y +3 in.
 if(extra<=8)for(let i=0;i<extra;i++){
  const a=Math.PI*(2*i+1)/extra,r=3/Math.sin(Math.PI/extra)
  pts.push([13.23+r*Math.cos(a),r*Math.sin(a),31.98])
 }else{
  const rows=extra===9?3:4
  for(let i=-1;i<=1;i++)for(let j=0;j<rows;j++){
   if(extra===10&&(i===-1&&j===0||i===1&&j===3))continue
   if(extra===11&&i===0&&j===2)continue
   pts.push([13.23+6*i,6*(j-(rows-1)/2),31.98])
  }
 }
 assert.equal(pts.length,count)
 return pts
}
function trial(count){
 const crown=count>48?13.30:8.1
 sim.reset('pickup',{count:0,pickup:false,kicker:false,feeding:false,field:false,
  speed:0,compress:false,crown,stiffness:0})
 sim.geometry.update({wall:sim.wall,net:sim.net.heights},{},dt)
 for(const p of stack(count)){
  const hits=sim.geometry.query(p,R)
  assert(!hits.length,'Invalid initial clearance at '+p+' against '+hits.map(h=>h.part.id))
  for(const {p:v} of sim.balls)assert(Math.hypot(...v.map((x,i)=>x-p[i]))>=2*R)
  sim.add(p)
 }
 // Three quiet half-second windows, at least eight seconds total, or an
 // explicit timeout. Include loose balls under the intake in the speed test.
 const ramp=1.5,window=Math.round(.5/dt)
 let peak=0,rms=0,samples=0,maxPath=0,quiet=0
 for(let i=0;i<Math.round(16/dt);i++){
  const t=Math.min(1,i*dt/ramp)
  sim.net.stiffness=t*t*(3-2*t)
  sim.tick()
  if(i%window===0){peak=rms=samples=maxPath=0}
  maxPath=Math.max(maxPath,sim.net.path)
  for(const b of sim.balls){
   const speed=Math.hypot(...b.v)
   assert(Number.isFinite(speed)&&!b.launched)
   peak=Math.max(speed,peak);rms+=speed*speed;samples++
  }
  if((i+1)%window===0){
   quiet=peak<4&&Math.sqrt(rms/samples)<1.5?quiet+1:0
   if(quiet>=3&&(i+1)*dt>=8)break
  }
 }
 const p=sim.packing()
 assert.equal(count,p.hopper+p.throat+p.nip+p.outside)
 return {count,...p,maxPath,peakIPS:peak,rmsIPS:Math.sqrt(rms/samples),seconds:+sim.time.toFixed(2),settled:quiet>=3}
}
console.log('Gravity stack control, final 0.5 s speed and path maxima, lengths in inches, speeds in in/s.')
const requested=process.argv.slice(2).map(Number)
const counts=[48,50,52,54,55,56,57,58,59,60]
for(const n of requested.length?requested:counts){
 assert(counts.includes(n))
 console.log(JSON.stringify(trial(n)))
}
