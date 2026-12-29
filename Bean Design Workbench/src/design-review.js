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
