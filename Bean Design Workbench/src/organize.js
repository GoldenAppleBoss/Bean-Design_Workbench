// Project and motion indexes. All studies retain their own public URLs.
const Hub=(()=>{
 const projectCover=id=>{
  const path='assets/robots/covers/'+id+'.png'
  if(typeof COVER_REVISIONS==='undefined')return path
  if(!COVER_REVISIONS[id])throw Error('Missing CAD cover for '+id)
  return path+'?v='+COVER_REVISIONS[id]
 }
 const icon=k=>Workbench.glyph(k)
 const dumperViewer='play/Dumper-F3.html'
 const dumperStep=dumperViewer+'?export=step'
 const projects=[
  ['strata','BEAN Onyx v27','Crystal Caverns','Inspect the dual Limelight 4 mounts, review the four intake rollers and export the complete solid assembly.','strata',3697],
  ['biobean','BioBean v6.7','beforeCore','Rigid 2910 intake with recessed guides, a fixed receiver and two metered Seed pockets.','biobean',2171],
  ['bioturret','BioTurret R2','beforeCore','Track a Silo while driving, compare direct aim with lead, and test four consecutive Seeds. Includes the fixed fallback and Barn climber.','bioturret',2325],
  ['summit','Lowline Summit H','Hero Heist','R2 intake with a Kraken X44 divider, twin REV guide servos and a covered six-Bubble magazine.','summit',1237],
  ['h2','Lowline H2','Hero Heist','Shared six-ball hopper and twin-mast medium climb.','h2',625],
  ['capture','Lowline C2','Hero Heist','Dual lanes, ball retention and a medium climb.','c2',548],
  ['hopper','Lowline H','Hero Heist','Shared hopper with a retractable roof and short shooter lanes.','hopper',554],
  ['reference','Dumper F3','REBUILT','Twin kickers, a rail-mounted elastic net and a four-wide drum. Compare intake-first and hopper-first compression with up to 96 fuel.','dumper',2336],
  ['relay','Relay','Hero Heist','Six-ball transfer with an elevated shooter.','relay',399],
  ['park','Lowline S','Hero Heist','Low chassis with captive lanes and no lift.','park',477],
  ['climb','Lowline C','Hero Heist','Telescoping lift and face clamp.','hang',434],
  ['lowline','Lowline','Hero Heist','Level storage and a fixed-angle shooter.','lowline',363]
 ]
 const clips=[
  ['bt-hood','BioTurret R2','Powered hood','bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret&run=hood'},'Shooter bench','Watch the cam cycle through three stops, then follow the Seed across the driven entry and exit rollers.'],
  ['bt-motion','BioTurret R2','Shoot on the move','bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret&run=motion&mode=left&chassis=0'},'Moving shot','Switch between Strafe left and Strafe without lead to compare the same drive path. Dots mark the Seed’s flight.'],
  ...[['series','Four Seeds',180,'Contact simulation'],['pair','Two Seeds',90,'Contact simulation'],['single','Single pickup',0,'Contact simulation'],['hold','Hold and queue',-90,'Contact simulation'],['stall','Power loss',0,'Fault test'],['fold','Intake fold',0,'Joint preview'],['climb','Barn climb',0,'Joint preview']].map(([mode,label,a,time])=>['bt-'+mode,'BioTurret R2',label,'bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret&run='+mode+'&angle='+a},time,'Inspect the '+label.toLowerCase()+' sequence with the full R2 assembly.']),
  ['bt-fixed','BioTurret R2','Fixed fallback','bioturret','bioturret',{url:'play/inspect.html?inspect=bioturret-fixed&run=pair'},'Contact simulation','Retain the same intake and powered feed on rigid adapters.'],
  ['strata-intake','BEAN Onyx v27','Ring pickup','strata','strata',{url:'play/Onyx-27.html?run=intake&field=1&v=27finish2'},'Live',"Follow the crystal from ground contact to the handoff. Try an offset drop or reverse the transfer."],
  ['strata-low','BEAN Onyx v27','Cave L1','strata','strata',{url:'play/Onyx-27.html?run=low&field=1&v=27finish2'},'Live',"Inspect the lift, pitch and release at the lower level."],
  ['strata-high','BEAN Onyx v27','Cave L2','strata','strata',{url:'play/Onyx-27.html?run=high&field=1&v=27finish2'},'Live',"Follow the upper placement and watch the clearances around the gripper."],
  ['strata-slot','BEAN Onyx v27','Classifier','strata','strata',{url:'play/Onyx-27.html?run=slot&field=1&v=27finish2'},'Live',"Check the transfer into the Classifier."],
  ['strata-gem','BEAN Onyx v27','Gemstone','strata','strata',{url:'play/Onyx-27.html?run=gem&field=1&v=27finish2'},'Live',"Follow the gripper at the top of the Cave."],
  ['strata-climb','BEAN Onyx v27','Low climb','strata','strata',{url:'play/Onyx-27.html?run=climb&field=1&v=27finish2'},'Live',"Inspect the hooks and lift at the low bar."],
  ['strata-summit','BEAN Onyx v27','Traversal','strata','strata',{url:'play/Onyx-27.html?run=summit&field=1&v=27finish2'},'Live',"Follow the climb between bars."],
  ['bio-intake','BioBean v6.7','Ground intake','biobean','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=pair&auto=1'},'3.54 s','Follow two Seeds from the rigid pickup through the fixed receiver into separate metered pockets.'],
  ['bio-score','BioBean v6.7','Silo scoring','biobean-launch','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=seed&auto=1'},'3.58 s','Raise the rear cassette from 4° to 37° and follow the Seed out of the flywheels.'],
  ['bio-door','BioBean v6.7','Barn Door scoring','biobean-stowed','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=door&auto=1'},'1.82 s','Reverse the front belts while holding the second Seed in the rear pocket.'],
  ['bio-climb','BioBean v6.7','Barn climb','biobean-barn','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=climb&auto=1'},'6.25 s','Lower the four crawlers, drive over the toe and hold on the Barn slope.'],

  ['summit-climb','Lowline Summit H','High & medium climb','summit-lift','summit',{url:'assets/lowline/summit-h.html?run=high'},'Physics','Compare both heights, interrupt power or test a loss of grip.'],
  ['summit-shot','Lowline Summit H','Pickup & shot','summit','summit',{url:'assets/lowline/summit-h.html?run=feed'},'Physics','Test one to six Bubbles. Compare paired and alternating release through the 12 ft test opening.'],
  ['h2-climb','Lowline H2','Medium climb','h2-lift','h2',{url:'assets/robots/h2-climb.html',size:194210},'4.45 s','From alignment to 38 in clearance. Try Lost grip signal to check the winch inhibit.'],
  ['h2-shot','Lowline H2','Hopper & shot','h2','h2',{url:'assets/robots/h2-shot.html',size:200141},'9.65 s','Scripted six-ball pickup and shot with the lift stowed. Contact and jam behavior remain untested.'],
  ['c2-shot','Lowline C2','Pickup & shot','c2','capture',SECURE.files['Shot.html'],'9.65 s','Intake and shoot six balls at a selected pickup speed.'],
  ['h-shot','Lowline H','Hopper & shot','hopper','hopper',{url:'assets/robots/hopper-shot.html',size:184416},'9.65 s','Scripted six-ball cycle with aligned arrivals. Foam contact and jam recovery require testing.'],
  ['c2-climb','Lowline C2','Medium climb','hang','capture',SECURE.files['Climb.html'],'4.45 s','Watch the lift from alignment and try a missing grip signal.'],
  ['retention','Lowline C2','Ball retention','park','capture',null,'Interactive','Compare open and closed gates under braking.'],
  ...[
   ['pickup','Ground intake','Feed 1–96 balls in up to four lanes. Compare hopper-first and intake-first pressure, with or without pulse assist.'],
   ['burst','Four-wide burst','Watch three rows feed. Compare the final row with the wall held open and with the intake folding.'],
   ['full','Preloaded discharge','Choose a 36–60 ball study. Review net contact at frame zero and watch the intake controller respond to resistance.'],
   ['pass','Pass','The hood turns 10°. Check the actual exit direction and first landing.'],
   ['close','Hub shot','Track one ball from the roller bed through the primer and live hood into the hub.'],
   ['drop','Hopper handoff','Drop a ball onto the roller bed and follow the handoff to the primer.'],
   ['deploy','Deployment','Lower the intake and extend the sliding wall through its 11.6 in stroke.'],
   ['return','Fold and compress','Watch the intake lift through a 24° dwell before the wall sweeps the hopper.'],
   ['load','Fill and settle','Follow fuel moving through the pickup, then measure how many balls stay in the hopper, throat and intake.']
  ].map(([mode,title,description])=>[mode==='deploy'?'dumper':'dumper-'+mode,'Dumper F3',title,'dumper','reference',{url:dumperViewer+'?run='+mode+(mode==='pickup'?'&count=24&lanes=3':'')},'Interactive',description]),
  ['relay-shot','Relay','Pickup & shot','relay','relay',RELAY_DATA.files.shot,'Shot cycle','Watch the original raised conveyor feed both lanes.'],
  ['low-shot','Lowline','Pickup & shot','lowline','lowline',LOW.files.shot,'Shot cycle','Inspect the low deck and the original shooter.'],
  ['c-shot','Lowline C','Pickup & shot','lowline','climb',CLIMB.files.Shot,'9.65 s','Explore launch speed and feed recovery.'],
  ['c-climb','Lowline C','Clamp & lift','clamp','climb',CLIMB.files.Climb,'12 s','Inspect the original climb sequence.']
 ]
 const tabs=(items,selected)=>`<div class="hub-tabs">${items.map(([id,n])=>`<button aria-pressed="${id===selected}" onclick="tab('${id}')">${n}</button>`).join('')}</div>`
 const pic=(id,cls='')=>`<img class="${cls}" src="${projectCover(id)}" alt="" draggable="false">`
 const jump=(dest,label,k='',extra='')=>`<button class="hub-action ${extra}" onclick="tab('${dest}')">${k?icon(k):''}${label}</button>`
 const head=(title,actions='')=>`<div class="hub-head"><h1>${title}</h1><div>${actions}</div></div>`
 const cover=(id,name)=>`<img src="${projectCover(id)}" alt="${name} CAD" draggable="false">`
 const hero=([id,name,game,desc,preview,count])=>`<section class="hub-feature">
 <div class="hf-caption"><div class="hf-meta">${game} <span></span> ${['biobean','strata'].includes(id)?'BEAN 1833':'Mystic'}</div><h2>${name}</h2><p>${desc}</p>
 <div class="hf-actions">${jump(id,'Open project','','primary')}<span class="model-tools">${cadLink(id,name)}${exportLink(id,name)}</span></div></div>
 <button class="hf-stage" aria-label="Inspect ${name}" onclick="tab('${id}')">${cover(id,name)}</button>
 </section>`
 const row=([id,name,game,desc,preview,count])=>`<div class="cad-row"><button class="hub-row" onclick="tab('${id}')">
 <span class="hub-thumbnail">${cover(id,name)}</span><span class="hub-name"><b>${name}</b><small>${desc}</small></span><span class="hub-game">${game}</span><span class="hub-count">${intakes[id]?'2910 intake':count?count+' solids':'STEP + BOM'}</span></button><span class="model-tools">${cadLink(id,name)}${exportLink(id,name,true)}</span></div>`
 function projectHome(){
  $('#view').innerHTML=`<div class="hub">${head('Robots &amp; projects',`<button class="hub-action" aria-label="New concept" onclick="Hub.create()">${icon('plus')}New concept</button>`)}
  ${hero(projects[0])}
  <div class="hub-switch">${tabs([['projects','Robots'],['concepts','My concepts']],'projects')}<select aria-label="Filter robots by game" id="game-filter"><option value="">All games</option><option>Crystal Caverns</option><option>beforeCore</option><option>Hero Heist</option><option>REBUILT</option></select></div><div class="hub-list" id="hub-projects"></div></div>`
  const select=$('#game-filter')
  select.onchange=()=>{
   const list=projects.filter(p=>!select.value||p[2]===select.value)
   $('.hub-feature').hidden=!!select.value
   $('#hub-projects').innerHTML=list.filter(p=>select.value||p!==projects[0]).map(row).join('')
  };select.onchange()
 }
 function concepts(){
  const board=Studio.board()
  $('#view').innerHTML=`<div class="hub">${head('Robots &amp; projects',`<button class="hub-action primary" aria-label="New concept" onclick="Hub.create()">${icon('plus')}New concept</button>`)}
  <div class="hub-switch">${tabs([['projects','Robots'],['concepts','My concepts']],'concepts')}${jump('home','Open Studio','home')}</div>
  <div class="hub-list">${board.list.map((c,i)=>`<button class="hub-row" onclick="Hub.choose(${i})"><span class="hub-thumbnail">${Studio.thumb(c)}</span>
  <span class="hub-name"><b>${esc(c.name)}</b><small>${esc(c.reason||c.note||'Chassis layout')}</small></span><span class="hub-game">${c.detail?'Reference':c.origin?'Imported':'Concept'}</span><span class="hub-count">${c.motors} motors</span></button>`).join('')}</div></div>`
 }
 function create(){tab('home');Studio.act('new')}
 function choose(i){tab('home');Studio.choose(i)}
 let motionFilter=''
 function animations(){
  $('#view').innerHTML=`<div class="hub">${head('Animations',`<select aria-label="Filter animations by robot" id="motion-filter"><option value="">All robots</option>${[...new Set(clips.map(c=>c[1]))].map(n=>`<option>${n}</option>`).join('')}</select>`)}
  <div class="hub-reels" id="motion-grid"></div></div>`
  const sel=$('#motion-filter')
  sel.value=motionFilter
  sel.onchange=()=>{motionFilter=sel.value;$('#motion-grid').innerHTML=clips.filter(c=>!sel.value||c[1]===sel.value).map(([key,robot,title,cover,id,f,duration])=>`<button class="hub-reel" onclick="tab('${key}')"><span class="hub-scene">${pic(id==='bioturret'?cover:key)}<i>${icon('play')}</i><small>${duration}</small></span><span class="hub-reel-title"><small>${robot}</small><b>${title}</b></span></button>`).join('')}
  sel.onchange()
 }
 function motion(key){
  const [,robot,title,,id,f,duration,desc]=clips.find(c=>c[0]===key)
  const target=({capture:'secure',reference:'dumper',lowline:'low'})[id]||id
  const viewer=id==='bioturret'?f.url:'play/inspect.html?inspect='+target+'&'+(f?.url.includes('?')?f.url.split('?')[1].replace(/^inspect=[^&]+&/,''):'run='+(key.endsWith('-climb')?'lift':'shot'))
  if(key==='retention'){CaptureStudy.showLab();return}
  $('#view').innerHTML=`<div class="hub hub-player">${head(robot+' · '+title)}
  <iframe title="${robot} ${title}" src="${viewer}" allowfullscreen></iframe>
  <div class="hub-foot"><p>${desc}</p><a class="hub-action" href="${viewer}" target="_blank" rel="noopener">Full window</a></div></div>`
 }
 function park(){
  const f=SECURE.files
  $('#view').innerHTML=`<div class="hub hub-player">${head('Lowline S',`<a class="hub-action primary" onclick="Hub.downloadStep(this,event)" href="${f['Park.step'].url}" download="Lowline S.step">Download STEP</a>`)}
  <iframe title="Lowline S assembly" src="play/inspect.html?inspect=park"></iframe>
  <div class="hub-foot"><p>477 solids · Captive lanes with parking endgame</p><a class="hub-action" href="${f['Park.json'].url}" download="Lowline S.json">CAD data</a></div></div>`
 }
 function runs(){
  const local=Plan.local()
  $('#view').innerHTML=`<div class="hub hub-agent">${head('Agent',jump('create','New brief','plus','primary'))}
   <div class="hub-switch">${tabs([['runs','Saved runs'],['matrix','Decision matrix'],['agent','Evidence search']],'runs')}
    <button class="hub-action hub-setup" aria-label="Agent setup" onclick="showSetup()">${icon('controls')}<span>Setup</span></button></div>
   <details class="route-strip agent-process"><summary>How agents work</summary>
    <p><b>New game</b> · Start a brief with the manual. Approve priorities after the independent baseline. Each required task then needs a matrix decision, a library comparison or documented gap, and a test that could change the choice. Follow the evidence through layout, engineering and release.</p>
    <p><b>Existing robot</b> · Open the <a href="#matrix">decision matrix</a>, describe the physical problem and download the agent task. Fill in the revision, target and evidence, then choose <b>Check completed task</b> before changing the model.</p>
    <p>In the repository, use <code>node agent.mjs next task.zip</code> for a run or <code>node agent.mjs review task.json</code> to check a completed research task.</p>
   </details>
   <div class="hub-storage"><span>Run storage · ${local?'This browser':'This computer'}</span>
    ${local?`<label class="hub-action" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.querySelector('input').click()}">${icon('export')}Import run<input type="file" accept=".bean" hidden onchange="Plan.restore(this.files[0])"></label>`:''}
   </div><section id="plan-runs" class="panel">${local?'Loading saved runs…':runList(WB.runs)}</section></div>`
  if(local)Plan.saved()
  else refreshRuns(false).then(()=>{if(state.tab==='runs')$('#plan-runs').innerHTML=runList(WB.runs)})
 }
 const cadFiles={bioturret:{url:'play/BioTurret-R2-yaw.step.json'},summit:{url:'assets/lowline/Lowline-Summit-H.step.gz'},biobean:{url:'play/BioBean-v6.7.step.json'},lowline:LOW.files.stowed,capture:SECURE.files['Stowed.step'],park:SECURE.files['Park.step'],climb:CLIMB.files.Stowed,relay:RELAY_DATA.files.stowed}
 // For mounted intakes, project counts describe rendered components. Whole-robot STEP files describe the archived host.
 const intakes={biobean:'biobean',summit:'lowline'}
 function archiveStep(id,name){
  return `<button class="hub-action" aria-label="Archived full robot STEP for ${name} before the 2910 intake" onclick="Hub.exportStep(this,'${id}')">Archived full robot STEP</button>`
 }
 function exportLink(id,name,compact=false){
  if(id==='bioturret')return '<button class="hub-action step-direct" onclick="BeanStep.project(&quot;bioturret&quot;,this)">Turret STEP</button>'+(compact?'':'<button class="hub-action step-direct" onclick="BeanStep.project(&quot;bioturret-fixed&quot;,this)">Fixed STEP</button>')
  if(intakes[id]){
   const base='play/2910/'+intakes[id]
   const step=`<a class="hub-action step-direct" href="${base}.step.gz" download="${name} 2910 intake.step" onclick="Hub.downloadStep(this,event)" aria-label="Download deployed 2910 intake STEP for ${name}">2910 intake STEP</a>`
   return compact?step:step+`<a class="hub-action" href="${base}.csv" download>Intake solids CSV</a><a class="hub-action" href="play/2910/REVIEW.md" download>Review &amp; limits</a>`
  }
  if(id==='reference')return `<a class="hub-action step-direct" href="${dumperStep}" target="_blank" rel="noopener" aria-label="Export STEP for Dumper F3">Export STEP</a>`
  if(id==='strata')return '<a class="hub-action" href="play/inspect.html?inspect=strata" target="_blank" rel="noopener">Physics lab</a><button class="hub-action step-direct" title="Download 3,697 occurrences in ten subsystem assemblies" onclick="BeanStep.solid(this)">Solid STEP</button>'
  return `<button class="hub-action step-direct" aria-label="Export STEP for ${name}" onclick="Hub.exportStep(this,'${id}')">Export STEP</button>`
 }
 async function exportStep(button,id){
  if(button.disabled)return
  if(id==='bioturret'||id==='bioturret-fixed')return BeanStep.project(id,button)
  if(id==='reference')return window.open(dumperStep,'_blank','noopener')
  const label=button.textContent
  button.disabled=true;button.setAttribute('aria-busy','true');button.textContent='Preparing…'
  try{
   const project=projects.find(p=>p[0]===id)
   if(!project)throw Error('Unknown CAD model')
   if(id==='biobean')return await (await import(new URL('step/biobean.mjs?v=67',document.baseURI).href)).download(button)
   if(id==='strata')return await BeanStep.solid(button)
   if(id==='summit'&&typeof DecompressionStream==='function'){
    const res=await fetch(cadFiles[id].url)
    if(!res.ok)throw Error('STEP unavailable. Check the Workbench server.')
    const file=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).blob()
    if(!(await file.slice(0,64).text()).includes('ISO-10303-21;')||!(await file.slice(-128).text()).includes('END-ISO-10303-21;'))throw Error('STEP download incomplete')
    const link=document.createElement('a')
    link.download='Lowline Summit H.step';link.href=URL.createObjectURL(file);link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);return
   }
   const raw=await hostRead(cadFiles[id]?.url||('assets/robots/'+id+'-Stowed.step.gz'))
   const bytes=raw[0]===31?fflate.gunzipSync(raw):raw,decode=b=>new TextDecoder().decode(b)
   if(!decode(bytes.subarray(0,64)).includes('ISO-10303-21;')||!decode(bytes.subarray(-128)).includes('END-ISO-10303-21;'))throw Error('Incomplete STEP export. Retry the download.')
   const link=document.createElement('a')
   link.download=project[1]+'.step';link.href=URL.createObjectURL(new Blob([bytes],{type:'application/step'}))
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }catch(err){toast(err.message)}finally{button.textContent=label;button.disabled=false;button.removeAttribute('aria-busy')}
 }
 const cadLink=(id,name)=>`<button class="hub-action cad-direct" aria-label="View CAD for ${name}" onclick="tab('cad-${id}')">View CAD</button>`
 function assembly(id){
  const [,name,game,,,count]=projects.find(p=>p[0]===id),src='play/inspect.html?inspect='+({capture:'secure',reference:'dumper',lowline:'low'}[id]||id),step=cadFiles[id],clip=clips.find(c=>c[4]===id)
  const inspect=src
  const get=exportLink(id,name)+(id==='lowline'?jump('summit','New Summit H'):id==='summit'?jump('summit-shot','Test pickup','play')+jump('summit-climb','Test climb','play'):'')
  $('#view').innerHTML=`<div class="hub hub-player cad-page">${head(name+' · CAD','<a class="hub-action" href="'+inspect+'" target="_blank" rel="noopener">Inspect CAD</a>'+get)}
  <iframe title="${name} interactive CAD" src="${src}" allowfullscreen></iframe>
  <div class="hub-foot"><p>${game} · ${intakes[id]?'The intake STEP covers the deployed subassembly. Use Faceted STEP in the inspector for the visible robot.':count?count+' bodies':'STEP + BOM'} · Concept geometry</p><div class="cad-links">${intakes[id]?archiveStep(id,name):''}<a class="hub-action" href="${src}" target="_blank" rel="noopener">Full window</a></div></div></div>`
 }
 function hopper(){
  const file=(id,title)=>id.endsWith(".step")?h2Step(id,title,"","hopper"):`<a class="hub-action" href="assets/robots/hopper-${id}" download="Lowline H ${id}">${title}</a>`
  $('#view').innerHTML=`<div class="hub hopper-study">
  ${head('Lowline H',jump('h2','H2 with lift')+jump('cad-hopper','View CAD','','primary')+jump('h-shot','Watch cycle','play'))}
  <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">Hero Heist <span></span> Park variant</div><h2>Shared hopper</h2><p>One shallow bay for six balls. Two short guides split the flow at the shooter.</p></div><button class="hf-stage" aria-label="View Lowline H CAD" onclick="tab('cad-hopper')">${pic('hopper')}</button></section>
  <div class="cad-links">${file('Stowed.step','Stowed STEP')+file('Intake.step','Intake STEP')+file('Feed.step','Feed STEP')+file('master.json','Model data')}</div>
  <section class="hop-grid">
  <article><h2>Catch the rebound</h2><p>A bar catches a ball only if it hits the bar. While collecting, the front stops must drop. A glancing ball can still bounce out over the transition or roll back under the bar.</p><p>H unfolds the intake first, then extends a spring-rewound web 5.8 in toward the crest. The soft web limits upward travel. A full-width compliant roller slows the ball. Both inlet blades rise after the last ball clears. Retract the web before folding.</p></article>
  <article><h2>Split at the shooter</h2><p>Two independently driven belts share one storage area. The 16.96 in center fences shrink to 4.4 in by the kickers. A rounded nose separates the final pair upstream of the two exit gates. The short launch lips still set the 30° shot.</p><p>Bias one belt toward the empty throat. If both sensors stay blocked without progress, hold the gates shut and briefly reverse one belt. A ball sitting exactly on the nose is the critical jam case.</p></article>
  <article><h2>Why a shallow hopper?</h2><p>Six 7 in balls fit in one layer. A tall bulk bin adds a second layer to sort, consumes folding space and raises the load. The shared bay accepts off-center pickups, though random packing can leave space unused.</p><p>Compare ${jump('cad-capture','C2')} for fully separated queues and a climber. H uses the S parking chassis to isolate the change and keep weight available for the roof.</p></article>
  <article><h2>What the model checks</h2><p>554 solids in each STEP pose. Estimated 43.51 kg. Stowed height 23.99 in. The new hardware cleared the modeled fold in 241 samples. Six aligned centers fit on 7.1 in pitch with about 1.7 mm to the closed inlet blades.</p><p>The shot animation scripts aligned arrivals. It cannot predict net sag, foam squeeze, off-axis impacts or jams. The slider drive, cable attachment, bearing details and fastening still need design.</p></article>
  </section>
  <details open><summary>Speed limit and prototype test</summary><p>At 3.5 m/s relative entry speed, stopping a 142 g ball over 75 mm takes about 16.2 N averaged over the travel, including a 1.4× rotational allowance. With an assumed 32 N normal force per ball, μ = 0.6 gives 19.2 N. At μ = 0.3 the predicted stopping distance doubles from 63 to 127 mm. The net limits bounce. It cannot supply the missing braking force.</p>
  <p>Compare C2 against H at 2.5, 3.5 and 4.5 m/s measured at the throat. Run new and worn balls down the center, against each wall and in pairs. Film 20 reps per case, then brake at 8 m/s² and turn with a full load. Log escapes, stalls, six-ball fill rate and time to first shot. Require zero escapes and better fill reliability at equal throughput before adopting H. Check roller torque with two contacts and verify the web cannot reach the rotating shaft.</p></details>
  <details><summary>Robot evidence and design lineage</summary><p>From the Workbench’s 2026 technical notes, <a href="https://drive.google.com/file/d/1r-6zR4afbr_BpeZfWwcM5XL1N74FjScI/view?usp=sharing" target="_blank" rel="noopener">2910 RE-BLITZ</a> inspired the smooth shared bay and return stops. <a href="https://drive.google.com/file/d/1YBlY312kMTiV29boVv6xRt87foDIU9lk/view?usp=sharing" target="_blank" rel="noopener">2046 BEARRICADE</a> informed the retracting net.</p>
  <p><a href="https://www.team254.com/2017/01/" target="_blank" rel="noopener">254’s 2017 prototypes</a> explored powered floors and zipper feeding. See the <a href="https://media.team254.com/2017/09/964207d8-technicalBinder2017.pdf#page=20" target="_blank" rel="noopener">roller-floor study</a>. H borrows active feeding and keeps two independent exits. These precedents use different game pieces.</p></details></div>`
 }
 // Older STEP exports keep their original name, bytes and digest after transport.
 async function downloadStep(link,event){
  if(!/\.step(?:\.gz)?$/i.test(link.getAttribute('href')))return
  event.preventDefault()
  if(link.getAttribute('aria-busy')==='true')return
  const label=link.textContent
  try{
   link.setAttribute('aria-busy','true');link.textContent='Preparing STEP…'
   const raw=await hostRead(link.getAttribute('href'))
   const step=raw[0]===31?fflate.gunzipSync(raw):raw
   if(new TextDecoder().decode(step.slice(0,13))!=='ISO-10303-21;')throw Error('Invalid STEP file')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([step],{type:'application/octet-stream'}));a.download=link.download
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(err){toast(err.message)}finally{link.removeAttribute('aria-busy');link.textContent=label}
 }
 const h2Step=(file,label,cls='',project='h2')=>`<button class="hub-action ${cls}" onclick="Hub.saveH2(this,'${file}','${project}')">${label}</button>`
 async function saveH2(button,file,project){
  button.disabled=true
  try{
   const raw=await hostRead('assets/robots/'+project+'-'+file+'.gz'),step=raw[0]===31?fflate.gunzipSync(raw):raw
   if(new TextDecoder().decode(step.slice(0,13))!=='ISO-10303-21;')throw Error('Invalid STEP file')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([step],{type:'application/octet-stream'}))
   a.download='Lowline '+({h2:'H2',summit:'Summit',hopper:'H'})[project]+' '+file
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(err){toast(err.message)}finally{button.disabled=false}
 }
 function summit(){
  const model='assets/lowline/summit-h.json'
  $('#view').innerHTML=`<div class="hub hopper-study summit-study">
  ${head('Lowline Summit H',jump('cad-summit','View CAD','','primary')+jump('summit-climb','Climb','play')+jump('summit-shot','Shoot','play'))}
  <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">Hero Heist <span></span> Mystic</div><h2>Lowline Summit H</h2><p>Intake R2 uses a Kraken X44 to drive the divider and two REV servos to fold the guides. The revised polycarbonate roof narrows the opening to 127 mm. Inspect the complete assembly in CAD or download the deployed intake as a STEP file.</p></div><button class="hf-stage" aria-label="Inspect Summit CAD" onclick="tab('cad-summit')">${pic('summit')}</button></section>
  <div class="cad-links">${exportLink("summit","Lowline Summit H")}<a class="hub-action" href="play/inspect.html?inspect=summit" target="_blank" rel="noopener">CAD Inspector ↗</a></div>
  <div class="hop-grid">
  <article><h2>Two lanes, one shooter</h2><p>Counter-rollers lift the 177.8 mm ball over the bumper. Eccentric take-ups adjust the side drives, and a slotted idler tensions the fold belt.</p><p>All six Bubbles scored in the nominal R2 simulation. The keeper held in 58 simulated retention tests. Verify belt tracking and retention under impact on hardware.</p></article>
  <article><h2>High or medium</h2><p>The high and medium climb simulations both finished in a hold. Before stowing the intake, check that both guides fold clear of the chassis.</p><p>The winch uses the WCP PlanetaryX. Check the custom clamp drive under load. Verify the restraint, mast, screws and grip before a suspended test.</p></article>
  </div>
  <section class="summit-fit"><div><h2>How tight is high?</h2><p>Screen a nominal 13 × 24 in pad with a 65.5 in underside. Width and exposed side height are assumptions. Roll is about the robot’s length. Offset is toward either pad face.</p>
  <label>Body roll <output id="sum-roll-val"></output><input type="range" id="sum-roll" min="0" max="6" value="0" step=".25"></label>
  <label>Approach offset <output id="sum-x-val"></output><input type="range" id="sum-x" min="0" max=".7" value="0" step=".01"></label></div>
  <div><svg id="sum-viz" viewBox="0 0 360 194" role="img" aria-label="End view of pad, lifting lines and floor clearance"></svg><div id="sum-check" aria-live="polite"></div></div></section>
  <details><summary>Summit H archive · before the 2910 intake</summary><div class="cad-links">${archiveStep('summit','Lowline Summit H')}<a class="hub-action" href="${model}" download="Lowline Summit H.json">Model data</a><a class="hub-action" href="assets/lowline/Lowline-review-h.md" download>Engineering review</a><a class="hub-action" href="assets/lowline/results-h.json" download>Test results</a><a class="hub-action" href="assets/lowline/arrest-h.json" download>Power cuts</a><a class="hub-action" href="assets/lowline/hopper-lid.dxf" download>Lid DXF</a></div></details>
  <details><summary>Previous Summit · archived static poses</summary>  <div class="cad-links">${['Stowed','Intake','Feed','Medium','High'].map(p=>h2Step(p+'.step',p+' STEP','','summit')).join('')}</div></details>
  <details><summary>Rules and predecessor designs</summary><p>Hero Heist manual pp. 5, 14, 18, 20–23. G08 limits horizontal extension. G18–G20 govern height, time and legal contact. T01 requires 60 Tower points. See the <a target="_blank" rel="noopener" href="https://www.chiefdelphi.com/t/wcp-2025-cadathon-hero-heist/507753?page=5">pad contact clarification</a>.</p><p>The sprung deployment and separate winch follow the 254 VORTEX study. The new four-shoe clamp has no field validation.</p><div class="cad-links">${jump('h2','H2 · medium')+jump('hopper','H · hopper')+jump('capture','C2 · retention')}</div></details></div>`
  const draw=()=>{
   const r=+$('#sum-roll').value,x=+$('#sum-x').value,a=r*Math.PI/180,edge=16.25*Math.sin(a),roof=.77-7.89*Math.sin(a),gap=.32-x
   $('#sum-roll-val').textContent=r.toFixed(2)+'°'
   $('#sum-x-val').textContent=x.toFixed(2)+' in'
   const ok=gap>0&&roof>0&&edge<2
   $('#sum-viz').innerHTML=`<rect width="360" height="194" rx="12" fill="#152432"/><g font-family="system-ui" font-size="11" fill="#dfe6ec"><path d="M132 9v22h96V9" stroke="#8dbbee" stroke-width="5" fill="none"/><text x="180" y="20" text-anchor="middle">PAD</text>
   <path d="M139 36v18M221 36v18" stroke="#fac269" stroke-width="3"/><path d="M18 113H342" stroke="#79c6bd" stroke-dasharray="5 4"/><text x="304" y="107">45 in</text>
   <g transform="rotate(${r} 180 105)"><rect x="115" y="79" width="130" height="24" fill="#ce4f48" rx="3"/><path d="M139 80V43H221V80M148 79V34H212V79" fill="none" stroke="${roof>0?'#3dbba5':'#ff784e'}" stroke-width="4"/><path d="M115 105H245" stroke="#e1edf0" stroke-width="2"/></g>
   <text x="180" y="144" text-anchor="middle" font-size="17" font-weight="600" fill="${ok?'#75dcca':'#ffa279'}">${gap<=0?'Realign before capture':ok?'High fits this screen':'Check medium instead'}</text><text x="180" y="171" text-anchor="middle">End view · simplified roll screen</text></g>`
   $('#sum-check').innerHTML=`Lowest edge ${(47-edge).toFixed(2)} in · roof gap ${roof.toFixed(2)} in · entry gap ${gap.toFixed(2)} in<p>Independent first-order checks. Assumes zero yaw and pitch, fixed jaws and no structural deflection.</p>`
  }
  $('#sum-roll').oninput=$('#sum-x').oninput=draw;draw()
 }

 function h2(){
  const get=(id,label)=>id.endsWith(".step")?h2Step(id,label):`<a class="hub-action" href="assets/robots/h2-${id}" download="Lowline H2 ${id}">${label}</a>`
  $('#view').innerHTML=`<div class="hub hopper-study">
  ${head('Lowline H2',jump('cad-h2','View CAD','','primary')+jump('h2-climb','Climb','play')+jump('h2-shot','Shoot','play'))}
  <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">Mystic <span></span> Concept</div><h2>Medium climb</h2><p>Six-ball hopper, short shooter lanes and a 38 in lift. Weight and grip still need verification.</p></div><button class="hf-stage" aria-label="Inspect Lowline H2" onclick="tab('cad-h2')">${pic('h2')}</button></section>
  <div class="cad-links">${['Stowed','Intake','Feed','Hang'].map(x=>get(x+'.step',x+' STEP')).join('')+get('master.json','Model data')}</div>
  <div class="hop-grid">
  <article><h2>When does climbing pay?</h2><p>H parked to isolate the new hopper and leave room under a strict mass cap. H2 brings back C2’s twin masts. A medium earns 35 FAME against 5 for a park. A full six-ball volley into owned districts adds up to 18 direct points.</p><p>The extra 30 points can win a match even when the Tower RP is out of reach. In qualifications, a low and a park from partners bring 25. Medium gets exactly 60 combined. Two partners who park bring only 10, so even a medium stops at 45.</p></article>
  <article class="h2-calc"><h2>Run the endgame call</h2>
  <label>Partner tower points<select id="h2-partners"><option value="0">Both offline · 0</option><option value="10">Two parks · 10</option><option selected value="25">Low + park · 25</option><option value="40">Two lows · 40</option><option value="55">High + park · 55</option><option value="70">Two mediums · 70</option></select></label>
  <label>Medium success <output id="h2-pct"></output><input id="h2-p" type="range" min="0" max="100" value="80"></label>
  <label>Points sacrificed to climb<select id="h2-loss"><option value="0">No missed shots · 0</option><option value="9">Three owned shots · 9</option><option selected value="16.2">Six at 90% · 16.2</option><option value="18">Six at 100% · 18</option><option value="31.2">Volley + ownership swing · 31.2</option></select></label>
  <p id="h2-call" aria-live="polite"></p><small>Scenario inputs only. A failed lift earns zero here. Compare with a certain park plus the selected scoring opportunity. Tower RP assumes fixed partner results.</small></article>
  <article><h2>Leave time for alignment</h2><p>Reserve 8 seconds as a starting assumption. Allow 2.5 s to return and align, 4.45 s for motion and 1.05 s in reserve. Enter the tower with the roof and intake stowed. Extend only in our Tower Zone in the final 20 s.</p><p>Extend for 1.45 s, close for 0.80 s, verify for 0.25 s and lift for 1.95 s. With no verified grip, inhibit the winch. If time and geometry permit, release and retract for a park. The playback demonstrates the inhibit.</p></article>
  <article><h2>Why medium?</h2><p>Low adds 15 over parking and still needs pad capture and full floor clearance. At the same grip, medium adds another 15. A 38 in target gives 3 in of margin above 35 for sag or tilt. High needs 45 in. The 40.5 in mast stroke cannot lift that far.</p><p>The uprights flank the bay. A bridge over the roof carries two opposed jaws. One braked shaft reels in both lines. The stowed height rises from 24 to 29 in. The fixed launch path and folding intake stay in place.</p></article></div>
  <details open><summary>Mass and release conditions</summary><p>H2 adds 5.61 kg to H. At 49.12 kg all-in, it exceeds a strict 100 lb limit by 3.76 kg before unmodeled hardware. Excluding only the 6.35 kg battery and 6.58 kg bumpers gives 36.19 kg with 9.17 kg remaining. Hero Heist R05 and R06 reference selected FRC rules. They do not explicitly adopt <a href="https://firstfrc.blob.core.windows.net/frc2025/Manual/HTML/2025GameManual.htm" target="_blank" rel="noopener">FRC R113</a> exclusions.</p><p>Confirm the weigh-in basis and completed bill of materials first. If full mass counts, keep H as the starting point until a lighter complete design passes. H itself has only 1.85 kg left. These are alternative designs, not swappable match configurations.</p></details>
  <details><summary>Grip, drive and geometry checks</summary><p>625 solids reopened in each of four STEP exports. Six static poses checked for overlaps involving the new hopper parts, revised parts or lift. 241 sampled positions screened the intake fold. These checks use simplified geometry. The tallest point is 69.5 in at reach and hang, below 78 in. G20 permits contact only on the pad’s three exterior faces. The assumed 13 in width and 6 in exposed height need field measurement.</p>
  <p>At twice static weight and friction coefficient 0.30 the outside faces need roughly 1.61 kN of normal force per jaw. Verify pad compliance, slip, tilt, jaw preload retention and power-off brake holding with a restrained fixture before loading a robot. The estimated 658 N peak line load is shared by two lines. The modeled 8:1 drive draws about 76 A motor current at peak, rising past the assumed 80 A cap with 4 kg extra. Check actual mass, bus sag and spool buildup. ${get('loads.json','Load cases')}</p></details>
  <details><summary>Evidence and comparisons</summary><p><a href="https://www.chiefdelphi.com/t/wcp-2025-cadathon-hero-heist/507753?page=2" target="_blank" rel="noopener">WCP Hero Heist manual</a> pp. 4–5, 14, 18 and 21–23 cover scoring, pad geometry, Mystic limits, G18–G20, R05–R06 and T01–T02. The 2024 254 VORTEX design informed spring deployment with a separate winch. The opposed face clamp remains experimental.</p><div class="cad-links">${jump('hopper','H · park')+jump('capture','C2 · split lanes')+jump('climb','C · original lift')}</div></details></div>`
  const update=()=>{
   const p=+$('#h2-p').value/100,x=+$('#h2-partners').value,l=+$('#h2-loss').value,d=35*p-5-l,threshold=(5+l)/35*100
   $('#h2-pct').textContent=Math.round(100*p)+'%'
   $('#h2-call').innerHTML=`<b>${d>0?'Climb leads':d<0?'Park leads':'Even'} · ${Math.abs(d).toFixed(1)} expected FAME difference</b><br>${threshold>100?'Climb cannot break even on points.':'Break-even success '+threshold.toFixed(1)+'%.'}<br>Tower RP chance · climb ${x>=60?100:x>=25?Math.round(100*p):0}% · park ${x>=55?100:0}%`
  }
  for(let id of ['#h2-partners','#h2-p','#h2-loss'])$(id).oninput=update
  update()
 }
 function strata(){
  const cards=clips.filter(c=>c[4]==='strata').map(([key,,title,,id,,time])=>`<button class="hub-reel" onclick="tab('${key}')"><span class="hub-scene">${pic(key)}<i>${icon('play')}</i><small>${time}</small></span><span class="hub-reel-title"><small>BEAN Onyx v27</small><b>${title}</b></span></button>`).join('')
  $('#view').innerHTML=`<div class="hub bio-project">
   ${head('BEAN Onyx v27',jump('cad-strata','View CAD')+exportLink('strata','BEAN Onyx v27')+'<a class="hub-action primary" href="#playground/crystal/strata">Playground</a>')}
   <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">Crystal Caverns <span></span> Team 1833 · Onyx v27</div>
    <h2>Engineering preview</h2><p>Test the slapdown, transfer and handoff with a 3.851 lb crystal. Drag to reposition the crystal. Enable field elements to run the Mine, scoring fixtures or climb rungs. Clear it for an open-floor test.</p><p>Match play shares the CAD model and joint geometry. Use the physics inspector for contact tests. Cycle time, structural strength and drive loads need physical validation.</p>
    <div class="hf-actions">${jump('strata-intake','Test intake','play','primary')+jump('strata-summit','Traversal','play')}<a class="hub-action" href="assets/robots/strata-design.md" download>Design record</a><a class="hub-action" href="assets/robots/r9-parts.csv" download="1833-26o-0000-Onyx-v27.csv">Parts CSV</a><button class="hub-action" onclick="BeanStep.full(this)">Archive · R14 STEP</button></div></div>
    <button class="hf-stage" aria-label="Inspect BEAN Onyx v27" onclick="tab('cad-strata')">${cover('strata','Onyx v27')}</button></section>
    <dl class="bio-metrics"><div><dt>Frame</dt><dd>26 × 26 in</dd></div><div><dt>Stowed height</dt><dd>41.85 in</dd></div><div><dt>CAD dry estimate</dt><dd title="Wiring, radio and main breaker still to be weighed">109.86 lb</dd></div><div><dt>CAD assembly</dt><dd>3,697 placements</dd></div></dl>
    <div class="hub-reels">${cards}</div>
    <section class="bio-notes"><div><h2>Independent ranking points</h2><p>Two rings through the opposing Classifier earn Coopertition. Four matching stacks earn Color-Sort. Allow 24 seconds for the trip and one matched preload, and the 15 remaining placements must average 6.4 seconds each.</p></div><div><h2>Cave Exit</h2><p>A leave and climb yield 22 movement points. Two partner leaves reach 26. Keep the exit lane clear and reserve the final 15 seconds for the hooks. Use the top cone and center placement controls when pursuing the Gemstone instead.</p></div></section>
    <p class="bio-caveat">These strategy estimates predate the current revision. Validate the reach envelope and assembled weight separately.</p>
    <section class="strata-plan" id="exit-decision">
    <h2>Climb or keep cycling?</h2>
    <p>Each robot earns 20 simulated points, equal to five matching L2 rings. Low takes 1.95 seconds, High 6.04 and Traversal 11.68 after alignment. Eight staged runs with three Onyx robots scored 60 in 14.23–14.25 seconds. A late approach can cost the last climb. Three auto leaves plus one climb reach the 26 points needed for Movement.</p>
    <p>In 12 earlier V2 simulations, 716 ring cycles took 5.30–27.03 s with a median of 11.29 s. Of 25 Low attempts, 22 finished in 4.17–8.53 s including travel, with a median of 5.65 s. These runs assume functioning hook switches. Try the fastest cycle below to see how much scoring time a climb costs.</p>
    <div class="actions">
    <label>Ring value <select id="exit-value"><option value="4">4 · matching L2</option><option value="3">3 · matching L1 or off-color L2</option><option value="2">2 · off-color L1</option></select></label>
    <label>Full cycle <input type="range" min="3" max="40" step=".1" value="5.3" id="exit-cycle"><output id="exit-cycle-out"></output></label>
    <label>Travel to hang <input type="range" min="1.95" max="15" step=".05" value="5.7" id="exit-time"><output id="exit-time-out"></output></label>
    <label>Climb success <input type="range" min="0" max="100" step="5" value="90" id="exit-rate"><output id="exit-rate-out"></output></label>
    <label><input type="checkbox" id="exit-loaded"> Already lined up with a ring</label></div>
    <h3 id="exit-pick" aria-live="polite"></h3><p id="exit-cost"></p>
    <p class="bio-caveat">Final 15 seconds only. Include travel, alignment and winching in the climb time. Each placement succeeds. A lined-up first ring takes 1.3 s. A failed climb uses the same time and scores zero. Leave a driving margin in your estimate. Ranking points and the 30-point Gemstone are separate decisions.</p>
    </section>
    <section class="strata-plan"><h2>Can Onyx carry the bonus?</h2>
    <div class="actions"><label>Partner support <select id="st-partners"><option value="0">Both offline</option><option value="1" selected>One leave · 8 points</option><option value="2">Two leaves · 36 points</option></select></label>
    <label>Seconds per matched L1 <input type="range" min="5" max="12" step="0.1" value="6.3" id="st-cycle"> <output id="st-sec"></output></label>
    <label><input type="checkbox" id="st-coop" checked> Spend 24 s on Coop</label>
    <label><input type="checkbox" id="st-hang" checked> Climb succeeds</label></div>
    <h3 id="st-score" aria-live="polite"></h3><p id="st-breakdown"></p>
    <p class="bio-caveat">Scenario only. Start with a leave and one matched preload. Assume timely feeds, free matching poles, successful placements and two Classifier scores for the opponent if Coop is selected. The clock reserves the final 15 seconds for the climb. Animation timing is illustrative.</p></section>
    <div class="cad-links"><a class="hub-action" href="assets/robots/cad-onyx-v2.html#summit">Compare Onyx V2</a><a class="hub-action" href="assets/robots/cad-onyx-v1.html#climb">Compare Onyx V1</a><a class="hub-action" href="assets/robots/cad-sounder.html">Archive · Sounder</a><a class="hub-action" href="assets/robots/cad-strata-d.html">Archive · Strata D</a><a class="hub-action" href="assets/robots/strata-c.md" download>Compare Rev C · sliding arm</a><a class="hub-action" href="#matrix">Decision matrix</a><a class="hub-action" href="#tree">Robot Library</a></div>
    <div class="strata-notes">${typeof STRATA_RECORD==='string'?STRATA_RECORD:''}</div></div>`
  const update=()=>{
   const partners=+$('#st-partners').value,cycle=+$('#st-cycle').value,coop=$('#st-coop').checked,hang=$('#st-hang').checked
   const secs=120-(coop?24:0),rings=1+Math.floor(secs/cycle+1e-8),score=[0,8,36][partners]+6+3*(rings-1)+(hang?20:0),rival=[73,73,95][partners]+(coop?2:0)
   const movement=2+2*partners+(hang?20:0),rp=[score>rival?'Win':'',coop?'Coopertition':'',rings>=16?'Color-Sort':'',movement>=26?'Movement':''].filter(Boolean)
   $('#st-sec').textContent=cycle.toFixed(1)+' s'
   $('#st-score').textContent=score+'–'+rival+'  ·  '+rp.length+' RP'+(rp.length?'  ·  '+rp.join(' + '):'')
   const spare=secs-15*cycle
   $('#st-breakdown').textContent=rings+' matched rings including preload. '+Math.abs(spare).toFixed(1)+' s '+(spare>=0?'left after the first Color-Sort set.':'short of Color-Sort.')+' Movement earns '+movement+' of 26 points.'
  }
  function compareExit(){
   const value=+$('#exit-value').value,cycle=+$('#exit-cycle').value,time=+$('#exit-time').value,rate=+$('#exit-rate').value
   const first=$('#exit-loaded').checked?1.3:cycle
   const count=budget=>budget+1e-8<first?0:1+Math.floor((budget-first+1e-8)/cycle)
   const all=count(15),before=count(15-time),lost=all-before,threshold=lost*value*5
   const net=(rate-threshold)/5
   $('#exit-cycle-out').textContent=cycle.toFixed(1)+' s'
   $('#exit-time-out').textContent=time.toFixed(1)+' s'
   $('#exit-rate-out').textContent=rate+'%'
   $('#exit-pick').textContent=net===0?'Even on expected points':(net>0?'Climb':'Keep cycling')+' · +'+Math.abs(net).toFixed(1)+' expected points'
   $('#exit-cost').textContent=all+' rings if you cycle, '+before+' before the climb. You give up '+lost*value+' points. The climb breaks even at '+threshold+'% success.'
  }
  for(const key of ['value','cycle','time','rate','loaded'])$('#exit-'+key).oninput=compareExit
  compareExit()
  for(const key of ['partners','cycle','coop','hang'])$('#st-'+key).oninput=update
  update()
 }
 function reference(){
  const [,name,,,,count]=projects.find(p=>p[0]==='reference')
  const cards=clips.filter(c=>c[4]==='reference').map(([key,,title,,id,,,desc])=>
   `<button class="hub-reel" onclick="tab('${key}')" title="${esc(desc)}"><span class="hub-scene">${pic(key)}<i>${icon('play')}</i></span><span class="hub-reel-title"><small>${name}</small><b>${title}</b></span></button>`)
  $('#view').innerHTML=`<div class="hub bio-project">
   ${head(name,jump('cad-reference','View CAD')+exportLink('reference',name)+'<a class="hub-action primary" href="#playground/rebuilt/dumper">Play REBUILT</a>')}
   <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">REBUILT <span></span> BEAN 1833</div>
    <h2>One arm feeds the last row</h2><p>A 2 in pickup and two driven kickers lift fuel over a separate bridge. Clear sides telescope with the front wall. The roller floor feeds a row of compliant wheels at the tower entrance.</p>
    <div class="hf-actions">${jump('dumper-pickup','Watch intake','play','primary')}${jump('dumper-burst','Watch burst','play')}</div></div>
    <button class="hf-stage" aria-label="Inspect Dumper F3" onclick="tab('cad-reference')">${pic('reference')}</button></section>
   <dl class="bio-metrics"><div><dt>Stowed height</dt><dd>21.92 in</dd></div><div><dt>Full load test</dt><dd>36 balls</dd></div><div><dt>CAD assembly</dt><dd>${count.toLocaleString('en-US')} parts</dd></div><div><dt>Shot elevation</dt><dd>50°–60°</dd></div></dl>
   <div class="hub-reels">${cards.join('')}</div>
   <section class="bio-notes"><div><h2>Test the pickup</h2><p>Use Kicker cutaway to see the lower roller lift fuel off the carpet. Switch to Tower cutaway to watch the primer feed the drum. In the centered test the ball reached the hopper in 0.31 s. Use Inspect pickup compression to stop at the greatest squeeze.</p></div>
    <div><h2>Compare the last four balls</h2><p>Run the 12-ball burst with the wall moving, then hold it open. At 1,590 rpm the fixed wall stranded four balls. Folding the intake fed all twelve. Scoring also depends on speed and contact losses.</p></div></section>
   <div class="cad-links"><a class="hub-action" href="${dumperViewer}" target="_blank" rel="noopener">Open full model ↗</a>${jump('reference-f','Archived Dumper F')}${jump('examples','Worked studies')}</div>
   <p class="bio-caveat">The solver uses CAD triangles and estimated foam dynamics. Compare the standalone 36-ball discharge with the Playground inspector. The match adds trigger timing, field contact and recoil. Both tests use the same intake and hopper interlock.</p></div>`
 }
 function biobean(){
  const link=(href,label)=>`<a class="hub-action" href="${href}" download>${label}</a>`
  const cards=clips.filter(c=>c[4]==='biobean').map(([key,,title,,id,,time])=>`<button class="hub-reel" onclick="tab('${key}')"><span class="hub-scene">${pic(key)}<i>${icon('play')}</i><small>${time}</small></span><span class="hub-reel-title"><small>BioBean v6.7</small><b>${title}</b></span></button>`)
  $('#view').innerHTML=`<div class="hub bio-project">
   ${head('BioBean v6.7',jump('cad-biobean','View CAD')+jump('beforecore','Play beforeCore','play','primary'))}
   <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">beforeCore <span></span> v6.7</div>
    <h2>2910 intake and powered transfer</h2><p>Seven pickup tracks and recessed guides feed a powered upper roller and a synchronized lower rocker. Together they guide the football-shaped Seed into the two pockets while keeping the reverse path clear.</p><p>Inspect the complete installation in CAD. The STEP download includes the deployed intake and transfer only.</p>
    <div class="hf-actions"><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.7&amp;run=battery&amp;auto=1" target="_blank" rel="noopener">Battery swap ↗</a>${jump('bio-intake','Watch intake','play','primary')}</div></div>
    <button class="hf-stage" aria-label="Inspect BioBean v6.7" onclick="tab('cad-biobean')">${pic('biobean')}</button></section>
   <dl class="bio-metrics"><div><dt>Intake travel</dt><dd>122.9°</dd></div><div><dt>Possession</dt><dd>2 Seeds</dd></div><div><dt>Intake files</dt><dd>STEP + CSV</dd></div><div><dt>Climb from alignment</dt><dd>6.25 s</dd></div></dl>
   <div class="hub-reels">${cards.join('')}</div>
   <section class="bio-notes"><div><h2>Keep moving</h2><p>Hold F or LT to deploy and run the intake. Sweep the roller across the Seed. The beams tell you when each seat fills. The recessed guides clear the kicker. Both pockets filled in the two-Seed simulation. Check chain tension, belt tracking and foam compression on hardware.</p></div><div><h2>Back onto the Barn</h2><p>Hold G or Y in the final 20 seconds. Two linked lifts lower four tracks. The intake and launcher must be stowed before the tracks can descend. Spring-loaded dogs catch both lifts and both track drives. At the crest the tracks ease into the next tooth and the motors switch off.</p></div></section>
   <details><summary>BioBean v6.7 archive · before the 2910 intake</summary><div class="cad-links">${archiveStep('biobean','BioBean v6.7')}${link('play/biobean6.7.csv','Archived BOM')}${link('play/biobean6.7-custom.csv','Archived custom parts')}</div></details>
   <div class="cad-links"><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.7" target="_blank" rel="noopener">Inspect v6.7 ↗</a>${exportLink('biobean','BioBean v6.7')}<a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.6" target="_blank" rel="noopener">v6.6 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.5" target="_blank" rel="noopener">v6.5 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.4" target="_blank" rel="noopener">v6.4 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.3" target="_blank" rel="noopener">v6.3 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.2" target="_blank" rel="noopener">v6.2 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6.1" target="_blank" rel="noopener">v6.1 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=6" target="_blank" rel="noopener">v6 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.9" target="_blank" rel="noopener">v5.9 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.8" target="_blank" rel="noopener">v5.8 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.7" target="_blank" rel="noopener">v5.7 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.6" target="_blank" rel="noopener">v5.6 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.5" target="_blank" rel="noopener">v5.5 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.4" target="_blank" rel="noopener">v5.4 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.3" target="_blank" rel="noopener">v5.3 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.2" target="_blank" rel="noopener">v5.2 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5.1" target="_blank" rel="noopener">v5.1 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=5" target="_blank" rel="noopener">v5 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=4" target="_blank" rel="noopener">v4 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=3" target="_blank" rel="noopener">v3.1 archive ↗</a><a class="hub-action" href="play/inspect.html?inspect=biobean&amp;rev=2" target="_blank" rel="noopener">v2 archive ↗</a><a class="hub-action" href="assets/robots/cad-biobean.html#orient" target="_blank" rel="noopener">Rev G pickup study ↗</a><a class="hub-action" href="assets/robots/cad-biobean.html" target="_blank">Rev G viewer ↗</a><a class="hub-action" href="assets/robots/BioBean-RevG.zip" download>Rev G files</a></div>
   <p class="bio-caveat">The simulation assumes a 147.32 mm diameter and 170 g Seed. Verify foam grip, ratchet seating and ramp traction under load. The 6.25 s climb is a simulated target from alignment.</p></div>`
 }
 function bioturret(){
  $('#view').innerHTML=`<div class="hub">${head('BioTurret R2',jump('cad-bioturret','View CAD')+jump('bt-motion','Shoot on the move','play','primary'))}
   <section class="hub-feature"><div class="hf-caption"><div class="hf-meta">beforeCore · R2E</div><h2>Shoot on the move</h2>
   <p>Watch the turret lead a fixed Silo while the chassis moves. Change the drive path, heading or Seed mass in CAD Inspector. Two powered rollers carry the Seed around the flywheel. Turn off lead to compare the same crossing.</p>
   <div class="hf-actions"><a class="hub-action" href="play/index.html?game=beforecore&amp;robot=bioturret" target="_blank" rel="noopener">Playground</a>${jump('bt-hood','Powered hood')}${jump('bt-fixed','Fixed fallback')}</div></div>
   <button class="hf-stage" aria-label="Inspect BioTurret R2" onclick="tab('cad-bioturret')">${pic('bioturret')}</button></section>
   <dl class="bio-metrics"><div><dt>Dry estimate</dt><dd>114.74 lb</dd></div><div><dt>Seed mass</dt><dd>170 or 200 g</dd></div><div><dt>Chassis heading</dt><dd>−180° to +180°</dd></div><div><dt>Hood</dt><dd>3 cam stops</dd></div></dl>
   <section class="bio-notes"><div><h2>Test the handoff</h2><p>Try a 200 g Seed at the longest shuttle turn. The two-Seed tests cover seven offsets and two spacings on both the turret and fixed fallback.</p><a class="hub-action" href="play/inspect.html?inspect=bioturret&amp;run=series&amp;angle=180&amp;massG=200&amp;auto=1" target="_blank" rel="noopener">Try 200 g ↗</a> <a class="hub-action" href="play/bioturret-entries.csv" download>Entry results</a></div>
   <div><h2>Four Seeds at 1&nbsp;m/s</h2><p>The stationary benchmark uses a 1 m/s intake approach and a pre-aligned shot at 2.18 m. Both masses scored 1,444 of 1,444 simulated shots. Foam and sensing still need bench tests. The dry estimate includes a 1.3 kg allowance and leaves 118 g under the 115 lb target.</p>${jump('bt-series','Four Seeds','play')} <a class="hub-action" href="play/bioturret-results.csv" download>Stationary results</a> <a class="hub-action" href="play/bioturret-motion.csv" download>Moving shots</a></div></section>
   <div class="cad-links">${exportLink('bioturret','BioTurret R2')}<a class="hub-action" href="play/bioturret-inspection.csv" download>Part sources</a></div>
   <div class="cad-links">${clips.filter(c=>c[4]==='bioturret').map(c=>jump(c[0],c[2],'play')).join('')}</div></div>`
 }
 const screens={bioturret,strata,biobean,reference,summit,h2,hopper,...Object.fromEntries(projects.map(([k])=>['cad-'+k,()=>assembly(k)])),projects:projectHome,concepts,animations,park,runs,...Object.fromEntries(clips.map(([k])=>[k,()=>motion(k)]))}
 async function downloadFieldSTEP(link){
 const label=link.textContent
 try{
 link.textContent='Preparing…'
 const r=await fetch(link.href)
 if(!r.ok)throw Error('Missing field')
 const b=await r.blob(),data=new Uint8Array(await b.slice(0,2).arrayBuffer())
 const file=data[0]===31?await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob():b
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file);a.download='BeforeCore.step'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch(e){alert(e.message)}finally{link.textContent=label}
}
 return {projectCover,downloadFieldSTEP,exportStep,saveH2,downloadStep,cadLink,screens,clips,create,choose,tabs,projects}
})()
