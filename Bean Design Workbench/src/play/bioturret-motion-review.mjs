// Offline review of actual BioTurret launches. Independent of aiming and
// scoring. The CLI self-test below also compares the original moving miss
// with the game scorer. SI units and radians. Field CAD Silo dimensions.
import layout from './bio-layout.json' with {type:'json'}
const {sin,cos,sqrt,hypot,min,max,abs,PI,atan2}=Math
const bore=layout.silos[0].boreDepth/1000,port=layout.silos[0].portRadius/1000
if(layout.silos.some(s=>s.boreDepth/1000!==bore||s.portRadius/1000!==port))
 throw Error('Select Silo geometry by port')
const radius=.07366,half=.127,core=half-radius,drag=.057,gravity=9.81
const angle=a=>atan2(sin(a),cos(a))
const valid=(o,names)=>names.every(n=>Number.isFinite(o?.[n]))

// Rebuild position, velocity and yaw from the unmodified exit record.
// Apply omega cross r in the chassis frame before changing coordinates.
// This catches dropped, duplicated or axle-centered velocity corrections.
function transform(b,q){
 if(!valid(b,['x','y','a','vx','vy','omega'])||!valid(q,['x','y','z','vx','vy','vz','yaw','omega']))
  throw Error('Incomplete chassis or local Seed release')
 const c=cos(b.a),s=sin(b.a),u=q.vx-b.omega*q.y,v=q.vy+b.omega*q.x
 return {x:b.x+c*q.x-s*q.y,y:b.y+s*q.x+c*q.y,z:q.z,
  vx:b.vx+c*u-s*v,vy:b.vy+s*u+c*v,vz:q.vz,rotation:b.a+q.yaw,omega:b.omega+q.omega}
}
function transformError(f,b,q){
 const r=transform(b,q)
 const err=max(abs(angle(f.rotation-r.rotation)),...['x','y','z','vx','vy','vz','omega'].map(k=>abs(f[k]-r[k])))
 if(!(err<1e-7))throw Error('Inconsistent chassis to field release ('+err+')')
 return err
}

// Distance to the solid surrounding the entire cylindrical opening.
// An outside radial coordinate lies directly over the flat wall.
function distance(x,y,z){
 const flat=max(0,x,-x-bore),edge=max(0,port-sqrt(y*y+z*z))
 return sqrt(flat*flat+edge*edge)
}
// RK4 with quadratic drag. Integrate past the far face until the trailing
// end has cleared. The nominal flight uses the same frozen orientation
// as the project. A second bound lets the measured exit yaw rate persist.
function passage(f,g,k,refine=1){
 const c=cos(g.normal),s=sin(g.normal)
 let x=(f.x-g.x)*c+(f.y-g.y)*s,y=(f.y-g.y)*c-(f.x-g.x)*s,z=f.z-g.z
 let u=f.vx*c+f.vy*s,v=f.vy*c-f.vx*s,w=f.vz
 const a=f.rotation-g.normal,sn=sin(a),cs=cos(a),om=f.omega
 let t=0,flightTime=null,lateral=null,vertical=null
 let margin=Infinity,sphere=Infinity,rotating=Infinity
 // The inbound normal velocity cannot reverse sign under free drag.
 if(x<half||u>=0)return {clear:false,margin:null,sphere:null,rotating:null,flightTime,lateral,vertical}
 const axialStep=core/(16*refine)
 while(t<1.2&&x>-(bore+.38)&&z+g.z>radius){
  const h=(x>.41?1/240:1/1200)/refine
  const speed=sqrt(u*u+v*v+w*w)
  // Bound missed approach between consecutive time and axial stations.
  // Distance to a closed set is 1-Lipschitz. Drag does not raise speed.
  const pad=(speed+gravity*h)*h
  const bound=max(0,x,-x-bore)-half-pad
  if(bound<max(margin,rotating,sphere)){
   sphere=min(sphere,distance(x,y,z)-half-pad)
   if(bound<max(margin,rotating)){
    const ss=sin(a+t*om),cc=cos(a+t*om)
    const r=radius+pad+axialStep/2,extra=core*abs(om)*h
    for(let i=-16*refine;i<=16*refine;i++){
     const d=i*axialStep
     margin=min(margin,distance(x-sn*d,y+cs*d,z)-r)
     rotating=min(rotating,distance(x-ss*d,y+cc*d,z)-r-extra)
    }
   }
  }
  const d1=-k*speed,au=d1*u,av=d1*v,aw=d1*w-gravity
  const u2=u+au*h/2,v2=v+av*h/2,w2=w+aw*h/2
  const d2=-k*sqrt(u2*u2+v2*v2+w2*w2),bu=d2*u2,bv=d2*v2,bw=d2*w2-gravity
  const u3=u+bu*h/2,v3=v+bv*h/2,w3=w+bw*h/2
  const d3=-k*sqrt(u3*u3+v3*v3+w3*w3),cu=d3*u3,cv=d3*v3,cw=d3*w3-gravity
  const u4=u+cu*h,v4=v+cv*h,w4=w+cw*h
  const d4=-k*sqrt(u4*u4+v4*v4+w4*w4)
  const dx=h*(u+2*u2+2*u3+u4)/6,dy=h*(v+2*v2+2*v3+v4)/6,dz=h*(w+2*w2+2*w3+w4)/6
  if(x>0&&x+dx<=0){
   const f=-x/dx
   flightTime=t+f*h;lateral=y+f*dy;vertical=z+f*dz
  }
  x+=dx;y+=dy;z+=dz;t+=h
  u+=h*(au+2*bu+2*cu+d4*u4)/6
  v+=h*(av+2*bv+2*cv+d4*v4)/6
  w+=h*(aw+2*bw+2*cw+d4*w4-gravity)/6
 }
 const passed=flightTime!==null&&flightTime<1&&x<-bore-half
 return {clear:passed&&margin>0,margin:passed?margin:null,sphere:passed?sphere:null,
  rotating:passed?rotating:null,flightTime,lateral,vertical}
}

// Isolated assumptions, not measured noise distributions or replays
// of the feeder. Use the chassis and true local exit to perturb muzzle
// speed separately from the drivetrain. Leave the target fixed.
function shiftedPose(b,dt){
 const ax=b.ax??0,ay=b.ay??0
 return {...b,x:b.x+dt*(b.vx+.5*dt*ax),y:b.y+dt*(b.vy+.5*dt*ay),
  vx:b.vx+dt*ax,vy:b.vy+dt*ay,a:b.a+b.omega*dt}
}
function sensitivity(b,q,f,g){
 const trials={}
 for(const sign of [-1,1]){
  const test=(name,p)=>{trials[name+(sign<0?'-':'+')]=passage(p,g,drag).margin}
  const C=cos(g.normal),S=sin(g.normal)
  test('lateral20mm',{...f,x:f.x-sign*.02*S,y:f.y+sign*.02*C})
  test('range20mm',{...f,x:f.x+sign*.02*C,y:f.y+sign*.02*S})
  test('lateral80mmps',{...f,vx:f.vx-sign*.08*S,vy:f.vy+sign*.08*C})
  test('range80mmps',{...f,vx:f.vx+sign*.08*C,vy:f.vy+sign*.08*S})
  if(b&&q){
   const dt=.020*sign,m=1+.02*sign
   test('timing20ms',transform(shiftedPose(b,dt),q))
   test('heading1deg',transform({...b,a:b.a+sign*PI/180},q))
   test('speed2pct',transform(b,{...q,vx:q.vx*m,vy:q.vy*m,vz:q.vz*m}))
  }
 }
 return trials
}

// reviewMotion({b,q,f,g,grams,perturb:true}) checks the full transform.
// reviewMotion(f,g,{mass}) also accepts a standalone world-frame shot.
// Margins in meters. null indicates no complete passage in the time window.
// A nonpositive lower bound is unverified, not proof of physical impact.
export function reviewMotion(input,goal,options={}){
 const {b,q,f,g,grams=170,perturb=false,refine=1}=goal?
  {b:input.b,q:input.q,f:input,g:goal,grams:1000*(options.mass??.17),...options}:input
 if(!valid(f,['x','y','z','vx','vy','vz','rotation','omega'])||!valid(g,['x','y','z','normal'])||
    ![1,2,4].includes(refine)||!(grams>0&&Number.isFinite(grams)))throw Error('Invalid launch or target')
 const error=b||q?transformError(f,b,q):null
 const primary=passage(f,g,drag,refine)
 const scaled=grams===170?primary:passage(f,g,drag*170/grams,refine)
 // An offset over twice the usable diameter forces even an off-center
 // nominal score outside the bore. No goal position enters integration.
 const shifted={...g,x:g.x-.60*sin(g.normal),y:g.y+.60*cos(g.normal)}
 const off=passage(f,shifted,drag,refine)
 return {...primary,transformError:error,scaled:scaled.margin,scaledRotating:scaled.rotating,
  shiftMiss:off.lateral!=null&&hypot(off.lateral,off.vertical)>port,
  perturbations:perturb?sensitivity(b,q,f,g):{}}
}

export function aggregateMotion(rows){
 if(!rows.length)throw Error('No independent launches')
 const count=fn=>rows.filter(fn).length
 const range=values=>{
  let a=Infinity,b=-Infinity
  for(const v of values)if(Number.isFinite(v)){a=min(a,v);b=max(b,v)}
  return a<=b?[a,b]:null
 }
 const out={count:rows.length,hits:count(r=>r.clear),shiftMisses:count(r=>r.shiftMiss),
  transforms:count(r=>r.transformError!==null),perturbations:{}}
 for(const k of ['margin','sphere','rotating','scaled','scaledRotating','flightTime','lateral','vertical','transformError']){
  out[k]=range(rows.map(r=>r[k]))
  if(['sphere','rotating','scaled','scaledRotating'].includes(k))out[k+'Pass']=count(r=>r[k]>0)
 }
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r.perturbations)))]
 for(const k of keys){
  const values=rows.filter(r=>k in r.perturbations).map(r=>r.perturbations[k])
  out.perturbations[k]={count:values.length,clear:values.filter(v=>v>0).length,margin:range(values)}
 }
 return out
}

// node src/play/bioturret-motion-review.mjs
// Test current powered shooter without lead at actual field ports. Feed a real preload through
// the stationary contact model then add a constant chassis translation.
// A constant-velocity frame has exactly the same internal forces. The goal
// stays fixed during each shot. No aim correction is applied.
async function controls(){
 const {default:assert}=await import('node:assert/strict')
 const {createR2,stepR2,addSeed}=await import('./bioturret-physics.mjs')
 const {stepShot}=await import('./bio-shot.mjs')
 for(const grams of [170,200]){
  const state=createR2({mass:grams/1000,rpm:2490})
  addSeed(state,{x:.159,y:0,z:.258,vx:0,vy:0,vz:0,yaw:0,omega:0,theta:0,spin:0,stage:'index'})
  while(!state.released.length&&!state.lost.length&&state.time<4)
   stepR2(state,1/60,{fire:state.time>1.05})
  assert.equal(state.lost.length,0)
  assert.equal(state.released.length,1)
  const q=state.released[0],d=2.1794709093+.184
  const baseline=[],drift=[]
  for(const silo of layout.silos)for(const target of silo.ports){
   const [c,s]=silo.inward,a=atan2(s,c),[x,y,z]=target.center.map(v=>v/1000)
   const g={x,y,z,normal:a}
   for(const speed of [0,1,-1,2,-2]){
    const b={x:x+c*d,y:y+s*d,a,vx:-s*speed,vy:c*speed,omega:0}
    const f=transform(b,q),r=reviewMotion({b,q,f,g,grams})
    const live={...f,g,age:0}
    let status='flight'
    while(status==='flight')status=stepShot(live,1/600)
    assert.equal(status,speed?'miss':'hit')
    assert.equal(r.clear,!speed)
    if(!speed){
     baseline.push(r)
     assert(r.shiftMiss)
     const fine=reviewMotion({b,q,f,g,grams,refine:2})
     assert(fine.clear&&abs(fine.margin-r.margin)<.005)
     assert(abs(fine.vertical-r.vertical)<.00005)
     // Wrong starting position, omitted omega cross r, or omitted
     // translation must fail even if the trajectory scores.
     assert.throws(()=>reviewMotion({b,q,f:{...f,x:f.x+.010},g,grams}))
     const turning={...b,omega:.5}
     assert.throws(()=>reviewMotion({b:turning,q,f:{...f,omega:q.omega+.5},g,grams}))
    }else{
     assert.throws(()=>reviewMotion({b,q,f:transform({...b,vx:0,vy:0},q),g,grams}))
     if(abs(speed)===1)drift.push(abs(r.lateral))
    }
   }
  }
  console.log(grams,'g. Four stationary hits, sixteen moving misses. At 1 m/s the center missed laterally by',
   (1000*min(...drift)).toFixed(1),'to',(1000*max(...drift)).toFixed(1),'mm. Minimum stationary clearance',
   (aggregateMotion(baseline).margin[0]*1000).toFixed(1),'mm.')
 }
}

// --corners tests simultaneous extreme errors on saved releases. These
// deliberately adverse combinations have no probability weights and do
// not model unmeasured feeder effects. The two rows use the same exits.
// The narrow row halves every wide error. Body translation and rotation
// are propagated to the perturbed time before adding independent errors.
async function corners(){
 const {default:assert}=await import('node:assert/strict')
 const {simulateMotion,motionModes}=await import('./bioturret-motion.mjs')
 const {stepShot}=await import('./bio-shot.mjs')
 const modes=motionModes.filter(m=>m!=='unassisted'),angles=[-135,0,135]
 const summary=()=>({tests:0,hits:0,clear:0,worst:null})
 const tiers=[.5,1].map(scale=>({scale,total:summary(),byMode:{}}))
 for(const mode of modes)for(const grams of [170,200])for(const angle of angles){
  const {g,releases,ok}=simulateMotion({mass:grams/1000,mode,angle,sample:false})
  assert.equal(ok,true)
  assert.equal(releases.length,1)
  const f=releases[0],{b,q}=f
  assert(reviewMotion({b,q,f,g,grams}).clear)
  for(const {scale,total,byMode} of tiers)for(let bits=0;bits<128;bits++){
   const offset=n=>bits&(1<<n)?scale:-scale
   const p=shiftedPose(b,.020*offset(0)),gain=1+.02*offset(2)
   const launch=transform({...p,a:p.a+PI/180*offset(1),
    x:p.x+.020*offset(3),y:p.y+.020*offset(4),
    vx:p.vx+.08*offset(5),vy:p.vy+.08*offset(6)},
    {...q,vx:q.vx*gain,vy:q.vy*gain,vz:q.vz*gain})
   const result=passage(launch,g,drag)
   const live={...launch,g,age:0}
   let event='flight'
   while(event==='flight')event=stepShot(live,1/600)
   assert(['hit','miss'].includes(event))
   assert(Number.isFinite(result.margin))
   for(const row of [total,byMode[mode]??=summary()]){
    row.tests++
    if(result.clear)row.clear++
    if(event==='hit')row.hits++
    if(!row.worst||row.worst.margin>result.margin)
     row.worst={mode,grams,angle,bits,margin:result.margin}
   }
  }
 }
 for(const {scale,total,byMode} of tiers){
  console.log('Corner scale',scale,JSON.stringify({total,byMode}))
  assert.equal(total.tests,modes.length*2*angles.length*128)
  if(scale===.5){
   assert.equal(total.hits,total.tests)
   assert.equal(total.clear,total.tests)
  }
 }
}
if(typeof process!=='undefined'&&process.argv?.[1]?.endsWith('bioturret-motion-review.mjs')){
 await controls()
 if(process.argv.includes('--corners'))await corners()
}
