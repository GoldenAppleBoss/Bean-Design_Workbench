// Lowline Summit · fold-flat climbing study. Browser classic script or Node.
// Internally SI. Frame lengths are inches, angles radians and times seconds.
// See climb.md for assumptions, provenance and the limits of this reduced model.
;(function(root){
'use strict'
const inch=.0254, tau=2*Math.PI, g=9.80665, r=.55*inch
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// Radial follower height from the actual cut tooth and pawl outlines. Check
// each vertex against the opposing edge. Maxima occur at edge endpoints.
function follower(parts){
 const wheel=parts.find(b=>b.id==='ZR-lock'),tip=parts.find(b=>b.id==='ZR-pawl')
 if(!wheel?.web||!tip?.web)return ()=>0
 const face=tip.web.map(([x,z])=>[x,z+(tip.center[2]-wheel.center[2])/25.4])
 const pitch=tau/wheel.teeth
 return angle=>{
  const theta=angle%pitch,c=Math.cos(theta),s=Math.sin(theta)
  let rise=0
  // Four outline vertices per tooth, include both adjacent pitches.
  for(let i=-8;i<9;i++){
   const ix=(i+wheel.web.length)%wheel.web.length
   const [a,b]=wheel.web[ix],[p,q]=wheel.web[(ix+1)%wheel.web.length]
   const x=a*c+b*s,z=b*c-a*s,u=p*c+q*s,v=q*c-p*s
   for(let j=0;j<face.length;j++){
    const [m,n]=face[j],[h,k]=face[(j+1)%face.length]
    if((m-x)*(h-x)<=0&&Math.abs(h-m)>1e-9)rise=Math.max(rise,z-n-(x-m)*(k-n)/(h-m))
    if((x-m)*(u-m)<=0&&Math.abs(x-u)>1e-9)rise=Math.max(rise,z-n+(m-x)*(v-z)/(u-x))
   }
  }
  return rise
 }
}
const X60={Kt:7.09/366,R:12/366,Ke:(12-2*12/366)/(6000*tau/60),J:6e-5}
const X44={Kt:4.11/279,R:12/279,Ke:(12-3*12/279)/(7758*tau/60),J:5.5e-5}
// BEAN mechanism_calc.py torque-share curves through the allowed stator cap.
function torque(motor,i){
 const a=Math.abs(i)
 const share=motor===X60?1-.11*a/60:a<=30?1-.06*a/30:a<=40?.94:.94-.04*(a-40)/20
 return motor.Kt*i*share
}
function current(motor,speed,request,cap,bus){
 const emf=motor.Ke*speed
 return clamp((clamp(request*motor.R+emf,-bus,bus)-emf)/motor.R,-cap,cap)
}
// Stage i has vertical velocity vBase + i/7 * vExtension. Line and spring tape
// have their centers on the halfway point of travel. A reflected DC rotor
// inertia belongs on the independent drum coordinate, not on the mast.
function masses(parts){
 if(!parts?.length) throw new Error('Climb solver requires the loaded CAD parts and mass allowances')
 let kg=0,m1=0,m2=0,mx=0,my=0
 for(const p of parts){
  const m=p.kg||0,a=(p.line||p.tape) ? .5 : (p.stage||0)/7
  kg+=m; m1+=a*m; m2+=a*a*m
  const c=p.work_center||p.center||[0,0,0];mx+=m*c[0];my+=m*c[1]
 }
 return {kg,m1,m2,cgX:mx/(kg*25.4),cgY:my/(kg*25.4)}
}
function run(o={}){
 const {kg,m1,m2,cgX,cgY}=masses(o.parts)
 const M=o.massKg??kg*1.15,ratio=o.ratio??16,cap=clamp(o.currentA??60,0,60)
 if(!(m1>0&&m2>0&&M*m2>m1*m1&&M>m1&&ratio>0))throw new Error('Check Summit stage mass and hoist ratio.')
 if(!Number.isFinite(M+ratio+cap)||Object.values(o).some(x=>typeof x==='number'&&!Number.isFinite(x)))throw new Error('Nonfinite Summit input.')
 const contact=follower(o.parts)
 // Resolve pawl engagement under the heavier module and keeper load.
 const h=Math.min(.0005,Math.max(.00005,o.dt||.000125)),fps=clamp(o.fps||60,1,500)
 const high=o.level!=='medium',goal=inch*(high?47:38),line=inch*(high?45:35),stroke=inch*47.92
 const fault=o.fault||'none',mu=o.mu??.68,supply=o.voltage??12.4
 let offset=(o.offsetIn??(fault==='miss' ? .020:0))*inch
 let alignV=0,capacity=0
 const front=clamp(.5+((o.cgX??cgX)-2.4)/13,.001,.999),heavy=clamp(.5+Math.abs(o.cgY??cgY)/20.46,.5,1)
 const spring=o.springN??100, brakeTorque=o.brakeNm??16 // spring total, brake at drum
 const eff=.84,Jd=(X60.J*ratio**2+.00012)/r**2,kLine=o.lineK??220000,dLine=o.lineD??230
 const shearK=750000,shearD=350, padK=o.padK??405000,lead=.001
 const springNet=spring-m1*g
 const threadMu=o.threadMu??.095,helix=lead/(Math.PI*.0082),pawlPitch=tau*r/90
 const hingeTorque=o.hingeNm??.104
 let seatTo=null,keeper=true,release=0,pawlIn=0,pawlFree=false
 const metrics={cgX,cgY,level:high?'high':'medium',massKg:M,cadKg:kg,currentLimitA:cap,ratio,
  peakA:0,peakArmA:0,peakBusA:0,minV:supply,peakTensionN:0,peakMotorRPM:0,peakBrakeNm:0,peakLiftIn:0,peakNormalN:0,
  unlatchS:null,openS:null,peakScrewNm:0,peakHingeRadS:0,peakShoeMomentNm:0,helix,pawlPitchIn:pawlPitch/inch,captureS:null,thresholdS:null,holdS:null,cutS:null,maxSlipIn:0,maxDropIn:0,groundImpactMps:0}
 const frames=[]
 let z=0,v=0,e=0,u=0,x=0,w=0,arm=0,va=0,fold=0,vf=0,jaw=0,omega=0
 let mode='deploy',dwell=0,cut=false,brake=false,gripRef=null,endAt=clamp(o.duration??16,.01,45)
 let normal=0,aN=0,bN=0,grip=0,amps=0,volts=supply,armA=0,cmdScrew=0,tension=0
 let lockAt=0,brakeNm=0,failed=false,slipping=false,busA=0,slip=0
 const {table,gear,efficiency,th:armStop,maxReturnA}=o.deployment
 if(!table?.length||!(gear>0&&efficiency>0&&armStop>0))throw Error('Missing CAD arm properties')
 const n=table.length-1, step=armStop/n, stopSpeed=new Float64Array(n+1)
 let brakeWork=0
 for(let i=n-1;i>=0;i--){
  const [J,gravity]=table[i]
  brakeWork=Math.max(0,brakeWork+step*(maxReturnA*gear*efficiency*X44.Kt+1.3*stopSpeed[i+1]-(gravity+table[i+1][1])/2))
  stopSpeed[i]=Math.sqrt(2*brakeWork/(J+X44.J*gear**2))
 }
 const halfPi=Math.PI/2,open=.32*inch
 const setMode=m=>{if(mode!==m){mode=m;dwell=0}}
 function stop(t,m,seconds=1.3){setMode(m);endAt=Math.min(endAt,t+seconds)}
 const lash=Math.max(0,o.lashIn??.003)*inch
 const phases={deploy:'Deploy intake',raise:'Pay out lift lines',close:'Clamp tower faces',prove:'Check all four shoes',lift:'Winch chassis',hold:'Brake hold · power off',cut:'Power interrupted',miss:'No safe grip · lift inhibited',slip:'Contact lost',stall:'Winch stalled',brake:'Brake failure',jam:'Docking obstruction'}
 function sample(t){
  const extension=e/inch,lift=z/inch
  return {t,phase:phases[mode],mode,arm:arm/armStop,rise:extension+lift,jaw:jaw/inch,up:lift,unfold:fold/halfPi,
    extension,lift,fold,opening:jaw/inch,amps,armA,volts,busA,tensionN:tension,normalN:normal,
    shearN:grip,marginN:capacity-M*g,alignX:offset/inch,rpm:w*ratio/r*60/tau,screwRad:tau*jaw/lead,drumRad:x/r,
    brakeNm,brake,cut,pawlIn:Math.max(pawlIn,contact(x/r)),pawlFree,keeper,vf,slip:slip/inch,shoeCompression:normal?Math.max(0,-jaw/inch):0,screwNm:cmdScrew,
    frontN:bN,rearN:aN,frontIn:bN?Math.max(0,-jaw-offset)/inch:0,rearIn:aN?Math.max(0,-jaw+offset)/inch:0,
    verticalMps:v,mastMps:u,goal:goal/inch,threshold:line/inch}
 }
 frames.push(sample(0))
 for(let i=1;i<=Math.ceil(endAt/h);i++){
  const t=i*h
  if(!cut&&(t>=o.cutAt||(['power','brake'].includes(fault)&&z>=.45*goal))){
   cut=true;metrics.cutS=t
   stop(t,fault==='brake'?'brake':'cut',3)
  }
  // Intake must clear both heads before the mast moves. Mass moments come
  // from the Compact hinge groups about their measured stowed pivots.
  if(arm<armStop){
   const f=n*arm/armStop,i=Math.min(n-1,Math.floor(f)),q=f-i
   const [J0,G0]=table[i],[J1,G1]=table[i+1]
   const gravity=G0+q*(G1-G0),J=J0+q*(J1-J0)+X44.J*gear**2
   const target=.97*Math.sqrt((1-q)*stopSpeed[i]**2+q*stopSpeed[i+1]**2)
   const req=clamp(120*(target-va)-gravity/(gear*efficiency*X44.Kt),-maxReturnA,35)
   armA=cut?0:current(X44,va*gear,req,35,volts)
   va+=h*(torque(X44,armA)*gear*efficiency+gravity-1.3*va-.5*(J1-J0)/step*va**2)/J
   arm=clamp(arm+h*va,0,armStop)
   if(arm===armStop){va=0;if(!cut)setMode('raise')}
   if(arm===0)va=Math.max(0,va)
  }else armA=0
  // Each distal pad is retained under a fixed ledge. Sliding the two
  // nuts apart clears the ledges, then passive torsion drives all four.
  if(keeper&&jaw>=.21*inch){keeper=false;metrics.unlatchS=t}
  if(!keeper&&fold<halfPi){
   const load=.091*g*.086*Math.cos(fold)
   const drive=hingeTorque>0?hingeTorque+.060*(halfPi-fold):0
   vf+=h*(drive-load-.031*vf)/.00112
   metrics.peakHingeRadS=Math.max(metrics.peakHingeRadS,vf)
   fold=clamp(fold+h*vf,0,halfPi)
   if(fold===halfPi){vf=0;metrics.openS=t}
   if(fold===0)vf=Math.max(0,vf)
  }
  const reach=z+e, yShoe=reach+20.08*inch, tower=(o.padBottom??65.5)*inch
  const overlap=clamp((Math.min(yShoe+1.30*inch,tower+6*inch)-Math.max(yShoe-1.30*inch,tower))/(2.60*inch),0,1)
  const seated=fold===halfPi&&overlap>0
  const jawContact=seated&&o.pad!==false
  const na=jawContact?Math.max(0,(-jaw+offset)*padK)*overlap:0
  const nb=jawContact?Math.max(0,(-jaw-offset)*padK)*overlap:0
  aN=na;bN=nb;normal=2*(na+nb)
  // Opposed jaws push the unbraked carriage toward center. Model both
  // drivetrain rolling drag and losses in the pads. The miss preset holds
  // the chassis at the wrong longitudinal alignment through the grip proof.
  if(fault!=='miss'&&!o.lockChassis&&mode!=='jam'){
   const traction=2*(nb-na)
   const resistance=normal>0?6300:110
   const rolling=z<.0001?16:0
   alignV+=h*(traction-resistance*alignV)/M
   alignV=Math.sign(alignV)*Math.max(0,Math.abs(alignV)-h*rolling/M)
   offset+=h*alignV
  }
  // Limit shear by the first pad to exhaust its friction budget under
  // the static fore/aft and lateral moment split (rigid, no swing).
  const muNow=(fault==='slip'&&metrics.peakLiftIn>goal/inch*.40) ? .075 : mu
  capacity=muNow*Math.min(na/(1-front),nb/front)/heavy
  const movingJaw=!cut&&e>.5*inch&&['raise','close'].includes(mode)
  cmdScrew=0
  if(movingJaw){
   const target=mode==='raise'?open:-.036*inch
   const speedCmd=clamp((target-jaw)*tau/lead*55,-27,27)
   const screwLoad=(na+nb)*.0041*(helix+threadMu)/(1-helix*threadMu)
   // REV-41-3336 UltraSpeed, 7.4 V regulated, continuous mode.
   const speedShare=omega/29.92
   cmdScrew=clamp(.048*(speedCmd-omega)-screwLoad,-.608*(1+speedShare),.608*(1-speedShare))
   omega+=h*(cmdScrew+screwLoad-.00012*omega)/.000033
   jaw=clamp(jaw+h*omega*lead/tau,-.041*inch,open)
   if(jaw>=open||jaw<=-.041*inch)omega=0
   }else if(na+nb>0&&threadMu<helix){
   // A lubricated, backdriving screw loses preload even with drum locked.
   const outward=(na+nb)*.0041*(helix-threadMu)/(1+helix*threadMu)
   omega=Math.max(0,omega+h*(outward-.00012*omega)/.000033)
   jaw=Math.min(open,jaw+h*omega*lead/tau)
  }else omega=0
  metrics.peakScrewNm=Math.max(metrics.peakScrewNm,Math.abs(cmdScrew))
  metrics.peakShoeMomentNm=Math.max(metrics.peakShoeMomentNm,Math.max(na,nb)*3.98*inch)
  if(mode==='raise'&&e>=stroke-.00012&&fold<halfPi&&dwell>5){failed=true;stop(t,'jam')}
  if(mode==='raise'&&fold===halfPi&&e>=stroke-.00012&&Math.abs(u)<.01&&jaw>=open-.00008){
   setMode('close')
  }
  if(mode==='close'&&jaw<-.035*inch&&Math.abs(omega)<4)setMode('prove')
  if(mode==='prove'&&dwell>.14){
   if(Math.min(na,nb)<200||capacity<1.32*M*g){failed=true;stop(t,'miss')}
   else {metrics.captureS=t;setMode('lift')}
  }
  // Vertical pad friction uses an elastic stick displacement, capped by
  // Coulomb friction. Plastic slip updates the anchor, never the head pose.
  if(normal>0&&gripRef==null)gripRef=reach
  const fTrial=normal>0?shearK*(gripRef-reach)-shearD*(v+u):0
  grip=clamp(fTrial,-capacity,capacity)
  slipping=Math.abs(fTrial-grip)>.00001
  if(slipping){
   const newRef=reach+(grip+shearD*(v+u))/shearK
   slip+=Math.abs(gripRef-newRef);gripRef=newRef
  }
  if(!normal)gripRef=null
  if(mode==='lift'&&slip>.002){
   failed=true;cut=true;metrics.cutS=t;stop(t,'slip',3)
  }
  // A shoe striking the bottom of the fixture must not pass through the pad.
  let obstruction=0
  if(o.pad!==false&&fold===halfPi&&jaw<Math.abs(offset)&&mode==='raise'&&yShoe+1.3*inch>=tower){
   obstruction=Math.max(0,1e6*(yShoe+1.3*inch-tower)+430*(v+u))
   if(obstruction>8){failed=true;cut=true;stop(t,'jam')}
  }
  // Rope is tension-only. Deploy with the springs pulling against controlled
  // payout, then reverse the drum. A line limit or failed brake can move the robot.
  const stretch=e-x
  tension=Math.max(0,springNet+kLine*stretch+dLine*(u-w))
  const spoolSpeed=.72*6000*tau/60*r/ratio
  const deploying=mode==='raise',hoisting=mode==='lift'
  const posErr=deploying?stroke-x:goal-z
  const target=seatTo!==null&&hoisting?clamp((seatTo-x)*18,-.012,.006):deploying?Math.min(spoolSpeed,Math.sqrt(4*Math.max(0,posErr)),19*posErr)
    :hoisting?-clamp(Math.min(spoolSpeed,Math.sqrt(3.2*Math.max(0,posErr)),18*posErr),0,spoolSpeed):0
  const effectiveMass=Jd+(hoisting?M-2*m1+m2:m2)
  const ramp=hoisting?clamp(dwell/.22,0,1):0
  const feed=springNet+M*g*ramp
  const desired=effectiveMass*clamp(((hoisting?ramp**4:1)*target-w)*38,-3,3)-feed
  const request=desired*r/(ratio*eff*X60.Kt)*(hoisting?1.061:1)
  brake=cut||(!hoisting&&!deploying)
  const motorSpeed=w*ratio/r
  let drumForce=0
  if(!brake){
   amps=current(X60,motorSpeed,request,cap,volts)
   drumForce=torque(X60,amps)*eff*ratio/r
  }else amps=0
  const motorV=amps*X60.R+motorSpeed*X60.Ke
  const armV=armA*X44.R+va*gear*X44.Ke
  const extraW=cut?0:(movingJaw?2*7.4*3.7*Math.abs(cmdScrew)/(.608*.90):0)+(deploying?5:0)
  busA=(Math.max(0,amps*motorV)+Math.max(0,armA*armV)+extraW)/Math.max(volts,1)+(cut?0:3)
  volts=clamp(supply-(o.resistance??.018)*busA,0,supply)
  // Energize the release only during payout. In winding the spring pawl
  // tracks successive tooth ramps without resisting take-up. On power loss
  // the contact limit stays at the most recent accessible locking face.
  const twoWay=o.backstop==='two-way'
  release=clamp(release+h*(deploying?1:-1)/.006,0,1)
  pawlFree=release>0||cut&&fault==='brake'||twoWay&&!brake
  const phase=x/pawlPitch
  const next=(Math.ceil(phase-1e-9))*pawlPitch+lash
  lockAt=pawlFree?next:Math.min(lockAt,next)
  pawlIn=pawlFree?.075:0
  const brakeCapacity=pawlFree?0:brakeTorque/r
  const arrest=twoWay?0:Math.max(0,(lockAt-x)/h)
  const opp=clamp(tension+drumForce+Jd*(w-arrest)/h,twoWay?-brakeCapacity:0,brakeCapacity)
  brakeNm=Math.abs(opp*r)
  w+=h*(tension+drumForce-opp-9*w)/Jd
  x+=h*w
  if(x<-.01||x>stroke+.01){
   x=clamp(x,-.01,stroke+.01);w=0
  }
  // Solve [M m1; m1 m2] against gravity, clamp shear, spring and rope.
  // Project floor reaction and the telescoping travel stops via impulses.
  const force=grip-obstruction-M*g
  const extend=spring-tension-25*u+grip-obstruction-m1*g
  const du=(extend-force*m1/M)/(m2-m1*m1/M)
  v+=h*(force-m1*du)/M;u+=h*du
  if(z+v*h<0){
   const dv=-z/h-v
   if(z>0)metrics.groundImpactMps=Math.max(metrics.groundImpactMps,-v)
   v+=dv;u-=m1/m2*dv
  }
  if(e+u*h<0||e+u*h>stroke){
   const impulse=(clamp(e+u*h,0,stroke)-e)/h-u
   u+=impulse;v-=m1/M*impulse
  }
  v=Math.max(-z/h,v);z=Math.max(0,z+h*v);e=clamp(e+h*u,0,stroke)
  dwell+=h
  if(z>=line&&metrics.thresholdS===null)metrics.thresholdS=t
  // Wind slowly just beyond a known tooth before removing motor torque.
  // The pawl, rather than a held motor command, carries the final load.
  if(mode==='lift'&&seatTo===null&&z>=goal-.00035&&Math.abs(v)<.012)
   seatTo=Math.floor((x-.00004)/pawlPitch)*pawlPitch-.00007
  if(mode==='lift'&&seatTo!==null&&Math.abs(x-seatTo)<.00004&&Math.abs(v)<.004){
   metrics.holdS=t;metrics.cutS=t;cut=true;amps=busA=0;brake=true;stop(t,'hold')
  }
  if(mode==='hold'&&metrics.peakLiftIn-z/inch>.15){failed=true;setMode('brake')}
  if(mode==='lift'&&dwell>1.1&&z<.1*inch){failed=true;stop(t,'stall')}
  metrics.minV=Math.min(metrics.minV,volts)
  metrics.peakArmA=Math.max(metrics.peakArmA,Math.abs(armA))
  metrics.peakBusA=Math.max(metrics.peakBusA,busA)
  metrics.peakA=Math.max(metrics.peakA,Math.abs(amps))
  metrics.peakMotorRPM=Math.max(metrics.peakMotorRPM,Math.abs(motorSpeed*60/tau))
  metrics.peakTensionN=Math.max(metrics.peakTensionN,tension)
  metrics.peakLiftIn=Math.max(metrics.peakLiftIn,z/inch)
  metrics.peakNormalN=Math.max(metrics.peakNormalN,normal)
  metrics.peakBrakeNm=Math.max(metrics.peakBrakeNm,brakeNm)
  metrics.maxSlipIn=Math.max(metrics.maxSlipIn,slip/inch)
  metrics.maxDropIn=Math.max(metrics.maxDropIn,metrics.peakLiftIn-z/inch)
  if(t>=frames.length/fps||i===Math.ceil(endAt/h))frames.push(sample(t))
 }
 metrics.duration=frames.at(-1).t
 metrics.liftIn=z/inch
 metrics.outcome=mode
 metrics.success=mode==='hold'&&!failed&&z>=line&&metrics.duration-metrics.holdS>=1&&metrics.maxDropIn<.15&&capacity>=M*g
 return {frames,metrics}
}
root.LowClimb={run,masses,follower}
if(typeof module!=='undefined'&&module.exports)module.exports=root.LowClimb
})(globalThis)
