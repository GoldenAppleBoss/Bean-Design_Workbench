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
 const open=()=>{if(!dlg.open){if(document.querySelector('dialog[open]'))return;tour?dlg.show():dlg.showModal()} }
 const hide=()=>{clean();clean=()=>{};remember();dlg.close();tour=false;launch.focus({preventScroll:true})}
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
  if(tour&&dlg.open)hide();selected=find(id)
  mount('<header><h2 id="learn-title" tabindex="-1">Workbench help</h2>'+close+'</header><div class="learn-actions">'+button('start','Start full tour','learn-hot')+button('camera','Live CAD tour')+button('here','This page')+'</div><input type="search" placeholder="Search pages and questions…" aria-label="Search pages and questions"><div class="learn-grid"><nav aria-label="Help topics"></nav><article></article></div>','library')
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
 // A nonmodal dialog keeps the highlighted page and its embedded viewer interactive.
 const steps=[
 ['projects','', 'Explore the Workbench','Follow a real robot from the catalog to the CAD inspector and a motion test. Next opens each page. Skip or close at any time.'],
 ['projects','.rg-grid [href="#projects/lowline"], .rg-grid [href*="summit"], .rg-card:has(img[src*="summit"])','Find Lowline','Choose Lowline to continue into its Summit H project.'],
 ['summit','.hub-action[onclick*="cad-summit"]','Open the assembly','Choose View CAD to inspect Lowline Summit H. The inspector loads the full assembly, so give it a moment.','click'],
 ['cad-summit','@canvas[data-engine]','Orbit the robot','Drag over the robot with one finger or the left mouse button. Look underneath the frame for the four drive modules.','orbit'],
 ['cad-summit','@canvas[data-engine]','Zoom into a corner','Point at a wheel and scroll, or pinch with two fingers. Right-drag to pan. Double-click a part to center it.','zoom'],
 ['cad-summit','@#views [title="View Fit"]','Fit the assembly','Press Fit to frame the robot again. With the viewer focused, F also works.','fit'],
 ['cad-summit','@#views [title="View Top"]','Check the hopper','Choose Top to see the lid and the two lanes. Use Corner to return to an angled view.','click'],
 ['animations','#motion-filter','Find a motion','Filter by robot to narrow the list. Next opens Summit’s pickup and shot test.'],
 ['summit-shot','@#simCamera button:nth-child(2)','Follow the ball','Choose Side, then watch the pickup and shot sequence. Follow the ball from the intake to the belts.','click'],
 ['playground','@#cam','Change the field camera','Try a different camera in Playground. Compare the view of your robot with the space available around it.'],
 ['simulation','@#game','Compare match outcomes','Choose a game in Simulation. Keep the schedule and opponents fixed while comparing robot choices.'],
 ['runs','button[onclick*="create"]','Start a design run','Use the game brief to begin a run. You can return here later to resume one. This tour leaves saved runs alone.'],
 ['home','select[aria-label="Isolate mechanism"]','Explore a concept','In Concept Studio, isolate a mechanism to see its place in the design. Duplicate the concept before experimenting.'],
 ['process','[aria-label="Study settings"]','Inspect a study','Open Study settings to check assumptions before running a comparison.'],
 ['robots','#family','Find design references','Filter the robot library by mechanism family. Select a team to review its evidence.'],
 ['projects','#learn-open','Return whenever you like','Use the question mark for this page’s guide, FAQs or another live CAD session.']]
 let practice=false
 const remember=()=>{try{localStorage.setItem(key,'1')}catch{}}
 // Robot forms are not saved until submitted.
 const unsaved=()=>{
  const form=q('.rg-form')
  return form&&(form.querySelector('.rg-editor:not([hidden])')||[...form.querySelectorAll('input,textarea')].some(el=>el.value!==el.defaultValue))
 }
 function show(i,short=false){
  const [page,selector,title,body,action]=steps[i],inside=selector.startsWith('@')
  const leaving=document.body.dataset.page!==page||page==='projects'&&location.hash.startsWith('#projects/')
  if(leaving&&unsaved()&&!confirm('Leave this page? Unsaved robot details will be lost.'))return
  clean();clean=()=>{}
  if(dlg.open&&!tour)dlg.close()
  step=i;practice=short
  const first=short?3:0,last=short?6:steps.length-1
  if(leaving)tab(page)
  mount('<div class="learn-ring" hidden></div><section><header><small>'+(short?'Live CAD':'Site tour')+' · '+(i-first+1)+' / '+(last-first+1)+'</small>'+close+'</header>'+
   '<h2 tabindex="-1" id="learn-title">'+title+'</h2><p>'+body+'</p>'+
   '<div role="status" class="learn-note"></div><progress value="'+(i-first+1)+'" max="'+(last-first+1)+'"></progress>'+
   '<footer>'+button('close','Skip tour')+'<span></span>'+(i>first?button('back','Back'):'')+button('next',i===last?'Finish':!i?'Start tour →':action?'Skip step':'Next →','learn-hot')+'</footer></section>','tour')
  const card=dlg.querySelector('section'),ring=dlg.firstElementChild,note=dlg.querySelector('.learn-note'),next=dlg.querySelector('[data-do=next]')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let node,frame,doc,anim,disposed=false,done=false,tick,observer,raf
  const start=performance.now()
  const ac=new AbortController()
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:ac.signal})
  function complete(){
   if(done||disposed)return
   done=true;note.textContent='✓ '+({orbit:'Orbit gesture detected',zoom:'Zoom gesture detected',fit:'Fit selected'}[action]||'Control selected')
   next.textContent=i===last?'Finish':'Next →'
  }
  function place(){
   const w=innerWidth,h=innerHeight,cw=card.offsetWidth,ch=card.offsetHeight
   let x=(w-cw)/2,y=selector?h-ch-12:(h-ch)/2
   ring.hidden=true
   if(node?.isConnected){
    const b=node.getBoundingClientRect(),f=frame?.getBoundingClientRect()
    const l=Math.max(4,(f?.left||0)+Math.max(0,b.left)),t=Math.max(4,(f?.top||0)+Math.max(0,b.top))
    const r=Math.min(w-4,f?.right??w,(f?.left||0)+b.right),bottom=Math.min(h-4,f?.bottom??h,(f?.top||0)+b.bottom)
    if(r>l&&bottom>t){
     ring.hidden=false
     Object.assign(ring.style,{left:l-3+'px',top:t-3+'px',width:r-l+6+'px',height:bottom-t+6+'px'})
     const left=l-cw-18,right=r+18
     if(right+cw<=w-10){x=right;y=(t+bottom-ch)/2}
     else if(left>=10){x=left;y=(t+bottom-ch)/2}
     else y=t>h-bottom?10:h-ch-10
    }
   }
   card.style.left=Math.max(6,Math.min(w-cw-6,x))+'px'
   card.style.top=Math.max(6,Math.min(h-ch-6,y))+'px'
  }
  const refresh=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(place)}
  function escape(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();hide()}}
  function scenePending(el){return el.tagName==='CANVAS'&&!doc.querySelector('#views [title="View Fit"]')}
  function bind(){
   if(!selector)return
   frame=inside?q('#view iframe'):null
   const currentDoc=inside?frame?.contentDocument:document
   if(doc!==currentDoc&&currentDoc&&inside){
    listen(currentDoc,'keydown',escape);listen(currentDoc,'scroll',refresh)
    listen(frame.contentWindow,'resize',refresh)
   }
   doc=currentDoc
   const el=doc?.querySelector(inside?selector.slice(1):selector.startsWith('#learn')?selector:'#view '+selector)
   if(!el?.getBoundingClientRect().width||scenePending(el)){
    note.textContent=performance.now()-start<9500?inside?'Loading live controls…':'Locating the control…':'Control unavailable. You can go back or continue.'
    place();return
   }
   node=el;note.textContent=''
   const scene=node.tagName==='CANVAS'
   if(inside)frame.scrollIntoView({block:'nearest',behavior:'instant'})
   if(!scene&&node!==launch)node.scrollIntoView({block:'center',inline:'nearest',behavior:reduce?'instant':'smooth'})
   if(!reduce&&!scene&&node.offsetWidth<innerWidth*.84){
    const scale=node.offsetWidth<145?1.16:1.05
    anim=node.animate([{scale:'1'},{scale:String(scale),offset:.65},{scale:String(scale)}],{duration:440,easing:'ease-out',fill:'forwards'})
    anim.onfinish=refresh
   }
   if(i===1)listen(node,'click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault();e.stopPropagation()
    setTimeout(()=>{if(!disposed)show(2)},0)
   })
   if(action==='click'||action==='fit')listen(node,'click',()=>{
    complete()
    if(i===2)setTimeout(()=>{if(!disposed&&document.body.dataset.page==='cad-summit')show(3)},0)
   })
   if(action==='fit')listen(doc,'keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.target.closest('input,textarea,select'))complete()})
   if(scene){
    const fingers=new Map()
    let span=0
    const distance=()=>{const [a,b]=fingers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
    listen(node,'pointerdown',e=>{fingers.set(e.pointerId,e);if(fingers.size===2)span=distance()})
    for(const k of ['pointerup','pointercancel','lostpointercapture'])listen(node,k,e=>fingers.delete(e.pointerId))
    listen(node,'pointermove',e=>{
     const p=fingers.get(e.pointerId);if(!p)return
     if(action==='orbit'&&fingers.size===1&&p.button===0&&Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)>10)complete()
     if(action==='zoom'&&fingers.size===2){fingers.set(e.pointerId,e);if(Math.abs(distance()-span)>5)complete()}
    })
    if(action==='zoom')listen(node,'wheel',e=>{if(e.deltaY)complete()})
   }
   observer=new ResizeObserver(refresh);observer.observe(node);observer.observe(card)
   place()
  }
  listen(window,'resize',refresh);listen(document,'scroll',refresh)
  place();bind()
  tick=setInterval(()=>{
   if(document.body.dataset.page!==page){
    if(i===2&&document.body.dataset.page==='cad-summit')show(3)
    else hide()
   }else if(!node?.isConnected||frame&&(!frame.isConnected||frame.contentDocument!==doc)){anim?.cancel();observer?.disconnect();bind()}
  },300)
  clean=()=>{disposed=true;clearInterval(tick);cancelAnimationFrame(raf);observer?.disconnect();anim?.cancel();ac.abort()}
 }
 dlg.onclick=e=>{
  const k=e.target.closest('button')?.dataset.do
  if(!k)return
  if(k==='close')return hide()
  if(k==='start')return show(0)
  if(k==='here')return help()
  if(k==='camera')return show(3,true)
  if(k==='back')return show(step-1,practice)
  if(k==='next')return step===(practice?6:steps.length-1)?hide():show(step+1,practice)
  if(k==='visit'){hide();tab(selected[0]);return}
  if(k.startsWith('topic:')||k==='nextTopic'){
   selected=k==='nextTopic'?pages[(pages.indexOf(selected)+1)%pages.length]:find(k.slice(6))
   const input=dlg.querySelector('input');if(k==='nextTopic')input.value=''
   list(input.value);article();dlg.querySelector('h3').focus({preventScroll:true});return
  }

 }
 dlg.oncancel=e=>{e.preventDefault();hide()}
 document.addEventListener('keydown',e=>{
  if(dlg.open){
   if(q('dialog[open]:not(#bean-learn)'))return
   if(tour&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopImmediatePropagation();Workbench.search();return}
   if(!tour||dlg.contains(e.target))e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();hide()}
   return
  }
  if(e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();help()}
 },true)
 Workbench.help=launch.onclick=()=>{if(document.body.classList.contains('menu-open'))Workbench.menu();help()}
 q('#wb-help').innerHTML=Workbench.glyph('help')+'<span>Help & tutorials</span>'
 q('#wb-help').setAttribute('aria-label','Help and tutorials')
 let seen=false;try{seen=!!localStorage.getItem(key)}catch{}
 if(!seen&&(!location.hash||location.hash==='#projects')&&!document.querySelector('dialog[open]'))show(0)
})()
