// Match / CAD boundary. World quantities are SI. The engineering solver
// works in inches in the co-rotating, intake-forward chassis frame.
import '../dumper-f3/motion.js'
import '../dumper-f3/contact.js'
import '../dumper-f3/fuel.js'
import {f3} from './dumper-f3.mjs'
import {pieceKg} from './drive.mjs'

const inch=.0254,rad=Math.PI/180,dt=1/60
const {cos,sin,min,max,abs}=Math
const clip=(a,l,h)=>max(l,min(h,a))
const toward=(a,b,d)=>a+clip(b-a,-d,d)
const states=new WeakMap()
let assembly
export const liveModel=()=>assembly
// Shared with the visible rig. Headless, many-match workers deliberately
// retain the reduced model and never download the display mesh.
export function registerF3(model){
 if(!model?.profile?.length||!model.mesh?.length)throw Error('Dumper F3 requires its CAD and slide profile')
 assembly=model
}
export const liveF3=b=>!!(b.f3&&b.m.id==='dumper'&&assembly)
export const contactState=b=>states.get(b.hopper)
// Nominal range controller. A stationary 118 in, eight-piece fixture
// brackets a working command at 1700–1800 rpm with the contact solver.
// This compensates roller losses in the command only, never at launch.
export const f3Setpoint=v=>clip(v/.00393,1640,2900)

export function inboundF3(b,c,p,spin){
 const cs=cos(b.a),sn=sin(b.a),o=b.omega
 const dx=(p.vx||0)-b.vx,dy=(p.vy||0)-b.vy
 const a=c.ball
 a.vx=dx*cs+dy*sn+o*a.y
 a.vy=dy*cs-dx*sn-o*a.x
 a.vz=(p.vz||0)-(b.ride?.vz||0)
 if(spin)c.inSpin=[spin.x*cs+spin.y*sn,spin.y*cs-spin.x*sn,spin.z-o]
}
function create(b){
 const h=b.hopper
 Object.assign(b.inlet,{confirmed:[],peakConfirmed:0,handedOff:0})
 const sim=new globalThis.Fuel(assembly)
 sim.reset('empty',{field:false,mass:pieceKg.fuel,pitch:b.hoodAngle/rad,speed:b.rpm/f3.rpm,fold:h.angle/rad,crown:(h.crown-f3.rim)/inch,feeding:false,pickup:false,kicker:false})
 states.set(h,sim)
 return sim
}
// Hold a stable association across indexing, ejection and manual removal.
// Never assign a pocket or move a captured ball to a feeder centerline.
function reconcile(sim,cargo){
 const list=sim.balls
 for(let j=list.length-1;j>=0;j--)if(!cargo.some(c=>c.contact===list[j]))list.splice(j,1)
 for(const c of cargo)if(!c.contact){
  const {x,y,z,vx,vy,vz}=c.ball
  const body=c.contact=sim.add([x/inch,y/inch,z/inch],[vx/inch,vy/inch,vz/inch])
  if(c.inSpin)body.w=c.inSpin
 }
}
function setMotion(b,h,sim,feed){
 const occupied=b.cargo.some(c=>c.pick)
 // Folded stripper bars can bridge the top row against the bulkhead.
 // If the optical exit stays quiet under a sustained feed command, jog
 // the arm open with the pickup running. No ball receives a direct push.
 h.stall=feed&&h.angle>50*rad?h.stall+dt:0
 if(h.stall>=.62){h.relief=19*dt;h.stall=0;h.jogs=(h.jogs||0)+1}
 const jog=h.relief>1e-8&&feed&&!b.transit
 h.relief=max(0,h.relief-dt)
 const intake=b.intaking&&!b.fold||occupied||jog
 const load=clip((b.load-12)/(f3.capacity-12),0,1)
 // Meter the slide command as the measured payload falls. Holding fully
 // open until 16 remain can strand a whole bank ahead of the rollers.
 const goal=intake?0:f3.fold*(1-load)
 h.angle=toward(h.angle,goal,dt*(goal<h.angle?f3.open:f3.close))
 b.deploy=1-h.angle/f3.fold
 const high=b.transit?0:f3.stroke*load*(2-load)
 h.cover=toward(h.cover??h.crown,f3.rim+high,dt*(h.crown<f3.rim+high?.4:.55))
 const on=intake&&b.deploy>.2
 Object.assign(sim.options,{pickup:on,kicker:on,feeding:feed})
 sim.targetRPM=b.goalRpm
}
function inertialLoads(b,sim,ax,ay,alpha){
 const r=b.ride,g=r?9.81*min(6,r.load):9.81
 const pitch=r?.pitch||0,roll=r?.roll||0
 sim.options.accel=[(g*sin(pitch)-ax)/inch,(-g*sin(roll)-ay)/inch,(9.81-g*cos(pitch)*cos(roll))/inch]
 // Centrifugal, Euler and Coriolis terms vary over the load. Use the
 // match control step for the frame velocity, internal steps for contact.
 const w=b.omega
 sim.options.carpet=[(-b.vx*cos(b.a)-b.vy*sin(b.a))/inch,(b.vx*sin(b.a)-b.vy*cos(b.a))/inch-w*22.52]
 for(const {p,v} of sim.balls){
  const vx=v[0],vy=v[1]
  v[0]+=dt*(alpha*p[1]+w*w*p[0]+2*w*vy)
  v[1]+=dt*(-alpha*p[0]+w*w*p[1]-2*w*vx)
 }
}
export function moveF3(b,m,ax,ay,alpha){
 const h=b.hopper,sim=states.get(h)||create(b),trigger=b.contactTrigger
 b.contactTrigger=null
 if(trigger)h.lastTrigger=trigger
 reconcile(sim,b.cargo)
 setMotion(b,h,sim,!!trigger)
 inertialLoads(b,sim,ax,ay,alpha)
 // Spreading a command over all DEM ticks is essential. A one-frame
 // change in slide position would otherwise impart 16× its actual speed.
 const o=sim.options,n=Math.round(dt/globalThis.Fuel.dt)
 const fold=min(108,h.angle/rad),pitch=b.hoodAngle/rad,crown=(h.cover-f3.rim)/inch
 const a=o.fold,u=o.pitch,k=h.oldCover??o.crown
 for(let i=1;i<=n;i++){
  const step=globalThis.Fuel.dt
  // The servo sets minimum height. The same spring, damper and moving
  // mass as the bench allow a high row to load and raise the real cords.
  const minLift=k+(crown-k)*i/n
  sim.netRate+=step*(sim.netLoad-105*o.crown*inch-15*sim.netRate*inch)/(.34*inch)
  o.crown=clip(o.crown+sim.netRate*step,minLift,6.55)
  if(o.crown===minLift||o.crown===6.55)sim.netRate=0
  o.fold=a+(fold-a)*i/n;o.pitch=u+(pitch-u)*i/n
  sim.step(globalThis.Fuel.dt)
 }
 h.oldCover=crown
 h.crown=f3.rim+o.crown*inch;h.highest=max(h.highest,h.crown)
 h.front=sim.wall*inch
 b.contactAngles=sim.angles
 b.roller=sim.angles.pickup;b.belt=-sim.angles.bank1;b.rearBelt=-sim.angles.bank2
 b.primer=-sim.angles.primer;b.rotor=-sim.angles.drum
 b.rpm=sim.stats.rpm;b.spin=b.goalRpm?b.rpm/b.goalRpm:0
 const batch=[]
 for(const c of b.cargo){
  const body=c.contact,[x,y,z]=body.p,[vx,vy,vz]=body.v
  Object.assign(c.ball,{x:x*inch,y:y*inch,z:z*inch,vx:vx*inch,vy:vy*inch,vz:vz*inch})
  if(c.pick&&(body.received||x<14&&z>10)){
   c.pick=null
   const q=b.inlet
   q.confirmed=(q.confirmed||[]).filter(t=>m.ticks-t<60)
   q.confirmed.push(m.ticks);q.peakConfirmed=max(q.peakConfirmed||0,q.confirmed.length);q.handedOff++
  }
  // Keep solving through the shell. The match broad-phase chassis ends
  // at 0.50 m. A ball clearing the hood has not necessarily cleared that
  // collision proxy until the trailing surface is above it.
  const shot=body.launched&&z*inch>b.top+.077
  const aboveNet=x>1.6&&z>21.83+o.crown+2
  const lost=!shot&&(aboveNet||abs(y)>17||x>26.5||x< -17||z<4.3&&x<16||
    body.age>.16&&z<4.3&&x>22&&vx>0)
  if(shot||lost){
   const plan=h.lastTrigger||{p:m.goals[b.team],feed:false}
   batch.push({...plan,b,type:'fuel',piece:c,exit:body,lost})
  }
 }
 const count=batch.filter(s=>!s.lost).length
 if(count){
  h.widest=max(h.widest,count);h.bursts++;b.tries+=count;h.stall=0
 }
 h.release=batch.length?{batch}:null
 // The bench records diagnostics indefinitely. A match only needs the
 // current contact state and the releases awaiting handoff to Rapier.
 sim.log.length=sim.beamLog.length=0
}
export function contactPlanes(b,c){
 if(!c.contact)return null
 return states.get(b.hopper)?.contactPatches(c.contact)
}
