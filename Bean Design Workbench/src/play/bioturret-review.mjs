// Independent R2 replay. Samples come exclusively from the live match
// integrator. The timeline reads immutable frames, including failed runs.
import {createR2,addSeed,stepR2} from './bioturret-physics.mjs'
import {simulateMotion} from './bioturret-motion.mjs'
import {barnPose} from './bio-barn.mjs'
import {stepShot} from './bio-shot.mjs'
import G from './bioturret-contact.json' with {type:'json'}
import layout from './bio-layout.json' with {type:'json'}
// Stationary aligned shot fixture. Project the port into the robot frame
// once per test, before contact, using the Beforecore practice standoff.
const rad=Math.PI/180,hz=60
const keys=['camAngle','hoodTrim','turretYaw','shuttleYaw','flyAngle','rollerAngle','indexAngle','shuttleAngle','shuttleAngleA','shuttleAngleB','followerAngle','rpm']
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
 const ok=valid&&s.released.every(p=>p.entry&&p.boost&&!p.tieContact)&&!s.overload&&pieces.length===count&&!s.lost.length&&s.released.length===pieces.length&&status.maxError<.001&&s.peak<.035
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
   Object.assign(b,frame.b,{fixed,mouth:1,leg:0,trackTravel:0,hang:null,deploy:0})
   return frame.draw
  },
  clearOverlay(){b.camAngle=b.hoodTrim=0},
  readout(){return [['Shooter',Math.round(b.turretYaw/rad)+'°'],['Shuttle',Math.round(b.shuttleYaw/rad)+'°'],['Exits',frame.exits+' / '+result.count],['State',frame.speed!=null&&!result.s.lost.length?frame.speed.toFixed(2)+' m/s · Silo '+frame.hits+' / '+frame.resolved:frame.phase]]}
 }
}
// Field fixtures are view overlays, kept out of the STEP tree and the solver.
// The dashed path is the recorded chassis center. The dots only show positions
// reached by the Seed after it left the wheel, never a hypothetical trajectory.
function motionOverlay(T,scene,result){
 const {g,frames}=result,group=new T.Group()
 group.name='BioTurret moving shot study'
 scene.add(group)
 const port=layout.silos[0],r=port.portRadius/1000,depth=port.boreDepth/1000
 // The opening starts at the scorer's plane and extends away from the robot.
 const rim=new T.Group()
 rim.position.set(g.x,g.y,g.z)
 rim.rotation.set(0,Math.PI/2,g.normal,'ZYX')
 group.add(rim)
 const bore=new T.Mesh(new T.CylinderGeometry(r,r,depth,96,1,true),new T.MeshBasicMaterial({color:0x75a9c2,side:T.DoubleSide}))
 bore.rotation.x=Math.PI/2
 bore.position.z=-depth/2
 rim.add(bore)
 for(const z of [0,-depth]){
  const face=new T.Mesh(new T.RingGeometry(r,r+.028,96),new T.MeshBasicMaterial({color:z?0x23465e:0x116896,side:T.DoubleSide}))
  face.position.z=z
  rim.add(face)
 }
 const line=(points,color)=>{
  const geo=new T.BufferGeometry().setFromPoints(points)
  const mark=new T.Line(geo,new T.LineDashedMaterial({color,dashSize:.062,gapSize:.035}))
  mark.computeLineDistances()
  group.add(mark)
 }
 for(const d of [-r-.028,r+.028]){
  const x=g.x-d*Math.sin(g.normal),y=g.y+d*Math.cos(g.normal)
  line([new T.Vector3(x,y,0),new T.Vector3(x,y,g.z)],0x8399ad)
 }
 line(frames.map(f=>new T.Vector3(f.x,f.y,.003)),0x4d90c2)
 const points=[],counts=[]
 for(const f of frames){
  if(f.exits&&!f.resolved&&f.draw.length)points.push(new T.Vector3(...f.draw[0].pos))
  counts.push(points.length)
 }
 const trail=new T.InstancedMesh(new T.SphereGeometry(.013,8,6),new T.MeshBasicMaterial({color:0xd9691e}),Math.max(1,points.length))
 points.forEach((p,i)=>trail.setMatrixAt(i,new T.Matrix4().setPosition(p)))
 trail.frustumCulled=false
 group.add(trail)
 return {
  update(i){trail.count=counts[i]},
  dispose(){
   scene.remove(group)
   trail.dispose()
   group.traverse(item=>{item.material?.dispose();item.geometry?.dispose()})
  }
 }
}
// Ideal rolling display from the recorded field twist at each installed MK5n.
// No wheel position from this visualization feeds back into the shot.
function modulePoses(frames){
 const roll=[0,0,0,0],angle=[0,0,0,0]
 return frames.map((f,i)=>{
  const lo=frames[Math.max(0,i-1)],hi=frames[Math.min(frames.length-1,i+1)]
  const da=hi.a-lo.a,w=Math.atan2(Math.sin(da),Math.cos(da))/(hi.t-lo.t||1)
  const c=Math.cos(f.a),s=Math.sin(f.a)
  return roll.map((_,j)=>{
   const u=c*f.vx+s*f.vy-w*(j%2 ? .288925 : -.288925)
   const v=-s*f.vx+c*f.vy+w*(j>=2 ? .288925 : -.288925)
   if(Math.hypot(u,v)>1e-5)angle[j]=Math.atan2(v,u)
   roll[j]+=Math.hypot(u,v)*(f.t-lo.t)/.0508
   return {angle:angle[j],roll:roll[j]}
  })
 })
}
function motionReplay(b){
 let settings,result,frame,i,overlay,pods
 const motionModes=[['left','Strafe left'],['right','Strafe right'],['in','Approach'],['out','Retreat'],['diagonal','Diagonal'],['arc','Arc'],['unassisted','Strafe without lead']]
 return {id:'motion',title:'Shoot on the move',seedTest:true,motionModes,view:[.64,-1,.68],
  stepsFor({mode='left',chassis=0,massG=170}={}){
   const key=mode+'/'+chassis+'/'+massG
   if(key!==settings){
    this.clearOverlay()
    result=simulateMotion({mode,angle:chassis,mass:massG/1000})
    pods=modulePoses(result.frames)
    settings=key
   }
   const {frames,g}=result,end=frames.at(-1).t
   const radius=(layout.silos[0].portRadius+28)/1000
   this.fixture=[{pos:[g.x,g.y,g.z],radius},{pos:[g.x,g.y,0],radius}]
   this.times=frames.filter((_,j)=>j%15===0).map(f=>f.t)
   const exit=frames.find(f=>f.exits)
   const note=mode==='unassisted'?'Same lateral drive with lead disabled. Compare the Seed path with Strafe left.':'One staged Seed, a powered hood and a fixed Silo. The chassis follows the dashed test path.'
   if(!exit||exit.t>=end)return [{title:'Track Silo',duration:end,note:note+' No release in this run.'}]
   const shot=result.releases[0],drive=Math.hypot(shot.b.vx,shot.b.vy),speed=Math.hypot(shot.vx,shot.vy,shot.vz)
   const steps=[]
   if(result.committed?.t>0)steps.push({title:'Track Silo',duration:result.committed.t,note})
   steps.push({title:'Feed shooter',duration:exit.t-(steps[0]?.duration||0),note:'The shuttle and shooter hold their angle through release. The chassis keeps moving.'},
    {title:'Seed flight',duration:end-exit.t,note:'At release the chassis moved at '+drive.toFixed(2)+' m/s and the Seed left at '+speed.toFixed(2)+' m/s relative to the field. Dots trace its flight.'})
   return steps
  },
  sample(t,options){
   if(!result)this.stepsFor(options)
   i=Math.max(0,Math.min(Math.round(t*hz),result.frames.length-1))
   frame=result.frames[i]
   Object.assign(b,frame.b,{fixed:false,hoodTrim:frame.b.hoodTrim,mouth:0,leg:0,trackTravel:0,deploy:0,pods:pods[i],
    hang:{forward:frame.x,side:frame.y,yaw:frame.a}})
   return frame.draw
  },
  overlay(T,scene){
   overlay??=motionOverlay(T,scene,result)
   overlay.update(i)
  },
  clearOverlay(){overlay?.dispose();overlay=null;b.camAngle=b.hoodTrim=0},
  readout(){return [
   ['Drive',Math.hypot(frame.vx,frame.vy).toFixed(2)+' m/s'],
   ['Lead',Number((frame.lead/rad).toFixed(1))+'°'],
   ['Flywheel',Math.round(frame.b.rpm)+' rpm'],
   ['Silo',frame.resolved?frame.hits+' / '+frame.resolved:frame.exits?'In flight':i===result.frames.length-1?'Held':frame.phase]
  ]}
 }
}
function hoodReplay(b,fixed){
 // A single 170 g preload starts at the same index datum as the calibration.
 // Only requests are scheduled. Travel, dwell, feed and release come from
 // the same actuator and contact steps as Playground, including interlocks.
 const program=[
  [0,0,'Spin up','One 170 g Seed starts in the index. The wheel command is 3,900 rpm.'],
  [.30,-4,'High stop','The servo turns the cam toward the −4° stop.'],
  [.90,4,'Low stop','The cam passes through center on the way to +4°.'],
  [1.80,0,'Return to center','The hood has to settle before the shooter can feed.'],
  [2.40,0,'Feed shooter','The replay ends at release. Exit speed comes from the Seed velocity.']
 ]
 let frames,steps,frame
 return {id:'hood',title:'Powered hood',view:[-.42,-1,.28],
  stepsFor(){
   if(steps)return steps
   const s=createR2({fixed,mass:.17,rpm:3900})
   const p=addSeed(s,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
   frames=[]
   const save=()=>{
    const exit=s.released[0]
    frames.push({b:pose(s),speed:exit?Math.hypot(exit.vx,exit.vy,exit.vz):null,
     draw:[{id:p.id,type:'seed',pos:[p.x,p.y,p.z],rotation:[0,p.theta,p.yaw],held:!exit&&!s.lost.length&&p.stage!=='wheel'}]})
   }
   save()
   let phase=0
   for(let i=0;i<hz*5&&!s.released.length&&!s.lost.length;i++){
    if(phase+1<program.length&&i/hz>=program[phase+1][0])phase++
    const control={hoodIndex:program[phase][1],fire:phase===program.length-1,rpm:3900}
    for(let j=0;j<Math.round(1/(hz*s.dt))&&!s.released.length&&!s.lost.length;j++)stepR2(s,s.dt,control)
    save()
   }
   const last=s.released[0]||s.lost[0],end=last?last.exit+last.interval:s.time
   steps=program.filter(([start])=>start<end).map(([start,,title,note],i)=>({
    title,note,duration:Math.min(program[i+1]?.[0]??end,end)-start
   }))
   if(!s.released.length)steps.at(-1).note='No release. '+(s.lost[0]?.status||'The feed interlock stayed closed.')
   return steps
  },
  sample(t){
   this.stepsFor()
   // The exit can fall between two 60 Hz samples. Only show its measurement
   // when the timeline reaches that final, fractional frame.
   const end=steps.reduce((sum,step)=>sum+step.duration,0)
   frame=frames[t>=end-1e-8?frames.length-1:Math.max(0,Math.min(frames.length-2,Math.round(t*hz)))]
   Object.assign(b,frame.b,{fixed,mouth:0,leg:0,trackTravel:0,deploy:0,hang:null,pods:null})
   return frame.draw
  },
  clearOverlay(){b.camAngle=b.hoodTrim=0},
  readout(){return [
   ['Flywheel',Math.round(b.rpm)+' rpm'],['Hood',Number((b.hoodTrim/rad).toFixed(2))+'°'],
   ['Cam',Math.round(b.camAngle/rad)+'°'],['Exit speed',frame.speed==null?'—':frame.speed.toFixed(2)+' m/s']
  ]}
 }
}
export function turretReview(b){
 const fixed=b.m.id==='bioturret-fixed'
 function idle(){Object.assign(b,pose({}),{fixed,camAngle:0,hoodTrim:0,mouth:0,leg:0,trackTravel:0,hang:null,deploy:0})}
 return {summary:(fixed?'':'R2E · Shoot on the move starts with a staged Seed and a prescribed drive path. Compare a lateral shot with lead disabled. The port uses the field opening dimensions. Swerve rotation assumes ideal rolling. ')+
 'Four Seeds uses a 1 m/s pickup approach with 1.68 m minimum spacing as slots open. Two Seeds uses opposite offsets. Both use a stationary, aligned shot at 2.18 m. The servo selects one of three cam stops before feeding. Two driven drums carry the Seed through the hood. Mass, foam grip, stiffness and position feedback are modeled. No end-over-end tipping. Folding and Barn are motion previews.',
 runs:[playback(b,'pair','Two Seeds',fixed),playback(b,'single','One Seed',fixed),playback(b,'hold','Hold and queue',fixed),playback(b,'stall','Loss of power',fixed),
 {id:'fold',title:'Intake fold',steps:[{title:'Deploy',duration:.9,note:'75:1 drive motion preview'},{title:'Retract',duration:.9,note:'No Seed in the intake'}],sample(t){idle();b.mouth=.5-.5*Math.cos(Math.PI*t/.9);return []}},
 {id:'climb',title:'Barn climb',steps:[{title:'Lift and climb',duration:6.25,note:'Prescribed link and lock travel with both axes parked. Loaded climb unverified.'}],
  sample(t){idle();const {rise,forward,pitch,leg,tread}=barnPose(t,true);b.hang={up:rise,forward,pitch,barn:true};b.leg=leg;b.trackTravel=tread;return []}},
 playback(b,'series','Four Seeds · 1 m/s',fixed),...fixed?[]:[motionReplay(b)],hoodReplay(b,fixed)]}
}
