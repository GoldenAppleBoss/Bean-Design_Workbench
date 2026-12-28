// Workbench field guide. Lessons bind to real controls in the current page and same-origin viewers.
;(async function(){
 await window.__beanAppReady
 if(!document.body.dataset.page)return
 const q=s=>document.querySelector(s)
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
 sections[0][1].push(
 ['models','Playground models','Filter the model catalog by game. Search for a team or revision within the results.','Open a card to inspect versions before changing a roster.','Why are there several similar robots?','The library includes revisions and game-specific variants. Check the label and season.'],
 ['project-info','Project details','Check the current revision and read its description.','Review the history before choosing a version for the field.','Does inspecting a revision activate it?','Opening a record shows its details. Use the explicit version controls to change the active selection.'],
 ['edit','Edit project details','Check the name, game and year of the project.','Save only if you intended to change the record.','Where should a new assembly go?','Use Add version to preserve older geometry.'],
 ['add','Add a version','Choose a clear label and describe what changed.','Check the file type and performance profile before saving.','Does the file determine performance?','Verify the profile separately. It drives the match behavior.'])
 const pages=sections.flatMap(s=>s[1]), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 // A phone needs the whole viewport for the live stage. Scroll the frame
 // below the sticky bar once on entry, never as the user manipulates the model.
 const phone=matchMedia('(max-width:600px),(pointer:coarse) and (max-width:1000px)')
 function revealStage(){
  const frame=q('#view .hub-player iframe')
  if(frame&&phone.matches)requestAnimationFrame(()=>{
   if(frame.isConnected&&!document.querySelector('dialog[open]'))frame.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 new MutationObserver(revealStage).observe(q('#view'),{childList:true})
 const dlg=document.createElement('dialog')
 dlg.id='bean-learn';dlg.setAttribute('aria-labelledby','learn-title')
 document.body.append(dlg)
 const launch=document.createElement('button')
 launch.id='learn-open';launch.title='Help and tutorials (?)';launch.setAttribute('aria-label','Help and tutorials');launch.innerHTML=Workbench.glyph('help')
 q('#wb-theme').before(launch)
 const open=()=>{if(!dlg.open){tour?dlg.show():dlg.showModal()} }
 const hide=()=>{const intro=dlg.classList.contains('learn-welcome');clean();clean=()=>{};dlg.close();tour=false;launch.focus({preventScroll:true});if(intro)revealStage()}
 const current=()=>{
  const [,area]=location.hash.slice(1).split('/')
  if(document.body.dataset.page!=='projects'||!area)return document.body.dataset.page
  return ['models','edit','add','new','rosters'].includes(area)?area:'project-info'
 }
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
  mount('<header><h2 id="learn-title" tabindex="-1">Workbench help</h2>'+close+'</header><div class="learn-actions">'+button('start','Start full tour','learn-hot')+button('camera','CAD workshop')+button('here','This page')+button('overview','Welcome')+'</div><input type="search" placeholder="Search pages and questions…" aria-label="Search pages and questions"><div class="learn-grid"><nav aria-label="Help topics"></nav><article></article></div>','library')
  const input=dlg.querySelector('input')
  input.oninput=()=>list(input.value)
  list('');article()
 }
 function list(term){
  const nav=dlg.querySelector('nav')
  nav.innerHTML=sections.map(([name,rows])=>{
   const matches=rows.filter(p=>(name+' '+p.slice(1).join(' ')+' '+(lessons[p[0]]||[]).flat().join(' ')).toLowerCase().includes(term.trim().toLowerCase()))
   return matches.length?'<h4>'+name+'</h4>'+matches.map(p=>button('topic:'+p[0],esc(p[1]),p===selected?'picked':'')).join(''):''
  }).join('')||'<p>No matches. Try “fit” or “run”.</p>'
  nav.querySelector('.picked')?.scrollIntoView({block:'nearest'})
 }
 function article(){
  const [id,title,a,b,faq,answer]=selected, box=dlg.querySelector('article')
  box.innerHTML='<small>'+sections.find(s=>s[1].includes(selected))[0]+'</small><h3 tabindex="-1">'+esc(title)+'</h3>'+button('lesson',art('intro')+'Start page tour','learn-hot')+'<div class="learn-count">'+course(id).length+' guided actions</div><ol><li>'+esc(a)+'</li><li>'+esc(b)+'</li></ol><h4>Frequently asked</h4><details open><summary>'+esc(faq)+'</summary><p>'+esc(answer)+'</p></details><details><summary>How do I return to this guide?</summary><p>Use Help in the sidebar or the question mark in the top bar. Press ? from the main workspace.</p></details>'+(!['run','rosters','new'].includes(id)?button('visit','Open page →'):'')+button('nextTopic','Next guide')
  box.scrollTop=0
 }
 // A nonmodal dialog keeps the highlighted page and its embedded viewer interactive.
 // A lesson names a live control and the event that demonstrates its use.
 const press=(s,t,b)=>[s,t,b,'click'], change=(s,t,b)=>[s,t,b,'change']
 const type=(s,t,b)=>[s,t,b,'input'], read=(s,t,b)=>[s,t,b,'read']
 const view=(name,b)=>press('@#views [title="View '+name+'"]',name+' view',b)
 const catalog=press('.rg-card[href="#projects/lowline"]','Find Lowline','Select the Lowline card. We’ll follow its Summit H revision from a parked assembly to a working intake.')
 const filterGame=change('select[aria-label="Filter by game"]','Narrow the catalog','Change the game filter to see which robots competed under the same constraints.')
 const lessons={
 projects:[filterGame,change('select[aria-label="Filter by game"]','Bring back the catalog','Choose All games again so you can search across seasons.'),type('input[aria-label="Search robots"]','Find a revision','Type Lowline in the robot search. Check the revision on the card before opening it.'),catalog],
 concepts:[read('.hub-row','Recognize a saved concept','Focus the highlighted concept using Tab. Check its name before opening a working copy.'),press('button[onclick*="home"]','Move into Studio','Choose Open Studio. Use the concept list to switch designs before you duplicate or export one.')],
 animations:[change('#motion-filter','Pick a robot','Change the robot filter. The list now shows only the available motions for that robot.'),press('.hub-reel','Run a motion','Open the highlighted clip. Use Help on that page for the controls specific to the motion.')],
 playground:[change('@#game','Choose a field','Switch games to load another field. Its scoring rules and available robots change together.'),change('@#cam','Choose a viewpoint','Change the camera to see the field from a different perspective.'),press('@#tags','Identify the teams','Toggle the labels to see which robot belongs to each alliance.'),change('@#player','Choose a driver','Switch the controlled player. Check its position before driving.'),change('@#rate','Slow the action','Change playback speed to inspect a close handoff or collision.'),press('@#home','Recover the view','Use the camera home control to frame the action again.')],
 simulation:[change('@#game','Set the rules','Change the game. The available designs follow the selected season.'),change('@#design','Choose your design','Switch the robot under test. Keep its partners fixed for a fair comparison.'),change('@#first','Choose a partner','Change the first partner and note which role it fills.'),change('@#second','Test a weaker lineup','Change the second partner to check how the team performs with a different alliance.'),change('@#rounds','Set the sample size','Change the number of rounds. More rounds help distinguish recurring performance from a lucky match.'),change('@#skill','Set driver skill','Adjust skill before projecting the season. Keep the seed fixed when comparing runs.')],
 runs:[press('details summary','Understand the handoff','Toggle How agents work to review what leaves the browser and what comes back.'),press('button[onclick*="create"]','Prepare the first pass','Open New brief. No task is submitted when you open this form.')],
 create:[press('details summary','Review the constraints','Toggle the first checklist. Keep mandatory limits separate from design preferences.'),read('[name="title"]','Identify the game','Focus the title field. Use a descriptive season and game name when you fill this in.'),read('[name="goal"]','Define success','Focus the goal field. Describe measurable outcomes before committing to a layout.'),read('[name="constraints"]','Record hard limits','Focus the constraints field. Include the actual shop, schedule and size limits. Review the whole brief before export.')],
 home:[change('[aria-label="Isolate mechanism"]','See one mechanism','Change the isolation filter to look past the surrounding structure.'),change('[aria-label="Isolate mechanism"]','Restore context','Choose the whole robot again. Check the space needed for travel.'),press('button[onclick*="compare"]','Compare alternatives','Choose Compare to check differences between designs. Duplicate a concept before making edits.')],
 process:[change('[aria-label="Camera view"]','Inspect the layout','Change the camera view. A side view helps reveal heights and transfer gaps.'),press('[aria-label="Toggle piece path"],[title="Toggle piece path"]','Trace the piece','Toggle the piece path. Follow each handoff from entry through scoring.'),press('[aria-label="Fit model"],[title="Fit model"]','Frame the mechanism','Fit the model to recover the entire robot.'),type('#model-range','Inspect deployment','Move the position slider. Stop partway through travel and inspect the closest approach.')],
 examples:[press('button[aria-pressed="false"]','Switch studies','Select the second worked study. Identify its baseline before comparing alternatives.'),press('button[aria-pressed="false"]','Compare assumptions','Return to the previous study. Check which assumptions carry over and which are game specific.')],
 heist:[change('[aria-label="Partner 1"]','Choose an alliance','Switch the first partner. Read the scoring responsibilities that remain with BEAN.'),change('[aria-label="Opponent 1"]','Add opposition','Change one opponent and compare the matchup with the original alliance.'),change('[aria-label="Partner 1 pace"]','Stress the plan','Adjust partner pace. Watch whether ranking point opportunities survive slower cycles.')],
 architecture:[change('#arch-a','Choose an archetype','Change the first layout. Trace the piece path from pickup to scoring.'),change('#arch-b','Choose a rival','Change the second layout and compare packaging under the same rules.'),press('details summary','Check the reasoning','Toggle the first design stage to review the game assumptions behind the comparison.')],
 explore:[press('button[onclick*="sources"]','Search mechanisms','Choose Mechanism search. Look for a specific physical function, such as centering a piece.'),read('input[type="search"],input[type="text"],textarea','Frame a comparison','Focus the search field. Compare two solutions to the same task before pinning evidence.')],
 review:[read('[name="issue"],#issue','Identify the risk','Focus the issue field. Name the affected part, revision and failure mode.'),read('[name="test"],#test','Define the test','Focus the test field. Include units, a limit and a repeatable measurement.'),read('[name="person"],#person','Assign responsibility','Focus the owner field. Set priority before using Add item. This exercise does not submit a review.')],
 cad:[read('[name="job"],#job','Define the handoff','Focus the job selector to locate the available modeling tasks.'),read('[name="request"],#request','Specify the deliverable','Focus the request. Describe the exact scope and required interfaces.'),press('details summary','Link the assembly','Toggle the existing assembly panel. An authorized modeler can return the matching record here.')],
 robots:[change('#year','Choose a season','Change the season to compare robots facing the same game.'),change('#family','Filter by mechanism','Choose a family to narrow the dossiers by physical function.'),press('button[data-robot]','Check a dossier','Choose a team. Compare the mechanism description with the available images and CAD.')],
 tree:[press('a[href="#tree/decisions"]','Follow the decision sequence','Open Decision sequence and identify the next unresolved design question.'),press('a[href="#tree/archetypes"]','Compare layouts','Open Robot archetypes to compare different answers to the same game.'),type('#lib-find','Trace a mechanism','Enter a function such as intake. Trace a reference back to the original team.')],
 architectures:[change('#lesson-year','Limit the season','Switch years to compare lessons from a single game.'),type('#lesson-query','Describe a function','Enter a mechanism name or constraint. Start broad if the results are sparse.'),press('text=Apply','Filter the lessons','Apply the search. Read the original evidence before carrying a lesson into another season.')],
 bench:[change('#benchmark-year','Select the season','Change the year. Compare events with the same game and scoring scale.'),change('#benchmark-type','Choose an event type','Change the event category to narrow the comparison.'),change('#benchmark-week','Match the timing','Select a competition week. Late-season scores may reflect more practice and upgrades.')],
 binders:[change('#year','Choose a season','Change the season to locate the relevant collection.'),change('#binder-status','Check evidence status','Change the status filter. Separate available material from missing evidence.')],
 matrix:[change('#arch-step','Select a decision','Choose a design step. Identify which decisions must already be settled.'),press('details summary','Inspect the requirements','Toggle the first requirements panel. Separate hard constraints from scored preferences.'),press('#arch-next','Follow the sequence','Advance one decision and check how the earlier evidence informs this one.')],
 agent:[type('#ev-query','Specify a physical problem','Type a problem such as low pickup rather than a team name.'),press('text=Find evidence','Check the evidence','Choose Find evidence. Look for a source that identifies the actual geometry.'),press('details summary','Read the limits','Toggle the evidence details. Check what the available measurements can support.')],
 games:[press('button[data-game="2025"]','Read one season','Choose REEFSCAPE and identify its scoring objects.'),press('button[data-game="2026"]','Change seasons','Open REBUILT. Check the new game conditions before reusing an older design.')],
 context:[press('[data-context="AGENT_CONTEXT"]','Read the project context','Open the agent context document and identify the durable requirements.'),press('[data-context="EVIDENCE_AND_VERSIONS"]','Check the revision','Open the evidence and versions document. Match the claim to a specific revision.')],
 replay:[change('#replay-year','Pick a season','Choose a year to narrow the recordings.'),change('#replay-filter','Choose a recording type','Change the video filter. Record the timestamp and what happens just before contact.')],
 einstein:[change('#year','Select a championship','Switch seasons before comparing alliance strategies.'),change('#evidence-filter','Check the evidence','Change the evidence filter to find matches with the detail you need.')],
 sources:[type('#source-search','Find a source','Enter a team or mechanism. Identify the original document or recording.'),type('#source-search','Broaden the search','Edit or clear the query. Compare the available primary sources before citing one.')],
 audit:[read('table tr:has(td)','Read a gap','Select the highlighted row. Check the year, team and reason that this evidence remains provisional.'),read('table tr:has(td) + tr','Compare coverage','Select the next row. Identify which source would address the gap before relying on this design.')],
 'reference-f':[change('#cad-state','Change the archived pose','Select another operating position and check its envelope.'),press('#pose-switch','Compare endpoints','Toggle the pose to compare the stowed and working geometry.')]}
 lessons.beforecore=lessons.playground.slice(1)
 lessons.new=[read('[name=name]','Identify your robot','Focus the robot name. Names identify a project across multiple versions.'),read('[name=game]','Match the game','Focus the game selector. This choice determines the available roster.'),read('[name=label]','Name the revision','Focus the version label. Check the scale and file type before importing. No upload is required here.')]
 lessons.rosters=[read('input[type=checkbox]','Read the active lineup','Use Tab to focus a roster checkbox. A check means the robot is included. Leave the lineup unchanged during practice.'),read('[data-act=every]','Find the full roster','Focus Show all using Tab to locate the roster control. Check assignments before changing them.')]
 lessons.run=[read('h2,h1','Identify the active pass','Select the heading. Confirm the revision before downloading or returning a task.'),read('details summary,button','Review available actions','Focus the highlighted control using Tab. Verify the task ID and open decisions before importing a reply.')]
 lessons.retention=['q-v','q-a','q-mu','q-pre'].map((id,j)=>type('#'+id,['Entry speed','Deceleration','Surface friction','Preload'][j],'Adjust this slider and watch the retention result. Keep the other three inputs fixed for this trial.'))
 lessons.examples=[...lessons.examples,...lessons.process]
 lessons.home.splice(2,0,press('text=Side','Check the profile','Switch to Side to inspect the robot height and forward reach.'),press('text=Fit','Recover the whole design','Choose Fit to recenter the assembly.'),press('#st-play','See the sweep','Toggle deployment and watch the space the mechanism needs.'))
 const camera=[
 ['@canvas[data-engine]','Orbit the assembly','Drag across empty space around the robot with one finger or the left mouse button. Check how the structure connects underneath.','orbit'],
 ['@canvas[data-engine]','Zoom into a joint','Point at the assembly and scroll, or pinch with two fingers. Right-drag to pan without changing your angle.','zoom'],
 ['@#views [title="View Fit"]','Recover the full view','Select Fit or press F with the viewer focused. This frames all visible parts.','fit'],
 view('Top','Choose Top to compare the footprint and clearances around the frame.')]
 const cameras=[
 press('@#simCamera button:nth-child(2)','Follow motion from the side','Choose Side. Track one handoff or moving joint through the complete cycle.'),
 press('@#simCamera button:nth-child(3)','Check lateral alignment','Choose Front and compare the travel on both sides. Look for a lateral offset.'),
 press('@#simCamera button:first-child','Recover the full view','Select Fit to see the whole mechanism again.'),
 press('@#simRestart','Repeat the trial','Use Run again to repeat this study. Keep settings fixed before changing one input.')]
 for(const [id,name,,description] of Hub.projects){
  const inspect='cad-'+id
  lessons[inspect]=[...camera,view('Corner','Choose Corner to restore an angled view before inspecting parts.'),
   press('@text=Edges','Trace the edges','Toggle Edges to see the outlines of overlapping components.'),
   press('@text=Parallel view','Remove perspective','Toggle Parallel view to compare aligned faces without perspective distortion.'),
   press('@text=Measure','Inspect dimensions','Choose Measure, then pick geometry in the viewer. Check the units in the measurement readout.'),
   press('@text=Measure','Return to selection','Toggle Measure again to leave measurement mode.'),
   change('@#colour','Read the assembly','Change Colour by to Assembly or Shape source. Check which parts belong together.'),
   press('@#left,#find','Find the parts list','Select Parts on compact screens, or click the part search field to start looking through the assembly.'),
   type('@#find','Locate a part','Type a part name such as plate. Check the results before restoring the list.'),type('@#find','Restore the parts','Clear the query to restore the full register.'),
   change('@#filter','Choose a parts category','Change the filter to compare supplied and fabricated components.'),
   press('@#right,#cuts button:first-child','Open inspection tools','Choose Controls on compact screens. If section tools are already visible, choose Off before starting a cut.'),
   press('@#cuts button:not(:first-child)','Look inside','Choose a section plane to reveal hidden structure.'),
   type('@#plane','Move the section','Drag the cut position through the assembly. Watch for parts that occupy the same space.'),
   press('@#cuts button:first-child','Restore the assembly','Choose the first cut option to return to an uncut view.'),
   type('@#motions input[type=range]','Move one joint','Drag a joint slider to compare stowed and extended geometry.'),
   press('@#poses button:first-child','Reset the pose','Select the original modeled pose before leaving the viewer.'),
   read('@text=Export STEP','Identify the export','Focus Export STEP with Tab to locate the assembly download. Export only when you want the file.')]
  lessons[id]=[read('.hub-feature h2,h1','Identify the revision',description+' Select the highlighted title to confirm the project.'),
   ['button[onclick*="cad-'+id+'"]','Open '+name,'Choose View CAD to inspect this revision. The next step uses its actual assembly.','link',inspect],
   [inspect,...camera[0],'route']]
 }
 lessons.park=lessons['cad-park']
 for(const id of ['relay','lowline','climb','capture']){
  const names={relay:['Assembly','Packaging','Drive checks','Files'],lowline:['Assembly','Packaging','Drive checks','Files'],climb:['Engineering','Endgame trade','CAD & checks'],capture:['Mechanisms','CAD & checks','Compare loads']}[id]
  lessons[id]=names.map((n,i)=>press('text='+n,n,'Open '+n+'. '+['Trace the drive and transfer layout before checking the measurements.','Compare the proposed dimensions against the available space.','Review the operating limits and the assumptions behind the results.','Identify the matching revision before downloading files.'][i]))
 }
 for(const [id,name,motion,,,,,note] of Hub.clips){
  if(id==='retention')continue
  lessons[id]=cameras.map((s,j)=>j?[...s]:[s[0],motion,'Choose Side for '+name+'. '+(note||s[2]),s[3]])
 }
 lessons.models=[filterGame,type('input[aria-label="Search robots"]','Find a field model','Enter a team number or model name. Check the game and revision before selecting a card.')]
 lessons['project-info']=[read('.rg-summary h2','Confirm the version','Select the revision heading to identify the design shown in the summary.'),read('.rg-heading','Compare the history','Select Version history. Compare the dates and active revision before you switch models.')]
 lessons.edit=[read('[name=name]','Project identity','Focus the project name. This identifies the whole family of versions.'),read('label:has(select[name=game])','Game assignment','Select the Game label. Built-in projects can have a locked game. Check which roster contains this project.'),read('[name=year]','Season','Focus the year field. Review the season before saving changes.')]
 lessons.add=[read('[name=label]','Revision label','Focus the version label. Use a distinct name for each mechanical change.'),read('[name=notes]','Revision notes','Focus the notes field. Document how this assembly differs from the previous one.'),read('[name=visible]','Roster visibility','Tap the visibility control to identify where the new version will appear. Practice leaves its value unchanged.')]
 const startCard=(page,title,body)=>[page,'',title,body,'intro']
 const course=(id,items=lessons[id])=>items.map(s=>s.at(-1)==='route'?s.slice(0,-1):[id,...s])
 const overview=[
 startCard('projects','From a robot to a match','First inspect Lowline Summit H, then follow its pickup in motion. Finally compare match settings and explore the design tools. Each highlighted task unlocks Next.'),
 ['projects',...catalog],
 ['summit',...lessons.summit[1]],
 ...course('cad-summit',camera),
 startCard('animations','From geometry to motion','You have checked the footprint. Now see how the same robot moves a game piece through the intake.'),
 ['animations','#motion-filter','Find Summit H','Choose Lowline Summit H from the filter. Its pickup and climbing studies will appear.','summit'],
 ['animations','.hub-reel[onclick*="summit-shot"]','Open Pickup & shot','Choose Pickup & shot to load the same robot in the simulation viewer.','link','summit-shot'],
 ...course('summit-shot',lessons['summit-shot'].slice(0,3)),
 startCard('playground','From one cycle to a match','Now pull back to field scale. Try a driver’s perspective before comparing the effect of different partners.'),
 ...course('playground',lessons.playground.slice(1,3)),
 ...course('simulation',lessons.simulation.slice(1,3)),
 startCard('runs','Plan a design of your own','A match reveals tradeoffs. Use Agent to define the problem, Studio to inspect a concept and the library to find supporting evidence.'),
 ['runs',...lessons.runs[0]],['home',...lessons.home[0]],['process',...lessons.process[0]],['robots',...lessons.robots[1]],
 startCard('projects','Choose your next lesson','Open Help on any page and choose Start page tour. Search for a feature, robot or motion to practice it directly.')]
 let steps=overview,topic='',advanceAllowed=false
 function begin(id=''){
  topic=id
  steps=id?course(id):overview
  if(id==='run'&&current()!=='run')steps=[['runs','details summary','Find a saved run','Toggle How agents work to review the handoff. Open your saved run and use Help from inside it to inspect the active pass.','click']]
  show(0)
 }
 const symbols={
  intro:'M4 5h16v14H4z M9 9l6 3-6 3z',
  change:'M4 7h8m5 0h3M4 17h3m5 0h8M12 4v6h5V4zM7 14v6h5v-6z',
  click:'M7 4l12 10-6 1-3 6z M3 11H1M13 4l2-2',
  orbit:'M12 3l8 5v9l-8 4-8-4V8zM4 8l8 5 8-5M12 13v8',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6M7 10h6m-3-3v6',
  read:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8z',
  input:'M4 16L16 4l4 4L8 20H4zM13 7l4 4',
  check:'M4 12l5 5L20 6'}
 const art=k=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+(symbols[k]||symbols.click)+'"/></svg>'
 function routeTo(page){
  if(['models','project-info','edit','add'].includes(page)){
   if(current()!==page){
    const [,area,key]=location.hash.slice(1).split('/')
    const project=['edit','add'].includes(area)?key:current()==='project-info'&&area!=='inspect'?area:'lowline'
    location.hash='projects/'+(page==='models'?'models':(page==='project-info'?'':page+'/')+project)
   }
  }else if(page==='new'||page==='rosters'){
   if(current()!==page)location.hash='projects/'+page+'/heist'
  }else if(page==='run'&&current()!=='run')tab('runs')
  else if(document.body.dataset.page!==page||page==='projects'&&location.hash.startsWith('#projects/'))tab(page)
 }
 function show(i){
  clean();clean=()=>{}
  if(dlg.open&&!tour)dlg.close()
  step=i
  const [page,selector,title,body,action,destination]=steps[i],inside=selector.startsWith('@')
  const first=0,last=steps.length-1
  routeTo(page)
  advanceAllowed=!selector
  const label=topic?find(topic)[1]:'Workbench tour'
  const before=i>0&&steps[i-1][0]!==page
  mount('<div class="learn-ring" hidden></div><section><header><div class="learn-mark">'+art(action==='summit'?'change':action)+'</div><small>'+esc(label)+' · '+(i+1)+' / '+steps.length+'</small>'+close+'</header>'+
   (before?'<div class="learn-path">'+esc(find(steps[i-1][0])[1])+' → '+esc(find(page)[1])+'</div>':'')+
   '<h2 tabindex="-1" id="learn-title">'+esc(title)+'</h2><p>'+esc(body)+'</p>'+
   '<div role="status" class="learn-note"></div><progress value="'+(i+1)+'" max="'+steps.length+'"></progress>'+
   '<footer>'+button('close','Skip tour')+(i?button('back','Back'):'')+'<span></span>'+(selector?button('skip','Skip step'):'')+button('next',i===last?'Finish':!selector&&!i?'Start tour →':'Next →','learn-hot')+'</footer></section>','tour')
  const card=dlg.querySelector('section'),ring=dlg.firstElementChild,note=dlg.querySelector('.learn-note'),next=dlg.querySelector('[data-do=next]')
  next.disabled=!advanceAllowed
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let node,frame,doc,anim,disposed=false,done=false,tick,observer,raf,restore=()=>{}
  const start=performance.now()
  const ac=new AbortController()
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:ac.signal})
  function complete(){
   if(done||disposed)return
   done=true;advanceAllowed=true;next.disabled=false
   note.innerHTML=art('check')+({orbit:'Orbit detected',zoom:'Zoom detected',fit:'Assembly framed',change:'Selection changed',input:'Value changed',read:'Item inspected'}[action]||'Step complete')
   card.classList.add('achieved')
   refresh()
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
     if(w>h&&h<510&&r-l>w*.6){x=l+cw<r?8:w-cw-8;y=(h-ch)/2}
     else if(right+cw<=w-10){x=right;y=(t+bottom-ch)/2}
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
   if(['models','project-info','edit','add','new','rosters'].includes(page)&&current()!==page)return
   frame=inside?q('#view iframe'):null
   const currentDoc=inside?frame?.contentDocument:document
   if(doc!==currentDoc&&currentDoc&&inside){
    listen(currentDoc,'keydown',escape);listen(currentDoc,'scroll',refresh)
    listen(frame.contentWindow,'resize',refresh)
   }
   doc=currentDoc
   const root=inside?doc:q('#view'),sel=inside?selector.slice(1):selector
   const visible=b=>b.getBoundingClientRect().width&&!b.disabled
   // A tutorial can move directly to a control inside a closed phone drawer.
   if(inside&&doc&&frame.clientWidth<=1000&&!sel.startsWith('text=')){
    const target=doc.querySelector(sel)
    for(const [id,toggle] of [['tree','left'],['panel','right']]){
     const pane=doc.getElementById(id),key=doc.getElementById(toggle)
     if(target&&pane?.contains(target)&&!pane.offsetWidth&&key?.offsetWidth)key.click()
    }
   }
   const el=root&&[...root.querySelectorAll(sel.startsWith('text=')?'button,summary':sel)].find(b=>visible(b)&&(!sel.startsWith('text=')||b.textContent.trim()===sel.slice(5)))
   if(!el||scenePending(el)){
    if(!done)note.textContent=performance.now()-start<10000?'Finding the control…':'This control is unavailable in the current view. Try the full layout or skip this step.'
    place();return
   }
   node=el
   if(!done)note.textContent=({change:'Choose a different option',summit:'Select Lowline Summit H',input:'Edit the highlighted value',read:'Click or focus the highlighted item',orbit:'Drag in the viewer',zoom:'Scroll or pinch in the viewer'}[action]||'Use the highlighted control')
   const scene=node.tagName==='CANVAS'
   if(inside)frame.scrollIntoView({block:'start',behavior:'instant'})
   if(!scene&&node!==launch)node.scrollIntoView({block:'center',inline:'center',behavior:reduce?'instant':'smooth'})
   if(!reduce&&!scene&&node.offsetWidth<innerWidth*.84){
    const scale=node.offsetWidth<145?1.16:1.05
    anim=node.animate([{scale:'1'},{scale:String(scale),offset:.65},{scale:String(scale)}],{duration:440,easing:'ease-out',fill:'forwards'})
    anim.onfinish=refresh
   }
   if(action==='read'){
    if(node.matches('button,a,input[type=checkbox]')){
     if(!done)note.textContent='Practice only · tap to identify without activating'
     listen(node,'click',e=>{e.preventDefault();e.stopImmediatePropagation();if(e.isTrusted)complete()})
    }
    if(node.tabIndex<0&&!node.hasAttribute('tabindex')){
     const target=node
     target.tabIndex=0
     restore=()=>target.removeAttribute('tabindex')
    }
    listen(node,'focus',e=>{if(e.isTrusted&&node.matches(':focus-visible'))complete()})
    listen(node,'click',e=>{if(e.isTrusted)complete()})
   }
   if(['input','change','summit'].includes(action)){
    const initial=node.value
    listen(node,action==='input'?'input':'change',e=>{
     if(!e.isTrusted||e.target!==node)return
     if(action==='summit'&&!node.value.includes('Summit H')){
      note.textContent='Choose Lowline Summit H for the pickup study.'
      return
     }
     if(title==='Restore the parts'&&node.value)return
     if(node.value!==initial||action==='summit')complete()
    })
   }
   if(['link','fit','click'].includes(action))listen(node,'click',e=>{
    if(!e.isTrusted||e.ctrlKey||e.metaKey||e.shiftKey)return
    if(node.matches('.rg-card[href="#projects/lowline"]')){
     e.preventDefault();e.stopPropagation();complete()
     setTimeout(()=>{if(!disposed){if(i<last)show(i+1);else{hide();tab('summit')}}},0)
    }else complete()
   })
   if(action==='fit')listen(doc,'keydown',e=>{if(e.isTrusted&&e.key.toLowerCase()==='f'&&!e.target.closest('input,textarea,select'))complete()})
   if(scene){
    const fingers=new Map()
    let span=0
    const distance=()=>{const [a,b]=fingers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
    listen(node,'pointerdown',e=>{fingers.set(e.pointerId,e);if(fingers.size===2)span=distance()})
    for(const k of ['pointerup','pointercancel','lostpointercapture'])listen(node,k,e=>fingers.delete(e.pointerId))
    listen(node,'pointermove',e=>{
     const p=fingers.get(e.pointerId);if(!p||!e.isTrusted)return
     if(action==='orbit'&&fingers.size===1&&p.button===0&&Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)>10)complete()
     if(action==='zoom'&&fingers.size===2){fingers.set(e.pointerId,e);if(Math.abs(distance()-span)>5)complete()}
    })
    if(action==='zoom')listen(node,'wheel',e=>{if(e.isTrusted&&e.deltaY)complete()})
   }
   observer=new ResizeObserver(refresh);observer.observe(node);observer.observe(card)
   place()
  }
  listen(window,'resize',refresh);listen(document,'scroll',refresh)
  place();bind()
  tick=setInterval(()=>{
   if(!dlg.open||disposed)return
   if(document.body.dataset.page!==page&&!['models','project-info','edit','add','new','rosters','run'].includes(page)){
    if(done&&destination===document.body.dataset.page&&steps[i+1]?.[0]===destination)show(i+1)
    else hide()
   }else if(selector&&(!node?.isConnected||!node.getBoundingClientRect().width||frame&&(!frame.isConnected||frame.contentDocument!==doc))){
    anim?.cancel();observer?.disconnect();restore();bind()
   }
  },300)
  clean=()=>{disposed=true;clearInterval(tick);cancelAnimationFrame(raf);observer?.disconnect();anim?.cancel();restore();ac.abort()}
 }
 dlg.onclick=e=>{
  const k=e.target.closest('button')?.dataset.do
  if(!k)return
  if(k==='close')return hide()
  if(k==='welcome-start'){topic='';steps=overview;show(1);return}
  if(k==='help')return help()
  if(k==='start')return begin()
  if(k==='lesson')return begin(selected[0])
  if(k==='overview')return welcome()
  if(k==='here')return help()
  if(k==='camera')return begin('cad-summit')
  if(k==='back')return show(step-1)
  if(k==='next'&&!advanceAllowed)return
  if(k==='next'||k==='skip')return step===steps.length-1?hide():show(step+1)
  if(k==='visit'){hide();routeTo(selected[0]);return}
  if(k.startsWith('topic:')||k==='nextTopic'){
   selected=k==='nextTopic'?pages[(pages.indexOf(selected)+1)%pages.length]:find(k.slice(6))
   const input=dlg.querySelector('input');if(k==='nextTopic')input.value=''
   list(input.value);article();dlg.querySelector('h3').focus({preventScroll:true});return
  }

 }
 dlg.oncancel=e=>{e.preventDefault();hide()}
 document.addEventListener('keydown',e=>{
  if(dlg.open){if(!tour||dlg.contains(e.target))e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();hide()}return}
  if(e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();help()}
 },true)
 Workbench.help=launch.onclick=()=>{if(document.body.classList.contains('menu-open'))Workbench.menu();help()}
 q('#wb-help').innerHTML=Workbench.glyph('help')+'<span>Help & tutorials</span>'
 q('#wb-help').setAttribute('aria-label','Help and tutorials')
 // Open once per document, without changing the requested page or saved work.
 function welcome(){
  mount('<header><small><i></i> TEAM 1833 &nbsp; / &nbsp; FIELD GUIDE</small>'+close+'</header>'+
   '<div class="welcome-copy" tabindex="0" aria-label="Workbench overview">'+
   '<h2 id="learn-title" tabindex="-1">Welcome to the Bean Design Workbench</h2>'+
   '<p class="welcome-lead">A design workspace for FIRST Robotics Competition students, mentors and strategy leads. Go from a game manual to a robot concept your team can inspect, test and review.</p>'+
   '<div class="welcome-features">'+
   '<div>'+art('orbit')+'<h3>Inspect real robots</h3><p>Open a CAD assembly, isolate parts and check how mechanisms fit together.</p></div>'+
   '<div>'+art('intro')+'<h3>Test an idea</h3><p>Follow a game piece in motion, try a match in Playground or compare alliance lineups.</p></div>'+
   '<div>'+art('read')+'<h3>Compare designs</h3><p>Explore team references, branch a concept in Studio and record evidence for your decisions.</p></div></div>'+
   '<div class="welcome-work"><h3>The agentic workflow</h3>'+
   '<p>In <b>Agent</b>, start a brief with the official manual and your team’s constraints. Download the task ZIP, attach it in ChatGPT and import the reply into the same run. Review priorities before asking the agent to refine geometry and select vendor parts.</p>'+
   '<p>Using Codex? The <a href="https://github.com/GoldenAppleBoss/bean-better-cad" target="_blank" rel="noopener noreferrer">bean-better-cad skill on GitHub ↗</a> guides CAD iterations, measurements, simulation checks and independent review. Install it separately for agent-assisted CAD work.</p></div>'+
   '<p class="welcome-tip">The guided tour starts with Lowline Summit H. You can skip any step or open Help for a tour of the current page.</p></div>'+
   '<footer>'+button('close','Skip tour')+button('help','Browse Help')+button('welcome-start','Start guided tour →','learn-hot')+'</footer>','welcome')
 }
 welcome()
})()
