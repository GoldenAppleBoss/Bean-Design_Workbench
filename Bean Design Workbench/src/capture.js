const CaptureStudy=(()=>{
 const {files,design}=SECURE
 // SI calculations except where marked. These are sizing requirements.
function captureDemand(speed,normal=32,mu=.60){
 const mass=.142,effective=1.4*mass,run=.075,grip=mu*normal
 const energy=.5*effective*speed*speed,N=energy/run
 return {speed,normal,mu,grip,N,energy,mm:1000*energy/grip,rpm:speed*60/(Math.PI*1.78*.0254),Nm:N*.89*.0254,usable:N<=grip,ceiling:Math.sqrt(2*run*grip/effective)}
}
function trapezoid(t,d,T,a){
 let v=d/(T-a)
 if(t<=0)return 0
 if(t>=T)return d
 if(t<a)return v*t*t/(2*a)
 if(t>T-a)return d-v*(T-t)**2/(2*a)
 return v*(t-a/2)
}
function liftProfile(time,permit=true){
 const reach=trapezoid(time,40.5,1.45,.23),close=trapezoid(time-1.45,1,.8,.10),lift=permit?trapezoid(time-2.5,36,1.95,.34):0
 const phase=time<1.45?'Extend':time<2.25?'Close jaws':time<2.5?'Verify grip':!permit?'Grip unconfirmed':time<4.45?'Hoist':'Medium hang'
 return {reach,close,lift,phase}
}
function hoistDemand(mass,bus=10.5,ratio=8,cap=80){
 const radius=.552*.0254,eta=.80,travel=36*.0254,v=travel/(1.95-.34),a=v/.34
 const peak=mass*(9.81+a)+62+20+4*a,rpm=v/radius*ratio*30/Math.PI
 const Nm=peak*radius/(eta*ratio),current=2+Nm*(366-2)/7.09,voltage=12*rpm/6000+12*(current-2)/364
 const payout=40.5*.0254/(1.45-.23),payoutRPM=payout*ratio/radius*30/Math.PI
 return {mass,ratio,v,a,peak,rpm,Nm,current,voltage,supply:current*voltage/bus,payout,payoutRPM,payoutV:12*payoutRPM/6000,springNeeded:3.5*(9.81+payout/.23)+10,available:voltage<=bus&&current<=cap&&payoutRPM<=bus*500}
}
// Relative motion of a line of three balls on the belt, positive x toward mouth.
// Soft unilateral contacts, no drag on a moving ball other than assumed rolling resistance.
function carryCase(speed=3.5,brake=8,count=3,direction=1,closed=true,hold=.8){
 const mass=.142,dt=.00025,k=3000,c=20,D=.1778
 const x=Array.from({length:count},(_,j)=>(-5.6+7.2*j)*.0254),v=x.map(()=>0)
 const lo=-5.75*.0254,hi=8.89*.0254
 let maxLoad=0,worst=0,escaped=false,history=[]
 const force=(pen,vel)=>pen>0?Math.max(0,k*pen+c*vel):0
 for(let step=0;step<4000*(speed/brake+.35);step++){
  const t=step*dt,drive=t<speed/brake?brake*direction:0
  let F=x.map((_,j)=>mass*drive-Math.min(hold,Math.max(-hold,v[j]*mass/dt+mass*drive)))
  for(let j=1;j<count;j++){
   const p=force(D-x[j]+x[j-1],v[j-1]-v[j])
   F[j]+=p;F[j-1]-=p
  }
  const back=closed?force(lo-x[0],-v[0]):0,front=closed?force(x[count-1]-hi,v[count-1]):0
  F[0]+=back;F[count-1]-=front
  maxLoad=Math.max(maxLoad,back,front)
  worst=Math.max(worst,x[count-1]-hi,lo-x[0])
  for(let i=0;i<count;i++){v[i]+=dt*F[i]/mass;x[i]+=v[i]*dt}
  if(step%40===0)history.push({t,x:x.map(n=>n/.0254)})
  if(x[0]<-8.85*.0254||x[count-1]>12.15*.0254){escaped=true;break}
 }
 return {speed,brake,count,direction,closed,hold,maxLoad,mm:1000*worst,escaped,history}
}

// Transverse section through the roof. Ball inertia, gravity, wall and corner reactions.
// The assumed rail stiffness acts along the contact normal, never in tension.
function bounceCase(speed=3.5,kick=1.5,radius=1.5,roof=true,diameter=7){
 const dt=.0001,m=.142,inch=.0254,r=diameter*inch/2,wall=3.77*inch,edge=2.57*inch,ceiling=16.27*inch,deck=10.335*inch
 let y=0,z=deck+r,vy=0,vz=kick,peak=z,side=0,normal=0,escaped=false
 const spring=(d,v)=>d<0?Math.max(0,-3000*d-20*v):0
 for(let i=0;i<5000;i++){
  let Fy=m*speed*speed/radius,Fz=spring(z-deck-r,vz)-m*9.81
  for(let sign of [-1,1]){
   const w=spring(wall-sign*y-r,-sign*vy)
   if(z<=15.37*inch){Fy-=sign*w;side=Math.max(side,w)}
   if(roof){
    const dy=y-sign*edge,dz=z-ceiling,L=Math.hypot(dy,dz)
    const n=spring(L-r,(dy*vy+dz*vz)/L)
    normal=Math.max(normal,n);Fy+=n*dy/L;Fz+=n*dz/L
   }
  }
  vy+=Fy*dt/m;vz+=Fz*dt/m;y+=vy*dt;z+=vz*dt;peak=Math.max(peak,z)
  if(z>=ceiling){escaped=true;break}
 }
 return {diameter,speed,kick,radius,roof,peak:peak/inch,side,normal,escaped}
}
 const labels=['Pickup & shot','Retention test','Climb cycle','Mechanisms','CAD & checks']
 const file=(k,label)=>`<a class="btn rl-design" onclick="Hub.downloadStep(this,event)" download="Lowline ${k}" href="${files[k].url}">${label} · ${(files[k].size/1e6).toFixed(2)} MB ↓</a>`
 function edit(){
  const origin='Lowline C2 · gate study',i=Studio.board().list.findIndex(c=>c.origin===origin)
  const c=Studio.validate({...structuredClone(design),origin,id:crypto.randomUUID(),note:''})
  tab('home')
  if(i>=0)Studio.choose(i)
  else Studio.commit(()=>Studio.append(c),true)
 }
 function viewer(k){
  const shot=k==='Shot',url=files[k+'.html'].url
  return `<iframe title="Lowline C2 ${k} cycle" src="${url}" allowfullscreen></iframe>
  <div class="rl-row"><p>${shot?'Choose Gate detail and ¼× to watch the orange rollers meter the last pair. Red stops close before the robot brakes.':'Press Play for a 4.45 s target after alignment. Try Lost grip signal to see the controller withhold the lift.'}</p><a class="btn" target="_blank" rel="noopener" href="${url}">Expand ↗</a></div>
  ${shot?`<p>Scripted pickup and indexing. Select <button class="btn" onclick="CaptureStudy.show(1)">Compare loads</button> to compare stopping distance and gate loads under different conditions.</p>`:climbInfo()}`
 }
 function climbInfo(){return `<div class="rl-grid"><article><h3>Where the time went</h3>
 <p>The original 12 s clip used a presentation timeline. It assigned 4 s to extension, 2 s to closure, 4 s to lifting and 2 s to pauses. There was no winch ratio behind it.</p>
 <table><thead><tr><th>Aligned start</th><th>Target</th></tr></thead><tbody>
 <tr><td>Extend 40.5″</td><td>1.45 s</td></tr><tr><td>Clamp 1″ per jaw</td><td>0.80 s</td></tr><tr><td>Verify both faces</td><td>0.25 s</td></tr><tr><td>Lift 36″</td><td>1.95 s</td></tr></tbody></table>
 <p>At 2 mm lead per nut the screw needs 12.7 turns and about 1,089 rpm peak with 0.1 s ramps. The target assumes a separate low-speed torque phase. Verify actual clamp force and power-off retention before taking weight.</p></article>
 <article><h3>8:1 common winch</h3><p>One <a target="_blank" rel="noopener" href="https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/motor-performance">Kraken X60</a>, 0.552″ effective radius, 80% assumed efficiency, 10.5 V bus and 80 A stator limit. The 1.95 s trapezoid requires 0.568 m/s, 650 N peak, 3,095 motor rpm and about 75 A stator. The estimated instantaneous supply current reaches 62 A. Test voltage sag, protection and temperature.</p>
 <p>Includes the 48.90 kg assembly, 62 N opposing springs, 20 N losses and 4 kg reflected inertia allowance. Payout needs 4,594 rpm. A 3.5 kg moving head with 10 N drag needs 57 N of spring assist. Reel buildup, spring curves and friction remain unmeasured.</p>
 <p>Capture feedback follows 2910’s 2025 principle of verifying engagement. The game requires grip on the outside faces. On the assumed fixture, confirm position, preload on both sides and no slip before hoisting. The 0.25 s check is a target. The fault switch simulates a missing confirmation.</p></article></div>`}
 function lane(){return ` <svg id="cap-svg" viewBox="0 0 460 295" role="img" aria-label="Open and retained ball positions" style="display:block;width:100%;border-radius:12px;background:#eef4f6"></svg>
 <div class="rl-row"><button class="btn" id="q-play">Replay at ¼×</button><input type="range" min="0" max="1000" value="1000" aria-label="Braking time" style="flex:1;min-width:65px" id="q-t"><b id="q-clock"></b></div><p id="cap-impact"></p>`}
 // Recorded with carryCase(3.5,8,3,1,closed,0), sampled every 10 ms in
 // thousandths of an inch. Keep the last 0.25 ms step of the open run.
 const positions=[
  [[-5600,1600,8800],[-5583,1617,8817],[-5535,1665,8865],[-5455,1745,8945],[-5343,1857,9057],[-5200,2000,9200],[-5026,2174,9374],[-4820,2380,9580],[-4583,2617,9817],[-4314,2886,10086],[-4013,3187,10387],[-3681,3519,10719],[-3318,3882,11082],[-2923,4277,11477],[-2497,4703,11903]],
  [[-5600,1600,8800],[-5583,1617,8817],[-5535,1665,8865],[-5455,1745,8922],[-5343,1857,8921],[-5200,1969,8928],[-5026,1999,8957],[-4903,2037,8967],[-4885,2068,8990],[-4915,2051,8984],[-4971,2005,8958],[-5031,1956,8930],[-5073,1922,8911],[-5086,1912,8905],[-5073,1922,8911],[-5045,1945,8924],[-5014,1969,8937],[-4994,1986,8947],[-4988,1991,8949],[-4995,1985,8946],[-5009,1974,8940],[-5024,1962,8933],[-5034,1954,8929],[-5037,1951,8927],[-5033,1954,8929],[-5026,1960,8932],[-5019,1966,8936],[-5014,1970,8938],[-5012,1971,8938],[-5014,1970,8937],[-5018,1967,8936],[-5022,1964,8934],[-5024,1962,8933],[-5025,1961,8933],[-5024,1962,8933],[-5022,1964,8934],[-5020,1965,8935],[-5019,1966,8936],[-5019,1966,8936],[-5019,1966,8935],[-5020,1965,8935],[-5021,1964,8935],[-5021,1964,8934],[-5022,1964,8934],[-5023,1963,8933],[-5046,1942,8919],[-5087,1908,8900],[-5130,1873,8880],[-5174,1838,8861],[-5218,1803,8841],[-5262,1768,8822],[-5305,1733,8803],[-5349,1698,8783],[-5393,1663,8764],[-5437,1628,8744],[-5480,1593,8725],[-5524,1558,8705],[-5568,1523,8686],[-5612,1488,8666],[-5655,1453,8647],[-5699,1418,8627],[-5743,1383,8608],[-5766,1348,8588],[-5756,1313,8569],[-5743,1277,8549],[-5738,1251,8530],[-5753,1245,8510],[-5756,1241,8491],[-5754,1244,8471],[-5750,1249,8452],[-5747,1255,8432],[-5743,1261,8413],[-5740,1267,8393],[-5736,1272,8374],[-5732,1278,8354],[-5729,1284,8335],[-5725,1290,8315],[-5722,1296,8296],[-5718,1291,8287]]
 ]
 function recordedLab(){return `<div class="rl-grid"><article><h3>Recorded braking test</h3>
 <p>Physics is off. Compare three free-rolling balls in the same lane with the stops open and closed.</p>
 <p>The chassis brakes from 3.5 m/s at 8 m/s². The balls roll toward the inlet. The right end of the belt faces the inlet and the left end feeds the shooter.</p>
 <p>Scrub the first 0.15 seconds to see the open lane cross its boundary. The recording ends at the crossing for that lane. Watch the closed lane settle after the chassis stops.</p>
 <p>These simulated positions illustrate travel. A boundary crossing alone cannot establish a field ejection. <a href="#settings">Enable physics in Settings</a> to change loads and test different braking conditions.</p></article>
 <article><h3>Open lane vs. closed stops</h3>${lane()}
 <div class="rl-row"><button class="btn" id="q-reset">Restart</button>
 <label>Speed <select id="q-rate">${[.1,.25,.5,.75,1,1.5,2].map(v=>'<option value="'+v+'">'+v+'×</option>').join('')}</select></label>
 <label><input type="checkbox" id="q-loop"> Loop</label></div></article></div>`}
 function lab(){return `<div class="rl-grid"><article><h3>Can the last ball stop?</h3>
 <p>Compare the pickup speed with the traction available in the last 75 mm. The test treats approach speed as the relative speed at the brake roller.</p>
 <div style="display:grid;gap:11px;margin:16px 0">
 ${[['v','Speed',1,4.5,.1,3.5],['a','Deceleration',4,12,.5,8],['mu','Grip coefficient',.2,.8,.05,.6],['pre','Normal force',16,48,1,32]].map(([id,label,min,max,step,v])=>`<label style="display:grid;align-items:center;grid-template-columns:108px minmax(48px,1fr) 74px;gap:7px">${label}<input id="q-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}" style="min-width:0;accent-color:var(--aqua)"><strong id="val-${id}"></strong></label>`).join('')}
 <label>Lane load &nbsp;<select id="q-n"><option value="1">One ball</option><option value="2">Two balls</option><option value="3" selected>Three balls</option></select></label>
 <label>Motion &nbsp;<select id="q-d"><option value="1">Brake toward inlet</option><option value="-1">Accelerate toward shooter</option></select></label>
 <label><input id="q-free" type="checkbox" checked> Free rolling during carry</label>
 </div><div id="cap-results" aria-live="polite"></div></article>
 <article><h3>Open lane vs. closed stops</h3><p>Overhead view of braking after capture. The belt runs from the inlet on the right to the shooter on the left. Load a single ball to see the longest run-up.</p>
 ${lane()}<h3>Bounce in a 1.5 m radius turn</h3>
 <label>Upward speed <input type="range" min="0" max="2" step=".1" id="q-k" value="1.5"> <strong id="q-up"></strong></label>
 <p id="cap-up"></p></article></div>
 <details open><summary>What the model can establish</summary><p>Pickup uses ½ × 1.4m × v² for translational energy plus a spin allowance, divided by the available travel. Grip is μ times normal force. The force targets must be measured across new, worn and dirty foam. The approach setting does not guarantee that speed at the roller.</p>
 <p>Carry starts with the balls already staged and both stops closed. This independent one-dimensional model integrates at 0.25 ms, with 0.142 kg balls, 3 kN/m contact stiffness, 20 N·s/m damping and either free rolling or 0.8 N of resistance per ball. Open lane removes the end stops and ignores the other rollers. A boundary crossing indicates loss of the intended slot. It does not predict a field ejection. The closed case assumes rigid stops, so use the force and deflection to size hardware. The separate transverse model uses the same contact law, gravity, circular motion and two rail edges for 0.5 s. It flags a ball center crossing the roof plane. It omits spin, rail flex and coupled three-dimensional impacts. Neither test establishes actual retention or component strength.</p></details>`}
 let frame
 function init(preferences){
  const q=id=>$('#q-'+id),num=id=>+q(id).value
  let open,closed,T
  function draw(){
   const time=num('t')*.001*T
   q('clock').textContent=time.toFixed(2)+' s'
   $('#cap-svg').innerHTML=[open,closed].map((r,i)=>{
    const end=r.history.at(-1).t
    const row=r.history[Math.min(r.history.length-1,Math.round(time*100))]
    return `<g transform="translate(0 ${i*138})"><text x="18" y="26" font-size="14" font-weight="700" fill="#173547">${i?'Closed stops':time>=end&&r.escaped?'Open · crossed boundary':'Open ends'}</text><rect x="106" y="42" width="247" height="84" rx="7" fill="#d3e4e9"/><path d="M106 42 H353 M106 126 H353" stroke="#087e77" stroke-width="5"/><path d="M106 45 V123 M353 45 V123" stroke="${i?'#df5136':'#8398a3'}" stroke-width="${i?6:2}" stroke-dasharray="${i?'none':'4 4'}"/>${row.x.map(x=>`<circle cx="${212+11.65*x}" cy="84" r="40.7" fill="#146eb3" stroke="#09446a" stroke-width="1.5"/><circle cx="${212+11.65*x}" cy="84" r="32" fill="none" stroke="#79bdec" stroke-width="1.5"/>`).join('')}</g>`
   }).join('')
  }
  if(preferences?.physics===false){
   [open,closed]=positions.map((rows,i)=>({
    escaped:!i,history:rows.map((row,n)=>({t:n/100,x:row.map(x=>x/1000)}))
   }))
   open.history.push({"t":0.1455,"x":[-2.249,4.951,12.151]})
   T=closed.history.at(-1).t
   const slider=q('t'),play=q('play')
   let running=false,last=0,elapsed=0
   q('rate').value=preferences.speed||1
   q('loop').checked=!!preferences.loop
   function paint(){
    slider.value=elapsed/T*1000;draw()
    play.textContent=running?'Pause':elapsed>=T?'Replay':'Play'
    $('#cap-impact').textContent=elapsed>=open.history.at(-1).t?'Open lane crossed at 0.146 s.':'Both lanes are inside their boundaries.'
   }
   function tick(now){
    if(!slider.isConnected)return
    if(last)elapsed+=(now-last)/1000*num('rate')
    last=now
    if(elapsed>=T){
     if(q('loop').checked)elapsed%=T
     else {elapsed=T;running=false}
    }
    paint()
    if(running)frame=requestAnimationFrame(tick)
   }
   function setPlaying(on){
    cancelAnimationFrame(frame);running=on;last=0
    if(on&&elapsed>=T)elapsed=0
    paint()
    if(on)frame=requestAnimationFrame(tick)
   }
   play.onclick=()=>setPlaying(!running)
   slider.oninput=()=>{elapsed=num('t')*.001*T;setPlaying(false)}
   q('reset').onclick=()=>{elapsed=0;setPlaying(true)}
   setPlaying(!!preferences.autoplay)
   return
  }
  function recalc(){
   cancelAnimationFrame(frame)
   const v=num('v'),a=num('a'),mu=num('mu'),pre=num('pre'),c=captureDemand(v,pre,mu),run=closed=>carryCase(v,a,num('n'),num('d'),closed,q('free').checked?0:.8)
   open=run(false);closed=run(true);T=closed.history[closed.history.length-1].t
   for(let [k,r] of Object.entries({v:v.toFixed(1)+' m/s',a:a+' m/s²',mu:mu.toFixed(2),pre:pre+' N'}))$('#val-'+k).textContent=r
   $('#cap-results').innerHTML=`<strong style="font-size:21px;color:${c.usable?'var(--aqua)':'#dc6943'}">${c.usable?'Inside force budget':'Reduce entry speed'}</strong><p>${c.mm.toFixed(1)} mm to stop · 75 mm available<br>${c.N.toFixed(1)} N required · ${c.grip.toFixed(1)} N available<br>Calculated ceiling ${c.ceiling.toFixed(2)} m/s</p>`
   $('#cap-impact').textContent='Closed gate peak '+closed.maxLoad.toFixed(1)+' N · modeled compression '+closed.mm.toFixed(1)+' mm. '+(open.escaped?'The open lane crossed its boundary.':'The open lane stayed inside its boundaries.')
   const bounce=bounceCase(v,num('k')),free=bounceCase(v,num('k'),1.5,false)
   q('up').textContent=num('k').toFixed(1)+' m/s'
   $('#cap-up').textContent='At '+(v*v/1.5).toFixed(1)+' m/s² lateral acceleration, the ball center '+(free.escaped?'crosses the 16.27″ rail plane with an open top.':'stays below the rail plane even with an open top.')+' With rails it peaks at '+bounce.peak.toFixed(2)+'″. Peak contact per rail is '+bounce.normal.toFixed(1)+' N.'
   q('t').value=1000;draw()
  }
  for(let n of ['v','a','mu','pre','n','d','free','k'])q(n).oninput=recalc
  q('t').oninput=()=>{cancelAnimationFrame(frame);draw()}
  q('play').onclick=()=>{cancelAnimationFrame(frame);const start=performance.now()
   function step(t){if(!q('t'))return;q('t').value=Math.min(1000,(t-start)/4/T);draw();if(num('t')<1000)frame=requestAnimationFrame(step)}
   frame=requestAnimationFrame(step)}
  recalc()
 }
 function mechanisms(){return `<div class="rl-grid">
 <article><h3>01 · Take energy out before the queue</h3><p>A 1.78″ compliant roller at each lane entrance works against the rising lip and front belt. The lanes brake independently. The roller limits the upward rebound that the previous open transfer could allow. A full-speed pickup at 3.5 m/s is a design target.</p>
 <p>At 32 N assumed normal force and μ = 0.60 the contact can transmit 19.2 N. The worst incoming ball needs 16.2 N across 75 mm, about 0.37 N·m at the sleeve and 1,478 rpm at initial surface match. That leaves little margin for inertia or late detection. At μ = 0.30 the calculated ceiling falls to 2.69 m/s. Limit approach speed using measured traction.</p>
 <p>Use the leading edge sensor to prepare the roller before contact. Decelerate over the contact path, use the belt to index, and stop the last ball in the front pocket. Match belt travel to measured lane occupancy. Check for compression jams and delayed handoff.</p></article>
 <article><h3>02 · Keep the ball inside</h3><p>Two inward rails per lane leave a 5.14″ overhead gap for a nominal 7″ ball. The rails sit below the folded intake. A red inlet blade blocks outward travel and a rear blade rises through a slot in the pitch ramp. Side fences carry cornering loads.</p><p>During intake, keep the rear stop up. Hold the last ball with the roller until the front switch confirms closure. In carry, block both ends. Open the selected rear gate only with a valid shot request, aligned chassis and recovered drums. Withhold belt motion if the switch fails. For a jam, stop the launcher, open the inlet and reverse one lane.</p>
 <p>Specify at least 0.42 m/s average front slide speed over 93.5 mm. Test the worst single-ball collision and a jammed blade. The 61 N peak in the sampled sweep motivates a 125 N fixture test before accepting the gate.</p></article>
 <article><h3>03 · Where the ideas came from</h3><p><a href="https://youtu.be/MlXF9CxDrlg" target="_blank" rel="noopener">1619, 2022</a> used opposed belt control to hold and feed cargo. <a href="https://youtu.be/a8JU7LOml3Q" target="_blank" rel="noopener">3683, 2025</a> revised a transfer to limit bounce and used paired sensors. These support controlled handoff and feedback. The rails, gates and roller dimensions are specific to this layout.</p>
 <p>BEAN’s examples from 254 and 2910 set fast endgame targets. Their 2025 cages allowed positive latches. Hero Heist G20 limits contact to exterior pad faces. This study keeps a separate clamp verification phase.</p></article>
 <article><h3>04 · Bench acceptance</h3><p>Measure approach and actual nip speed separately. Film 30 pickups per speed with new and worn balls, then brake and turn with one, two and three balls in each lane. Start at 2.5 m/s. Evaluate 3.5 m/s only after measuring force and gate delay. Aim for no ejections, no double feed, and no wheel contact before release.</p>
 <p>For the lift, verify the assumed 13″ pad section, off-center grip, hold through a power loss, rope winding, voltage and repeatable timing on a supported fixture. No tower hanging test or competition readiness claim follows from these animations.</p></article></div>`}
 function cad(){return `<div class="rl-grid"><article><h3>Lowline C2 · 548 solids</h3>${file('Stowed.step','Carry · gates up')+file('Intake.step','Collect · inlets down')+file('Feed.step','Shoot · right outlet open')+file('Hang.step','Lift · 36″ clearance')+file('master.json','CAD master · mm')}</article>
 <article><h3>Lowline S · 477 solids</h3><p>The same retention system without the climber. Estimated 43.29 kg including battery and bumpers, about 2.07 kg remaining before hardware and wiring. The lift-equipped version estimates 48.90 kg, 3.54 kg above the conservative 100 lb screen.</p>${file('Park.step','Lowline S · park')+file('Park.json','Lowline S geometry')}</article>
 <article><h3>Study files</h3>${file('Study.zip','All files and calculation scripts')+file('Tests.json','72 carry cases, 48 bounce cases and drive loads')+file('Shot.html','Standalone pickup & shot')+file('Climb.html','Standalone climb')+file('Layout.json','58-part Concept Studio layout')}<p>The editable layout isolates gate travel. Both gate sets lower together for inspection only.</p></article>
 <article><h3>What passed and what remains</h3><p>Five STEP files reopened with the expected solid counts. Seven static checks showed no new overlap above 1 mm³ involving the added assemblies. The original robot’s stock and hardware contacts remain unresolved.</p><p>241 intake poses gave a 0.110″ sampled separation from the new parts. Minimum nominal clearance to new non-roller surfaces was 0.063″ at rest and 0.065″ along the sampled path. The metering sleeve shows up to 0.59″ geometric compression. Measure foam force, variation and wear before fixing these dimensions.</p><p>The actuator packages need final selection, power distribution review, rack teeth, bearings, detailed mounting and service access. Assigned masses are estimates. This branch has not been through robot hardware tests.</p></article></div>`}
 function show(i){
  cancelAnimationFrame(frame)
  document.querySelectorAll('#cap-tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const preferences=i===1&&typeof PreferenceStore!=='undefined'?PreferenceStore.readPreferences():null
  $('#rl-panel').innerHTML=[()=>viewer('Shot'),preferences?.physics===false?recordedLab:lab,()=>viewer('Climb'),mechanisms,cad][i]()
  if(i===1)init(preferences)
 }
 function render(){
  $('#view').innerHTML=heading('1833 Lowline C2','Hero Heist · 3.5 m/s pickup target · 4.45 s aligned climb · Concept study',`<div class="actions"><button class="btn primary" onclick="CaptureStudy.edit()">Edit layout</button></div>`)+`<div class="rl-tabs" id="cap-tabs">${labels.map((n,i)=>`<button onclick="CaptureStudy.show(${i})">${n}</button>`).join('')}</div><section id="rl-panel"></section>`
  show(0)
 }
 function showLab(){
  $('#view').innerHTML=heading('Ball retention','Lowline C2 · Pickup, braking and cornering','<button class="btn" onclick="tab(\'capture\')">Open project</button>')+'<section id="rl-panel"></section>'
  show(1)
 }
 return {render,show,edit,showLab}
})()

