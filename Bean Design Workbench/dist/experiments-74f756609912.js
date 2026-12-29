// Deliberate, resumable human decisions. The runner is authoritative.
const showNum=x=>Number.isFinite(x)?Number(x.toFixed(3)):'—';
const reviewNames=['priorities','archetype','sketch','engineering'];
function assetButton(j,file,title){
 if (!j.assets?.[file])return '';
 if(j.handoff)return `<a class="btn small" href="${Plan.asset(file)}" download="${esc(file)}">${esc(title)}</a>`;
 return `<a class="btn small" href="/api/runs/${j.id}/design/${file}?download" download>${esc(title)}</a>`;
}
function addedTask(i,a={}){
 return `<div class="added-task" data-index="${i}"><div class="option-grid">${[['outcome','Missing action'],['phase','Phase'],['target','Target'],['rule_reference','Rule'],['manual_page','Manual page']].map(([k,l])=>`<label class="field"><span>${l}</span><input required name="extra${i}_${k}" ${k==='manual_page'?'type="number" min="1"':''} value="${esc(a[k]||'')}"></label>`).join('')}<label class="field"><span>Priority</span><select name="extra${i}_priority">${rOptions([['must','Must'],['should','Should'],['could','Could'],['omit','Omit']],a.priority||'should')}</select></label></div><button class="btn small" type="button" onclick="this.closest('.added-task').remove();document.querySelector('#decision-form').oninput()">Remove</button></div>`;
}
function priorities(r,previous){
 return `<div class="callout">${esc(r.bottleneck_model.dominant_objective)} · ${esc(r.bottleneck_model.limiting_steps)}</div>
 <p>Change any priority. Must-do tasks require a solution on the robot. Should-do tasks can be traded away with a reason. Could-do tasks are optional. Omit removes a task from scope.</p>`+
 r.game_actions.map((a,i)=>`<div class="task-row"><div><small>${esc(a.phase)} · p. ${a.manual_page} · ${esc(a.rule_reference)}</small><h3>${esc(a.outcome)}</h3>
 <b>${esc(a.target)}</b><p>${esc(a.bean_rationale)}</p><small>Depends on ${esc(a.dependencies)}</small></div>
 <label class="field"><span>Agent proposed ${esc(a.priority)}</span><select name="p${i}" aria-label="Priority for ${esc(a.outcome)}">${rOptions([['must','Must'],['should','Should'],['could','Could'],['omit','Omit' ]],previous?.values?.[a.id]||a.priority)}</select></label></div>`).join('')+
 `<div id="extra-tasks">${(previous?.additions||[]).map(a=>addedTask(a.id.slice(6),a)).join('')}</div><button type="button" class="btn small" id="add-task">Add missed action</button>`;
}
function caseRow(r,id){
 const v=r.comparison?.find(x=>x.option_id===id);
 return v?'<div class="case-row"><b>'+esc(v.metric)+' · '+esc(v.unit)+'</b><div>'+esc(String(v.nominal))+' nominal &nbsp; → &nbsp; '+esc(String(v.adverse))+' adverse</div><small>'+esc(v.flip_test)+'</small></div>':''
}
function families(r){
 return `<p>${esc(r.premise_challenge)}</p><div class="option-grid">`+r.architecture_options.map((a,i)=>`<label class="family-card"><span><input required type="radio" name="choice" value="${i}"> ${a.id===r.selected_architecture?'Agent preference':'Alternative'}</span><h3>${esc(a.family)}</h3>${caseRow(r,a.id)}<p>${esc(a.piece_path)}</p><b>Advantage</b><p>${esc(a.useful_advantage)}</p><b>Cost</b><p>${esc(a.cost_and_limit)}</p><b>Reject if</b><p>${esc(a.rejection_condition)}</p></label>`).join('')+'</div>';
}
function sheets(j){
 const demo=!!j.sheets;
 return `<div class="sheet-tabs actions">${['working','stowed','section'].map((k,i)=>`<button type="button" class="btn small" onclick="selectSheet('${k}')">${['Working','Stowed','Section'][i]}</button>`).join('')}</div>
 ${['working','stowed','section'].map((k,i)=>`<div class="sheet" data-sheet="${k}" ${i?'hidden':''}><img class="tech" ${demo?'data-drawing="'+j.sheets[k]+'"':'src="'+(j.handoff?Plan.asset(k+'.svg'):'/api/runs/'+j.id+'/design/'+k+'.svg')+'"'} alt="${k} drawing"><div class="actions">${demo?`<button type="button" class="btn small" onclick="saveDrawing('${k}')">Save SVG</button>`:assetButton(j,k+'.svg','Save SVG')}<button class="text-button" type="button" onclick="this.closest('.sheet').classList.toggle('zoomed')">Toggle full size</button></div></div>`).join('')}
 <p>${esc(j.master.dimension_basis)}</p>
 <details><summary>Body schedule · ${j.master.parts.length} bodies</summary><div class="wide"><table><thead><tr><th>Body</th><th>Local size · mm</th><th>Stowed XYZ</th><th>Working XYZ</th><th>kg</th></tr></thead><tbody>${j.master.parts.map(b=>`<tr><td>${esc(b.label)}</td><td>${esc(b.size.join(' × '))}</td><td>${esc(b.center.join(', '))}</td><td>${esc((b.work_center||b.center).join(', '))}</td><td>${showNum(b.kg)}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function selectSheet(k){document.querySelectorAll('[data-sheet]').forEach(e=>{e.hidden=e.dataset.sheet!==k;const img=e.querySelector("img[data-drawing]");if(!e.hidden&&img)loadDrawing(img,img.dataset.drawing)});}
function loadPoseSheet(el){
 const img=el.querySelector('img[data-pose]');
 if(img&&!img.hasAttribute('src'))loadDrawing(img,DB.designExample.poseFiles[img.dataset.pose]);
}
function poseReview(j){
 const report=j.poses;if(!report)return '';
 return `<h3>Pose review · ${esc(report.status)}</h3><p>Full assembly bounds include bumpers. Dimensional screens alone cannot establish legality, capacity or motion.</p>
 ${report.poses.map((r,i)=>`<details class="pose-detail" ontoggle="if(this.open)loadPoseSheet(this)"><summary>${esc(r.name)} · ${esc(r.grade)} · ${esc(r.load)}</summary>
 <p>${esc(r.purpose)} ${esc(r.evidence)}</p>
 ${r.same_geometry_as?`<div class="callout">Same geometry as ${esc(r.same_geometry_as)}</div>`:''}
 ${r.file?`<img loading="lazy" class="tech" alt="${esc(r.name)}" ${j.poseFiles?'data-pose="'+esc(r.file)+'"':j.handoff?'src="'+Plan.asset(r.file)+'"':'src="/api/runs/'+j.id+'/design/'+esc(r.file)+'"'}><p>XYZ limits in mm · ${r.bounds_mm.map(pair=>pair.map(showNum).join(' to ')).join(' / ')}</p>`:''}
 ${r.checks.map(c=>`<p><b>${esc(c.status)} · ${showNum(c.margin_mm)} mm margin</b> · ${esc(c.metric)} ${showNum(c.actual_mm)} / ${showNum(c.max_mm)} mm · ${esc(c.rule)} (${esc(c.source)})</p>`).join('')}
 <p><b>Open question</b> · ${esc(r.unknown)}</p><p><b>Next test</b> · ${esc(r.next_test)}</p></details>`).join('')}
 <details><summary>Motor budget · ${report.motors} motors</summary>${report.drives.map(x=>`<p><b>${x.count} × ${esc(x.motor)} · ${esc(x.function)}</b> · ${esc(x.packaging)}</p>`).join('')}</details>
 <details><summary>Mechanism interfaces · ${report.interfaces.length}</summary>${report.interfaces.map(x=>`<p><b>${esc(x.function)}</b> · ${esc(x.ownership)} ${esc(x.risk)} ${esc(x.test)}</p>`).join('')}</details>${assetButton(j,'closeout.md','Save review')}`;
}
function modelView(j){
 return `<h3>Crayola CAD</h3>${j.master.title?.includes('LOWLINE')?`<button class="btn" onclick="tab('lowline')">Play Lowline shot cycle</button>`:''}${j.master.title?.startsWith('1833 RELAY')?`<button class="btn" onclick="tab('relay')">Play Relay shot cycle</button>`:''}<div class="cad-holder"><div class="cad"><div class="cad-bar"><strong>${esc(j.master.title)}</strong><button type="button" class="btn small" id="cad-expand" onclick="expandCAD()">Open viewer<i class="ic ic-out" aria-hidden="true"></i></button></div><canvas tabindex="0" id="cad-view" aria-label="Click to expand. Wheel to zoom, middle drag to orbit, shift drag to pan."></canvas><div class="actions"><select aria-label="Operating pose" id="cad-state"><option value="">Working pose</option>${(j.master.poses||[]).map((r,i)=>`<option value="${i}" ${r.base==='unshown'?'disabled':''}>${esc(r.name)}${r.base==='unshown'?' · unshown':''}</option>`).join('')}</select><button type="button" class="btn small" id="pose-switch">Show stowed</button><button type="button" class="btn small" id="side-view">Side</button><button type="button" class="btn small" id="top-view">Top</button><button type="button" class="btn small" id="iso-view">Isometric</button><button type="button" class="btn small" id="fit-view">Fit · F</button><label><input type="checkbox" id="cut-view"> Hide right half</label><select aria-label="Show subsystem" id="cad-layer"><option value="">All subsystems</option>${j.master.hood_sweep?'<option value="primer-only">Feeder &amp; primer</option>':''}${[...new Set(j.master.parts.map(b=>b.role))].map(k=>`<option value="${esc(k)}">${esc(k)}</option>`).join('')}</select><input aria-label="Zoom" id="cad-zoom" type="range" min="15" max="900" value="100"></div>${j.master.stroke?`<div class="actions foldbar"><button class="btn small" type="button" id="open-flow"><i class="ic ic-play" aria-hidden="true"></i>Simulate flow</button><button type="button" class="btn small" id="inspect-feed">Inspect feeder</button><button class="btn small" type="button" id="intake-only">Inspect intake</button><button type="button" class="btn small" id="inspect-shot">Inspect shooter</button>${j.master.hood_sweep?'<label>Hood <input type="range" min="0" max="10" value="0" step="1" id="hood-d"> <output id="hood-read">0° · 60° exit</output></label>':''}<button type="button" class="btn small" id="inspect-load">Load 56</button><label>Fold <input aria-label="Intake fold" id="fold" type="range" min="0" max="108" step="2" value="0"> <output id="fold-angle">0°</output></label><button class="btn small" type="button" id="path-view">Fuel section</button><label><input type="checkbox" id="show-net" checked> Net sketch</label><label hidden id="fuel-controls">Position <input aria-label="Fuel location" id="fuel-station" type="range" min="0" max="${(j.master.paths[0].points.length-1)*10}" value="212"></label><output id="fuel-readout"></output></div>`:''}<small>Scroll to zoom · Middle drag to orbit · Shift + drag to pan · Double-click to fit</small></div></div>${j.master.hood_sweep?flowPanel():''}
 <div class="actions">${j.scad?'<button class="btn small" type="button" onclick="downloadBlob(DB.designExample.scad,\'example.scad\')">Save sample OpenSCAD</button>':''}${assetButton(j,'robot.scad','OpenSCAD')}${assetButton(j,'working.step','Working STEP')}${assetButton(j,'stowed.step','Stowed STEP')}${assetButton(j,'master.json','Master geometry')}${assetButton(j,'geometry.json','Geometry checks')}</div>
 <p>${esc(j.geometry.STEP||'')} Mass and CG use estimated body masses. Box overlaps flag areas to inspect, including intended contacts. ${j.master.stroke?'The slider uses 55 sampled positions. The net sketch adds illustrative webbing between CAD cross-cords. Flexible contact and continuous motion remain open.':'Motion between poses still needs checking.'}</p>
 ${['stowed','working'].map(k=>{const g=j.geometry[k];return `<details><summary>${k} · ${g.mass_kg} kg · CG [${g.cg_mm.join(', ')}] mm · ${g.possible_overlaps_mm.length} possible overlaps</summary><p>XYZ bounds · ${g.extent_mm.map(a=>a.map(showNum).join(' to ')).join(' / ')} mm</p><p>${g.solid_intersections_mm3?'Solid intersections among flagged pairs · '+esc(JSON.stringify(g.solid_intersections_mm3))+' mm³':'Solid intersection checks unavailable'}</p>${g.possible_overlaps_mm.map(([a,b,d])=>`<div>${esc(a)} ↔ ${esc(b)} · ${d.join(' × ')} mm</div>`).join('')}</details>`}).join('')}`;
}
// Use the same local X60 FOC coefficients as workbench/engineering.py. SI for power and flight.
function feedMotor(rpm,ratio,count,other) {
 const R=12/476.098,emf=(12-3.496*R)*rpm*ratio/5784,kt=9.362/476.098,v0=12.6-.015*other;
 let lo=0,hi=55;
 for(let i=0;i<38;i++){
  const a=(lo+hi)/2,p=(emf+a*R)*a*count,V=(v0+Math.sqrt(v0*v0-.06*p))/2;
  if(V>=emf+a*R&&p/V<=40*count)lo=a;else hi=a;
 }
 const I=lo,P=(emf+I*R)*I*count,V=(v0+Math.sqrt(v0*v0-.06*P))/2;
 return {W:Math.max(0,I-3.496)*kt*count*ratio*.85*rpm*Math.PI/30,V,A:P/V,emf};
}
function fuelFlight(x,z,angle,speed,gap,y,mass,side=0){
 // X toward intake. Distances in the returned path use the CAD inch datum.
 const inch=.0254,k=1.2*.47*Math.PI*(.075057**2)/(2*mass),dt=1/240;
 const hub=-16.875-gap-23.5,r=2.955,ap=20.85,table=[[x,z,y]];
 let u=-speed*Math.cos(angle)*Math.cos(side),v=speed*Math.sin(angle),w=speed*Math.cos(angle)*Math.sin(side);
 let top=z,land=null,hit=false,stop='Short',cross=null,clear=Infinity;
 for(let i=1;i<600;i++){
  const d=k*Math.hypot(u,v,w),a=-d*u,b=-9.80665-d*v,c=-d*w;
  const old=[x,z,y];
  x+=(u+a*dt/2)*dt/inch;z+=(v+b*dt/2)*dt/inch;y+=(w+c*dt/2)*dt/inch;
  u+=a*dt;v+=b*dt;w+=c*dt;top=Math.max(z,top);
  table.push([x,z,y]);
  const h=Math.max(Math.abs(x-hub),Math.abs(.5*(x-hub)+.8660254*y),Math.abs(.5*(x-hub)-.8660254*y));
  if(h<ap+r+.3&&Math.abs(z-72)<r+.3)clear=Math.min(clear,Math.hypot(Math.max(ap-h,0),z-72)-r);
  if(old[1]>=72&&z<72){
   const f=(72-old[1])/(z-old[1]),cx=old[0]+f*(x-old[0]),cy=old[2]+f*(y-old[2]);
   cross=cx-hub;land=(i-1+f)*dt;
   const radius=Math.max(Math.abs(cross),Math.abs(cross/2+.8660254*cy),Math.abs(cross/2-.8660254*cy));
   hit=radius<=ap-r;stop=hit?'Entry':Math.abs(cross)<=ap+r?'Rim':cross>0?'Short':'Long';
  }
  if(z<72-r&&x<=hub+23.5+r&&x>=hub+21&&!hit){stop='Front';break}
  if(land&&z<72-r){if(hit&&clear<0){stop='Rim';hit=false}if(hit||Math.abs(x-hub)<23.5+r)break}
  if(z<r||x<hub-65){if(x<hub-65&&z>72)stop="Long";break;}
 }
 return {table,top,cross,land,stop,hit,dt,hub,life:(table.length-1)*dt};
}
function flowPlan(m,q,recordFrames=true){
 q={...inletDefaults,accel:q.floor,...q};
 const inlet=inletModel(m,q);
 const inch=.0254,pi=Math.PI,by=Object.fromEntries(m.parts.map(b=>[b.id,b])),pos=id=>(id==='pickup'?[inlet.x*25.4,0,inlet.height*25.4]:m.hood_sweep[q.hood][id]?.center||by[id].work_center).map(x=>x/25.4);
 const [dx,,dz]=pos('drum'),[ux,,uz]=pos('hood_2'),angle=Math.atan2(ux-dx,uz-dz);
 const x=dx+4.605*Math.sin(angle),z=dz+4.605*Math.cos(angle),mass=q.mass/1000;
 const flight=(v,da=0,y=0,side=0)=>fuelFlight(x,z,angle+da,v,q.gap,y,mass,side);
 const d=.150114,width=Math.floor(by.drum.size[1]/150.114),N=m.payload.centres_mm.length;
 const rim=pi*.1016/60,per=rim*.875*q.coupling/100;
 let low=850,high=3821;
 for(let j=0;j<18;j++){const mid=(low+high)/2,shot=flight(mid*per);if(shot.stop!=="Long"&&(shot.cross===null||shot.cross>0))low=mid;else high=mid}
 let ideal=Math.round(high);
 // If centering hits a lip, search the nearby window for a clean descending entry.
 if(q.auto&&!flight(ideal*per).hit){
  let best=Infinity;
  for(let i=1050;i<=3821;i+=5){
   const test=flight(i*per);
   if(test.hit&&Math.abs(test.cross)<best){ideal=i;best=Math.abs(test.cross)}
  }
 }
 const rpm=q.auto?ideal:q.rpm,speed=per*rpm,nominal=flight(speed);
 const wheel=(id,rpm)=>by[id].size[0]/1000*pi*rpm/60;
 const floor=wheel('floor_1',q.floor)*.62,prime=wheel('primer',q.prime)*.60;
 const rear=wheel('floor_5',q.accel)*.62;
 const surface=wheel('drum',rpm),spin=.125*surface*q.coupling/100;
 const J=mass*(speed*speed+.4*spin*spin)/2/.60;
 const drive=feedMotor(rpm,60/36,4,q.other);
 const available=Math.max(0,drive.W-55),maxBps=available/J;
 const loss=Math.max(0,Math.min(1,q.fill/100));
 const limits=[['Roller floor',width*floor*loss/d],['Rear bank',width*rear*.82/d],['Hex primer',width*prime*.78/d],['Drum spacing',width*speed*.82/d],['Motor recovery',maxBps]];
 const staticRate=Math.min(...limits.map(r=>r[1])),continuous=Math.min(staticRate,inlet.rate);
 if(!q.burst)limits.unshift(['Ground intake',inlet.rate]);
 const ceiling=Math.min(...limits.slice(-4).map(r=>r[1])),liftDrive=feedMotor(rpm,60/36,4,q.other+q.liftA);
 const liftCap=Math.min(ceiling,Math.max(0,liftDrive.W-55)/J);
 const run=(settings,record)=>hopperRun(m,settings,width*floor*loss/d,width*floor/d,ceiling,liftCap,record);
 // Batch studies only need individual exits and flight data. Skip the animation frames.
 const selected=q.burst?run(q,recordFrames):null;
 const burstRate=q.burst?(recordFrames&&compressionMode(q)?run({...q,assist:0},false).rate:selected.rate):staticRate;
 const rate=q.burst?selected.rate:continuous;
 const schedule=selected?{...selected,delta:rate-burstRate}:{frames:[],peak:0,at:()=>({angle:0,free:1,rate,pressure:0})};
 const [limit]=limits.reduce((a,b)=>a[1]<b[1]?a:b);
 const need=rate*J+55,Amps=need/(rpm*pi/30*.85*4*(60/36)*(9.362/476.098))+3.496,p=4*Amps*(drive.emf+Amps*12/476.098);
 const O=12.6-.015*q.other,V=(O+Math.sqrt(Math.max(0,O*O-.06*p)))/2;
 const path=m.paths[0].points.slice(8,18).map(([a,b,c])=>[a/25.4,c/25.4]);
 for(let i=1;i<=16;i++){
  const t=(185-(35+q.hood)*i/16)*pi/180;
  path.push([dx-4.605*Math.cos(t),dz+4.605*Math.sin(t)]);
 }
 const length=[0],times=[0],vel=path.map((a,i)=>i<3?floor:i<=6?floor+(prime-floor)*(i-3)/3:Math.sqrt(prime**2+(speed**2-prime**2)*(i-6)/(path.length-7)));
 for(let k=2;k<=6;k++)vel[k]=rear+(prime-rear)*(k-2)/4;
 if(q.burst){
  path.splice(0,5,[schedule.entryX,10.90]);vel.splice(0,5,prime)
 }else{
  const offset=inlet.x-23;
  path.unshift(...[[29,2.955],[26,2.955],[24.6+offset,2.955],[inlet.x,2.955],[21.3+offset,2.955],...m.paths[0].points.slice(2,8).map(([x,_,z],i)=>[x/inch/1000+offset*(1-i/6),z/inch/1000+(.73-inlet.interference)*(1-i/6)])]);
  const v=Math.max(.01,inlet.speed);
  vel.unshift(...Array.from({length:11},(_,i)=>i<6?v:v+(floor-v)*(i-6)/5))
 }
 for(let i=1;i<path.length;i++){
  const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
  length.push(length.at(-1)+l);times.push(times.at(-1)+2*l*inch/(vel[i]+vel[i-1]));
 }
 const travel=times.at(-1),shots=[];
 let seed=q.seed;
 function jitter(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
 const noise=()=>jitter()+jitter()+jitter();
 if(rate>.01)for(let i=0;i<(q.burst?schedule.events.length:N);i++){
  const e=schedule.events?.[i],col=e?.col??[1,3,0,2][i%4],y=(col-1.5)*6.03;
  const f=flight(speed*(1+.035*noise()),.028*noise(),y,.021*noise());
  const at=travel+(q.burst?schedule.when[i]:i/rate);shots.push({...f,at,col,y,from:e?.from,id:e?.id??i});
 }
 const period=q.burst?schedule.period:rate>.01?N/rate:0;
 const end=Math.max(period,q.burst?schedule.frames.length*schedule.dt:0,...shots.map(s=>s.at+s.life))+.25;
 for(const s of shots)schedule.peak=Math.max(schedule.peak,4*shots.filter(a=>a.at<=s.at&&a.at>s.at-.25).length);
 const hits=shots.filter(s=>s.hit).length;
 return {schedule,liftCap,inlet,continuous,burstRate,rpm,ideal,speed,rate,limit,limits,drive,need,V,amps:q.other+p/V,floor,prime,J,N,hits,shots,q,pos,times,travel,path,nominal,x,z,angle,period,end,rear};
}
function flowPanel(){
 return `<dialog id="fuel-lab" aria-label="Fuel flow simulation">
 <div class="fl-title"><div><div class="fl-kicker">Dumper F archive</div><h2>Fuel flow <span>Model estimate</span></h2></div><button id="flow-close" aria-label="Close simulation">Close<i class="ic ic-close" aria-hidden="true"></i></button></div>
 <div class="fl-main"><div class="fl-left">
 <div class="fl-metrics" id="fl-stats"></div>
 <div class="flow-bar"><div id="fl-modes"><button data-mode="Robot" class="on">3D robot</button><button data-mode="Intake">Intake</button><button data-mode="Field">3D field</button><button data-mode="Profile">2D</button></div><div id="fl-layers"><button data-mode="Section">Section</button><button data-mode="Net" class="on">Net</button></div></div>
 <div class="fl-stage"><canvas id="fl-model" aria-label="Live 3D fuel path. Drag to orbit, Shift-drag to pan, wheel to zoom, double-click to fit."></canvas><canvas hidden id="fl-field" aria-label="Animated side view of the dumper firing into the HUB"></canvas>
 <div class="fl-live"><b id="fl-clock"></b><span id="fl-count"></span></div></div>
 <div id="trace-wrap"><div><b>Exit BPS · 250 ms</b> <span id="lift-label">Lift</span><button type="button" id="jump-wall" title="Pause at the start of wall retraction">Net travel</button> <button type="button" id="jump-gap">Jump to bridge</button><button id="save-trace" type="button">Trace CSV ↓</button></div><canvas aria-label="Estimated exit BPS, arm angle and net travel" id="feed-trace"></canvas></div>
 <div class="fl-controls"><button id="fl-go">Play</button><button id="fl-reset">Restart</button><input id="fl-time" type="range" min="0" max="1000" value="0" aria-label="Scrub burst"><select aria-label="Playback speed" id="fl-scale"><option value="0.15">0.15×</option><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div>
 <div class="fl-cut"><div><b>Feeder section</b><small>One of four positions across the drum</small><canvas id="fl-feed" aria-label="Cross section showing floor, compliant primer and drum"></canvas></div><div><b>HUB opening</b><small>Top view · descending centers</small><canvas id="fl-top" aria-label="Hexagonal opening and impact points"></canvas></div></div>
 </div>
 <aside><div class="fl-row"><h3>Shot settings</h3><button id="fl-default">Reset</button></div>
 <select id="fl-source" aria-label="Fuel source"><option value="0">Continuous pickup</option><option value="1" selected>Loaded burst · 56 fuel</option></select>
 <div id="fl-motion"><label for="fl-compression">Compression</label>
 <select id="fl-compression" class="motion-choice" aria-describedby="fl-method">${compressionOptions(inletDefaults)}</select>
 <div id="fl-method"></div>
 <div id="arm-options"><label for="fl-control">Intake control</label>
 <select id="fl-control" class="motion-choice">${liftControlOptions(inletDefaults)}</select>
 <div id="retry-hud"><div><span id="arm-live"></span><button type="button" id="jump-retry" title="Pause at the next backoff">Next retry</button></div><div class="arm-track"><div id="arm-level"></div></div><small id="arm-detail"></small></div></div>
 <label class="fl-auto"><input id="fl-home" type="checkbox"> Finish stowing after feed if needed</label>
 </div>
 <div id="fl-live-feed"><span id="fl-contact"></span><span id="fl-ready"></span><span id="fl-pushed"></span></div>
 <div id="fl-intake"></div><div id="fl-crowd"><label class="fl-auto"><input id="fl-clear" type="checkbox" checked> Auto-clear feeder bridges</label><div id="crowd-settings"></div></div><label class="fl-auto"><input id="fl-auto" type="checkbox" checked> Solve RPM for distance</label>
 <div id="fl-knobs"></div>
 <div id="fl-limits"></div>
 ${wallEvidence()}<details><summary>Model &amp; assumptions</summary><p>Each loaded run starts with 56 nominal spheres. At 120 Hz gravity, friction, roller traction and contacts between neighbors and moving intake members redistribute them. The selected mechanism starts on the feed command. Five passes per step resolve contacts among the moving bars, hopper, fuel and floor. Orange edges mark fuel displaced by a moving surface. The strength control sets resistance to slowing under load. It does not increase the feed limit. Intake first uses a 24° dwell. Hopper first assumes separate actuation with the arm down. Simultaneous uses an alternate cam. Intake only holds the slide open. Additional actuator current, panel flex and changes to the linkage are outside this model. The arm can reach its target during feeding. Optional final stow waits for the last handoff and measures when the empty assembly is closed. A 12 in linear slide follows under elastic tension. The default return speed is 16 in/s unloaded, reduced by contact pressure. A 1.25 in lag limit slows lift. Opening is limited to 22 in/s. Purple shows inward travel over 12 in, amber shows lift over 108°. The 3D arm and contact geometry share a continuous pivot angle. The floor height is approximated from the rollers. The divider lip allows an assumed 0.32 in of foam deflection. The contact and load indices are uncalibrated. Some overlap is possible.</p><p>A ball must reach within 0.04 in of the primer surface and have a free handoff position before it enters the guided path. Four sampling positions represent the width of the open throat. No dividers separate them. Crowding, contact and the drag setting raise the chance of a temporary bridge. The seed sets grip scatter and obstruction timing. Feeder auto-clear reverses the front bank during a bridge. The arm has its own controller. Steady push waits during a bridge. Timed pulse backs off on a bridge, a 0.4 s feed gap or a 0.12 s stall. Back off and retry uses proportional position control with a speed limit. The load estimate is the fraction of commanded speed lost to contact resistance and pressure. Seven consecutive samples above threshold with speed below 65% of command trigger a relative drop. The arm rests for 50 ms, then seeks the original target with a 90 ms rearm delay. Amber triangles mark reversals. These estimates need bench calibration. Downstream balls continue to fly during a bridge.</p><p>Mean BPS counts admissions through the last handoff or a 12 s cutoff. The shot trace counts actual modeled exits in a trailing 250 ms window. Red indicates a blocked inlet, ticks mark exits and the dashed line shows unassisted mean. The lag is travel from the primer to the exit. Only loaded runs simulate granular flow. The assumptions need timed bursts, current logs and video. Continuous pickup uses steady capacity.</p><p>Ground pickup nip = fuel diameter − ground gap. The pickup arm rotates about its actual pivot to change that gap. For continuous feed, pickup BPS = four positions × roller surface speed × coupling × contact factor × drag factor × occupancy ÷ diameter. Contact factor = contact half-chord √(2Rc − c²), normalized at 0.73 in and capped at one, with R equal to the sum of radii. Assumed drag factor = 1 / (1 + 2 × excess compression²) above 0.73 in, using inches. This is a tunable hypothesis, not a measured optimum. Fit coupling and occupancy from pickup video. Zero nip gives zero modeled traction. Intake current is included in other load only. Preloaded bursts skip ground acquisition. The powered roller still transfers motion to fuel it touches.</p><p>Four abreast over 24.3 in. Floor and primer convert 62% and 60% of surface speed to ball speed. Capacity = four × ball speed × occupied fraction ÷ diameter. Primer and exit use 78% and 82%. Capacity limits each handoff. Lift current is applied while the arm moves. Preloaded fuel bypasses pickup. Compare the same seed with the lift off before increasing fold speed.</p>
 <p>At 2× opposite angular speed the hood surface travels at 75% of drum speed. Launch speed = 0.875 × drum surface speed × coupling. Assumed translational and rotational energy transfer is 60%, with 55 W drag. Four X60 FOC motors, 60/36 reduction, 85% transmission efficiency, 55 A stator and 40 A supply per motor. Local ReCalc motor constants, 12.6 V, 15 mΩ. Other load includes drive and feed. Recovery uses steady power, with no burst inertia simulation.</p>
 <p>Flight advances every 1/240 s with gravity and quadratic drag (Cᴅ 0.47, air 1.2 kg/m³). Fixed repeatable variation of about 1.75% speed, 0.8° pitch and 0.6° yaw RMS. A descending ball must clear the hexagon by its radius. The 41.7 in opening is modeled across flats at a uniform 72 in. A miss stops at the simplified obstacle or floor.</p>
 <p>After admission, the guide constrains each ball to a prescribed path. The model omits collisions after the lip, fabric tension, rebound, Magnus lift and scoring sensors. Verify arm stops, traction, net return and motor load with video and current logs. The drag and bridge coefficients are provisional.</p>
 <a href="https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm" target="_blank" rel="noopener">FIRST §§5.4, 5.10.1<i class="ic ic-out" aria-hidden="true"></i></a> · <a href="https://www.chiefdelphi.com/t/2910-cad-and-tech-binder-release-2026/521705" target="_blank" rel="noopener">2910 release<i class="ic ic-out" aria-hidden="true"></i></a></details>
 </aside></div></dialog>`;
}
function flowDraw(canvas,f,t,mode){
 const c=canvas.getContext('2d'),W=canvas.clientWidth,H=canvas.clientHeight;
 if(!(W&&H))return;
 const dp=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(W*dp)||canvas.height!==Math.round(H*dp)){canvas.width=Math.round(W*dp);canvas.height=Math.round(H*dp)}
 c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);
 const {q,nominal:n,shots}=f,pi=Math.PI,hub=n.hub,TAU=2*pi;
 const dark='#193348',mid='#5c7484',blue='#146d8d',steel='#adbec8',teal='#018b82',gold='#e28b12',red='#bf3347';
 let scale,ox,oy;
 function frame(x1,x2,z1,z2){
  scale=Math.min(W/(x2-x1),H/(z2-z1));ox=W/2-(x1+x2)*scale/2;oy=H/2+(z1+z2)*scale/2;
  c.setTransform(dp*scale,0,0,-dp*scale,dp*ox,dp*oy);
 }
 function path(points,line,lw,fill,close=false){
  c.beginPath();points.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));if(close)c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
 }
 function rect(x,z,w,h,color){c.fillStyle=color;c.fillRect(x,z,w,h)}
 function disk(x,z,r,l,ink,thick=.10){
  c.beginPath();c.arc(x,z,r,0,TAU);if(ink){c.fillStyle=ink;c.fill()}if(l){c.lineWidth=thick;c.strokeStyle=l;c.stroke()}
 }
 function text(x,z,str,color=dark,size=11,align='center'){
  c.save();c.translate(x,z);c.scale(1/scale,-1/scale);c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px Arial, sans-serif';c.fillStyle=color;c.fillText(str,0,0);c.restore()
 }
 function ball(x,z,s=1,spin=0,squeeze=0,tilt=0){
  c.save();c.translate(x,z);c.rotate(tilt);c.scale(s*(1-squeeze),s*(1+.45*squeeze));c.rotate(spin-tilt);
  const color=c.createRadialGradient(-1,1.45,.1,0,0,3.1);color.addColorStop(0,'#fff8af');color.addColorStop(.55,'#ffdb38');color.addColorStop(1,'#e59b09');
  disk(0,0,2.955,'#ac7312',color,Math.min(.18,1/scale));if(scale>5)disk(1.9,0,.2,null,'#b37e17');
  c.restore();
 }
 function lerp(row,i,v){return row[i].map((u,j)=>u+(row[i+1][j]-u)*v)}
 const moving=shots.map(s=>{const p=fuelAt(f,s,t);return [s,p&&[p.x,p.z,p.y,p.shrink,p.tilt]]}).filter(a=>a[1]);
 if(mode==='top'){
  frame(-31,31,-29,29);
  function hex(ap){return Array.from({length:6},(_,i)=>[Math.cos((i+.5)*pi/3)*ap/.8660254,Math.sin((i+.5)*pi/3)*ap/.8660254])}
  path(hex(20.85),dark,1.2,'#d6e8eb',true);c.setLineDash([1.3,1.3]);path(hex(17.895),teal,.28,'#f7fcfb',true);
  path([[-20,0],[20,0]],steel,.25);path([[0,-22],[0,22]],steel,.25);c.setLineDash([]);
  for(const s of shots){
   if(s.land==null||s.at+s.land>t)continue;
   const u=s.land/s.dt,i=Math.min(s.table.length-2,Math.floor(u)),p=lerp(s.table,i,u-i);
   disk(s.cross,p[2],.94,'#ffffff',s.hit?teal:red,.2)
  }
  for(const [s,p] of moving)if(p[0]<hub+30&&p[1]>72)ball(p[0]-hub,p[2]);
  text(0,-27,'41.7 in across flats',mid,10);return;
 }
 const close=mode==='close';
 if(close)frame(-12,15,3,24.2);
 else {
  const top=Math.max(100,n.top+14);frame(hub-32,32,-8,top+6);
  for(let a=0;a<=top;a+=12)path([[hub-28,a],[28,a]],'#dfe9eb',.7/scale);
  for(let x=24;x>=hub-30;x-=12)path([[x,0],[x,top]],'#dfe9eb',.7/scale);
  rect(hub-30,-1,61-hub,1,'#8ea6af');
  path([[hub-23.5,0],[hub-23.5,49],[hub-20.85,72],[hub+20.85,72],[hub+23.5,49],[hub+23.5,0]],dark,.46,'#dde7eb',true);
  for(const j of [-1,1]){
   rect(hub+j*22-1.3,0,2.6,50,mid);rect(hub+j*20.85-1,70.9,2,2.2,red);
   path([[hub+j*21,5],[hub-j*21,49]],'#91aaba',1.5);
  }
  rect(hub-23.4,45,46.8,5,red);rect(hub-12.5,19,25,12,dark);
  text(hub,25,'HUB','#fff',Math.min(18,scale*5));
  rect(hub-19,2,38,6,mid);for(const d of [-14,-7,0,7,14])rect(hub+d-2.2,2,4.4,4,dark);
  path([[hub-20.85,72],[hub+20.85,72]],teal,1.1);text(hub,64,'72 in',mid,11);
  c.setLineDash([1.6,1.4]);if(f.rate)path(n.table,n.hit?teal:red,1.5/scale);c.setLineDash([]);
  text((hub+23.5-16.875)/2,7,q.gap+' in gap',mid,11);
  rect(-13.5,1.6,27,2,dark);for(const x of [-10,10])disk(x,2,2,dark,mid);
  rect(-16.875,1.05,33.75,5.5,red);text(0,3.8,'1833','#fff',Math.max(8,scale*2.9));
  const st=crowdState(f,t),m=DB.designExample.master;
  const arm=id=>crowdPose(m,st.step,st.free,id,st.front,undefined,st.angle).center.filter((_,i)=>i!==1).map(x=>x/25.4);
  const pt=q.burst?arm('pickup'):[f.inlet.x,f.inlet.height];
  path([[9,4],[12,9],pt],dark,.83);
  if(q.burst)for(const [id,r] of [['crash_beam',.92],['stripper_upper',.3],['stripper',.3],['kicker',.65]])disk(...arm(id),r,dark,teal);
  disk(...pt,1,dark,steel);
  text(4,35,'1833',blue,11);
 }
 function roller(id,r,rpm,col,holes=0){
  const [x,,z]=f.pos(id),a=t*TAU*rpm/60;
  disk(x,z,r,dark,col,.07);
  if(holes)for(let j=0;j<holes;j++)disk(x+.64*r*Math.cos(a+j*TAU/holes),z+.64*r*Math.sin(a+j*TAU/holes),.175*r,null,dark);
  path([[x,z],[x+.84*r*Math.cos(a),z+.84*r*Math.sin(a)]],'#f3ffff',.13*r);
  disk(x,z,.21*r,null,steel);
 }
 if(!close){
  const load=crowdState(f,t),env=crowdPose(DB.designExample.master,load.step,q.burst?load.free:1,'net_8',load.front).center;
  const roof=env[2]/25.4,front=env[0]/25.4;
  path([[1.66,14.2],[1.66,roof],[front,roof],[front,12.33]],dark,.43,'#d0e7ec66');
  c.save();c.beginPath();c.rect(1.66,10,front-1.66,roof-10);c.clip();

  for(let x=1.66;x<front;x+=2)path([[x,12],[x,roof]],'#153c5159',.17);
  for(let z=13;z<roof;z+=2)path([[1.66,z],[front,z]],'#153c5159',.17);
  c.restore();
  for(const z of [17.88,21.04]){
   path([[1.85,z],[13.25,z]],dark,.5);
   path([[13.25,z],[front,z]],teal,.38)
  }
  path([[front-.059,12.41],[front-.059,21.36]],'#248fa5',.42);
  for(const z of [12.92,16.885,20.85])disk(front,z,.16,null,dark);
  if(!q.burst)roller('pickup',1,q.pickrpm,dark);
 }else{
  path([[1.66,21.85],[25.34,21.85]],mid,.14);text(8.3,22.7,'NET',mid,10);
  path([[2,14],[2.95,16.6],[5,16.6]],blue,.07);text(5.4,16.6,'Divider',blue,11,'left');
  path(f.path,'#a0c3ca',.12);
 }
 if(close){
  rect(-10.45,3.1,24,.54,dark);
  path([[-6.66,9.61],[-4.65,4.48]],'#8195a8',.14);
  disk(-4.65,4.48,.62,dark,gold);
  path([[-7.27,9.37],[-5.26,4.24]],dark,.08);path([[-6.05,9.85],[-4.04,4.72]],dark,.08);
  path([[-1.09,14.21],[-1.03,14.98]],blue,.14);
  path([[-8.24,14.96],f.pos('hood_2').filter((v,i)=>i!==1)],'#e69d3b55',.42);
 }
 rect(1.46,14.27,.12,7.15,blue);roller('feed_lip',.109,0,blue);
 const blocked=q.burst&&t<f.period&&f.schedule.at(t).jam;
 for(let i=1;i<=8;i++)roller('floor_'+i,.625,i>4?q.accel:blocked?(q.clear?-120:0):q.floor,i>4?teal:blocked?red:steel);
 for(const id of ['feed_idler','throat','riser'])roller(id,.625,q.accel,steel);
 roller('Tower_0',.625,-q.prime,steel);
 roller('drum',2,f.rpm,dark);roller('primer',1.125,q.prime,teal,6);
 roller('hood_1',.75,-2*f.rpm,teal);roller('hood_2',.75,-2*f.rpm,teal);
 if(q.burst){
  const fuel=storeFuel(DB.designExample.master,f,t,crowdState(f,t));
  for(const p of fuel){
   if(close?Math.abs(p.y+3.015)>3.02:p.y>=0)continue;
   ball(p.x,p.z,.985);
   if(p.contact)disk(p.x,p.z,2.91,'#ed5c00',null,Math.min(.32,2/scale));
  }
 }
 for(const [s,p] of moving){
  if(close&&s.col!==1)continue;
  const [x,z]=p;
  if(!close&&x>hub-22&&x<hub+22&&z<71)continue;
  ball(x,z,1,15*(t-s.at),p[3],p[4]);
 }
 if(close){
  path([[-7.5,8.72],[-8.8,6.45],[-10.6,6.45]],teal,.08);
  text(-7.85,5.52,'Hex primer',teal,11);
  text(-8.24,18.2,'Drum',dark,11);text(7.7,6.18,'Roller floor',mid,11);
  text(-1.25,22.75,'Hood',teal,11);
 }
}
function bindFlow(master,getHood,setHood,initial,save){
 const modal=$('#fuel-lab'),go=$('#fl-go'),seek=$('#fl-time');
 const fields=[['trip','Resistance threshold','%',40,95,1,60],['drop','Backoff angle','°',1,12,1,3],['lift','Lift limit','°',2,108,2,108],['slew','Lift speed','°/s',20,160,5,105],['sweep','Push strength','%',0,100,1,65],['liftA','Extra lift load','A',0,80,1,18],['nip','Ground pickup nip','in',0,125,1,73],['pickrpm','Intake roller','rpm',300,4000,25,2250],['coverage','Pickup occupancy','%',10,100,1,65],['traction','Pickup coupling','%',20,100,1,60],['drag','Packing drag','%',0,100,1,45],['seed','Load seed','',1,9999,1,1833],['gap','Bumper to HUB','in',30,114,1,72],['hood','Hood travel','°',0,10,1,0],['rpm','Drum','rpm',900,3821,1,1637],['floor','Front bank','rpm',400,2250,25,2050],['accel','Rear bank','rpm',400,2250,25,2250],['prime','Primer','rpm',300,1100,25,1100],['fill','Floor occupancy','%',20,85,1,51],['coupling','Speed coupling','%',65,100,1,90],['mass','Fuel mass','g',203,227,1,215],['wallSpeed','Hopper return','in/s',4,22,1,16],['other','Other load','A',35,190,5,100]];
 $('#fl-knobs').innerHTML=fields.map(([k,n,u,min,max,step,value])=>'<label>'+n+'<output id="v-'+k+'"></output><input aria-label="'+n+'" type="range" id="kn-'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('');
 if(!document.body)return;
 for(const k of ['trip','drop','lift','slew','sweep','liftA','wallSpeed'])$('#crowd-settings').append($('#kn-'+k).parentElement);
 let mode='Robot';
 const model=drawStream(master,$('#fl-model'));
 for(const button of modal.querySelectorAll('[data-mode]'))button.onclick=()=>{
  const k=button.dataset.mode;
  if(k==='Section'||k==='Net')button.classList.toggle('on');
  else {
   mode=k;
   for(const b of $('#fl-modes').children)b.classList.toggle('on',b===button);
   $('#fl-model').hidden=$('#fl-layers').hidden=k==='Profile';$('#fl-field').hidden=k!=='Profile'
  }
  if(k!=='Profile')model.set(k);
  draw()
 };
 let plan,t=0,playing=false,req=0,last=0;
 function draw(){
  if(!modal.open)return;
  if(mode==='Profile')flowDraw($('#fl-field'),plan,t,'field');else model.draw(plan,t);flowDraw($('#fl-feed'),plan,t,'close');flowDraw($('#fl-top'),plan,t,'top');
  feedTrace($('#feed-trace'),plan,t);
  seek.value=plan.end?t/plan.end*1000:0;
  const st=crowdState(plan,t);
  const instant=plan.schedule.at(t),during=plan.q.burst&&t<plan.period;
  const label=during?instant.phase:st.remaining&&plan.q.burst?'Held':instant.phase||'';
  if(plan.q.burst){
   if(usesArm(plan.q)&&plan.q.control===1){
    const load=during?Math.round(instant.liftLoad*100):0;
    $('#arm-live').textContent='Load '+load+'% · Target '+Math.round(instant.commanded)+'°';
    $('#arm-level').style.width=load+'%';
    $('#arm-level').style.background=load>=plan.q.trip?'#c16613':'#058273';
    $('#jump-retry').textContent=plan.schedule.retries.length?'Next retry · '+instant.attempt+'/'+plan.schedule.retries.length:'No retries';
   }
   $('#fl-contact').textContent=(during?instant.contacts:0)+' in contact';
   $('#fl-ready').textContent=(during?instant.ready:0)+' at primer';
   $('#fl-pushed').textContent=(plan.N-st.remaining)+' / '+plan.N+' fed';
  }
  $('#fl-clock').textContent=t.toFixed(2)+' s'+(plan.q.burst?' · '+Math.round(st.angle)+'° · net '+Math.max(0,25.34-st.front).toFixed(1)+' in · '+st.live+' BPS'+(label?' · '+label:''):'');
  $('#fl-clock').style.color=during&&instant.jam?'#ae3423':'';
  const sent=plan.shots.filter(s=>s.at<=t).length,passed=plan.shots.filter(s=>s.hit&&s.at+s.land<=t).length;
  $('#fl-count').textContent=sent+' / '+plan.N+' fired   ·   '+passed+' entered';
 }
 function frame(now){
  if(!playing||!modal.open||!modal.isConnected){playing=false;return}
  t=Math.min(plan.end,t+(last?Math.min(500,now-last):0)*.001*Number($('#fl-scale').value));last=now;draw();
  if(t>=plan.end)play(false);else req=requestAnimationFrame(frame);
 }
 function play(on){
  cancelAnimationFrame(req);last=0;playing=on&&plan.end>0;
  if(playing&&t>=plan.end)t=0;
  go.textContent=playing?'Pause':t>=plan.end?'Replay':'Play';
  if(playing)req=requestAnimationFrame(frame);
 }
 function update(){
  const compression=+$('#fl-compression').value;
  const auto=$('#fl-auto').checked,q={auto,control:+$('#fl-control').value,clear:+$('#fl-clear').checked,burst:+$('#fl-source').value,compression,assist:+!!compression,returnHome:+$('#fl-home').checked};
  for(const [k] of fields)q[k]=+$('#kn-'+k).value;
  plan=flowPlan(master,q);
  $('#kn-rpm').disabled=auto;
  if(auto)$('#kn-rpm').value=plan.rpm;
  for(const [k,n,u] of fields)$('#v-'+k).textContent=(k==='nip'?(q[k]/100).toFixed(2):$('#kn-'+k).value)+' '+u;
  const f=plan;
  $('#fl-live-feed').hidden=$('#fl-motion').hidden=$('#fl-crowd').hidden=!q.burst;
  $('#fl-method').textContent=compressionModes[compression].hint+(compression?' Orange edges mark direct contact during a push.':'');
  $('#lift-label').hidden=!q.burst||!(usesArm(q)||q.returnHome);
  $('#crowd-settings').hidden=!q.assist&&!q.returnHome;
  const adaptive=usesArm(q)&&q.control===1;
  $('#arm-options').hidden=!usesArm(q);
  $('#retry-hud').hidden=!adaptive;
  $('#arm-level').parentElement.style.setProperty('--trip',q.trip+'%');
  $('#arm-detail').textContent='At '+q.trip+'% estimated load and low speed, drop '+q.drop+'°, settle for 50 ms and retry.'+(f.schedule.reached!=null?' Reached '+q.lift+'° at '+f.schedule.reached.toFixed(2)+' s.':adaptive&&q.burst?' Target not reached.':'');
  const events=f.schedule.retries||[];
  $('#jump-retry').disabled=!events.length;
  $('#jump-retry').onclick=()=>{
   const event=events.find(r=>r.time>t+.0001)||events[0];
   if(event){t=event.time+.00001;play(false);draw()}
  };
  const visible={trip:adaptive,drop:adaptive,lift:usesArm(q),slew:usesArm(q)||q.returnHome,liftA:usesArm(q),sweep:q.assist,wallSpeed:[1,2,3].includes(compression)||q.returnHome};
  for(const [k,show] of Object.entries(visible))$('#kn-'+k).parentElement.hidden=!show;
  for(const k of ['seed','drag'])$('#kn-'+k).parentElement.hidden=!q.burst;
  for(const k of ['nip','coverage'])$('#kn-'+k).parentElement.hidden=!!q.burst;
  const h=f.schedule;
  const wall=h.frames.findIndex(a=>a.following);
  $('#jump-wall').hidden=!q.burst||(!q.returnHome&&[0,4].includes(compression));
  $('#jump-wall').disabled=wall<0;
  $('#jump-wall').onclick=()=>{t=Math.max(0,wall*h.dt+.0001);play(false);draw()};
  $('#jump-gap').hidden=!q.burst||!f.shots.length;$('#jump-gap').textContent=h.bridges?'Jump to bridge':'Longest pause';
  $('#fl-intake').innerHTML=q.burst?`<b>Unassisted · ${f.burstRate.toFixed(1)} BPS</b><b>${h.delta>=0?'+':''}${h.delta.toFixed(1)} BPS change</b><span>Bridges · ${h.bridges}</span><span>Blocked · ${h.dragTime.toFixed(2)} s</span><span>Longest gap · ${h.gap.toFixed(2)} s</span><span>Peak · ${h.peak} BPS</span>${q.returnHome?'<b class="stow-time">'+(h.stowTime==null?'Stow held · fuel remains':'Empty and stowed at '+h.stowTime.toFixed(2)+' s · '+(h.stowTime-f.period).toFixed(2)+' s after feed')+'</b>':''}<small>${f.shots.length<f.N?(f.N-f.shots.length)+' still in hopper. ':''}Seed ${q.seed} · Estimated, pending bench data</small><button id="pair-feed" type="button">Compare 9 matched loads</button><div id="pair-rates" aria-live="polite"></div>`:'<b>'+f.inlet.gap.toFixed(2)+' in ground gap</b><span>Pickup · '+f.inlet.rate.toFixed(1)+' BPS</span><span>Continuous · '+f.continuous.toFixed(1)+' BPS</span><span>Floor limit · '+f.burstRate.toFixed(1)+' BPS</span>';
  if(q.burst)$('#pair-feed').onclick=()=>compareFeed(master,f,$('#pair-feed'),$('#pair-rates'));
  for(const k of ['nip','coverage'])$('#kn-'+k).disabled=!!q.burst;

  $('#fl-stats').innerHTML=[[q.burst?'Burst rate':'Sustained rate',f.rate.toFixed(1)+' BPS'],['56-ball feed',f.shots.length<f.N&&f.period?'Incomplete':f.period?f.period.toFixed(2)+' s':'Stalled'],['Exit speed',f.rate?f.speed.toFixed(2)+' m/s':'—'],['Geometric entries',f.hits+' / '+f.N]].map(([n,v])=>'<div><small>'+n+'</small><b>'+v+'</b></div>').join('');
  const status=!f.rate?(f.limit==='Ground intake'?'No pickup contact':'Insufficient drive power'):f.nominal.hit?'Center shot clears rim':f.nominal.stop+' · change angle or range';
  $('#fl-limits').innerHTML='<b>'+status+'</b><p>Nominal limit · '+f.limit.toLowerCase()+' · '+(60-q.hood)+'° exit</p>'+f.limits.map(([n,v])=>'<div>'+n+'<strong>'+v.toFixed(1)+' BPS</strong></div>').join('')+(q.burst&&usesArm(q)?'<div>Cap during lift<strong>'+f.liftCap.toFixed(1)+' BPS</strong></div>':'')+'<hr><div>Front / rear / primer<strong>'+f.floor.toFixed(2)+' / '+f.rear.toFixed(2)+' / '+f.prime.toFixed(2)+' m/s</strong></div><div>Drum demand<strong>'+Math.round(f.need)+' W</strong></div><div>Bus without lift<strong>'+(f.rate?f.V.toFixed(1)+' V · '+Math.round(f.amps)+' A':'—')+'</strong></div>';
  t=0;draw();play(playing);
 }
 $('#save-trace').onclick=()=>saveFlowTrace(plan);
 $('#feed-trace').onclick=e=>{
  const r=e.currentTarget.getBoundingClientRect();
  t=Math.max(0,Math.min(1,(e.clientX-r.left-10)/Math.max(1,r.width-20)))*plan.end;
  play(false);draw()
 };
 $('#jump-gap').onclick=()=>{
  const k=plan.schedule.frames.findIndex(a=>a.jam);
  const when=plan.shots.map(s=>s.at);
  let point=0;
  for(let i=1;i<when.length;i++)if(when[i]-when[i-1]>(point?when[point]-when[point-1]:0))point=i;
  t=k>=0?k*plan.schedule.dt:point?(when[point-1]+when[point])/2:0;
  play(false);draw()
 };
 $('#fl-control').onchange=$('#fl-compression').onchange=$('#fl-home').onchange=()=>{update();play(true)};
 $('#fl-clear').onchange=$('#fl-source').onchange=$('#fl-auto').onchange=update;
 for(const [k] of fields)$('#kn-'+k).oninput=update;
 $('#fl-default').onclick=()=>{$('#fl-source').value=1;$('#fl-clear').checked=true;$('#fl-control').value=1;$('#fl-compression').value=1;$('#fl-home').checked=false;fields.forEach(([k,,,,,,v])=>$('#kn-'+k).value=v);$('#fl-auto').checked=true;update();play(true)};
 go.onclick=()=>play(!playing);
 $('#fl-reset').onclick=()=>{t=0;draw();play(true)};
 seek.oninput=()=>{t=plan.end*seek.value/1000;play(false);draw()};
 modal.onclose=()=>{play(false);setHood(plan.q.hood);save?.({...plan.q,rpm:plan.rpm})};
 $('#flow-close').onclick=()=>modal.close();
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(modal.open&&plan)draw()}).observe($('#fl-model').parentElement);
 $('#open-flow').onclick=()=>{
  if(initial){initial={...inletDefaults,...initial};$('#fl-source').value=initial.burst;$('#fl-clear').checked=initial.clear;$('#fl-control').value=initial.control;$('#fl-compression').value=compressionMode(initial);$('#fl-home').checked=!!initial.returnHome;if(!initial.lift)initial.lift=inletDefaults.lift;for(const [k] of fields)$('#kn-'+k).value=initial[k];$('#fl-auto').checked=initial.auto}
  $('#kn-hood').value=getHood();modal.showModal();modal.scrollTop=0;update();play(true);
 };
}

function wallEvidence(){
 const team=n=>{const r=DB.designExample.references.find(x=>x.packet.endsWith('-'+n+'.json'));return r?'<a target="_blank" rel="noopener" href="'+esc(r.sources[0])+'">'+n+'<i class="ic ic-out" aria-hidden="true"></i></a>':String(n)};
 return `<details class="wall-evidence"><summary>How the reference hopper works</summary>
 <p><b>Emptying the hopper.</b> The database describes ${team(6369)} pushing fuel with a retracting slapdown and moving floor. ${team(2056)} uses a linear intake to help empty the hopper while shooting. This design keeps both roller banks stationary.</p>
 <p><b>Guiding the wall.</b> ${team(2046)} uses a pivot and sliding panels. ${team(1678)} uses a slotted connection. ${team(604)} deploys the hopper with the intake and retracts it with elastic tubing.</p>
 <p><b>Front panel.</b> A 1/16 in polycarbonate sheet spans the sliding uprights above the intake. The sheet travels with the rails while the roller pivots underneath. Only the net above the crossbar swells upward. Check panel bow and edge retention with an uneven load.</p>
 <p><b>BEAN timing.</b> The nose reaches its farthest point near 15°. Holding through 24° leaves 0.63 in of projected front clearance in the first 36°, compared with 0.24 in for an immediate linear pull to the same position. Waiting until 30° adds no minimum clearance. The 12 in slide can lag under load. The roof swells vertically.</p>
 <p><b>Intake control.</b> <a href="https://frc190code.com/training/turnover/intake-agitate/" target="_blank" rel="noopener">Team 190’s training exercise</a> uses torque current and position to reverse an agitator. The short drop and return to a fixed stow target are a BEAN experiment. The simulated load percentage is an estimate, independent of the lift current budget.</p>
 <p><b>Active compression.</b> The reference starts lifting on the feed command and aims for 108° at up to 105°/s. The 24° dwell protects the intake sweep. Fuel pressure reduces travel speed. Test with uneven loads and measure residual fuel, time to empty and motor current before setting hardware limits.</p>
 <p><b>Check before building.</b> No solid intersections in 55 fold poses and 11 additional hood and load cases. At full extension only 0.02 in of nominal travel margin remains. The outboard hardware is tight. Test for fabric sag, side twist and binding under uneven load. Timing and elastic behavior are proposed settings.</p></details>`
}
function burstPanel(j){
 return `<section class="burst-lab"><div class="eyebrow">Revision F</div><h2>How the primer feeds the drum</h2>
 <p>Select <b>Simulate flow</b> for a timed burst, or <b>Inspect feeder</b> to isolate the drive. Eight floor rollers move fuel under the divider. Twin 20T belt drives turn a ½ in hex shaft with thirteen 2.25 in compliant wheels. Fuel climbs the intake side of the 4 in drum and exits toward the rear under two 1.5 in rollers. The sector plates pivot around the drum axis.</p>
 <label>Ideal speed check · independent of simulation <input id="speed-d" type="range" min="800" max="3000" step="50" value="1800" oninput="refreshBurst()"> <output id="speed-read"></output></label>
 <div class="measurements" id="drive-read"></div>
 <small>Four X60s drive 36T to 60T gears. The double-sided belt runs from a 40T pulley to two 20T pulleys rotating opposite the drum. The ideal ball speed averages both contact speeds assuming zero slip. Measure compression losses and speed recovery under load before estimating throughput.</small>
 <p><b>Transit</b> · Lower the hood and flatten the net. Empty height is 21.89 in. At 10° travel the assembly reaches 22.33 in, above the nominal 22.25 in opening.</p>
 <p><b>Load 56</b> · Static fit only. The rear bulkhead keeps the net off the shooter. The revised arrangement fits 56 nominal balls with 0.89 mm between balls and 0.23 mm to rigid parts. The original 70-ball target remains open. Adjusting the hood returns to the unloaded assembly.</p></section>`;
}
function refreshBurst(){
 const rpm=Number($('#speed-d').value)||1800,u=rpm*Math.PI*.1016/60;
 $('#speed-read').textContent=rpm+' rpm';
 $('#drive-read').innerHTML=[['Motor',Math.round(rpm*60/36)+' rpm'],['Hood rollers',rpm*2+' rpm'],['Drum surface',u.toFixed(2)+' m/s'],['Hood surface',(u*.75).toFixed(2)+' m/s'],['Ideal ball speed',(u*.875).toFixed(2)+' m/s']].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('');
}
function study(s,i,review){
 const a=s.compare,e=a.electrical,f=a.recalc_single,ok=!!s.pick;
 const stats=f?[['Window / cycle',showNum(a.window_pps)+' / '+showNum(a.cycle_pps)+' pcs/s'],['Feed limit',showNum(a.limits_pps.feed)+' pcs/s'],['Target',showNum(s.inputs.target_pps)+' pcs/s'],['Power required',showNum(a.demand_W)+' W'],['Wheel power margin',showNum(a.margin_W)+' W'],['Single / batch exit',showNum(f.exit_m_s)+' / '+showNum(a.batch_exit_estimate_m_s)+' m/s'],['Batch speed drop',showNum(a.batch_drop_pct)+'%'],['Batch recovery',showNum(a.recovery_s)+' s'],['Limiting factor',a.limiter]]:s.kind==='intake'?[['Free surface speed',showNum(a.recalc_free_m_s)+' m/s'],['Force margin',showNum(a.margin_N)+' N']]:[['Load margin',s.kind==='arm'?showNum(a.margin_Nm)+' N·m':showNum(a.margin_N)+' N']];
 stats.push(['Total supply',showNum(e.total_A)+' A'],['Loaded bus',showNum(e.bus_V)+' V']);
 return `<section class="study"><div class="eyebrow">${esc(s.kind)} · ${esc(s.body)}</div><h3>${ok?'Selected':'No passing variant · first trial'} · ${a.motors} × ${esc(s.inputs.motor)} · ${a.reduction} motor rev/output rev</h3><p>${esc(s.inputs.basis)}</p>
 <div class="measurements">${stats.map(([l,v])=>`<div><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join('')}</div>
 <details><summary>Inspect inputs and ${s.variants.length} configurations</summary><p>${esc(s.objective)}</p><div class="wide"><table><tr><th>Ratio</th><th>Motors</th><th>Bus V</th><th>Total A</th><th>Output W</th><th>Target</th></tr>${s.variants.map(t=>`<tr><td>${t.reduction}</td><td>${t.motors}</td><td>${showNum(t.electrical.bus_V)}</td><td>${showNum(t.electrical.total_A)}</td><td>${showNum(t.electrical.mechanical_W)}</td><td>${t.passes?'Met':'Missed'}</td></tr>`).join('')}</table></div><pre>${esc(JSON.stringify(s.inputs,null,2))}</pre></details>
 <a class="btn small" target="_blank" rel="noopener noreferrer" href="${esc(a.url)}">Check in ReCalc<i class="ic ic-out" aria-hidden="true"></i></a>
 ${review?`<label class="field"><span>Comparison</span><select name="check${i}" required><option value="">Choose a status</option><option value="local">Local calculation only</option><option value="reported">I compared the external result</option></select></label><label class="field"><span>ReCalc result if compared</span><input name="report${i}" maxlength="1800" placeholder="Metric, units and any discrepancy"></label>`:''}</section>`;
}
function numbers(j){
 return (j.master?.hood_sweep?'<h3>Intake sizing</h3><p>Local estimate. Open ReCalc to compare the intake roller settings. The powered hood is evaluated separately above.</p>':'<h3>Engineering review</h3><p>Local estimates include ReCalc equations for single hooded shots and free roller speed. The battery and throughput checks are separate estimates. Verify the prefilled settings before comparing. Links send numerical inputs to ReCalc when opened.</p>')+j.analysis.map((s,i)=>study(s,i,j.gate==='engineering')).join('')+assetButton(j,'analysis.json','All results');
}
function designReviewPanel(j){
 const g=j.gate,idx=reviewNames.indexOf(g),r=j.results?.[idx];
 if(j.reopen)return `<details class="panel joint"><summary>Reopen a prior decision</summary><p>Later results will be archived and regenerated from your decision.</p><label class="field"><span>Reason for revisiting</span><input id="reopen-reason"></label><div class="actions">${reviewNames.slice(0,reviewNames.indexOf(j.reopen.gate)+1).map(k=>`<button class="btn small" onclick="reopenDecision('${k}')">Revisit ${k}</button>`).join('')}</div></details>`;
 if(!g&&!j.master)return '';
 const label=['Decide what matters','Choose the archetype','Inspect the sketches','Check the numbers'][idx];
 const disabled=g==='sketch'&&j.poses?.status==='FAIL'||g==='engineering'&&j.analysis.some(s=>!s.pick);
 return `<section class="panel joint">${g?`<form id="decision-form"><div class="eyebrow">Needs your review</div><h2>${label}</h2>${idx===0?priorities(r,j.history?.at(-1)?.decisions?.priorities):idx===1?((j.concepts?.length?'<button class="btn primary" type="button" onclick="Studio.agentBoard(WB.run)">Open '+j.concepts.length+' concepts in Studio</button>':'')+families(r)):''}`:'<h2>Design files</h2>'}
 ${j.assets?.['design.zip']?assetButton(j,'design.zip','Download full design package'):''}
 ${j.master?`<h3>${esc(j.master.title)}</h3>${g==='sketch'?sheets(j):`<details><summary>Sketches and body schedule</summary>${sheets(j)}</details>`}`:''}
 ${j.geometry?modelView(j):''}${poseReview(j)}${j.analysis?numbers(j):''}
 ${g?`<label class="field"><span>Decision notes or requested changes</span><textarea name="note" rows="2" maxlength="5000" placeholder="Include tradeoffs, missing tasks or evidence that would change your decision."></textarea></label>
 ${disabled?'<p class="callout warn">At least one target failed. Request a revision before release.</p>':''}
 <div class="actions"><button class="btn primary" ${disabled?'disabled':''} type="submit">${['Confirm priorities','Select & sketch','Approve & build CAD','Approve & write recommendation'][idx]}</button>
 ${reviewNames.slice(0,idx+1).filter(k=>k!=='priorities'||idx>0).reverse().map(k=>`<button type="button" class="btn small" data-revisit="${k}">Revisit ${k}</button>`).join('')}</div><p role="alert" id="decision-error"></p></form>`:''}</section>`;
}
async function reopenDecision(revise){
 const j=WB.run,note=$('#reopen-reason').value.trim();
 if(!note)return toast('Explain what needs to change first.');
 try{WB.run=await api('runs/'+j.id+'/decide',{...j.reopen,revise,note});WB.section='overview';renderRun();window.scrollTo(0,0);}catch(e){toast(e.message);}
}
function bindDecision(j){
 const form=$('#decision-form'),key='bean-gate-'+j.ticket;
 if(j.gate==='priorities')$('#add-task').onclick=()=>$('#extra-tasks').insertAdjacentHTML('beforeend',addedTask(Date.now()));
 try{const saved=JSON.parse(localStorage.getItem(key)||'{}');
 if(j.gate==='priorities'&&Object.keys(saved).length)$('#extra-tasks').innerHTML=Object.keys(saved).filter(k=>/^extra[0-9]+_outcome$/.test(k)).map(k=>addedTask(k.slice(5,-8))).join('');
 for(const [k,v] of Object.entries(saved))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v;}catch{}
 form.oninput=()=>{try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(form))))}catch{}};
 async function submit(revise){
  const f=new FormData(form),d={ticket:j.ticket,gate:j.gate,note:f.get('note'),revise};
  if(revise&&!d.note.trim()){$('#decision-error').textContent='Explain what needs to change before revisiting this decision.';return;}
  if(j.gate==='priorities')d.values=Object.fromEntries(j.results[0].game_actions.map((a,i)=>[a.id,f.get('p'+i)]));
  if(j.gate==='priorities'){
   d.additions=Array.from(form.querySelectorAll('.added-task')).map(row=>{
    const i=row.dataset.index,a=Object.fromEntries(['outcome','phase','target','rule_reference','manual_page','priority'].map(k=>[k,f.get('extra'+i+'_'+k)]));
    a.id='owner-'+i;a.manual_page=Number(a.manual_page);d.values[a.id]=a.priority;return a;
   });
  }
  if(j.gate==='archetype')d.choice=j.results[1].architecture_options[Number(f.get('choice'))]?.id;
  if(j.gate==='archetype')Studio.attach(j,d);
  if(j.gate==='engineering')d.checks=j.analysis.map((s,i)=>({body:s.body,status:f.get('check'+i),result:f.get('report'+i)}));
  form.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{WB.run=await api('runs/'+j.id+'/decide',d);try{localStorage.removeItem(key)}catch{}WB.section='overview';renderRun();window.scrollTo(0,0);}
  catch(e){$('#decision-error').textContent=e.message;form.querySelectorAll('button').forEach(b=>b.disabled=false);}
 }
 form.onsubmit=e=>{e.preventDefault();submit(null)};
 form.querySelectorAll('[data-revisit]').forEach(b=>b.onclick=()=>submit(b.dataset.revisit));
}
function saveSample(){Plan.sample().catch(e=>toast(e.message))}
function showExample(expand=false){
 Studio.leave();
 const j=DB.designExample;
 $('#view').innerHTML=heading('Dumper F · archive','Original split-floor design and fuel-flow estimates.',`<button class="btn" onclick="tab('reference')">Open Dumper F3</button><button class="btn" onclick="tab('home')">Concept Studio</button>`)+`<section class="panel joint"><button class="btn primary" onclick="saveSample()">Save assembly · STEP, source & checks</button>
 ${modelView(j)}${wallEvidence()}${burstPanel(j)}
 <div class="measurements"><div><small>Pickup OD</small><b>2 in · rubber</b></div><div><small>Pickup to bumper</small><b>5.125 in gap</b></div><div><small>Peak sampled extension</small><b>11.98 in</b></div><div><small>Drum to hood</small><b>5.21 in gap</b></div></div>
 <p>All 20 motors are electric, including the eight drive motors. A slotted follower and elastic return are proposed for the separate sliding wall. The guides are modeled. The cam drive, preload and fabric tension still need bench work. At peak extension only 0.02 in remains under the nominal 12 in limit. The two floor motors drive rollers 1–4 and 5–8 separately from opposite sides. The side drives show the packaging envelope. Final reductions, tensioners, guard clearance and bearing loads need validation.</p>
 <p><b>Prototype first</b> · Check whether one ball makes it over the bumper at low speed. Then try two offset balls. The 0.70 in squeeze at the drum is geometric. Foam response, loaded trench travel and gravity settling remain open.</p>
 <details><summary>Mechanism references and team sources</summary>${j.references.map(r=>`<p><b>${esc(r.packet.split('/').pop().slice(0,-5))} · ${esc(r.subsystem)}</b><br>${esc(r.lesson)} <a href="${esc(r.sources[0])}" target="_blank" rel="noopener">Source<i class="ic ic-out" aria-hidden="true"></i></a></p>`).join('')}</details>
 ${poseReview(j)}${sheets(j)}${numbers(j)}</section>`;
 selectSheet("working");mountCAD(j.master);refreshBurst();window.scrollTo(0,0);if(expand)expandCAD();
}
function expandCAD(){
 const box=$('#cad-view').closest('.cad'),host=box.parentElement;
 if(host.tagName==='DIALOG'){host.close();return;}
 const d=document.createElement('dialog');d.className='cad-modal';
 d.setAttribute('aria-label','Interactive CAD viewer');
 document.body.appendChild(d);d.appendChild(box);
 const btn=$('#cad-expand');btn.textContent='Close · Esc';
 d.onclose=()=>{host.appendChild(box);d.remove();btn.textContent='Open viewer<i class="ic ic-out" aria-hidden="true"></i>';btn.focus();};
 d.showModal();$('#cad-view').focus();
}
function mountCAD(master,studio=null){
 const $=studio?studio.find:selector=>document.querySelector(selector);
 let pick=null;

 const canvas=$('#cad-view'),ctx=canvas.getContext('2d');
 let hood=0,stroke=null,fuel=false, deployed=true,yaw=-.65,pitch=.36,drag=null,panX=0,panY=0;
 const zoom=$("#cad-zoom");
 const palette={frame:'#43586c',drive:'#283948',bumper:'#d45c50',power:'#93a5b7',intake:'#16a593',transfer:'#52a5cb',score:'#e9a53a',structure:'#718aab',endgame:'#9471cc',control:'#61ac74'};
 function turn([x,y,z],a,b,c){
  const {cos,sin}=Math;
  [y,z]=[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
  [x,z]=[x*cos(b)+z*sin(b),z*cos(b)-x*sin(b)];
  return [x*cos(c)-y*sin(c),x*sin(c)+y*cos(c),z];
 }
 function paint(){
  if(studio){
   ({yaw,pitch,panX,panY,hood,stroke,deployed}=studio.view());
   pick=null;
  }
  const w=canvas.clientWidth||800,h=canvas.clientHeight||450,dpr=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
  const polys=[],xx=[],yy=[],cords=[],balls=[];
  if(master.hood_sweep){$('#hood-d').value=hood;$('#hood-read').textContent=hood+'° · '+(60-hood)+'° exit'}
  const ballRadius=master.payload?.radius_mm||75.057;
  const showLoad=master.payload&&$('#cad-state').value==='5'&&!fuel&&['','transfer'].includes($('#cad-layer').value);
  if(master.payload)$('#inspect-load').textContent=showLoad?'Unload':'Load 56';
  if(showLoad)for(const c of master.payload.centres_mm){
   if($('#cut-view').checked&&c[1]<0)continue;
   const [x,y,z]=turn(turn(c,0,0,-yaw),pitch,0,0);
   balls.push([x,-z,-y]);xx.push(x-ballRadius,x+ballRadius);yy.push(-z-ballRadius,-z+ballRadius);
  }
  const drawParts=master.parts;
  for(const b of drawParts){
   const stateIndex=$('#cad-state').value;
   const custom=stateIndex!==''?master.poses?.[Number(stateIndex)]:null;
   const move=master.hood_sweep?.[hood]?.[b.id]||stroke?.[b.id]||custom?.moves?.[b.id],work=custom?custom.base==='working':deployed;
   const pos=move?.center||(work&&b.work_center)||b.center,ang=(move?.angles||(work&&b.work_angles)||b.angles).map(i=>i*Math.PI/180);
   if(studio&&!studio.visible(b))continue;
   if(master.stroke&&b.motion==='net'){
    if(!$('#show-net').checked&&!fuel)continue;
    cords.push(pos);
   }
   const axis={post:2,roller:1,wheel:0}[b.shape]??2,n=b.shape==='box'?4:80,rings=[];
   const layer=$('#cad-layer').value;
   const feeder=/^(primer|flex_|floor_|[rl]_(primer|feed_|backer_|bank_|floor_|drive_[0-7]|rail|pull|return)|riser|throat|feed_|Tower_0)/.test(b.id);
   if((fuel&&Math.abs(pos[1])>b.size[1]/2)||(layer==='primer-only'?!feeder:layer&&b.role!==layer&&!(layer==='score'&&/motor_plate|upright/.test(b.id)))||($('#cut-view').checked&&pos[1]<0))continue;
   const project=point=>{
    const v=turn(point,...ang).map((a,j)=>a+pos[j]);
    const [u,t,l]=turn(turn(v,0,0,-yaw),pitch,0,0);
    xx.push(u);yy.push(-l);return [u,-l,-t];
   };
   let faces;
   if(b.tri){
    const verts=b.tri[0].map(project);
    faces=b.tri[1].map(idx=>idx.map(i=>verts[i]));
   }else{
   for(const end of [-1,1]){
    const ring=[];
    for(let i=0;i<n;i++){
     const theta=(i+(n===4?.5:0))*2*Math.PI/n,rad=n===4?Math.SQRT2:1;
     const r=[end,rad*Math.cos(theta),rad*Math.sin(theta)];
     ring.push(project(b.size.map((s,j)=>s/2*r[(j-axis+3)%3])));
    }
    rings.push(ring);
   }
   const [a,c]=rings;
   faces=[[...a].reverse(),c,...a.map((v,i)=>[v,a[(i+1)%n],c[(i+1)%n],c[i]])];
   }
   for(const vs of faces){
    const [o,p,q]=vs;
    if((p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0])>=0)continue;
    const [i,j,k]=p.map((s,h)=>s-o[h]),[l,m,t]=q.map((s,h)=>s-o[h]),N=[j*t-k*m,k*l-i*t,i*m-j*l];
    const len=Math.hypot(...N)||1;
    const key=Math.max(0,(N[0]*.48+N[1]*.72-N[2]*.5)/len);
    const rim=Math.max(0,(-N[0]*.85+N[1]*.49-N[2]*.18)/len);
    const shade=.46+.45*key+.22*rim+.19*Math.max(0,(.89*N[1]-.45*N[2])/len);
    const glint=51*rim**18+33*key**24+17*(1+N[2]/len)**4+2;
    const color=((studio?.highlight(b)?'#ffac30':b.color)||palette[b.role]||'#809897').slice(1).match(/../g).map(a=>Math.round(parseInt(a,16)*shade+glint));
    polys.push({vs,color,part:b.id,depth:vs.reduce((sum,v)=>sum+v[2],0)/vs.length,fill:'rgb('+color.join(',')+')',edge:!b.tri&&(n===4||vs.length>4)});
   }
  }
  // Flexible webbing is a viewer overlay. Front webbing starts above the sliding polycarbonate panel. Side panels stay outside the arm.
  if(cords.length===9&&!fuel&&!$('#cut-view').checked&&['','transfer'].includes($('#cad-layer').value)){
   const project=point=>{const [x,y,z]=turn(turn(point,0,0,-yaw),pitch,0,0);return [x,-z,-y]};
   const line=(a,b,color=[91,122,137],width=1.03)=>{
    const u=project(a),v=project(b),dx=v[0]-u[0],dy=v[1]-u[1],length=Math.hypot(dx,dy);
    if(length<.01)return;
    const shift=(p,k)=>[p[0]+k*width*dy/length,p[1]-k*width*dx/length,p[2]];
    polys.push({vs:[shift(u,1),shift(u,-1),shift(v,-1),shift(v,1)],color,part:'webbing',depth:(u[2]+v[2])/2,fill:'rgb('+color.join(',')+')',edge:false})
   };
   const last=cords[8][0],first=cords[0][0],roof=cords[0][2],w=13.97*25.4;
   const guided=!!master.wall_schedule_in;
   const low=x=>25.4*(guided?12.33:16.9);
   const topBar=drawParts.some(b=>b.id==='hopper_panel')?21.5*25.4:low(last);
   const edge=y=>[last,y,topBar];
   const ink=[48,84,101];
   for(let j=0;j<=12;j++){
    const y=w*(j/6-1);
    line([first,y,roof],[last,y,roof],ink,j%12?.83:1.67);
    line([last,y,roof],edge(y),ink,.93);
    if(j)line(edge(y-w/6),edge(y),[14,116,112],2.35);
    line([first,y,roof],[first,y,21.36*25.4],ink,.83);
   }
   for(let j=0;j<=16;j++){
    const x=first+(last-first)*j/16,u=x-(last-first)/16;
    if(j%2)line([x,-w,roof],[x,w,roof],ink,.8);
    for(const y of [-w,w]){
     line([x,y,roof],[x,y,low(x)],ink,.93);
     if(j)for(let i=1;i<=5;i++)line([u,y,roof+(low(u)-roof)*i/5],[x,y,roof+(low(x)-roof)*i/5],ink,i===5?1.48:.84);
    }
   }
   for(let i=1;i<=7;i++){
    const rear=roof+(21.49*25.4-roof)*i/7;
    if(roof>21.49*25.4)line([first,-w,rear],[first,w,rear],ink,.91);
    if(i<7&&roof-topBar>25.4){const z=roof+(topBar-roof)*i/7;line([last,-w,z],[last,w,z],ink,.86)}
   }
  }
  if(!xx.length)return;
  if(studio)studio.extent(xx,yy);
  if(fuel){xx.push(31*25.4,-17.5*25.4);yy.push(0,-28*25.4)}
  let xl=Infinity,xh=-Infinity,yl=Infinity,yh=-Infinity;
  for(const x of xx){xl=Math.min(xl,x);xh=Math.max(xh,x)}
  for(const y of yy){yl=Math.min(yl,y);yh=Math.max(yh,y)}
  const scale=Math.max(.01,Math.min((w-38)/(xh-xl),(h-48)/(yh-yl)))*Number($('#cad-zoom').value)/100;
  const X=x=>w/2+panX+(x-(xh+xl)/2)*scale,Y=y=>h/2+panY+(y-(yh+yl)/2)*scale;
  if(ctx.createImageData){
   // Depth per pixel keeps long rollers behind the correct side plates in any projection.
   const W=canvas.width,H=canvas.height,im=ctx.createImageData(W,H),pixels=new Uint32Array(im.data.buffer),depth=new Float32Array(W*H).fill(-Infinity),ids=new Uint16Array(W*H),parts=new Map();
   // A single clear sheet. Keep its nearest surface separate from opaque
   // depth so the moving fuel and the pickup remain visible through it.
   const sheet=drawParts.find(b=>b.id==='hopper_panel');
   const glass=sheet&&!studio?.highlight(sheet)?{z:new Float32Array(W*H).fill(-Infinity),opacity:sheet.opacity}:null;
   const bg=studio?.background?.();
   if(bg){pixels.set(bg.pixels);depth.set(bg.depth)}
   for(const f of polys){
    if(!parts.has(f.part))parts.set(f.part,parts.size+1);
    const id=parts.get(f.part),rgb=f.color.map(v=>Math.min(255,v)),ink=(255<<24)|(rgb[2]<<16)|(rgb[1]<<8)|rgb[0];
    const clear=glass&&f.part==='hopper_panel';
    const vs=f.vs.map(([x,y,z])=>[X(x)*dpr,Y(y)*dpr,z]);
    let low=H,high=0;
    for(const v of vs){low=Math.min(low,v[1]);high=Math.max(high,v[1])}
    for(let y=Math.max(0,Math.ceil(low-.5));y<Math.min(high-.5,H);y++){
     let left=Infinity,right=-Infinity,zl,zr;
     for(let i=0;i<vs.length;i++){
      const a=vs[i],b=vs[(i+1)%vs.length];
      if((a[1]>y+.5)===(b[1]>y+.5))continue;
      const t=(y+.5-a[1])/(b[1]-a[1]),x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2]);
      if(x<left){left=x;zl=z}if(x>right){right=x;zr=z}
     }
     if(right<=left)continue;
     const dz=(zr-zl)/(right-left),end=Math.min(W,right-.5);
     for(let x=Math.max(0,Math.ceil(left-.5));x<end;x++){
      const idx=y*W+x,z=zl+(x+.5-left)*dz;
      if(clear){if(z>glass.z[idx])glass.z[idx]=z;continue}
      if(z>depth[idx]){depth[idx]=z;pixels[idx]=ink;ids[idx]=id}
     }
    }
   }
   for(let no=0;no<balls.length;no++){
    const [u,v,t]=balls[no],cx=X(u)*dpr,cy=Y(v)*dpr,r=ballRadius*scale*dpr;
    for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(H,cy+r);y++){
     const b=(y+.5-cy)/r,half=Math.sqrt(Math.max(0,1-b*b));
     for(let x=Math.max(0,Math.floor(cx-half*r));x<Math.min(W,cx+half*r);x++){
      const a=(x+.5-cx)/r,m=1-a*a-b*b;if(m<0)continue;
      const dz=Math.sqrt(m),z=t+ballRadius*dz,idx=y*W+x;
      if(z<=depth[idx])continue;
      const f=Math.min(1,Math.max(.44,.68+.35*(.69*dz-.35*a-.61*b)));
      pixels[idx]=(255<<24)|(Math.round(26*f)<<16)|(Math.round(211*f)<<8)|Math.round(255*f);
      depth[idx]=z;ids[idx]=10000+no;
     }
    }
   }
   for(let k=0;k<pixels.length;k++)if(ids[k]&&(ids[k]!==ids[k+1]||ids[k]!==ids[k+W]))pixels[k]=0xff100c08;
   if(glass&&parts.has('hopper_panel')){
    const part=parts.get('hopper_panel');
    for(let k=0;k<pixels.length;k++)if(glass.z[k]>depth[k]){
     ids[k]=part;
     const edge=glass.z[k-1]===-Infinity||glass.z[k+1]===-Infinity||glass.z[k-W]===-Infinity||glass.z[k+W]===-Infinity;
     pixels[k]=edge?0xff885525:panelTint(pixels[k],glass.opacity)
    }
   }
   ctx.putImageData(im,0,0);studio?.capture?.({W,H,depth,im,dpr,X,Y,scale,glass});
   if(studio){
    const keys=Array.from(parts.keys());
    pick=(x,y)=>keys[ids[Math.floor(y*dpr)*W+Math.floor(x*dpr)]-1];
   }
  }else for(const f of polys.sort((a,b)=>a.depth-b.depth)){
   ctx.beginPath();
   f.vs.forEach(([x,y])=>ctx.lineTo(w/2+panX+(x-(xh+xl)/2)*scale,h/2+panY+(y-(yh+yl)/2)*scale));
   ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle=f.edge?'#172f42':f.fill;ctx.lineWidth=.8;ctx.stroke();
  }
  if(studio){
   const route=studio.path();
   if(route.length>1){
    const pts=route.map(v=>{const [a,b,c]=turn(turn(v,0,0,-yaw),pitch,0,0);return [X(a),Y(-c)]});
    ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);
    ctx.lineWidth=5;ctx.strokeStyle='#ffffffdf';ctx.stroke();ctx.lineWidth=2.6;ctx.strokeStyle='#d93163';ctx.stroke();
    for(const [x,y] of pts){ctx.beginPath();ctx.arc(x,y,3.25,0,Math.PI*2);ctx.fillStyle='#e93367';ctx.fill()}
   }
  }
  if(fuel&&ctx.arc){
   const pts=master.paths[0].points.slice(0,18);
   for(let j=1;j<=5;j++){
    const a=(185-(35+hood)*j/5)*Math.PI/180;
    pts.push([(-8.24-4.605*Math.cos(a))*25.4,0,(14.96+4.605*Math.sin(a))*25.4]);
   }
   const theta=(60-hood)*Math.PI/180,last=pts[22];
   pts.push([last[0]-7*25.4*Math.cos(theta),0,last[2]+7*25.4*Math.sin(theta)]);
   const v=Number($('#fuel-station').value)/10,i=Math.min(pts.length-2,Math.floor(v)),t=v-i,[x,_,z]=pts[i].map((q,k)=>q+(pts[i+1][k]-q)*t);
   ctx.beginPath();for(const [a,b,c] of pts)ctx.lineTo(X(a),Y(-c));ctx.lineWidth=2;ctx.strokeStyle='#ae385a';ctx.stroke();
   ctx.beginPath();ctx.arc(X(x),Y(-z),75.057*scale,0,2*Math.PI);ctx.fillStyle='#f8c82866';ctx.strokeStyle='#956c00';ctx.fill();ctx.stroke();
   $('#fuel-readout').textContent='Ø 5.91 in · '+(x/25.4).toFixed(2)+' X, '+(z/25.4).toFixed(2)+' Z · proposed path';
  }
 }
 if(studio)return {paint,pick:(x,y)=>pick?.(x,y)};
 function fit(){zoom.value=100;panX=panY=0;paint();}
 function zoomAt(value,x=0,y=0){
  const old=+zoom.value;zoom.value=Math.max(15,Math.min(900,Math.round(value)));
  const k=zoom.value/old;panX=x+(panX-x)*k;panY=y+(panY-y)*k;paint();
 }
 canvas.onwheel=e=>{
  e.preventDefault();const r=canvas.getBoundingClientRect();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.height:1);
  zoomAt(zoom.value*Math.exp(-Math.max(-350,Math.min(350,delta))*(e.ctrlKey?.007:.00155)),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
 };
 canvas.onauxclick=canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(e.button>2)return;e.preventDefault();canvas.focus({preventScroll:true});
  drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.ctrlKey||e.button!==0,id:e.pointerId,button:e.button,moved:false};
  canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<3)return;
  drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;
  if(drag.pan){panX+=dx;panY+=dy;}
  else{if(fuel)resetStudy();yaw+=dx/180;pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+dy/180));}
  paint();
 };
 canvas.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const open=!drag.moved&&drag.button===0&&!drag.pan&&!canvas.closest('dialog');
  drag=null;if(open)expandCAD();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
 canvas.ondblclick=fit;
 canvas.onkeydown=e=>{
  switch(e.key.toLowerCase()){
   case 'f':fit();break;
   case '+':case '=':zoomAt(zoom.value*1.2);break;
   case '-':zoomAt(zoom.value/1.2);break;
   case 'enter':expandCAD();break;
   default:return;
  }e.preventDefault();
 };
 function resetStudy(){
  hood=0;stroke=null;fuel=false;
  if(master.stroke){$('#fuel-controls').hidden=true;$('#fuel-readout').textContent='';$('#path-view').textContent='Fuel section';}
 }
 function indicate(t){if(master.stroke){$('#fold').value=t;$('#fold-angle').textContent=t+'°'+(master.wall_schedule_in?' · net '+Math.max(0,25.34-slideFace(master,t)).toFixed(1)+' in':'')}}
 if(master.stroke){
  if(master.hood_sweep){
   bindFlow(master,()=>hood,h=>{if(h!==hood)$('#hood-d').oninput({target:{value:h}})});
   $('#inspect-feed').onclick=()=>{
    resetStudy();deployed=true;indicate(0);$('#cad-state').value='';$('#pose-switch').textContent='Show stowed';
    const inp=$('#cad-layer');inp.value=inp.value==='primer-only'?'':'primer-only';$('#cut-view').checked=false;yaw=-.88;pitch=.43;fit();
   };
  }
  if(master.hood_sweep)$('#hood-d').oninput=e=>{
   hood=Number(e.target.value);
   if(!fuel){stroke=null;deployed=true;indicate(0);$('#cad-state').value='';$('#pose-switch').textContent='Show stowed'}
   paint();
  };
  $('#show-net').onchange=paint;
  $('#inspect-shot').onclick=()=>{
   if(fuel)resetStudy();
   const inp=$('#cad-layer');inp.value=inp.value==='score'?'':'score';$('#cut-view').checked=false;yaw=-.65;pitch=.39;fit();
  };
  $('#inspect-load').onclick=()=>{
   const select=$('#cad-state');select.value=select.value==='5'?'':'5';
   $('#cad-layer').value='';$('#cut-view').checked=false;$('#show-net').checked=true;
   yaw=.81;pitch=.38;select.onchange({target:select});
  };
  $('#fold').oninput=e=>{
   resetStudy();const t=Number(e.target.value);stroke=master.stroke[t/2];indicate(t);deployed=t!==108;$('#cad-state').value='';$('#pose-switch').textContent=deployed?'Show stowed':'Show working';paint();
  };
  $('#intake-only').onclick=()=>{
   fuel=false;$('#fuel-controls').hidden=true;$('#fuel-readout').textContent='';$('#path-view').textContent='Fuel section';$('#cut-view').checked=false;
   const inp=$('#cad-layer');inp.value=inp.value==='intake'?'':'intake';yaw=.61;pitch=.28;fit();
  };
  $('#path-view').onclick=()=>{
   if(fuel){resetStudy();yaw=-.65;pitch=.36;fit();return}
   stroke=null;deployed=true;indicate(0);$('#cad-state').value='';$('#pose-switch').textContent='Show stowed';$('#cad-layer').value='';$('#cut-view').checked=false;fuel=true;$('#fuel-controls').hidden=false;$('#path-view').textContent='Exit section';yaw=pitch=0;fit();
  };
  $('#fuel-station').oninput=paint;
 }
 $('#cad-state').onchange=e=>{resetStudy();hood=e.target.value==='3'?10:0;if(e.target.value==='5')$('#cad-layer').value='';indicate([108,0,0,0,0,0,54][e.target.value]||0);deployed=master.poses?.[e.target.value]?.base!=='stowed';$('#pose-switch').textContent=deployed?'Show stowed':'Show working';fit()};
 $('#pose-switch').onclick=e=>{resetStudy();$('#cad-state').value='';deployed=!deployed;indicate(deployed?0:108);if(!deployed)$('#cad-state').value=String(master.poses?.findIndex(x=>x.kind==='start')??'');e.currentTarget.textContent=deployed?'Show stowed':'Show working';fit()};
 $('#side-view').onclick=()=>{if(fuel)resetStudy();yaw=pitch=0;fit()};
 $('#top-view').onclick=()=>{if(fuel)resetStudy();yaw=0;pitch=Math.PI/2;fit()};
 $('#iso-view').onclick=()=>{if(fuel)resetStudy();yaw=-.65;pitch=.36;fit()};
 $('#fit-view').onclick=$('#cad-layer').onchange=$('#cut-view').onchange=()=>{if(fuel)resetStudy();fit()};zoom.oninput=paint;
 if(typeof ResizeObserver!=='undefined'){
  const watch=new ResizeObserver(()=>{if(canvas.isConnected)paint();else watch.disconnect()});watch.observe(canvas);
 }
 paint();
}

;
// One input, geometry transform and clock for both inspection views and Studio.
const inletDefaults={nip:73,pickrpm:2250,coverage:65,traction:60,burst:0,assist:1,compression:1,returnHome:0,control:1,trip:60,drop:3,wallSpeed:16,lift:108,slew:105,sweep:65,drag:45,seed:1833,clear:1,accel:2250,liftA:18};
function inletModel(m,q){
 const body=m.parts.find(p=>p.id==='pickup'),[x,,z]=body.work_center.map(v=>v/25.4),R=body.size[0]/50.8,D=5.91;
 const pivot=[12,9],L=Math.hypot(x-12,z-9),interference=q.nip/100,height=D+R-interference;
 const angle=Math.asin((height-9)/L)-Math.atan2(z-9,x-12);
 // Screen assumed coupling from the contact chord relative to the reference setting.
 const chord=h=>Math.sqrt(Math.max(0,2*(D/2+R)*h-h*h));
 const grip=Math.min(1,chord(interference)/chord(.73)),drag=1/(1+Math.max(0,interference-.73)**2*2);
 const speed=2*Math.PI*R*.0254*q.pickrpm/60*q.traction/100*grip*drag;
 const lanes=Math.floor(body.size[1]/25.4/D);
 return {angle,interference,height,gap:height-R,x:12+Math.sqrt(L*L-(height-9)**2),R,D,speed,lanes,rate:lanes*speed/(D*.0254)*q.coverage/100,grip,drag};
}
function inletPose(b,i,weight=1){
 if(!weight||b.motion!=='arm'||Math.abs(i.angle)<1e-8)return b;
 const [x,y,z]=b.work_center||b.center,a=i.angle*weight,C=Math.cos(a),S=Math.sin(a),dx=x-304.8,dz=z-228.6;
 const center=[304.8+C*dx-S*dz,y,228.6+S*dx+C*dz],angles=[...(b.work_angles||b.angles)];
 angles[1]-=a*180/Math.PI;return {...b,center,work_center:center,angles,work_angles:angles}
}
function fuelAt(f,s,t){
 const a=t-s.at;
 if(a>s.life||a< -f.travel-1e-7)return;
 let x,y=s.y,z,shrink=0,tilt=0;
 if(a>=0){
  const u=Math.min(s.table.length-1.000001,a/s.dt),k=Math.floor(u);
  [x,z,y]=s.table[k].map((v,j)=>v+(s.table[k+1][j]-v)*(u-k));
 }else{
  const u=Math.max(0,a+f.travel);let k=0;
  while(k<f.times.length-2&&f.times[k+1]<u)k++;
  [x,z]=f.path[k].map((v,j)=>v+(f.path[k+1][j]-v)*(u-f.times[k])/(f.times[k+1]-f.times[k]));
  if(s.from){const w=Math.max(0,1-u/Math.min(.065,f.travel));x+=w*(s.from[0]-f.path[0][0]);z+=w*(s.from[2]-f.path[0][1]);y+=w*(s.from[1]-s.y)}
  const i=f.inlet;
  if(x>i.x-3.4&&z<4.2){
   const h=Math.max(0,Math.min(i.interference,Math.sqrt(Math.max(0,(i.R+2.955)**2-(x-i.x)**2))-(i.height-2.955)));
   z-=h/2;shrink=h/5.91;tilt=Math.PI/2
  }else if(x<0){
   const [dx,,dz]=f.pos('drum');shrink=Math.max(0,4.955-Math.hypot(x-dx,z-dz))/2.955;tilt=Math.atan2(z-dz,x-dx)
  }
 }
 return {x,y,z,shrink,tilt}
}
function panelTint(pixel,alpha){
 if(!(pixel>>>24))return (Math.round(255*alpha)<<24)|0xcdba76;
 const mix=(c,t)=>Math.round((1-alpha)*((pixel>>>c)&255)+alpha*t);
 return (255<<24)|(mix(16,205)<<16)|(mix(8,186)<<8)|mix(0,118)
}
function drawStream(master,canvas){
 const ctx=canvas.getContext('2d'),zoom={value:100},controls={},stub={...master,poses:[],hood_sweep:null,payload:null};
 let background=null,signature,camera,layer,drag,f,t,mode='Robot',cut=false,net=true,scene,dirty=true;
 const find=k=>k==='#cad-view'?canvas:k==='#cad-zoom'?zoom:controls[k]??={value:'',checked:false};
 function reset(){
  camera={yaw:mode==='Field'?-.24:mode==='Intake'?-.18:-.61,pitch:mode==='Field'?.24:mode==='Intake'?.11:.33,panX:0,panY:0,hood:0,stroke:null,deployed:true};
  zoom.value=mode==='Intake'?104:100;dirty=true
 }
 reset();
 const view=mountCAD(stub,{find,background:()=>background,view:()=>camera,visible:b=>true,highlight:b=>false,path:()=>[],capture:s=>scene=s,extent:(xx,yy)=>{
  const {yaw,pitch}=camera,C=Math.cos(yaw),S=Math.sin(yaw),A=Math.cos(pitch),B=Math.sin(pitch);
  const center=mode==='Field'?[f.nominal.hub*.5,Math.max(93,f.nominal.top)*.5]:mode==='Intake'?[13,15]:[3.5,15];
  const [x,z]=center,u=x*C,v=x*S*B-z*A;
  const w=mode==='Field'?Math.abs(x)+37:mode==='Intake'?14:29,h=mode==='Field'?z+17:mode==='Intake'?18:21;
  xx.splice(0,xx.length,(u-w)*25.4,(u+w)*25.4);yy.splice(0,yy.length,(v-h)*25.4,(v+h)*25.4)
 }});
 function draw(plan,time){
  if(f!==plan){dirty=true;f=plan}
  t=time;
  if(!canvas.clientWidth||!f)return;
  const state=crowdState(f,t),level=Math.floor(state.free*24)/24;
  const mark=state.angle.toFixed(2)+':'+level+':'+state.front.toFixed(3);
  if(f.q.burst&&stub.key!==mark){stub.key=mark;dirty=true}
  if(dirty||layer!==canvas.clientWidth+'x'+canvas.clientHeight){
   layer=canvas.clientWidth+'x'+canvas.clientHeight;
   find('#cut-view').checked=cut;find('#show-net').checked=net;
   stub.parts=master.parts.map(b=>{
    const p=master.hood_sweep[f.q.hood][b.id]||(f.q.burst?crowdPose(master,state.step,level,b.id,state.front,b,state.angle):null);
    return p?{...b,work_center:p.center,work_angles:p.angles}:inletPose(b,f.inlet)
   });
   if(mode==='Field'){
    const hub=f.nominal.hub;
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3;
     for(const [rad,w,h,z,color] of [[20.85,2,2,72,'#cf394c'],[22,1,1,48,'#cc4351'],[23.4,1.3,70,36,'#7993a1'],[22,2,3,2,'#345064']]){
      const post=h===70,b=a+(post?Math.PI/6:0);
      stub.parts.push({id:'hub'+i+z,shape:'box',role:'structure',size:[w*25.4,(post?1.3:2*rad/Math.sqrt(3))*25.4,h*25.4],center:[(hub+Math.cos(b)*rad)*25.4,Math.sin(b)*rad*25.4,z*25.4],angles:[0,0,b*180/Math.PI],color})
     }
    }
   }
   if(f.q.burst){
    const stamp=JSON.stringify([layer,camera,zoom.value,cut,net,mode,f.q.hood,f.q.gap,f.nominal.top,devicePixelRatio]);
    const moving=b=>Object.hasOwn(master.stroke[0],b.id);
    const dynamic=stub.parts.filter(moving);
    if(stamp!==signature){
     signature=stamp;background=null;stub.parts=stub.parts.filter(b=>!moving(b));view.paint();
     background={pixels:new Uint32Array(scene.im.data.buffer).slice(),depth:scene.depth};
    }
    stub.parts=dynamic;
   }else{background=null;signature=null}
   view.paint();dirty=false;
  }
  if(!scene)return;
  const {W,H,depth,im,X,Y,dpr,scale}=scene,px=new Uint32Array(im.data.buffer);
  if(!scene.base)scene.base=px.slice();else px.set(scene.base);
  const {yaw,pitch}=camera,C=Math.cos(yaw),S=Math.sin(yaw),A=Math.cos(pitch),B=Math.sin(pitch);
  const list=[];
  for(const s of f.shots){const p=fuelAt(f,s,t);if(p)list.push(p)}
  if(f.q.burst)list.push(...storeFuel(master,f,t,state));
  for(const p of list){
   const v=p.y*C-p.x*S;
   p.u=X((p.x*C+p.y*S)*25.4)*dpr;p.v=Y(-(p.z*A+v*B)*25.4)*dpr;p.depth=(p.z*B-v*A)*25.4;
  }
  // Ray/ellipsoid intersection in the same orthographic depth coordinates as the CAD mesh.
  const R=75.057*scale*dpr;
  for(const p of list.sort((a,b)=>a.depth-b.depth)){
   if(cut&&p.y<0)continue;
   const a=Math.cos(p.tilt),b=Math.sin(p.tilt),nx=C*a,ny=B*S*a-A*b,nz=A*S*a+B*b;
   const k=1/(1-p.shrink)**2-1,P=1+k*nz*nz;
   for(let y=Math.max(0,Math.floor(p.v-R));y<Math.min(H,p.v+R);y++){
    const dy=(y+.5-p.v)/R;
    for(let x=Math.max(0,Math.floor(p.u-R));x<Math.min(W,p.u+R);x++){
     const dx=(x+.5-p.u)/R,q=nx*dx+ny*dy,l=k*q*nz,r=l*l+P*(1-dx*dx-dy*dy-k*q*q);
     if(r<0)continue;
     const dz=(Math.sqrt(r)-l)/P,id=y*W+x;
     if(p.depth+dz*75.057<=depth[id])continue;
     const tint=Math.max(.38,Math.min(1,.64+.4*dz-.19*dx-.31*dy)),shine=Math.max(0,(tint-.95)*18);
     const ink=p.contact&&dz<.42?0xff005ced:(255<<24)|(Math.round(25*tint+110*shine)<<16)|(Math.round(213*tint+25*shine)<<8)|Math.round(255*tint);
     px[id]=scene.glass&&scene.glass.z[id]>p.depth+dz*75.057?panelTint(ink,scene.glass.opacity):ink
    }
   }
  }
  ctx.putImageData(im,0,0);
 }
 canvas.onwheel=e=>{e.preventDefault();zoom.value=Math.max(32,Math.min(450,zoom.value*Math.exp(-Math.sign(e.deltaY)*.13)));dirty=true;draw(f,t)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.shiftKey||e.button===2]};
 canvas.onpointermove=e=>{
  if(!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];drag[0]+=x;drag[1]+=y;
  if(drag[2]){camera.panX+=x;camera.panY+=y}else{camera.yaw+=x/145;camera.pitch=Math.min(1.55,Math.max(-1.55,camera.pitch+y/145))}
  if(!drag.req)drag.req=requestAnimationFrame(()=>{if(drag)drag.req=null;dirty=true;draw(f,t)})
 };
 canvas.onpointercancel=canvas.onpointerup=()=>drag=null;canvas.oncontextmenu=canvas.onauxclick=e=>e.preventDefault();
 canvas.ondblclick=()=>{reset();draw(f,t)};
 return {draw,set(k){if(k==='Net')net=!net;else if(k==='Section')cut=!cut;else{mode=k;reset()}dirty=true;draw(f,t);return {cut,net}}}
}
// Inches, seconds. Projected sphere contacts in the hopper, discrete service
// in the guided throat. Calibration parameters are adjustable hypotheses.
// Outboard cam follower, dimensions in inches. The return bands can lag the
// cam but may never pull the wall through it. On redeploy, limit the arm first.
const compressionModes=[
 {name:'No compression',short:'None',hint:'Floor only. The arm stays down and the wall stays open.'},
 {name:'Intake first',short:'Intake first',hint:'The arm presses from the start. The wall follows after 24° of lift for clearance.'},
 {name:'Hopper first',short:'Hopper first',hint:'The wall presses immediately with the arm down. This requires independent actuation and reopening before stow.'},
 {name:'Simultaneous',short:'Together',hint:'Alternate cam study. Both start together. The first 36° pull the wall in just 0.79 in to clear the nose.'},
 {name:'Intake only',short:'Arm only',hint:'The intake pushes immediately. Holding the wall open can strand fuel beyond the roller.'}
];
function compressionMode(q){return q.assist?(compressionModes[q.compression]?q.compression:1):0}
function usesArm(q){return [1,3,4].includes(compressionMode(q))}
function compressionOptions(q){
 return [1,2,3,4,0].map(k=>'<option value="'+k+'"'+(compressionMode(q)===k?' selected':'')+'>'+compressionModes[k].name+'</option>').join('')
}
const liftControlNames=['Steady push','Back off and retry','Timed pulse'];
function liftControlOptions(q){
 return [1,0,2].map(i=>'<option value="'+i+'"'+(i===q.control?' selected':'')+'>'+liftControlNames[i]+'</option>').join('')
}
function slideFace(m,angle){
 const i=Math.max(0,Math.min(53,Math.floor(angle/2))),p=k=>m.stroke[k].net_8.center[0]/25.4;
 return p(i)+(p(i+1)-p(i))*(angle/2-i)
}
const burstCache=new WeakMap();
function hopperRun(m,q,base,boostMax,cap,liftCap,record=true){
 let cache=burstCache.get(m);if(!cache)burstCache.set(m,cache=new Map());
 const mode=compressionMode(q);
 const key=JSON.stringify([mode,q.control,q.trip,q.drop,q.pickrpm,q.traction,q.wallSpeed,q.returnHome,q.floor,q.accel,q.sweep,q.drag,q.seed,q.assist,q.lift,q.slew,q.clear,base,boostMax,cap,liftCap,record]);
 if(cache.has(key))return cache.get(key);
 let seed=q.seed|0;
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const panel=m.parts.find(b=>b.id==='hopper_panel');
 const setback=panel?25.34-(panel.work_center[0]-panel.size[0]/2)/25.4:.09;
 const D=5.91,dt=1/120,fr=q.drag/100,grip=q.sweep/100;
 const balls=m.payload.centres_mm.map(([x,y,z],id)=>({id,x:x/25.4,y:y/25.4,z:z/25.4,vx:0,vy:0,vz:0,mu:.88+.24*random()}));
 // Let the pile push through the lower tunnel up to the first primer contact.
 const primer=m.parts.find(b=>b.id==='primer'),lip=m.parts.find(b=>b.id==='feed_lip');
 const primerX=primer.work_center[0]/25.4,primerZ=primer.work_center[2]/25.4;
 const nipR=primer.size[0]/50.8+D/2,lx=lip.work_center[0]/25.4,lz=lip.work_center[2]/25.4;
 // Effective lip clearance allows a provisional 0.32 in of local foam deflection.
 const lipR=lip.size[0]/50.8+D/2-.32,entryX=primerX+Math.sqrt(nipR**2-(10.9-primerZ)**2);
 const floorHeight=x=>11.8+.168*(Math.max(-1,Math.min(10,x))-4.6);
 const events=[],frames=[],locks=[0,0,0,0],armParts=['pickup','crash_beam','stripper_upper','stripper','kicker','apron'].map(id=>{
  const p=m.parts.find(b=>b.id===id),r=p.shape==='roller';
  return {roller:id==='pickup',dx:p.work_center[0]/25.4-12,dz:p.work_center[2]/25.4-9,
    rad:r?p.size[0]/50.8:0,w:r?0:p.size[0]/50.8,h:r?0:p.size[2]/50.8,tilt:-p.work_angles[1]*Math.PI/180}
 });
 // Rotate the actual roller centres and rectangular faces about the pickup pivot.
 function obstacles(a){
  const t=a*Math.PI/180,C=Math.cos(t),S=Math.sin(t);
  return armParts.map(o=>({roller:o.roller,x:12+C*o.dx-S*o.dz,z:9+S*o.dx+C*o.dz,C:Math.cos(t+o.tilt),S:Math.sin(t+o.tilt),r:o.rad+D/2,w:o.w,h:o.h}))
 }
 let front=25.34,angle=0,pressure=0,stall=0,relief=0,bridges=0,peak=0,credit=0,held=false,limited=false,last=0,gap=0,period=0,dragTime=0,peakLoad=0;
 const enabled=usesArm(q)&&q.lift>0,ratio=q.accel/q.floor;
 let stowTime=null,backoff=0,resistance=0,stuck=0;
 const goal=enabled?q.lift:0;
 const adaptive=enabled&&q.control===1,timed=enabled?q.control===2:mode===2;
 // Calibrate the effort threshold with measured pivot current and encoder
 // velocity. This virtual load estimate has no conversion to motor amps.
 let tripTicks=0,dropGoal=null,settle=0,rearm=0,recoverTo=0,velocity=0;
 const retries=[];
 const request=(a,b)=>Math.sign(b-a)*Math.min(q.slew,Math.abs(b-a)*32);
 const moveTo=(a,b,scale=1)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),Math.abs(request(a,b))*dt*scale);
 const atLimit=.7+grip*1.9; // accumulated contact displacement, inches per step, not force

 const target=a=>mode===2?13.34:mode===4?25.34:
  mode===3&&a<36?25.34-.79*a/36:slideFace(m,a);
 const belt=Math.PI*1.25*q.floor/60*.62;
 const rollerSpeed=2*Math.PI*q.pickrpm/60*q.traction/100;
 const ticks=12/dt;
 const sample=()=>balls.map(b=>[b.x,b.y,b.z,b.id,+!!b.contact]);
 let pos=sample();
 for(let k=0;k<Math.max(1,ticks)&&balls.length;k++){
  const t=(k+1)*dt,roll=random(),slip=random(),prev=angle;
  // Command the full stroke from the first step. Load and obstruction
  // can slow the drive, pause it, or trigger a short unload and retry.
  const old=front;
  const wanted=goal>angle+1e-6||target(angle)<front-1e-6;
  const loadRatio=resistance/atLimit;
  const effort=Math.max(0,1-loadRatio)/(1+pressure*.65);
  const liftLoad=Math.min(1,1-effort);
  const slow=velocity>=0&&velocity<.65*request(angle,goal);
  const pushingHard=angle<goal-.2&&liftLoad>=q.trip/100&&slow;
  if(adaptive&&dropGoal==null&&t>=rearm){
   tripTicks=pushingHard?tripTicks+1:0;
   if(tripTicks>=7&&angle>.25){
    recoverTo=angle;dropGoal=Math.max(0,angle-q.drop);settle=0;tripTicks=0;
    retries.push({time:k*dt,angle,low:dropGoal,load:liftLoad})
   }
  }
  if(timed&&(enabled||q.clear)&&((t-last>.4&&t>=relief&&t>=backoff+.24)||(stuck>.12&&t>=backoff+.24))){
   backoff=t+.115;stuck=0
  }
  const peeling=timed&&(enabled||q.clear)&&(t<backoff||t<stall),blocked=!adaptive&&(t<stall||t<relief);
  const dropping=dropGoal!=null,holding=dropping&&settle>0;
  const commanded=dropping?dropGoal:goal;
  const retrying=adaptive&&!dropping&&angle<recoverTo;
  if(dropping){
   angle=moveTo(angle,dropGoal);
   if(angle-dropGoal<.12)angle=dropGoal;
  }else if(peeling&&enabled)angle=Math.max(0,angle-dt*65);
  else if(!blocked&&enabled){
   angle=adaptive?moveTo(angle,goal,effort):Math.min(goal,angle+dt*q.slew*effort);
   if(adaptive&&goal-angle<.08&&effort>0)angle=goal
  }
  if(wanted&&effort<.08&&!peeling&&!dropping){held=true;stuck+=dt}else stuck=0;
  // Bound the slide speed and let a pile resist the elastic return.
  const desired=target(angle),limit=old+22*dt;
  if(desired>limit){
   let a=angle,b=prev;
   for(let i=0;i<12;i++){const mid=(a+b)/2;if(target(mid)>limit)a=mid;else b=mid}
   angle=b
  }
  // Let the follower catch up if the nose is running away from the panel.
  const takeup=peeling&&mode===2?Math.min(25.34,old+dt*12):old-dt*q.wallSpeed*(blocked||peeling||dropping?0:effort);
  if(angle>prev&&takeup>desired+1.25){
   let a=prev,b=angle;
   for(let i=0;i<10;i++){const mid=(a+b)/2;if(takeup>target(mid)+1.25)b=mid;else a=mid}
   angle=a;held=true
  }
  front=Math.max(target(angle),takeup);
  if(angle<prev)front=Math.max(front,old,adaptive?0:Math.min(limit,target(Math.max(0,angle-3))));
  if(dropping&&Math.abs(angle-dropGoal)<1e-6&&++settle>=6){
   dropGoal=null;rearm=t+.09;
  }
  velocity=(angle-prev)/dt;
  const pushing=angle>prev,obs=obstacles(angle),bridged=t<stall;
  const following=front<old-1e-6,opening=front>old+1e-6;
  let load=0,pinch=0,pressing=0,contacts=0,throat=0,ready=0,roof=21.85;
  for(const b of balls){
   b.ox=b.x;b.oy=b.y;b.oz=b.z;
   const h=floorHeight(b.x);
   const contact=b.z<h+.43,active=b.x<13.25;
   if(contact){
    let v=active?belt*(b.x<5.1?ratio:1)*b.mu:13*(1-.65*fr);
    if(bridged&&b.x<11&&b.x>=5.1)v=q.clear? -6:0;
    b.vx+=(-v-b.vx)*(active?.39:.11);
    b.vy*=.85;
   }
   b.contact=false;b.driven=false;
   b.vz-=386.09*dt;b.x+=dt*b.vx;b.y+=dt*b.vy;b.z+=dt*b.vz
  }
  // The moving boundaries displace the first layer, then sphere contacts
  // transfer that displacement across the pile to the powered floor.
  for(let pass=0;pass<5;pass++){
   for(let i=0;i<balls.length;i++){
    const a=balls[i];
    for(let j=i+1;j<balls.length;j++){
     const b=balls[j],x=b.x-a.x;if(Math.abs(x)>D)continue;
     const y=b.y-a.y,z=b.z-a.z,l=x*x+y*y+z*z;
     if(l>=D*D||l<1e-10)continue;
     const distance=Math.sqrt(l);
     if(pass===4)pinch=Math.max(pinch,D-distance);
     const f=(D/distance-1)*.435;
     a.x-=x*f;a.y-=y*f;a.z-=z*f;b.x+=x*f;b.y+=y*f;b.z+=z*f
    }
   }
   for(const b of balls){
    if(b.x>7)for(const o of obs){
     let x=b.x-o.x,z=b.z-o.z;
     if(o.w){
      const u=Math.max(-o.w,Math.min(o.w,x*o.C+z*o.S)),v=Math.max(-o.h,Math.min(o.h,z*o.C-x*o.S));
      x-=u*o.C-v*o.S;z-=u*o.S+v*o.C
     }
     const r2=x*x+z*z;
     if(r2>=o.r*o.r||r2<1e-10)continue;
     const d=Math.sqrt(r2),over=o.r-d,nx=x/d,nz=z/d;
     // Relative inward travel of a rotating surface at the contact point.
     const omega=(angle-prev)*Math.PI/180;
     const advance=Math.max(0,omega*((b.x-12)*nz-(b.z-9)*nx));
     if(!pass&&over>.001)load+=over;
     if(over>.001&&advance>0){
      b.contact=true;
      // Only the inward component supplies additional horizontal motion.
      pressing+=Math.max(0,-nx)*Math.min(over,advance)
     }
     // The powered pickup surface carries a ball over the top toward -X.
     // Coulomb-like slip cap tied to the contact correction, no remote pull.
     if(o.roller&&!b.driven&&nz>0){
      const slip=rollerSpeed-(-nz*b.vx+nx*b.vz);
      const rollStep=Math.max(0,Math.min(slip*dt,.9*over));
      b.x-=nz*rollStep;b.z+=nx*rollStep;b.driven=true
     }
     b.x+=over*nx;b.z+=over*nz
    }
    const hem=front-D/2-setback;
    if(b.x>hem){
     if(!pass)load+=b.x-hem;
     if(following){pressing+=Math.min(b.x-hem,old-front);b.contact=true}
    }
    // The divider blocks the upper layers. Low balls roll under its
    // rounded lip and onto the rear bank before they can touch the primer.
    if(b.x<lx+lipR){
     const dz=b.z-lz,dx=b.x-lx;
     if(dz>=0)b.x=lx+lipR;
     else if(dx>0&&dx*dx+dz*dz<lipR*lipR){
      const r=lipR/Math.hypot(dx,dz);
      b.x=lx+dx*r;b.z=lz+dz*r
     }else if(dx<=0)b.z=Math.min(b.z,lz-lipR)
    }
    b.x=Math.min(hem,Math.max(entryX,b.x));b.y=Math.max(-10.92,Math.min(10.92,b.y));
    b.z=Math.min(26.86,Math.max(b.z,floorHeight(b.x)));
   }
  }
  let candidate,slot,best=1e6;
  for(const b of balls){
   if(b.contact)contacts++;
   b.vx=Math.max(-belt*1.4,Math.min(32,(b.x-b.ox)/dt*.86));
   b.vy=Math.max(-30,Math.min(30,(b.y-b.oy)/dt*.83));
   b.vz=Math.max(-95,Math.min(35,(b.z-b.oz)/dt*.91));
   roof=Math.max(roof,b.z+2.97);
   if(b.x<8&&b.z<16.5)throat++;
   if(Math.hypot(b.x-primerX,b.z-primerZ)>nipR+.04)continue;
   ready++;
   for(let j=0;j<4;j++){
    const dy=Math.abs(b.y-(j-1.5)*6.03);
    const cost=dy+1.3*(b.x-entryX)+b.z;
    if(dy<3.45&&t>=locks[j]-1e-9&&cost<best){candidate=b;slot=j;best=cost}
   }
  }
  const density=Math.min(1,throat/8);
  resistance+=(load+Math.max(0,pinch-.32)*3.8-resistance)*.28;
  const squeeze=Math.min(1.45,pressing*1.8+resistance*.24);
  pressure+=(squeeze-pressure)*(squeeze>pressure?.3:.085);
  peakLoad=Math.max(pressure,peakLoad);
  // Seeded arch hazard rises under impact and with a crowded single-layer opening.
  // Relax the lift and unload the first bank while the rear continues to spin.
  const risk=fr*density*(.20+pressure*2.6+Math.max(0,1-ratio)*3);
  if(t>=relief&&ready>=1&&throat>=5&&roll<dt*risk){
   stall=t+(.085+.18*fr+.12*slip)*(q.clear?.72:1.5);
   relief=stall+.11;bridges++
  }
  const jam=t<stall;if(jam)dragTime+=dt;
  const c=pushing||angle<prev||adaptive&&angle<goal&&!holding?liftCap:cap;
  const supply=Math.min(boostMax,base);
  const service=Math.min(c,supply);
  if(supply>c)limited=true;
  // One admission credit at most. No banked service after a blockage.
  credit=jam?0:Math.min(1+service*dt,credit+service*dt);
  if(!jam&&candidate&&credit>=1&&service>0&&t-last>=1/c-1e-9){
   credit=Math.min(credit-1,service*dt);locks[slot]=t+4/Math.max(.01,Math.min(c,boostMax));
   events.push({time:t,id:candidate.id,col:slot,from:[candidate.x,candidate.y,candidate.z]});
   gap=Math.max(gap,t-last);last=t;
   balls.splice(balls.indexOf(candidate),1)
  }
  period=ticks?t:0;
  if(record){
   const e={angle,commanded,velocity,liftLoad,attempt:retries.length,dropping,holding,retrying,pushing,jam,ready,throat,pressure,contacts,pressing,resistance,effort:wanted?effort:0,
    phase:holding?'Settling fuel':dropping?'Backing off':retrying?'Retrying lift':jam?'Bridge':adaptive&&angle===goal&&goal===108&&front<=13.340001?'Stowed':peeling?'Relieving':blocked?'Waiting for throat':wanted&&effort<.08?'Load hold':contacts?'Pushing fuel':wanted?'Advancing':mode?'Holding':'Floor only',cap:jam?0:service,front,following,opening,free:1-Math.min(1,(roof-21.85)/8.01),pos};
   frames.push(e);pos=sample();
  }
 }
 // Empty return is an optional motion study. Never include it in feed BPS.
 if(record&&!balls.length&&frames.length){
  const final=frames.at(-1);
  for(let i=1;i<=120*12;i++){
   const old=front,prev=angle;
   let phase='Settling';
   if(q.returnHome){
    // Before raising the arm, rejoin the clearance-checked cam path.
    const safe=slideFace(m,angle);
    if(front<safe-1e-7){
     front=Math.min(safe,front+22*dt);phase='Reopen for clearance'
    }else{
     angle=Math.min(108,angle+dt*q.slew);
     front=Math.max(slideFace(m,angle),front-dt*q.wallSpeed);
     phase=angle<108?'Fold to stow':'Close hopper';
     if(angle===108&&front<=13.340001){
      phase='Stowed';stowTime??=period+i*dt
     }
    }
   }else{
    if(adaptive&&angle<goal){
     angle=moveTo(angle,goal);
     if(goal-angle<.08)angle=goal;
     phase='Finishing lift'
    }
    front=Math.max(target(angle),front-q.wallSpeed*dt);
    if(angle===108&&front<=13.340001)phase='Stowed'
   }
   const free=Math.min(1,final.free+i*dt*2.5);
   frames.push({...final,angle,front,phase,commanded:q.returnHome?108:goal,velocity:(angle-prev)/dt,liftLoad:0,dropping:false,holding:false,retrying:false,contacts:0,pressing:0,effort:0,resistance:0,throat:0,following:front<old,opening:front>old,pushing:angle>prev,ready:0,jam:false,cap:0,pressure:0,free,pos:[]});
   if(free===1&&(q.returnHome?stowTime!==null:(!adaptive||angle===goal)&&Math.abs(front-target(angle))<1e-6))break
  }
 }
 const when=events.map(e=>e.time),rate=period?events.length/period:0;
 const at=t=>frames[Math.max(0,Math.min(frames.length-1,Math.floor(t/dt)))]||{rate:0,angle:0,pressure:0,free:0};
 const atStop=adaptive?frames.findIndex(a=>a.angle===goal):-1;
 const reached=atStop<0?null:(atStop+1)*dt;
 const result={at,frames,retries,reached,entryX,stowTime,period,when,events,rate,peak,held,limited,bridges,gap,dragTime,peakLoad,dt};
 if(cache.size>=24)cache.delete(cache.keys().next().value);
 cache.set(key,result);return result
}
function crowdState(f,t){
 const a=f.schedule.at(t),count=f.shots.filter(s=>s.at-f.travel<=t+1e-8).length;
 const angle=f.q.burst?a.angle:0;
 return {step:Math.round(angle/2),angle,front:a.front??25.34,free:Math.max(0,a.free),remaining:f.N-count,live:f.shots.filter(s=>s.at<=t&&s.at>t-.25).length*4}
}
function crowdPose(m,step,free,id,front,b,angle){
 const p=m.stroke[step][id];
 if(!p||front==null)return p;
 b??=m.parts.find(v=>v.id===id);
 if(b?.motion==='arm'&&angle!=null){
  const a=angle*Math.PI/180,dx=b.work_center[0]-304.8,dz=b.work_center[2]-228.6;
  return {center:[304.8+dx*Math.cos(a)-dz*Math.sin(a),b.work_center[1],228.6+dx*Math.sin(a)+dz*Math.cos(a)],angles:[0,b.work_angles[1]-angle,0]}
 }
 if(b?.slide==null)return p;
 const center=p.center.slice();
 center[0]+=b.slide*(front*25.4-m.stroke[step].net_8.center[0]);
 if(b.motion==='net')center[2]+=(1-free)*(m.poses[5].moves[id].center[2]-m.stroke[0][id].center[2]);
 return {...p,center}
}
function storeFuel(m,f,t,state){
 const h=f.schedule,s=h.at(t),next=h.at(t+h.dt),u=t/h.dt%1,stored=[];
 if(!state.remaining)return stored;
 const gone=new Set(h.events.filter(e=>e.time<=t+1e-8).map(e=>e.id)),targets=new Map(next.pos.map(p=>[p[3],p]));
 for(const a of s.pos){
  if(gone.has(a[3]))continue;
  const b=targets.get(a[3])||a;
  stored.push({contact:!!b[4],x:a[0]+u*(b[0]-a[0]),y:a[1]+u*(b[1]-a[1]),z:a[2]+u*(b[2]-a[2]),shrink:0,tilt:0})
 }
 return stored
}
function feedTrace(canvas,f,t){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const c=canvas.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,2);
 canvas.width=w*dpr;canvas.height=h*dpr;c.scale(dpr,dpr);
 const end=f.end,top=Math.max(5,f.schedule.peak,f.burstRate)*1.1;
 const X=v=>10+(w-20)*v/end,Y=r=>h-7-(h-11)*r/top;
 const base=f.q.burst?f.burstRate:f.rate;
 c.fillStyle='#f8c9c4';
 f.schedule.frames.forEach((a,i)=>{if(a.jam)c.fillRect(X(i*f.schedule.dt),0,(w-20)*f.schedule.dt/end+.5,h-5)});
 for(const r of f.schedule.retries||[]){
  const x=X(r.time);c.fillStyle='#9d4f09';c.beginPath();
  c.moveTo(x-4,0);c.lineTo(x+4,0);c.lineTo(x,6);c.fill()
 }
 c.setLineDash([4,4]);c.strokeStyle='#89a0a9';c.beginPath();c.moveTo(X(0),Y(base));c.lineTo(X(end),Y(base));c.stroke();c.setLineDash([]);
 for(const s of f.shots){c.fillStyle='#308985';c.fillRect(X(s.at),h-5,1.4,4)}
 for(const isArm of (f.q.burst?[1,2,0]:[0])){
  c.strokeStyle=isArm===2?'#6954c4':isArm?'#c47115':'#04766c';c.lineWidth=1.7;c.beginPath();
  for(let i=0;i<=240;i++){
   const u=i*end/240;
   c.lineTo(X(u),isArm?h-7-(h-11)*(isArm===2?(25.34-f.schedule.at(u).front)/12:f.schedule.at(u).angle/108):Y(f.shots.filter(s=>s.at<=u&&s.at>u-.25).length*4))
  }
  c.stroke()
 }
 c.fillStyle='#163a48';c.fillRect(X(t)-1,1,2,h-3)
}
function saveFlowTrace(f){
 const lines=['time_s,fold_deg,wall_x_in,wall_retraction_in,contact_index,ready,bridge,service_cap_bps,unassisted_bps,fired_250ms_bps,in_hopper,admitted,launched,geometric_entries,seed,front_rpm,rear_rpm,primer_rpm,contacted_fuel,inward_displacement_in,load_index,compression,phase,arm_control,arm_target_deg,arm_deg_per_s,load_proxy_pct,retry_count,backing_off'];
 for(let i=0;i<=Math.ceil(f.end*120);i++){
  const t=i/120,st=crowdState(f,t),a=f.schedule.at(t),live=f.q.burst&&t<f.period;
  lines.push([t,st.angle,st.front,25.34-st.front,live?a.pressure:0,live?a.ready:0,+(live&&a.jam),live?a.cap:t<f.period?f.rate:0,f.q.burst?f.burstRate:f.rate,st.live,f.q.burst?st.remaining:0,f.N-st.remaining,f.shots.filter(s=>s.at<=t).length,f.shots.filter(s=>s.hit&&s.at+s.land<=t).length,f.q.seed,f.q.floor,f.q.accel,f.q.prime,live?a.contacts:0,live?a.pressing:0,live?a.resistance:0].map(x=>+x.toFixed(5)).concat(f.q.burst?compressionModes[compressionMode(f.q)].name:'Continuous',live?(a.phase||'Feeding'):st.remaining&&f.q.burst?'Incomplete':a.phase||'Complete',f.q.burst&&usesArm(f.q)?liftControlNames[f.q.control]:'Off',a.commanded?.toFixed(3)??'',a.velocity?.toFixed(3)??'',live&&usesArm(f.q)?(100*a.liftLoad).toFixed(2):'',a.attempt??0,+(live&&a.dropping)).join(','))
 }
 downloadBlob(lines.join('\r\n'),'BEAN-flow-trace.csv','text/csv')
}
async function compareFeed(m,f,button,out){
 const median=a=>a.sort((x,y)=>x-y)[4];
 const rows=[1,2,3,4,0].map(k=>[compressionModes[k].short,{compression:k,assist:+!!k}]);
 if(usesArm(f.q))for(const control of [1,0,2])if(f.q.control!==control)rows.push([['Steady','Retry','Timed'][control],{control}]);
 rows.push(['Old speeds',{floor:1450,accel:1450,prime:850}]);
 const sets=rows.map(()=>[]);
 button.disabled=true;
 for(let i=0;i<9;i++){
  if(!button.isConnected)return;
  button.textContent='Comparing '+(i+1)+' / 9';
  await new Promise(r=>setTimeout(r,10));
  for(let k=0;k<rows.length;k++){
   const run=flowPlan(m,{...f.q,...rows[k][1],seed:1+(f.q.seed-1+i)%9999});
   sets[k].push([run.rate,run.schedule.gap,run.shots.length,run.shots.filter(s=>s.hit&&s.at+s.land<=3).length,run.schedule.stowTime])
  }
 }
 if(!button.isConnected)return;
 const selected=rows.findIndex(([,v])=>v.compression===compressionMode(f.q));
 const wins=sets[selected].filter((r,i)=>r[0]>sets[4][i][0]).length;
 const body=rows.map(([name],i)=>{
  const rowsForMode=sets[i],value=k=>median(rowsForMode.map(r=>r[k]));
  const end=f.q.returnHome?(rowsForMode.some(r=>r[4]==null)?'—':value(4).toFixed(2)+' s'):value(3);
  return '<tr'+(i===selected?' class="chosen"':'')+'><td>'+name+'</td><td>'+value(0).toFixed(1)+'</td><td>'+value(1).toFixed(2)+' s</td><td>'+end+'</td></tr>'
 }).join('');
 out.innerHTML='<table><thead><tr><th>Median</th><th>BPS</th><th>Gap</th><th>'+(f.q.returnHome?'Stowed':'In 3 s')+'</th></tr></thead><tbody>'+body+'</tbody></table><small>'+(selected===4?'':rows[selected][0]+' beat no compression on '+wins+'/9 loads. ')+(f.q.returnHome?'Stowed is time from burst start. A dash means an incomplete run.':'In 3 s counts estimated entries.')+' Gap is the longest feed pause. Old speeds use the selected mode at 1450 / 1450 / 850 rpm. '+sets.flat().filter(a=>a[2]<f.N).length+' of 54 runs incomplete.</small>';
 button.disabled=false;button.textContent='Compare 9 matched loads'
}

;
// Independent, deterministic design reviews. This module is shared by the UI, worker and tests.
// No agent state or archive material is added to an independent manual pass.
const StudyModel=(()=>{
 const version=4;
 const round=x=>Math.round(x*1000)/1000;
 const presets={
  burst:{title:'Loaded burst',unit:'entries',goal:'Maximize the lowest mean number of entries within three seconds of the feed command.',test:'Bench-test all 56 pieces. Compare the last twelve, primer recovery and any stranded pieces against the floor-only control.'},
  fit:{title:'Motion envelope',unit:'in',goal:'Check the entire modeled deployment against height, extension and packaging allowances.',test:'Verify the tightest sampled station in CAD, then measure travel under load. Check out-of-plane motion and flexible components separately.'}
 };
 function kind(c){
  if(c.detail&&c.revision==='F'&&!c.parts.length&&!c.omit.length&&!Object.keys(c.delta).length&&c.q.burst)return 'burst';
  return 'fit'
 }
 const defaults=()=>({height:48,reach:18,tolerance:.25,depth:1,window:3});
 // Planning limits follow the Studio concept through undo, imports and forks.
 function settingsFor(c){
  const v=defaults();
  for(const k of ['tolerance','depth','window']){
   const n=c.studySettings?.[k];
   if(n==null)continue;
   try{validate({...v,[k]:n});v[k]=n}catch{}
  }
  v.height=c.checkLimits?.[0]??v.height;
  v.reach=c.checkLimits?.[1]??v.reach;
  return validate(v)
 }
 function setInputs(c,v){
  validate(v);
  const {height,reach,tolerance,depth,window}=v;
  c.checkLimits=[height,reach];c.studySettings={tolerance,depth,window}
 }
 function validate(v){
  const bounds={height:[0,500],reach:[0,500],tolerance:[0,5],depth:[1,3],window:[1,12]};
  for(const [k,[a,b]] of Object.entries(bounds))if(!Number.isFinite(v[k])||v[k]<a||v[k]>b)throw Error('Check '+k+' · enter a value from '+a+' to '+b+'.');
  if(!Number.isInteger(v.depth)||Math.abs(v.window*10-Math.round(v.window*10))>1e-6)throw Error('Choose a study depth and enter time to one decimal place.');
  return v
 }
 function motion(c,settings){
  const {stations,pairs,peak}=Studio.sweep(c);
  const far=s=>Math.max(s.front,s.rear,s.left,s.right);
  const worst=stations.reduce((a,b)=>far(a)>=far(b)?a:b);
  const high=peak.height,low=peak.floor;
  const samples=stations.map(s=>({pct:round(s.pct),height:round(s.height),floor:round(s.floor),reach:round(far(s)),front:round(s.front),rear:round(s.rear),left:round(s.left),right:round(s.right),collisions:s.collisions}));
  if(samples.length!==55||samples.some(s=>Object.values(s).some(v=>!Number.isFinite(v))))throw Error('Invalid motion sample.');
  const at=s=>round(s.pct);
  const checks=[
   {label:'Maximum height',value:round(high.height),limit:settings.height,pct:at(high),margin:round(settings.height-high.height)},
   {label:'Extension beyond frame',value:round(far(worst)),limit:settings.reach,pct:at(worst),margin:round(settings.reach-far(worst))},
   {label:'Lowest point',value:round(low.floor),limit:0,pct:at(low),margin:round(low.floor)}
  ];
  const tests=[0,1,2].map(n=>{
   const pad=n*settings.tolerance;
   const h=settings.height-high.height-pad,r=settings.reach-far(worst)-pad;
   return {pad:round(pad),height:round(h),reach:round(r),margin:round(Math.min(h,r)),exceeds:stations.filter(s=>s.height+pad>settings.height+1e-6||far(s)+pad>settings.reach+1e-6).length}
  });
  return {samples,checks,tests,pairs:pairs.length,transient:pairs.filter(r=>!r.overview).length,hold:checks.some(c=>c.margin<0),parts:Studio.source(c).parts.length}
 }
 function evidence(c){
  const action=kind(c)==='burst'?'Feed a full width drum through a roller floor and primer without bridging':c.name+' '+(c.reason||'')+' '+(c.risk||'');
  const r=Evidence.rank({outcome:action}),pins=(c.pins||[]).map(k=>/^.+#\d+$/.test(k)?'review:'+k.split('#')[0]+':mechanism:'+(+k.split('#')[1]+1):k+':construction');
  const selected=pins.map(id=>Evidence.summary(id)).filter(Boolean).map(x=>({...x,why:'Pinned to concept'}));
  const items=[...selected,...r.picks].filter((x,i,a)=>a.findIndex(p=>p.id===x.id)===i).slice(0,12);
  return {action,items:items.map(({id,title,robot,why})=>({id,title,robot,why})),guidance:r.guidance.slice(0,3).map(id=>Evidence.rules.find(x=>x.id===id)).filter(Boolean),tests:r.tests}
 }
 function casesFor(c,v){
  validate(v);
  switch(kind(c)){
   case 'burst':{
    const active=compressionMode(c.q);
    return [active,...[0,1,2,3,4].filter(i=>i!==active)].map(i=>({name:compressionModes[i].name,index:i}))
   }
   case 'fit':return [0,1,2].map(i=>({name:i?'+'+round(v.tolerance*i)+' in allowance':'Nominal'}))
  }
 }
 // Re-score the same outcomes. No interpolation, extra random draws, or changes to the saved decision.
 function sensitivity(type,rows,v){
  if(type==='fit')return null;
  const start=1,step=.1,original=v.window;
  const data=Array.from({length:111},(_,i)=>{
   const x=round(start+step*i);
   const scores=rows.map(r=>r.windows[i]);
   if(!scores.every(Number.isFinite))throw Error('Missing sensitivity estimate.');
   const high=Math.max(...scores);
   const leaders=scores.flatMap((n,j)=>Math.abs(n-high)<1e-8?[j]:[]);
   return {x,scores:scores.map(round),leaders}
  });
  const center=Math.round((original-start)/step);
  let low=center,high=center;
  const same=i=>data[i]?.leaders.join()===data[center].leaders.join();
  while(same(low-1))low--;
  while(same(high+1))high++;
  return {label:'Entry window',suffix:' s',unit:presets[type].unit,center,low,high,data}
 }
 function method(type,v){
  if(type==='burst')return `${[0,3,8,20][v.depth]} shared seeds per condition. Rank by the lowest mean entry count within ${v.window} s. Uneven feed drops fill by 12 points and reduces push to 60%. High load adds 30 A and removes five coupling points. Inputs stay within model bounds.`;
  return 'Test the model at 55 stations with nominal, single and double allowances. The score is the smaller height or reach margin. Negative values exceed the planning envelope.'
 }
 function signature(c,v){
  // Older settings also stored unrelated simulation inputs on every study.
  const {height,reach,tolerance,depth,window}=v;
  return JSON.stringify([version,c,{height,reach,tolerance,depth,window}])
 }
 function target(c,v){return kind(c)==='burst'?presets.burst.goal.replace('three seconds',v.window+' s'):presets[kind(c)].goal}
 function conclude(type,rows,geometry,open=0){
  if(!rows.length||!rows.every(x=>Number.isFinite(x.score)))throw Error('Study did not produce finite results.');
  const ranked=rows.slice().sort((a,b)=>b.score-a.score);
  const top=ranked[0],gap=round(top.score-rows[0].score);
  const hold=!!(geometry.hold||open||(type==='fit'&&rows.at(-1).score<0));
  const assessment=type==='fit'?(rows.at(-1).score<0?'Inspect the tightest pose before adding tolerance.':'The height and reach allowances fit at all sampled poses.'):
   (type==='burst'&&top.score===0?'No variant scored in the worst condition. Inspect the firing window and wheel speed.':
   (ranked[1]&&round(top.score-ranked[1].score)===0?'The leading cases tie at the displayed precision. Test the simpler design first.':
   top.name+' leads at '+top.score.toFixed(2)+' '+presets[type].unit+'. '+(gap>0?'The modeled gain over the baseline is '+gap.toFixed(2)+' '+presets[type].unit+'.':'Keep the current baseline for the next trial.')));
  const next=hold?'Resolve '+[geometry.hold?'the motion envelope':type==='fit'&&rows.at(-1).score<0?'the requested allowance':null,open?open+' open blocker'+(open===1?'':'s'):null].filter(Boolean).join(' and ')+' before release. ':'';
  return {winner:top.name,gap,hold,assessment:next+assessment}
 }
 return {version,kind,method,settingsFor,setInputs,sensitivity,defaults,validate,presets,casesFor,signature,target,conclude,motion,evidence}
})();

;
// Run the very same solvers as Studio off the UI thread.
function runStudy({type,cases,settings:v,assembly,q,motion},progress=()=>{}){
 StudyModel.validate(v);
 const rows=[],observations=[];
 const mean=(a,k)=>a.reduce((n,x)=>n+x[k],0)/a.length;
 const n=[0,3,8,20][v.depth];
 if(!['burst','fit'].includes(type)||!Array.isArray(cases)||!cases.length||cases.length>5)throw Error('Invalid study cases.');
 for(const [i,c] of cases.entries()){
  const report=(a,b)=>progress({i,caseName:c.name,complete:a,total:b,percent:Math.round((i+a/b)/cases.length*100)});
  if(type==='burst'){
   const tests=[
    ['Nominal',{}],['Uneven feed',{fill:Math.max(20,q.fill-12),sweep:Math.round(.6*q.sweep)}],
    ['High load',{other:Math.min(190,q.other+30),coupling:Math.max(65,q.coupling-5)}]
   ];
   const groups=[],windows=Array.from({length:111},(_,i)=>(10+i)/10);
   const worst=windows.map(()=>Infinity);
   for(const [condition,override] of tests){
    const logs=[],counts=windows.map(()=>0);
    for(let j=0;j<n;j++){
     const seed=(q.seed-1+j)%9999+1;
     const config={...q,...override,seed,compression:c.index,assist:+!!c.index};
     const f=flowPlan(assembly,config,false);
     const times=f.shots.filter(s=>s.hit).map(s=>s.at+s.land).sort((a,b)=>a-b);
     const entered=times.filter(t=>t<=v.window).length;
     let hits=0;
     for(const [k,end] of windows.entries()){
      while(hits<times.length&&times[hits]<=end)hits++;
      counts[k]+=hits
     }
     const r={case:c.name,condition,seed,entries:entered,bps:f.rate,unfed:f.N-f.shots.length,volts:f.V,fill:config.fill,sweep:config.sweep,ampsOther:config.other,coupling:config.coupling,rpm:f.rpm};
     if(!Number.isFinite(f.rate)||!Number.isFinite(f.V)||entered>f.N)throw Error('Invalid flow result.');
     logs.push(r);observations.push(r);report(groups.length*n+j+1,n*tests.length)
    }
    counts.forEach((sum,k)=>worst[k]=Math.min(worst[k],sum/n));
    groups.push({condition,entries:mean(logs,'entries'),bps:mean(logs,'bps'),unfed:mean(logs,'unfed')})
   }
   rows.push({...c,groups,windows:worst,count:n*tests.length,score:Math.min(...groups.map(x=>x.entries))})
  }else{
   const test=motion.tests[i];
   rows.push({...c,...test,score:test.margin,count:motion.samples.length});
   for(const s of motion.samples)observations.push({case:c.name,pct:s.pct,heightMargin:v.height-test.pad-s.height,reachMargin:v.reach-test.pad-s.reach});
   report(1,1)
  }
 }
 const sensitivity=StudyModel.sensitivity(type,rows,v);
 return {rows,observations,sensitivity,total:rows.reduce((s,x)=>s+x.count,0)}
}
self.onmessage=({data})=>{
 try{
  let last=-1;
  const done=runStudy(data,msg=>{if(msg.percent!==last){last=msg.percent;self.postMessage({progress:msg})}});
  self.postMessage({done})
 }catch(e){self.postMessage({error:e.message||'Study failed.'})}
};
