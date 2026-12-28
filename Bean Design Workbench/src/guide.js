// Workbench field guide. The camera sandbox is independent of saved scenes.
;(async function(){
 await window.__beanAppReady
 if(!document.body.dataset.page)return
 const q=s=>document.querySelector(s), key='bean.guide.started.v1'
 const sections=[
 ['Workspace',[
 ['projects','Robots & projects','Filter robots by game, then open a row for its design history and assembly.','Use New concept to start an editable design. My concepts returns to your saved work.','Why is a robot missing?','Clear the game filter. Look in My concepts for designs you made yourself.'],
 ['concepts','My concepts','Open a saved design to work on it in Studio.','Duplicate a design before testing changes. Export the copy before switching browsers.','Where are my edits?','Return in the same browser profile. A shared page address does not carry your local designs.'],
 ['animations','Animations','Choose a robot and a motion. Read the starting conditions before you play it.','Watch the handoff between mechanisms. Replay and change one available setting at a time.','Is every clip a simulation?','Some clips illustrate motion through poses. Look for reported physical inputs and measured results before drawing conclusions.'],
 ['playground','Playground','Choose a game, check both alliances and read the controls in the game window.','Start a match and focus the field before driving. Try a second match with a different partner.','Why are my keys doing nothing?','Close any menus, click inside the game and check the active control scheme.'],
 ['beforecore','beforeCore','Open the game window and check the available teams and controls.','Play one match first. Change a single selection for a useful rematch.','How do I get back?','Exit fullscreen first, then choose Playground in the Workbench.'],
 ['simulation','Simulation','Choose the game and teams to test, then start a simulation.','Compare repeated outcomes with the same settings before changing the roster.','Why do results vary?','Match outcomes depend on the teams and simulated events. Use several trials and record the settings.'],
 ['rosters','Team rosters','Open the roster for the intended game and inspect the assigned robots.','Compare one changed slot at a time in Playground.','Why does a robot look different?','Check the active game and which model is assigned to the slot.'],
 ['new','Robot import','Start with the intended game and check the accepted file types in the import panel.','Inspect the model scale and orientation before assigning a robot.','Does geometry define gameplay?','Review the performance settings separately. A mesh alone cannot specify a robot’s behavior.']]],
 ['Design studio',[
 ['home','Concept Studio','Open a concept and press F to fit the scene. Press D to duplicate before editing.','Change one dimension, then press C to compare. Export a backup when you finish.','Will a link preserve my concept?','Save an export. The link opens the workspace, while your design lives in this browser.'],
 ['process','Design process','Start with the design question and read the constraints for that stage.','Follow one option through the study and identify what evidence could change the decision.','Where can I see a completed example?','Open Worked studies and choose a finished case.'],
 ['examples','Worked studies','Choose a study and read the baseline before changing inputs.','Use What if to test the ranking. Open as branch creates an editable copy where available.','Can I preserve the example?','Work on a branch and keep the original as your control.'],
 ['heist','Hero Heist','Read the game objectives and compare the available robot roles.','Try a different alliance in the squad study and check which actions still earn points.','How can I compare two plans?','Keep opponents and assumptions fixed while changing one role.'],
 ['architecture','Architecture','Identify the piece path, starting envelope and required scoring actions.','Compare the layouts against the same constraints before selecting a direction.','What should I verify first?','Start at the tightest handoff and the most restrictive moving envelope.'],
 ['explore','Variations','Choose a baseline, then vary one mechanism or dimension.','Pin the supporting evidence and compare tradeoffs before taking a version to Review.','Why did my favorite lose?','Check whether a required constraint or a heavily weighted criterion changed.'],
 ['review','Review','Identify the revision under test and open its review items.','Record the measurement, units, test conditions and result for each requirement.','What if evidence is missing?','Keep the item open and record the measurement or test still needed.'],
 ['cad','Onshape','Prepare the modeling package for the selected design.','Have an authorized modeler build it in Onshape, then check the returned assembly record.','Does exporting build the assembly?','The package hands off dimensions and decisions. The modeler still creates and verifies the geometry.']]],
 ['Agent & research',[
 ['runs','Agent · Saved runs','Choose a saved run or create a game brief. Keep separate games in separate runs.','Back up the run before handing it off or changing computers.','How do I resume?','Open the saved run in this browser or import its backup. Check the latest completed pass.'],
 ['create','Game brief','Add the actual manual and describe the limits, resources and season.','Keep preferred mechanisms out of the blind first pass. Review the brief before starting.','When should I add team concepts?','Wait until the baseline and priorities have been reviewed.'],
 ['run','Design run','Download the current task ZIP and attach it to ChatGPT.','Import the reply into the same run. Review priorities and unresolved items before the next pass.','Why can’t I advance?','Check the requested output and outstanding decisions. Confirm the reply belongs to this run and pass.'],
 ['matrix','Decision matrix','Read each criterion and its priority. Compare options on the same scale.','Check mandatory constraints separately and test sensitivity to a priority change.','Is the top score enough?','Check hard limits and unresolved evidence before selecting an option.'],
 ['agent','Evidence search','Search for a physical function or failure mode. Add a game or team to narrow results.','Inspect the source before using it to support a decision.','No useful results?','Try the object and action separately, such as roller and transfer.'],
 ['games','Game context','Choose the season and find the relevant scoring action.','Check dimensions, conditions and penalties against the manual.','Which rule applies?','Verify the season, revision and page in the original manual.'],
 ['context','Documents','Find the document associated with your question and open its relevant passage.','Record the title and page with any extracted value.','Why is context important?','A dimension may only apply in a specific pose or game phase.'],
 ['replay','Videos','Choose a recording and locate the event of interest.','Note the timestamp and replay the frames immediately before contact.','Can I measure from video?','Perspective distorts lengths. Use calibrated references or a matching assembly for dimensions.'],
 ['einstein','Matches','Select a match and identify the alliances and roles.','Compare multiple cycles and note defense or partner effects.','Can I infer cycle speed from score?','Time individual cycles. The final score includes other actions and teams.'],
 ['sources','Sources','Open a source record and check its origin and season.','Trace a claim back to the referenced document or model.','What if a link is unavailable?','Record the gap and look for a second accessible primary source.'],
 ['audit','Coverage','Check which topics have documents, CAD or match evidence.','Use the missing areas to plan the next search.','Does coverage establish quality?','Inspect the source and its relevance to the current design.']]],
 ['Robot library',[
 ['robots','Dossiers','Find a team and season, then inspect its robot record.','Follow a mechanism to its supporting documents, imagery or CAD.','Why is a model unavailable?','Some records contain references only. Check Sources and the available files.'],
 ['tree','Knowledge tree','Start with a function and expand the relevant mechanism branch.','Open two examples and compare their mounting points and operating conditions.','Can I reuse the layout directly?','Measure its geometry and check your own game piece, envelope and loading.'],
 ['architectures','Design lessons','Select a layout and read its advantages and failure modes.','Trace the lesson to a specific robot before using it in a study.','How do I choose between lessons?','Prefer examples with comparable loads, geometry and game constraints.'],
 ['bench','Benchmarks','Choose a metric and compare robots under similar conditions.','Check units and sample sizes before using a value as a target.','Why do benchmarks disagree?','Check the test method, configuration and what each timing includes.'],
 ['binders','Binders','Open a collection and inspect the references grouped there.','Use a separate collection for each design question.','Is a binder a backup?','Keep copies of important source files and notes outside the browser.']]],
 ['Robot pages',[]],['CAD viewers',[]],['Motion guides',[]]]
 for(const [id,name,game,desc] of [...Hub.projects,['reference-f','Archived Dumper F','Archive','Compare this earlier version with the current project.']]){
  sections[4][1].push([id,name,desc,'Review the '+game+' configuration, then open CAD or a motion study to check the mechanism.','Which revision am I looking at?','Check the project title and export name. Compare the same revision in the viewer and test results.'])
  if(id!=='reference-f')sections[5][1].push(['cad-'+id,name+' · CAD','Frame the whole robot, then orbit toward the mechanism you want to inspect.','In the standard inspector select a part, use I to isolate, A to restore and F to fit. For legacy viewers use their labeled controls.','How do I recover the view?','Focus the viewer. Restore hidden parts before fitting. Try Corner or Top in the inspector for a new angle.'])
 }
 for(const [id,name,motion,,,,,note] of Hub.clips)sections[6][1].push([id,name+' · '+motion,note||'Observe the starting pose, then play the sequence.','Replay '+motion+' and follow a single moving part. Compare the end pose with its starting position.','How do I repeat this test?','Use the playback controls inside the motion panel. Reopen the clip for its starting view.'])
 const pages=sections.flatMap(s=>s[1]), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const dlg=document.createElement('dialog')
 dlg.id='bean-learn';dlg.setAttribute('aria-labelledby','learn-title')
 document.body.append(dlg)
 const launch=document.createElement('button')
 launch.id='learn-open';launch.title='Help and tutorials (?)';launch.setAttribute('aria-label','Help and tutorials');launch.innerHTML=Workbench.glyph('help')
 q('#wb-theme').before(launch)
 const open=()=>{if(!dlg.open){if(document.querySelector('dialog[open]'))return;dlg.showModal()} }
 const hide=()=>{try{localStorage.setItem(key,'1')}catch{};dlg.close()}
 const current=()=>{const path=location.hash.slice(1).split('/');return path[0]==='projects'&&['rosters','new','inspect'].includes(path[1])?(path[1]==='inspect'?'cad-'+path[2]:path[1]):document.body.dataset.page}
 const find=id=>pages.find(p=>p[0]===id)||pages[0]
 const button=(act,text,cls='')=>'<button type="button" class="'+cls+'" data-do="'+act+'">'+text+'</button>'
 const close='<button class="learn-x" data-do="close" aria-label="Close tutorial">×</button>'
 let step=0,selected,clean=()=>{},tour=false
 function mount(content,mode){
  clean();clean=()=>{};tour=mode==='tour'
  dlg.className='learn-'+mode;dlg.innerHTML=content;open()
  dlg.querySelector('#learn-title').focus({preventScroll:true})
 }
 function help(id=current()){
  selected=find(id)
  mount('<header><h2 id="learn-title" tabindex="-1">Workbench help</h2>'+close+'</header><div class="learn-actions">'+button('start','Start full tour','learn-hot')+button('camera','Practice camera')+button('here','This page')+'</div><input type="search" placeholder="Search pages and questions…" aria-label="Search pages and questions"><div class="learn-grid"><nav aria-label="Help topics"></nav><article></article></div>','library')
  const input=dlg.querySelector('input')
  input.oninput=()=>list(input.value)
  list('');article()
 }
 function list(term){
  const nav=dlg.querySelector('nav')
  nav.innerHTML=sections.map(([name,rows])=>{
   const matches=rows.filter(p=>(name+' '+p.slice(1).join(' ')).toLowerCase().includes(term.trim().toLowerCase()))
   return matches.length?'<h4>'+name+'</h4>'+matches.map(p=>button('topic:'+p[0],esc(p[1]),p===selected?'picked':'')).join(''):''
  }).join('')||'<p>No matches. Try “fit” or “run”.</p>'
  nav.querySelector('.picked')?.scrollIntoView({block:'nearest'})
 }
 function article(){
  const [id,title,a,b,faq,answer]=selected, box=dlg.querySelector('article')
  box.innerHTML='<small>'+sections.find(s=>s[1].includes(selected))[0]+'</small><h3 tabindex="-1">'+esc(title)+'</h3><ol><li>'+esc(a)+'</li><li>'+esc(b)+'</li></ol><h4>Frequently asked</h4><details open><summary>'+esc(faq)+'</summary><p>'+esc(answer)+'</p></details><details><summary>How do I return to this guide?</summary><p>Use Help in the sidebar or the question mark in the top bar. Press ? from the main workspace.</p></details>'+(!['run','rosters','new'].includes(id)?button('visit','Open page →','learn-hot'):'')+button('nextTopic','Next guide')
  box.scrollTop=0
 }
 const steps=[
 ['','Welcome to BEAN','Start with a robot, inspect its mechanisms and try the camera. This short tour leaves your work untouched.'],
 ['#tabs [data-route="projects"]','Start with a robot','Robots & projects brings together complete builds. Filter by game, open a robot, then choose its CAD or motion study.'],
 ['#wb-search','Jump to a page','Use Search or Ctrl K (⌘ K on Mac) to find a tool, team or concept without navigating back through menus.'],
 ['camera','Move around a model','Drag to orbit. Scroll or pinch to zoom. Right-drag to pan. Try the buttons below, then Fit to reset.'],
 ['#tabs [data-route="animations"]','See what moves','Choose a motion and watch one handoff. Replay it before changing a setting. For a live match, open Playground.'],
 ['#tabs [data-route="runs"]','Start your own design','In Agent, create a game brief or resume a saved run. In Concept Studio, duplicate a design before experimenting.'],
 ['#learn-open','Help follows you','Open the question mark for the current page, FAQs and every walkthrough. Use This page to return to the guide for your workspace.']]
 function show(i,practice=false){
  step=i
  const [sel,title,body]=steps[i],cam=sel==='camera'
  const visual=cam||i===0
  mount('<div class="learn-ring"></div><section><header><small>'+(practice?'Camera practice':'Getting started &nbsp; / &nbsp; '+(i+1)+' of '+steps.length)+'</small>'+close+'</header>'+
   (visual?'<canvas width="680" height="292" aria-label="Interactive robot camera practice"></canvas>':'')+
   '<h2 tabindex="-1" id="learn-title">'+title+'</h2><p>'+body+'</p>'+
   (cam?'<div class="learn-controls">'+button('orbit','Orbit')+button('pan','Pan')+button('minus','− Zoom')+button('plus','+ Zoom')+button('fit','Fit')+'</div>':'')+
   (practice?'':'<progress value="'+(i+1)+'" max="'+steps.length+'"></progress>')+
   '<footer>'+button('close',practice?'Close':'Skip tour')+'<span></span>'+(practice?button('help','Back to help','learn-hot'):(i?button('back','Back'):'')+button('next',!i?'Take the tour →':i===steps.length-1?'Finish':'Next →','learn-hot'))+'</footer></section>','tour')
  const card=dlg.querySelector('section'),ring=dlg.firstElementChild
  function position(){
   const anchor=sel&&!cam?q(sel):null,rect=anchor?.getBoundingClientRect()
   const r=rect&&rect.width&&rect.x>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight?rect:anchor?q('#rail-toggle').getBoundingClientRect():null
   let x=(innerWidth-card.offsetWidth)/2,y=(innerHeight-card.offsetHeight)/2
   if(r&&r.width&&r.x>=0&&r.bottom+28+card.offsetHeight<innerHeight){
    Object.assign(ring.style,{display:'block',left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'})
    x=Math.min(innerWidth-card.offsetWidth-14,Math.max(14,r.left));y=r.bottom+16
   }else ring.style.display='none'
   card.style.left=x+'px';card.style.top=y+'px'
  }
  position();window.addEventListener('resize',position)
  const stop=visual?camera(dlg.querySelector('canvas'),!cam):()=>{}
  clean=()=>{stop();window.removeEventListener('resize',position)}
 }
 // Orthographic practice scene. Sort faces by depth as the orbit changes.
 function camera(c,auto){
  const ctx=c.getContext('2d'),model=[],pts=new Map()
  function box(x,y,z,a,b,d,color){
   const v=Array.from({length:8},(_,n)=>[x+(n&1?a:-a),y+(n&2?b:-b),z+(n&4?d:-d)])
   for(const face of ['0132','4576','0154','2376','0462','1573'])model.push([Array.from(face,k=>v[k]),color])
  }
  box(0,0,-.35,1.35,1.12,.19,'#3677e8')
  box(0,0,-.1,1.19,.96,.08,'#cad9ef')
  for(const s of [-1,1]){
   for(const u of [-1,1])box(s*.93,u*.8,-.62,.23,.23,.16,'#60758f')
   box(-.65,s*.72,.4,.09,.07,.5,'#a4bbda')
   box(.74,s*.72,.24,.08,.07,.34,'#a4bbda')
   box(.04,s*.72,.55,.75,.08,.07,'#edf6ff')
  }
  box(-.65,0,.88,.17,.84,.13,'#57dec3');box(.75,0,.57,.14,.82,.12,'#57dec3')
  let yaw=.67,pitch=.47,zoom=1,x=0,y=0,id,prev=0
  const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
  function draw(){
   ctx.clearRect(0,0,c.width,c.height)
   zoom=clamp(zoom,.45,2.6);pitch=clamp(pitch,-1.5,1.5);x=clamp(x,-240,240);y=clamp(y,-105,105)
   const project=([a,b,d])=>{
    const t=a*Math.sin(yaw)+b*Math.cos(yaw)
    return [340+x+80*zoom*(a*Math.cos(yaw)-b*Math.sin(yaw)),150+y+80*zoom*(t*Math.sin(pitch)-d*Math.cos(pitch)),t*Math.cos(pitch)+d*Math.sin(pitch)]
   }
   model.map(([v,k])=>{const p=v.map(project);return [p,k,p.reduce((s,e)=>s+e[2],0)]}).sort((a,b)=>a[2]-b[2]).forEach(([p,k])=>{
    ctx.beginPath();p.forEach(([u,v])=>ctx.lineTo(u,v));ctx.closePath();ctx.fillStyle=k;ctx.fill();ctx.strokeStyle='#192f4d';ctx.lineWidth=2;ctx.stroke()
   })
  }
  function tick(t){if(prev)yaw+=Math.min(50,t-prev)*.00042;prev=t;draw();id=requestAnimationFrame(tick)}
  draw();if(auto&&!matchMedia('(prefers-reduced-motion: reduce)').matches)id=requestAnimationFrame(tick)
  c.oncontextmenu=e=>e.preventDefault()
  c.onwheel=e=>{e.preventDefault();zoom*=Math.exp(-e.deltaY*.0015);draw()}
  c.onpointerdown=e=>{cancelAnimationFrame(id);c.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
  c.onlostpointercapture=e=>pts.delete(e.pointerId)
  c.onpointermove=e=>{
   const old=pts.get(e.pointerId);if(!old)return
   const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
   if(pts.size===2){
    const other=[...pts.values()].find(o=>o!==old),dist=a=>Math.hypot(a.clientX-other.clientX,a.clientY-other.clientY)
    zoom*=Math.max(1,dist(e))/Math.max(1,dist(old))
   }else if(e.buttons&2){x+=dx*680/c.clientWidth;y+=dy*292/c.clientHeight}
   else{yaw+=dx*.012;pitch+=dy*.012}
   pts.set(e.pointerId,e);draw()
  }
  c.action=k=>{if(k==='fit'){yaw=.67;pitch=.47;zoom=1;x=y=0}
   if(k==='orbit')yaw+=.5;if(k==='pan')x=x>=150?-80:x+50
   if(k==='plus')zoom*=1.22;if(k==='minus')zoom/=1.22;draw()}
  return ()=>cancelAnimationFrame(id)
 }
 dlg.onclick=e=>{
  const k=e.target.closest('button')?.dataset.do
  if(!k)return
  if(k==='close')return hide()
  if(k==='start')return show(0)
  if(k==='help')return help(selected?.[0])
  if(k==='here')return help()
  if(k==='camera')return show(3,true)
  if(k==='back')return show(step-1)
  if(k==='next')return step===steps.length-1?hide():show(step+1)
  if(k==='visit'){hide();tab(selected[0]);return}
  if(k.startsWith('topic:')||k==='nextTopic'){
   selected=k==='nextTopic'?pages[(pages.indexOf(selected)+1)%pages.length]:find(k.slice(6))
   const input=dlg.querySelector('input');if(k==='nextTopic')input.value=''
   list(input.value);article();dlg.querySelector('h3').focus({preventScroll:true});return
  }
  dlg.querySelector('canvas')?.action(k)
 }
 dlg.oncancel=e=>{e.preventDefault();hide()}
 dlg.onclose=()=>{clean();try{localStorage.setItem(key,'1')}catch{};launch.focus({preventScroll:true})}
 document.addEventListener('keydown',e=>{
  if(dlg.open){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();hide()}return}
  if(e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();help()}
 },true)
 Workbench.help=launch.onclick=()=>{if(document.body.classList.contains('menu-open'))Workbench.menu();help()}
 q('#wb-help').innerHTML=Workbench.glyph('help')+'<span>Help & tutorials</span>'
 q('#wb-help').setAttribute('aria-label','Help and tutorials')
 let seen=false;try{seen=!!localStorage.getItem(key)}catch{}
 if(!seen&&(!location.hash||location.hash==='#projects')&&!document.querySelector('dialog[open]'))show(0)
})()
