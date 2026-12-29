// Independent R2 replay. Samples come exclusively from the live match
// integrator. The timeline reads immutable frames, including failed runs.
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
import {barnPose} from './bio-barn.mjs'
import {stepShot} from './bio-shot.mjs'
import G from './bioturret-contact.json' with {type:'json'}
// Stationary aligned shot fixture. Project the port into the robot frame
// once per test, before contact, using the Beforecore practice standoff.
const rad=Math.PI/180,hz=60
const keys=['turretYaw','shuttleYaw','flyAngle','rollerAngle','indexAngle','shuttleAngle','shuttleAngleA','shuttleAngleB','followerAngle','rpm']
const pose=s=>Object.fromEntries(keys.map(k=>[k,s[k]||0]))
export const isR2=b=>b.m.id==='bioturret'||b.m.id==='bioturret-fixed'
export function simulatePair({angle=90,fixed=false,kind='pair',pitch=0,spacing=2.48,sample=true,offset=0,yaw=0,...cfg}={}){
 const heading=fixed?0:angle*rad
 const s=createR2({heading,fixed,...cfg})
 const g={normal:heading,x:G.pivot-2.1794709093*Math.cos(heading),y:-2.1794709093*Math.sin(heading),z:1.4478}
 const pieces=[addSeed(s,{y:offset,yaw})]
 const series=kind==='series',count=series?4:kind==='single'?1:2
 if(count===2)pieces.push(addSeed(s,{x:.87+spacing,y:-offset,yaw:-yaw}))
 const frames=[],flight=[],status={heading,maxError:0,peakYawError:0}
 const duration=series?23:kind==='stall'?4:kind==='hold'?6:13
 for(let i=0;i<=hz*duration;i++){
  const t=i/hz
  if(i)stepR2(s,1/hz,{heading,fire:kind!=='hold',disabled:kind==='stall'&&t>=.92})
  // Original four-Seed stress fixture. One newly available floor
  // Seed per 60 Hz tick, at the same 1 m/s relative approach. No
  // reset between shots and never more than two in the mechanism.
  if(i&&series&&s.seeds.length<2&&pieces.length<count&&!s.lost.length){
   const x=s.seeds.length?Math.max(.87,s.seeds.at(-1).x+1.68):.87
   pieces.push(addSeed(s,{x}))
  }
  status.maxError=Math.max(status.maxError,Math.abs(s.turretYaw-heading))
  for(const p of s.released)if(!p.flying){
   p.flying=true
   flight.push({...p,t:p.exit,rotation:p.yaw,g,age:0,outcome:'flight'})
   status.peakYawError=Math.max(status.peakYawError,Math.abs(Math.atan2(Math.sin(p.yaw-heading),Math.cos(p.yaw-heading))))
  }
  if(sample){
   const draw=[]
   for(const p of s.seeds)draw.push({id:p.id,type:'seed',pos:[p.x,p.y,p.z],rotation:[0,p.theta,p.yaw],held:p.stage!=='carpet'&&p.stage!=='wheel',mask:p.mask,v:[p.vx,p.vy,p.vz],spin:p.spin,omega:p.omega})
   for(const p of flight){
    while(p.t<t-1e-9&&p.outcome==='flight'){
     const dt=Math.min(1/600,t-p.t)
     p.outcome=stepShot(p,dt)
     p.theta+=p.spin*dt;p.t+=dt
    }
    if(p.outcome==='flight')draw.push({id:p.id,type:'seed',pos:[p.x,p.y,p.z],rotation:[0,p.theta,p.rotation],held:false})
   }
   // At first unresolved contact retain a diagnostic snapshot for inspection.
   // A strike ends this replay. Do not extrapolate motion through solid CAD.
   for(const p of s.lost)draw.push({id:p.id,type:'seed',pos:[p.x,p.y,p.z],rotation:[0,p.theta,p.yaw],held:false})
   const last=s.released.at(-1)
   frames.push({b:pose(s),draw,hits:flight.filter(p=>p.outcome==='hit').length,resolved:flight.filter(p=>p.outcome!=='flight').length,phase:s.lost[0]?.status||s.phase,exits:s.released.length,t,
    speed:last?Math.hypot(last.vx,last.vy,last.vz):null})
  }
  if(s.lost.length)break
  if(!s.seeds.length&&(!sample||t-(s.released.at(-1)?.exit??s.lost.at(-1)?.exit??0)>.50&&flight.every(p=>p.outcome!=='flight')))break
 }
 const valid=pieces.every(p=>{
  const labels=s.events.filter(e=>e.id===p.id).map(e=>e.what)
  let j=-1
  for(const name of ['roller','index','lift','trap','wheel','released']){
   const i=labels.indexOf(name,j+1)
   if(i<0)return false
   j=i
  }
  return true
 })
 const ok=valid&&!s.overload&&pieces.length===count&&!s.lost.length&&s.released.length===pieces.length&&status.maxError<.001&&s.peak<.035
 return {frames,ok,s,status,pieces,count,flight}
}
function playback(b,kind,title,fixed){
 let result,frame,settings
 return {id:kind,title,azimuth:!fixed,seedTest:true,
  stepsFor({angle=90,offsetMm=0,gapMm=2480,hoodIndex=0,massG=170}={}){
   const key=angle+'/'+offsetMm+'/'+gapMm+'/'+hoodIndex+'/'+massG
   if(settings!==key){
    result=simulatePair({kind,angle,fixed,hoodIndex,mass:massG/1000,
     offset:kind==='series'?0:offsetMm*.001,spacing:gapMm*.001})
    settings=key
   }
   const end=(result.frames.length-1)/hz,times=[]
   const labels={roller:'Pick up',trap:'Transfer',aim:'Align',fire:'Feed shooter',released:'Exit'}
   let lo=0
   for(const e of result.s.events){
    if(!labels[e.what]||e.t-lo<.06)continue
    times.push({title:labels[e.what]+' '+e.id,duration:e.t-lo,note:'Seed '+e.id+' · contact simulation · '+(fixed?'fixed':angle+'°')})
    lo=e.t
   }
   times.push({title:kind==='hold'?'Hold':kind==='stall'?'Power loss':!result.ok?'Incomplete':result.frames.at(-1).hits===result.count?'Scored':'Miss',duration:Math.max(.001,end-lo),note:kind==='hold'?'Check retention with the launcher inhibited.':kind==='stall'?'Motor commands disabled at 0.92 s.':result.ok?'Last exit at '+result.frames.at(-1).speed.toFixed(2)+' m/s · Aimed Silo '+result.frames.at(-1).hits+' / '+result.count+'.':result.s.lost.length?'Stopped at first fault · '+result.s.lost[0].status:'Incomplete feed at the time limit.'})
   return times
  },
  sample(t,options){
   this.stepsFor(options)
   frame=result.frames[Math.min(result.frames.length-1,Math.max(0,Math.round(t*hz)))]
   Object.assign(b,frame.b,{fixed,hoodTrim:result.s.hoodIndex*rad,mouth:1,leg:0,trackTravel:0,hang:null,deploy:0})
   return frame.draw
  },
  readout(){return [['Shooter',Math.round(b.turretYaw/rad)+'°'],['Shuttle',Math.round(b.shuttleYaw/rad)+'°'],['Exits',frame.exits+' / '+result.count],['State',frame.speed!=null&&!result.s.lost.length?frame.speed.toFixed(2)+' m/s · Silo '+frame.hits+' / '+frame.resolved:frame.phase]]}
 }
}
export function turretReview(b){
 const fixed=b.m.id==='bioturret-fixed'
 function idle(){Object.assign(b,pose({}),{fixed,hoodTrim:0,mouth:0,leg:0,trackTravel:0,hang:null,deploy:0})}
 return {summary:'R2C · Broadside Seeds at 1 m/s. Four Seeds feeds centered pairs with 1.68 m minimum spacing as slots open. Two Seeds uses opposite offsets. Mass, foam grip, stiffness and position feedback are modeled. The port is stationary and aligned 2.18 m from the axis. The upper head holds aim and the lower shuttle returns to load. Three bolt positions change the hood angle while stopped. The stationary Silo check uses the Playground flight model and the simulated release. No end-over-end tipping. Folding and Barn are motion previews.',
 runs:[playback(b,'pair','Two Seeds',fixed),playback(b,'single','One Seed',fixed),playback(b,'hold','Hold and queue',fixed),playback(b,'stall','Loss of power',fixed),
 {id:'fold',title:'Intake fold',steps:[{title:'Deploy',duration:.9,note:'75:1 drive motion preview'},{title:'Retract',duration:.9,note:'No Seed in the intake'}],sample(t){idle();b.mouth=.5-.5*Math.cos(Math.PI*t/.9);return []}},
 {id:'climb',title:'Barn climb',steps:[{title:'Lift and climb',duration:6.25,note:'Prescribed link and lock travel with both axes parked. Loaded climb unverified.'}],
  sample(t){idle();const {rise,forward,pitch,leg,tread}=barnPose(t,true);b.hang={up:rise,forward,pitch,barn:true};b.leg=leg;b.trackTravel=tread;return []}},
 playback(b,'series','Four Seeds · 1 m/s',fixed)]}
}