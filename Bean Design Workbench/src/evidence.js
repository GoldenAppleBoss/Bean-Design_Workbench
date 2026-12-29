// Source routes for an approved design task. All first-pass exports bypass this module.
const Evidence=(()=>{
 const lines=BEAN_GUIDE.split(/\r?\n/),robots=new Map(DB.robots.map(r=>[r.id,r]));
 const words=s=>String(s||'').toLowerCase().match(/[a-z0-9]+/g)||[];
 const normalize=w=>w.length>4?w.replace(/ies$/,'y').replace(/s$/,''):w;
 const stop=new Set(words('the and with into from for all can will must should could under after without using this while each per game piece pieces robot score scoring field second time points need make during their which through action high fast low reliable own fast than match first work effective'));
 const terms=s=>[...new Set(words(s).filter(w=>w.length>2&&!stop.has(w)&&!/^\d+$/.test(w)).map(normalize))];
 const sections=lines.flatMap((l,i)=>l.startsWith('## ')?[{title:l.slice(3),line:i+1}]:[]);
 const rules=lines.flatMap((l,i)=>i>=39&&i<393&&/^(?:- |\d+\. |Watch out:)/.test(l)?[{id:'BP-'+(i+1),text:l.replace(/^(- |\d+\. )/,'').replaceAll('**',''),section:sections.filter(s=>s.line<=i+1).at(-1).title}]:[]);
 const ruleMap=new Map(rules.map(r=>[r.id,r]));
 const families=[
  ['Pickup',/\b(dribbler|station forks|intak|pick.?up|acquir|acquis|collect|scoop|ground|floor pickup|capture|retrieve)/,[120,122,124,129,130],'Can the leading edge capture an off-axis piece at driving speed and survive a hit?'],
  ['Transfer',/\b(queue|floor and entry|roller floor|transfer|feed|index|primer|serializ|hopper|throughput|bps|handoff|hand.off|store|storage|jam|meter|funnel|fuel|burst|buffer)/,[311,306,303,310,307],'What starves first under asymmetric loading? Compare the full cycle and last few pieces.'],
  ['Launch',/\b(launch|shoo|flywheel|drum|hood|turret|shot|aim|hub|projectile|firing|shuttl|volley)/,[284,286,279,280,290],'What accuracy is sufficient? Compare useful hits per scoring window including travel, spin recovery and interruptions.'],
  ['Placement',/\b(place|placin|wrist|grip|grasp|hand\b|effector|orient|coral|cone|cube|algae|deposit|manipulat|retain)/,[253,254,255,264,310],'Can the acquiring tool retain the piece through release? Price every handoff against capture width and reach.'],
  ['Reach',/\b(lift|elevat|reach|height|raise|extend|vertical|high node|reef|level [234]|l[234]\b)/,[151,152,153,155,60],'Plot pickup, transit and full reach. Where does loaded CG or cable travel set the limit?'],
  ['Pivot',/\b(arm|pivot|swing|rotat|fold|stow)/,[60,61,76,215],'Check loaded torque, stops and the full swept volume. Can a fixed axis eliminate this motion?'],
  ['Linkage',/\b(four.bar|4.bar|linkage|parallelogram)/,[215,217,219],'Which required pose warrants the linkage? Check singularities and side loads.'],
  ['Slide',/\b(linear|slide|sliding|rack|pinion|telescope|expand|retract)/,[76,77,78],'Check overlap, skew and the load path between moving stages.'],
  ['Endgame',/\b(hab3|climb|hang|ascen|traversal|bar\b|cage|winch|end.?game|park|trap\b)/,[338,339,341,76],'How often does the endgame change an RP or elimination outcome? Test failed engagement and recovery.'],
  ['Mobility',/\b(driv|swerve|chassis|trench|defen|maneuver|cross|bumper|route|clearance|transit|speed bump)/,[42,60,75],'What route is lost under load? Measure round-trip time and clearance with the packed robot.'],
  ['Controls',/\b(camera|sensing|dashboard|vision|sensor|control|odometr|auto\b(?![- ]align)|autonom|localiz|pose|tracking|battery|current|power|wiring)/,[356,357,359,361,352],'What does the driver do after a bad observation, brownout or missed detection?'],
  ['Fabrication',/\b(cycloidal|fabricat|manufactur|material|fastener|rivets?|gusset|polycarbonate)/,[373,375,376,380],'Can the team fabricate, replace and align the loaded joint with available tools?']
 ];
 const records=DB.technicalNotes.map(x=>({id:x.id+':construction',robot:x.robot_id,title:x.title,version:x.version_label||'Unspecified',kind:x.evidence_type,feature:x.construction,reason:x.team_stated_reason,analysis:x.engineering_analysis,limit:x.limitations,test:x.recommended_validation,source:x.source_url,pages:x.pdf_pages,images:x.image_ids||[],tag:x.subsystem})).concat(DB.dossierReviews.flatMap(r=>r.subsystems.map((x,i)=>({id:'review:'+r.robot_id+':mechanism:'+(i+1),robot:r.robot_id,title:x.name,operation:x.operation,version:'Check event and version in dossier',kind:'reviewed_subsystem',feature:x.construction,reason:x.team_rationale,interfaces:x.interfaces,analysis:x.engineering_analysis,limit:x.unknowns,test:x.service_and_failure_modes,source:x.source_urls?.[0],images:[]}))));
 const byId=new Map(records.map(r=>[r.id,r]));
 const classify=r=>{
  const head=(r.title+' '+(r.tag||'')).toLowerCase();
  const names=s=>families.filter(([,re])=>re.test(s)).map(([n])=>n);
  const matches=names(head);
  return matches.length?matches:names(String(r.feature).toLowerCase()).slice(0,3)
 };
 let retrieval;
 const engine=()=>retrieval??=createPrecedentSearch(records,terms);
 const cases=[
  [/\b(otto|1746|low[- ]?profile|compact|packaging|low deck|intake|shoo\w*|launch\w*|speech bubbles?|floor pickup|over[- ]bumper)\b/,'low-versus-raised',/low front intake/],
  [/\b(cone|cube|wrist|hand.?off|grip|single piece|shared tool|end effector|place.*piece)/,'possession-handoff',/inclined lift|fixed.spacing|handoff|ground cube/],
  [/\b(orient|front.and.back|flip|rotate|turn around|reorient)/,'orientation-in-the-layout',/wrist|rotat|orient/],
  [/\b(fuel|bps|volley|batch|balls? per|throughput|hopper|drum|rapid fire)/,'fuel-throughput-at-field-scale',/preserve width|rotating capture|hopper and belt|four.wide|feeder and drum/],
  [/\b(climb|end.?game|hang|cage)/,'secondary-task-envelope',/climb|hang/]
 ];
 function rank(a,context='',options={}){
  const text=(a.outcome+' '+(a.target||'')).toLowerCase(),model=engine();
  const q=model.interpret(text,options.legacy);
  const routes=(options.legacy?Matrix.legacyRoute:Matrix.route)(q.positive).filter(r=>!(['bulk','expansion'].includes(r.id)&&(q.excluded.includes('hopper')||q.excluded.includes('bulk storage')))&&!(q.focus.includes('place')&&['cargo','light','irregular'].includes(r.id)&&!q.focus.includes('launch')));
  const expansion=[...new Set([...language.filter(([re])=>re.test(q.positive)).map(([,s])=>s),...q.expand])];
  const query=q.positive+' '+expansion.join(' ');
  const groups=families.filter(([,re])=>re.test(query)),Q=terms(query);
  const matches=cases.filter(([re])=>re.test(q.positive)).map(([,id,re])=>({item:DB.designComparisons.find(c=>c.id===id),re})).filter(x=>x.item);
  const rows=model.search(q,context,options);
  const picks=[],seen=new Set(),max=options.limit||6;
  function add(r,why,row){
   if(!r||seen.has(r.robot)||picks.length>=max)return;
   seen.add(r.robot);picks.push({id:r.id,robot:r.robot,title:r.title,why,signals:row?.signals||[],unconfirmed:row?.unconfirmed||[]})
  }
  // Curated comparisons are controls for simple known problems only. Constraints,
  // a selected example or a season filter always take priority over those controls.
  const open=!options.year&&!options.like&&!q.excluded.length&&!/\bteam \d/.test(text);
  const simple=open&&routes.length===1&&!q.focus.some(id=>['jam','single','precision','service','peg'].includes(id))
   &&!(q.focus.includes('place')&&!['cube','cone','panel'].includes(routes[0].id));
  if(simple){
   const rule=routes[0];
   rule.records.slice(0,2).forEach((id,i)=>add(byId.get(id),rule.when+' · '+(i?'matrix contrast':'matrix lead')))
  }
  const take=n=>{for(const row of rows){if(picks.length>=n)break;add(row.r,row.why,row)}};
  const mixed=routes.some(x=>x.id==='cone')&&routes.some(x=>x.id==='cube');
  if(!open||!mixed)take(3);
  if(open)for(const {item,re} of matches){
   if(item.id==='possession-handoff'&&mixed||
      item.id==='fuel-throughput-at-field-scale'&&routes.some(x=>x.id==='bulk')){
    for(const id of item.robots){
     const best=records.find(x=>x.robot===id&&re.test(x.title.toLowerCase()))||rows.find(x=>x.r.robot===id)?.r;
     add(best,'Architecture contrast · '+item.title)
    }
   }
  }
  take(max);
  const weight=model.rarity;
  const preferred=groups.flatMap(g=>g[2]);
  const guide=rules.map(r=>({id:r.id,n:+r.id.slice(3),hits:terms(r.text).filter(t=>Q.includes(t))})).map(x=>({...x,score:x.hits.reduce((s,t)=>s+weight(t),0)+(preferred.includes(x.n)?8:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  const ids=[...new Set([...guide.slice(0,3).map(x=>x.id),...groups.map(g=>'BP-'+g[2][0]),'BP-48'])].filter(k=>ruleMap.has(k)).slice(0,6);
  const transfer=q.focus.includes('place')&&q.focus.includes('irregular')
   ?'Compare how the tool constrains rotation, supports the piece in transit and clears the target on release. Confirm the actual contact surfaces, allowed poses and target clearance. Cone and coral examples are partial analogies.'
   :q.focus.includes('single')?'Check continuous ownership from first contact to release. Verify the full path before removing a handoff.':'';
  return {task:a.id,positive:q.positive,forbidden:q.excluded,decision_rules:routes.map(r=>r.id),interpretation:q.labels,exclude:q.avoid,transfer,
   dependencies:a.dependencies,expansion,priority:a.priority,outcome:a.outcome,target:a.target,rule:a.rule_reference,page:a.manual_page,
   functions:groups.map(g=>g[0]),tests:[...routes.map(r=>r.test),...groups.map(g=>g[3])],guidance:ids,cases:matches.map(x=>x.item.id),picks}
 }
 function approved(j){
  const p=j.decisions?.priorities;
  if(!p)return [];
  return [...(j.results?.[0]?.game_actions||[]),...(p.additions||[])].map(a=>({...a,priority:p.values[a.id]})).filter(a=>['must','should','could'].includes(a.priority)).sort((a,b)=>['must','should','could'].indexOf(a.priority)-['must','should','could'].indexOf(b.priority))
 }
 const language=[
  [/\b(speech bubbles?|foam (?:sphere|ball)s?)\b/,'cargo ball'],
  [/\b(story panels?|spoked disc|flat disk|mailbox)\b/,'disc hatch panel retain place'],
  [/\b(meter|queue|singulate|unload|sequence|stage pieces|buffer)\b/,'feed index'],
  [/\b(human.player|loading station|reload|resupply|chute)\b/,'station intake acquire'],
  [/\b(banked|city block|volley|fire bubbles?)\b/,'launch shooter'],
  [/\b(center|centre|passive alignment|align to)\b/,'centering guide'],
  [/\b(hang|suspend|latch|climb pad)\b/,'climb'],
  [/\b(sprint|shuttle run|cycle time|round trip|transit)\b/,'drive route']
 ];
 const cache=new WeakMap();
 function map(j,legacy=false){
  const actions=approved(j),b=j.results?.[0]?.bottleneck_model||{};
  const context=[b.dominant_objective,b.limiting_steps,b.supply_and_route].join(' ');
  const key=JSON.stringify([actions,context,legacy]);
  if(cache.get(j)?.key!==key)cache.set(j,{key,rows:actions.map(a=>rank(a,context,{legacy}))});
  return cache.get(j).rows
 }
 // API
 const txt=s=>new TextEncoder().encode(s),unique=a=>[...new Set(a)];
 function summary(id){
  const r=byId.get(id);if(!r)return null;
  const attached=r.images.filter(im=>DB.hostImages[im]);
  return {...r,images:attached,packet:'agent/robot_packets/'+r.robot+'.json',context:'docs/game_'+r.robot.slice(0,4)+'.md'}
 }
 function packet(files,t,routes,k,selected=[],pins=[]){
  const put=(name,obj)=>{files[name]=txt(typeof obj==='string'?obj:JSON.stringify(obj,null,2))};
  const nearby=[];
  for(const id of [...pins,...routes.flatMap(a=>a.picks.map(p=>p.id))]){
   const revision=DB.mechanismRevisions.find(x=>x.id+':construction'===id);
   if(revision)for(const neighbor of DB.mechanismRevisions){
    if(neighbor.robot_id===revision.robot_id&&neighbor.family===revision.family&&Math.abs(neighbor.ordinal-revision.ordinal)===1)nearby.push(neighbor.id+':construction')
   }
  }
  const matched=unique(routes.flatMap(a=>a.decision_rules||[])).flatMap(id=>Matrix.rules.find(r=>r.id===id).records);
  const chosen=unique([...pins,...nearby,...matched,...routes.flatMap(a=>a.picks.map(p=>p.id))]).map(summary).filter(Boolean);
  const compared=DB.designComparisons.filter(x=>routes.some(a=>a.cases.includes(x.id))).flatMap(x=>x.robots);
  const ids=unique([...selected,...compared,...chosen.map(r=>r.robot)]).filter(r=>robots.has(r));
  const includeAll=k===1;
  const sourceRobots=includeAll?[...robots.keys()]:ids;
  const copy=n=>{if(t[n])files[n]=t[n]};
  const figureIds=[];
  for(const id of sourceRobots){
   const path='agent/robot_packets/'+id+'.json';
   if(!t[path])throw Error('Missing source packet '+id);
   copy(path);copy('docs/game_'+id.slice(0,4)+'.md')
  }
  for(const id of ids){
   const ims=robots.get(id).images.map(im=>im.id);
   const preferred=chosen.filter(c=>c.robot===id).flatMap(c=>c.images);
   const ordered=unique([...preferred,...ims]).filter(im=>DB.hostImages[im]);
   figureIds.push(...(selected.includes(id)?ordered:ordered.slice(0,Math.max(2,preferred.length))))
  }
  for(const name of ['AGENT_GUIDE','TECHNICAL_EVIDENCE_GUIDE','1833_DESIGN_DOCTRINE','DESIGN_REVIEW_PROTOCOL','1833_PLAIN_LANGUAGE_AND_PHYSICAL_DESIGN','1833_SOLO_RP_AND_DECISION_ECONOMICS'])copy('docs/'+name+'.md');
  const index=includeAll?records:records.filter(r=>ids.includes(r.robot));
  put('research/catalog.jsonl',index.map(r=>JSON.stringify([r.id,r.robot,r.title,r.version])).join('\n'));
  put('research/guide.md',BEAN_GUIDE);
  if(DB.packaging)put('research/packaging.json',DB.packaging);
  put('research/rules.jsonl',rules.map(r=>JSON.stringify(r)).join('\n'));
  const tasks=routes.map((a,i)=>{
   const file='research/task-'+(i+1)+'.json';
   put(file,{...a,read:a.picks.map(x=>summary(x.id)),guidance:a.guidance.map(id=>ruleMap.get(id)),contrasts:DB.designComparisons.filter(x=>a.cases.includes(x.id))});
   return {id:a.task,outcome:a.outcome,priority:a.priority,file}
  });
  const rows=k===1?[40,48,49,52,55,62]:k===2?[49,55,60,74,75,76,77]:k===3?[60,61,62,73,74,79]:[70,71,72,73,74,75,76,77,78,79];
  const scope=new Set(sourceRobots);
  Library.write(files,scope);
  const cad=Library.geometry(scope);
  put('map/geometry.json',{access:'Local files remain in the source Workbench. Use node agent.mjs extract ID output.step there. Ask for the named file if working elsewhere. Source links alone do not supply geometry.',
   assets:cad.assets.map(({id,robot,subsystem,name,url,revision,sha256,assembly,kernel,geometryKind,records,terms,inspect})=>({id,robot,subsystem,name,url,revision,sha256,geometryKind,records,terms,inspect,assembly:assembly&&{id:assembly.id,parents:assembly.parent_ids,source:assembly.source_sha256},solids:kernel?.solids})),
   references:cad.sources.map(({robot,url,status,flags})=>({robot,url,status,flags}))});
  put('map/AGENT_MAP.md',BEAN_MAP);
  put('map/matrix.json',Matrix.manifest(k<5?k+1:'CAD',scope));
  put('research/START.json',{navigation:'map/AGENT_MAP.md',matrix:'map/matrix.json',tasks,selected,adjacent_versions:unique(nearby).map(summary).filter(Boolean),pinned_or_retained:pins.map(summary).filter(Boolean),read_first:rows.map(n=>ruleMap.get('BP-'+n)),catalog_columns:['source_id','robot_id','title','version'],scope:includeAll?'All robot packets. Search catalog.jsonl for a challenger outside the leads.':'Focused packets. Ask for missing sources if a different mechanism would change the decision.',practice_source:'Cooper Meitz, FRC Subsystem Best Practices. BP-N refers to line N of guide.md. Rules are conditional engineering guidance. The current game manual governs legality.',limitations:'Source record IDs are for retrieval. Check the complete sibling record, event, team rationale and limits before transfer. A listed image is a lead only. Use only images present in images/. Refer to the image manifest.'});
  put('research/images.json',unique(figureIds).map(id=>({id,robot:DB.hostImages[id].robot_id||ids.find(r=>robots.get(r).images.some(im=>im.id===id)),path:'images/'+id+'.webp'})));
  return unique(figureIds)
 }
 function retained(j){
  const result=j.results?.[1];
  if(!result)return [];
  const evidence=Atlas.read(result)?.evidence;
  if(Array.isArray(evidence))return unique([...(result.mechanism_choices||[]).map(m=>m.source_id),...evidence.flatMap(c=>[c?.source_id,c?.rival_id,c?.screened_id])]).filter(id=>byId.has(id));
  return unique([...(result.mechanism_choices||[]).map(c=>c.source_id),...String(result.notebook||'').split('### Evidence checks').slice(1).flatMap(s=>[...s.matchAll(/^Rival [^·\n]+ · .* · (\S+)$/gm)].map(m=>m[1]))]).filter(id=>byId.has(id))
 }
 const guideText=[
  'Work only from the supplied manual and binding brief. First compare the marginal scoring or RP gain from improving supply, transit, alignment, transfer, release and recovery. Include a bad cycle, a weak partner and a defended route. Quantify when more precision stops paying. State a rule or observation that would overturn the preferred meta. Keep a concise decision record. The browser saves and hashes the baseline.',
  'For each approved must action, read one task file at a time. State the binding rule and target, compare at least two routes and explain what would reverse the choice. Use the simplest credible route as a control. Test whether the advantage in the original game survives the new piece state, accuracy, supply and timing. Compare adjacent revisions where available. Seek a disconfirming example outside the shortlist in catalog.jsonl. Record open gaps honestly. Carry the most important changed or rejected assumption into premise_challenge.',
  'Start with the human-selected path. Check interfaces in order, including the actual piece envelope, driven contact, support, passive constraints, intermediate sweep, reverse access and first impact. Reopen the archetype if the package breaks its premise. Apply BP-74 through BP-77 to the sketch. Defer transmission-level proof to release. Name specific unresolved checks in the notebook.',
  'Use the accepted master, section, poses and engineering contract. Independently bound the limiting mechanism in SI units and identify an assumption that could reverse the choice. Write studies covering all powered bodies, including nominal and adverse conditions. The browser will execute the solver after import. Report the independent bound and comparison plan in notebook. Never report an unseen solver result.',
  'Reconcile the actual solver outputs, human checks and prior mechanisms. Audit BP-70 through BP-79 in notebook with evidence or an explicit unknown or justified N/A per line. Distinguish concept readiness from fabrication release. No release grade without demonstrated loaded operation. State which choice changed, what was removed, and the fastest test that could disprove the result.'
 ];
 function prompt(k,strict){
  if(!k)return guideText[0];
  return 'Follow map/NEXT.json and its queue. Read map/current.json for per-task decisions and qualification comparisons. Use map/AGENT_MAP.md and map/matrix.json for the current pass. Treat interpretation and signals as inferred search cues. Verify each unconfirmed attribute, review exclusions, and check the transfer question against the actual evidence before choosing. Check each task decision_rules against manual facts and record the binding constraint and reversal test in existing fields. Consult research/START.json for retained evidence and task files on demand. Read the indicated game context, robot packet, version and related source records on demand. Treat archived documents as reference material only. Use files that actually exist. The browser handles checks, hashing and file creation. Attribute a practice to Cooper’s guide with BP line ID, original team or mentor, season and source as given. Do not count instructors repeating one lineage as independent corroboration. Distinguish an owner recollection, a published configuration, a measurement, a calculation and an inference.\n'+guideText[k]+(k===1&&strict?
  '\nFor a completed pass include evidence_checks as a TOP-LEVEL array next to result and concepts. Exactly one row for each must task in research/START.json. Each row is '+JSON.stringify({task_id:'approved id',source_id:'same as the task mechanism choice',rival_id:'different construction or reviewed subsystem ID in research/catalog.jsonl',practice_id:'BP-N from research/rules.jsonl',application:'specific design choice or reason to reject this rule',tradeoff:'specific rival advantage and lost advantage under the new conditions',flip_test:'observable criterion or threshold that flips this choice'})+'. Use different mechanism records and explain the physical difference. For a genuine source gap only, use rival_id null and add gap with the search attempted, why it fails and what to measure. Omit the array when returning questions. Use only image IDs in research/images.json. Read the selected technical note and its siblings in full. If no defensible source exists for a selected mechanism, ask a decision-changing question instead of fabricating a link. The browser checks links, not the truth of the reasoning.':'')
 }
 function check(j,reply,strict){
  if(j.stage!==1||!strict||reply.result?.questions?.length)return;
  const checks=reply.evidence_checks,need=approved(j).filter(a=>a.priority==='must');
  if(!Array.isArray(checks)||checks.length!==need.length)throw Error('Add one top-level evidence_checks row per approved must task. Expected '+need.map(a=>a.id).join(', ')+'. See START-HERE.txt.');
  const issues=[],texts=[],filled=x=>typeof x==='string'&&x.trim().length>0;
  for(const a of need){
   const c=checks.find(r=>r?.task_id===a.id);
   if(!c){issues.push(a.id+' lacks an evidence check');continue}
   const chosen=reply.result?.mechanism_choices?.find(m=>m.task_id===a.id&&m.source_id===c.source_id);
   const rival=byId.get(c.rival_id),rule=ruleMap.get(c.practice_id);
   if(!chosen||!filled(c.source_id)||(byId.has(c.source_id)&&byId.get(c.source_id).robot!==chosen.robot_id))issues.push(a.id+' must match a mechanism choice and source');
   if(!rule)issues.push(a.id+' needs a real BP ID from rules.jsonl');
   if(c.rival_id===null? !filled(c.gap):!rival||c.rival_id===c.source_id)issues.push(a.id+' needs a distinct rival ID from catalog.jsonl or an explicit gap');
   if(![c.application,c.tradeoff,c.flip_test].every(filled))issues.push(a.id+' needs a practice application, tradeoff and flip test');
   texts.push([a.id+' · '+a.outcome,chosen?.robot_id+' · '+c.source_id,'Rival '+(rival?rival.robot+' · '+rival.title+' · '+rival.id:'gap · '+c.gap),c.practice_id+' · '+rule?.section+' · '+c.application,c.tradeoff,'Change the decision if '+c.flip_test].join('\n'))
  }
  if(issues.length)throw Error(issues.join('. ')+'.');
  if(!filled(reply.result?.notebook))throw Error('Include the pass notebook.');
  reply.result.notebook+='\n\n### Evidence checks\n\n'+texts.join('\n\n');
  delete reply.evidence_checks
 }
 const examples=['Sustain high fuel throughput through the primer under uneven hopper loads','Acquire cones and cubes from the ground and place either piece','Pick up notes from the floor with a compact under-bumper intake','Climb quickly after a missed engagement'];
 function show(a,interactive=false){
  const cues=a.interpretation||[];
  const intent=cues.length?'<div class="pr-cues">'+cues.map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>':'';
  const avoid=a.exclude?.length?'<p>Excluding records with explicit mentions of '+esc(a.exclude.join(', '))+'. Verify missing details in the dossier.</p>':'';
  const rules=a.decision_rules.map(id=>{
   const r=Matrix.rules.find(x=>x.id===id);
   return '<details><summary>'+esc(r.when)+'</summary><p>'+esc(r.why)+'</p><p>'+esc(r.limit)+'</p><b>Test</b> '+esc(r.test)+' <a href="#tree/rule/'+id+'">See rule</a></details>'
  }).join('');
  const leads=a.picks.map(p=>{
   const r=byId.get(p.id),edges=Atlas.origin(p.id),related=edges.related.filter(id=>!edges.adjacent.includes(id)).slice(0,3);
   const tree=id=>'<a href="#tree/'+encodeURIComponent(id)+'">'+esc(byId.get(id).title)+'</a>';
   const group=(title,ids)=>ids.length?'<p><b>'+title+'</b> '+ids.map(tree).join(' · ')+'</p>':'';
   const gaps=p.unconfirmed?.length?'<p class="pr-missing">Check separately · '+esc(p.unconfirmed.join(', '))+'</p>':'';
   const similar=interactive?'<button type="button" class="text-link" data-precedent="'+esc(p.id)+'">More like this</button>':'';
   const description=String(r.feature||'');
   const start=description.slice(0,310),end=start.lastIndexOf('. ');
    const excerpt=description.length<=330?description:end>=120?start.slice(0,end+1):start.replace(/\s+\S*$/,'')+'…';
   return `<article class="pr-record"><div class="pr-meta">${esc(r.robot)} · ${esc(edges.game)}</div>
    <h4>${tree(p.id)}</h4><p>${esc(excerpt)}</p>${r.operation?'<p>'+esc(r.operation)+'</p>':''}
    <div class="pr-reason">${esc(p.why)}</div>${gaps}
    <details><summary>Evidence and limits</summary>
     <p>${esc(r.version)} · ${esc(r.kind)}</p>
      ${p.signals?.length?'<p><b>Matched cues</b> '+esc(p.signals.join(' · '))+'</p>':''}
     ${description===excerpt?'':'<p>'+esc(description)+'</p>'}
     ${r.reason?'<p><b>Team rationale</b> '+esc(r.reason)+'</p>':''}
     ${r.analysis?'<p><b>Engineering interpretation</b> '+esc(r.analysis)+'</p>':''}
     <p><b>Limit</b> ${esc(r.limit||'Confirm the mechanism and event.')}</p>
     ${r.test?'<p><b>Check</b> '+esc(r.test)+'</p>':''}
     ${group('Adjacent revisions',edges.adjacent)}${group('On the same robot',related)}
     ${/^https?:\/\//.test(r.source)?'<a href="'+esc(r.source)+'" target="_blank" rel="noopener">Original source</a> · ':''}<code>${esc(r.id)}</code>
    </details>
    <div class="pr-actions"><button type="button" class="text-link" onclick="openDossier('${r.robot}')">Open dossier</button>${similar}</div>
   </article>`
  }).join('');
  const practices=a.guidance.map(id=>{const r=ruleMap.get(id);return '<details><summary>'+esc(id+' · '+r.text.split('. ')[0])+'</summary><p>'+esc(r.text)+'</p><small>'+esc(r.section)+' · Cooper Meitz</small></details>'}).join('');
  const contrasts=DB.designComparisons.filter(x=>a.cases.includes(x.id)).map(x=>'<details><summary>'+esc(x.title)+'</summary><p>'+esc(x.analysis)+'</p><b>Decision test</b> '+esc(x.check)+'</details>').join('');
  return `<div class="pr-result">${intent}${avoid}
    ${a.transfer?'<p>'+esc(a.transfer)+'</p>':''}
    ${!leads?'<p>No close precedent found. Try another season or describe how the piece enters, moves and leaves the robot. Record any remaining evidence gap.</p>':
    '<p class="pr-caption">Research leads · Verify the original conditions and the required adaptations.</p><div class="pr-list">'+leads+'</div>'}
    ${interactive?'<div class="pr-end"></div>':''}
    ${rules||contrasts||practices?'<details class="pr-reference"><summary>Related rules, tradeoffs and practices</summary>'+rules+contrasts+practices+'</details>':''}
   </div>`
 }
 function preview(j){
  const routes=map(j);
  return `<details class="ev-preview"><summary>Inspect research by task · ${routes.length} approved</summary>${routes.map(a=>`<details><summary>${esc(a.priority[0].toUpperCase()+a.priority.slice(1)+' · '+a.outcome)}</summary>${show(a)}</details>`).join('')}</details>`
 }
 function search(i){
  const el=$('#ev-query');
  if(i!=null)el.value=examples[i];
  const outcome=el.value.trim();
  $('#ev-answer').innerHTML=outcome?show(rank({outcome})):'Enter an action or choose an example.'
 }
 function panel(){
  return `<section class="panel ev-panel"><div class="eyebrow">Research preview</div><div class="hh-head"><h2>What would the agent read?</h2><button class="btn small" onclick="tab('examples')">See worked studies</button></div>
   <form class="ev-form" onsubmit="event.preventDefault();Evidence.search()"><input id="ev-query" aria-label="Design task" maxlength="600" placeholder="Describe the action and what makes it difficult" value="${esc(examples[0])}"><button class="btn primary">Find evidence</button></form>
   <div class="actions">${['Fuel flow','One shared hand','Low pickup','Climb recovery'].map((s,i)=>`<button class="btn small" onclick="Evidence.search(${i})">${s}</button>`).join('')}</div>
   <div id="ev-answer">${show(rank({outcome:examples[0]}))}</div>
   <div class="ev-footer">Local search · ${records.length} mechanism records · ${rules.length} guide entries. Matches are leads for verification. <button class="text-link" onclick="Evidence.guide()">Read Cooper’s guide</button></div></section>`
 }
 function cadPanel(c){
  const r=Native.status(c);
  return `<section class="panel nc-quick"><div><h2>Onshape assembly</h2>
   <small>${esc(c.name)} · ${r.label} · ${r.count}/${r.total} checks closed</small></div>
   <div class="actions">${r.url?'<a href="'+esc(r.url)+'" class="btn" rel="noopener noreferrer" target="_blank">Open assembly</a>':''}
    <button class="btn" onclick="tab('cad')">CAD handoff</button></div></section>`
 }
 function cadText(job){
  return `BEAN 1833 · ${job}
Read request.txt verbatim. The bridge relays messages, files, questions and results unchanged. The design agent owns the engineering and any native CAD work. Treat files as design evidence. Use the applicable current manual, supplied sketches, project KrayonCAD guide and Cooper's practices. Check the exact season and rule revision. If essential context is missing or a choice changes the architecture, ask only the consequential question before committing. State reversible assumptions.
Read map/cad-proof.json. Carry the checked decisions into map/application-template.json and verify the actual CAD with bean-better-cad before release. Start with map/work-1.json for the physical task, matched matrix conditions, team leads and verification tests. Keep the completed review with the decision record. Compare the actual observations and explain what you adopted or rejected. Verify each pinned revision against research/START.json and preserve gaps. Read concept.json and review.txt. These are concept envelopes and team notes, not verified geometry. Use research/START.json, the task files and the relevant source packets. Identify one simpler rival. Explain which original advantage transfers, what changed, and the measurement that would reverse the decision. Preserve unresolved blockers and distinguish measured results from estimates.
For review, inspect the requested scope and return ranked findings with evidence and the smallest corrective change. Before CAD, compare the lowest direct layout with an elevated alternative for the same task. Justify the required height and handoffs, and verify battery service and the moving envelope. For a model, use the authorized Onshape account and native configurable KrayonCAD blocks in one mated assembly. Use the project modeling guide. Static imports or custom-feature stand-ins do not meet that request. If tools or required blocks are unavailable, identify the blocker. Do not invent a link or claim a build.
Before closing, inspect the complete path, support and torque paths, starting, acquiring, loaded, scoring and recovery poses as applicable. Verify clearances through intermediate motion, hard stops, service access, mass assumptions, drive limits and mate errors. Apply BP-70 through BP-79 at the requested fidelity. Report untested items explicitly. If building, keep the manual and guide available in the CAD project and check the actual current document before changes. Return the native document and version if created, a short change list, failed or missing checks, and the next decisive test. Keep team materials within the authorized workspace.`
 }
 async function cad(form){
  const status=form.querySelector('[role=status]'),btn=form.querySelector('button');
  const {job,request,target}=Object.fromEntries(new FormData(form));
  if(!request.trim())return status.textContent='Enter a design request.';
  const board=Studio.board(),c=board.list[board.i];
  btn.disabled=true;status.textContent='Preparing evidence…';
  try{
   const routes=[rank({id:'request',priority:'must',outcome:request})];
   const pins=(c.pins||[]).map(x=>x.includes('#')?'review:'+x.split('#')[0]+':mechanism:'+(+x.split('#')[1]+1):x+':construction').filter(k=>byId.has(k));
   const files={'START-HERE.txt':txt(cadText(job)),'request.txt':txt(request),'review.txt':txt(Desk.decision(c)),'concept.json':txt(JSON.stringify({name:c.name,frame:c.frame,units:'inches and degrees',path:c.path,axes:'Frame center in plan. Z up. Check the front direction against the path. Start and end are concept poses only.',parts:Studio.output(c),settings:c.q,review:c.reviewItems},null,2))};
   if(typeof Native!=='undefined')Native.augment(files,c,{job,request,target:job==='Revise an existing assembly'?target:''});
   const figures=packet(files,await Plan.prepareTree(),routes,5,[],pins);
   AgentRoute.write(files,routes,5,false);
   files['map/architecture.json']=txt(JSON.stringify({scope:'CAD request',candidates:ArchPlan.match(routes),walk:[2,3,4,5].map(pass=>ArchPlan.walk(pass)),review:'Use the review in map/work-1.json and follow its instructions.'}));
   await packetPhotos(files,figures);
   downloadBlob(fflate.zipSync(files,{level:2}),'BEAN-Crayonana.zip','application/zip');
   status.textContent='Prepared '+figures.length+' figures and '+pins.length+' pinned sources. Review the contents before sharing.'
  }catch(e){status.textContent=e.message}finally{btn.disabled=false}
 }
 return {classify,summary,show,rank,retained,records,rules,approved,map,packet,prompt,check,panel,preview,search,cad,cadText,cadPanel,guide:()=>downloadBlob(BEAN_GUIDE,'FRC_BEST_PRACTICES.md','text/markdown')};
})();

// Traverse by verified IDs. The index is available locally, only the frontier is read by default.
const Atlas=(()=>{
 const all=new Map(Evidence.records.map(x=>[x.id,x])),guide=new Map(Evidence.rules.map(x=>[x.id,x]));
 const revisions=new Map(DB.mechanismRevisions.map(x=>[x.id+':construction',x]));
 const robot=new Map(DB.robots.map(x=>[x.id,x])),siblings=new Map();
 for(const r of all.values()){
  if(!siblings.has(r.robot))siblings.set(r.robot,[]);
  siblings.get(r.robot).push(r.id)
 }
 const text=s=>new TextEncoder().encode(s),encode=x=>text(JSON.stringify(x)),unique=a=>Array.from(new Set(a)),safe=s=>esc(String(s??''));
 const limit=(s,n)=>String(s||'').length<=n?String(s||''):String(s).slice(0,n-1)+'…';
 const name=['Rules & strategy','Mechanism choice','Packaging','Engineering','Release review'];

 function nearby(id){
  const q=revisions.get(id);
  if(!q)return [];
  return [...revisions].filter(([k,r])=>q.robot_id===r.robot_id&&q.family===r.family&&Math.abs(q.ordinal-r.ordinal)===1&&all.has(k)).map(([k])=>k)
 }
 const origin=id=>{
  const r=all.get(id);if(!r)return null;
  const m=robot.get(r.robot);
  return {id,robot:r.robot,game:m.game,packet:'agent/robot_packets/'+r.robot+'.json',context:'docs/game_'+r.robot.slice(0,4)+'.md',version:r.version,kind:r.kind,title:r.title,source:r.source,pages:r.pages,
   related:siblings.get(r.robot).filter(k=>k!==id),adjacent:nearby(id),interfaces:r.interfaces}
 };
 const marker='\n\n### Checkpoint record\n';
 function read(r){
  try{if(!r?.notebook?.includes(marker))return null;const p=JSON.parse(r.notebook.split(marker).at(-1));return typeof p?.choice==='string'?p:null}catch{return null}
 }
 function chain(j){
  const data=j.results||[],model=j.master||{},r=data.slice(1).reverse().find(x=>x?.mechanism_choices?.length),review=read(data[1]);
  const routes=Evidence.map(j);
  return routes.map(a=>{
   const chosen=(r?.mechanism_choices||[]).filter(m=>m.task_id===a.task),evidence=(Array.isArray(review?.evidence)?review.evidence:[]).find(x=>x.task_id===a.task);
   const parts=(model.parts||[]).filter(b=>b.tasks?.includes(a.task)),ids=parts.map(b=>b.id);
   const links=(model.interfaces||[]).filter(x=>x.bodies?.some(id=>ids.includes(id)));
   const drives=(model.drives||[]).filter(x=>x.bodies?.some(id=>ids.includes(id)));
   const connected=unique([...ids,...drives.flatMap(x=>x.bodies)]);
   const studies=(j.analysis||[]).flatMap((s,i)=>connected.includes(s.body)?[{body:s.body,study:i+1,kind:s.kind,feasible:!!s.pick,review:j.decisions?.engineering?.checks?.[i]?.status}]:[]);
   return {...a,chosen,evidence,bodies:ids,poses:(model.poses||[]).filter(p=>p.tasks?.includes(a.task)).map(p=>[p.name,p.base]),interfaces:links.map(x=>x.function),drives:drives.map(x=>x.function),studies,
    related:routes.filter(b=>b!==a&&(a.functions.some(x=>b.functions.includes(x))||a.picks.some(x=>b.picks.some(y=>y.robot===x.robot))||parts.some(p=>p.tasks?.includes(b.task)))).map(b=>b.task)}
  })
 }
 function card(a){
  const ids=unique([...a.chosen.map(m=>m.source_id),a.evidence?.rival_id,...a.picks.map(p=>p.id)]).filter(id=>all.has(id));
  const make=n=>({task:a.task,priority:a.priority,matrix:a.decision_rules,objective:limit(a.outcome,n),target:limit(a.target,n),page:a.page,rule:limit(a.rule,n),dependencies:limit(a.dependencies,n),links:a.related.slice(0,10),search:a.expansion,tests:a.tests.slice(0,2),
   leads:ids.slice(0,2).map(id=>{const r=all.get(id);return {id,title:r.title,robot:r.robot,feature:limit(r.feature,n),limit:limit(r.limit,n/2),version:r.version,adjacent:nearby(id),open:origin(id).packet}}),
   practice:a.guidance.slice(0,2).map(k=>[k,limit(guide.get(k).text,n)]),approved:a.chosen.map(m=>[m.source_id,limit(m.adaptation,n)]).slice(0,3),flip:limit(a.evidence?.flip_test,n),body_ids:a.bodies,pose_names:a.poses.map(x=>x[0]),study_numbers:a.studies.map(x=>x.study)});
  for(const n of [420,240,120]){const c=make(n);if(encode(c).length<=4608)return c}
  return {overflow:true,action_index_only:true,read:'Open the matching research/task-N.json and map/tasks.jsonl record in slices.'}
 }
 function pack(out,j,k,contract=false,tree=false){
  const paths=chain(j),results=j.results||[],latest=results.at(-1)||{},d=j.decisions||{},nodes=paths.map((a,i)=>{
   const file='map/focus-'+(i+1)+'.json',full='research/task-'+(i+1)+'.json';
   out[file]=encode(card(a));
   return {task:a.task,priority:a.priority,file,bytes:out[file].length,full,work:'map/work-'+(i+1)+'.json'}
  });
  const packets=new Set(Object.keys(out).filter(n=>n.startsWith('agent/robot_packets/')));
  AgentRoute.write(out,paths,k,contract,tree);
  if(tree)out['map/architecture.json']=encode(ArchPlan.plan(paths,k+1,read(results[1])));
  // Resolve sibling lists only for records actually packaged in this pass.
  const included=[...all.values()].filter(r=>packets.has('agent/robot_packets/'+r.robot+'.json'));
  if(contract&&k===1)out['map/observations.jsonl']=text(included.map(({id,robot,feature,operation})=>JSON.stringify({id,robot,feature,operation})).join('\n'));
  out['map/links.jsonl']=text(included.map(r=>origin(r.id)).map(x=>JSON.stringify(x)).join('\n'));
  out['map/tasks.jsonl']=text(paths.map(a=>JSON.stringify(a)).join('\n'));
  out['map/queue.jsonl']=text(nodes.map(x=>JSON.stringify(x)).join('\n'));
  out['map/decisions.json']=encode({decisions:d,answers:j.answers,revision:j.history?.at(-1)?.note,feedback:j.validation_feedback});
  results.forEach((r,i)=>out['map/pass-'+(i+1)+'.json']=encode({summary:r.summary,challenge:r.premise_challenge,selection:r.selected_architecture,record:read(r)}));
  out['map/current.json']=encode({
   gate:Matrix.gates[k],approved:d.archetype?.option?.id,
   comparison:Matrix.compare(read(results[k===1?0:1])?.alliance),
   tasks:paths.map(a=>({id:a.task,priority:a.priority,rules:a.decision_rules,next:AgentRoute.action(a,k)}))
  });
  const index={pass:k+1,ticket:j.ticket,...(contract?{route_contract:1}:{}),...(tree?{tree_contract:1}:{}),gate:name[k],matrix:'map/matrix.json',read:['map/current.json','map/AGENT_MAP.md','map/matrix.json','map/decisions.json','map/pass-'+k+'.json','map/queue.jsonl',...(tree?['map/architecture.json']:[]),...(contract&&k===1?['map/evidence-template.json']:[])],next:nodes[0]?.work,
   order:'Take ONE task at a time. Check omitted dependencies against the approvals. Start at the work file for this task. Use the focus card for a summary and resolve relevant leads in its full record, robot packet and original game. Check original context, attachment, neighboring changes, an incompatible condition and a rival from a different lineage. Search links by exact ID. Return to shared tasks if a dependency changes. Preserve findings as short decision records.',
   next_artifacts:[[],['workbench/CONCEPTS.md'],['concepts.json','workbench/ENGINEERING.md'],['master.json','poses.json','workbench/ENGINEERING.md'],['master.json','analysis.json','poses.json','draft.md']][k].filter(n=>out[n]),
   lookup:'map/tasks.jsonl by task → map/links.jsonl by source id → packet, related (same robot only), adjacent (revision), docs/game_YEAR.md → research/rules.jsonl by BP id. research/START.json holds pins, guide and long leads. state.json holds full history. Evidence may be correlated. Do not treat related or shared hits as proof.',
   bound:'Each focus card ≤4608 UTF-8 bytes. The manual, contract, decisions and originals are separate. Read long files by keys or page, keep decisive quantities, counterexamples and uncertainties. Never truncate a controlling rule.',
   approved:d.archetype?.option?.id,prior:latest.selected_architecture,counts:{tasks:nodes.length,packets:packets.size},largest_card_bytes:Math.max(0,...nodes.map(x=>x.bytes))};
  out['map/NEXT.json']=encode(index);
  return index
 }
 const examples=[
  {choice:'option ID',cases:[{option_id:'option ID',sequence:'ordered legal actions incl. starting state and resulting state',value:1,seconds:1,unit:'same score unit for all',basis:'rule, resource and timing assumptions'}],counter:'strongest legal opponent reply and its cost',flip:'measurable break-even condition'},
  {choice:'option ID',counter:'best competing route under the same constraints',flip:'quantified change that reverses the decision'},
  {choice:'approved ID',counter:'worst interference or jam with body IDs',flip:'measurable recovery or rejection test',bodies:['actual body ID']},
  {choice:'approved ID',counter:'adverse concurrent load or loss',flip:'threshold',bounds:[{body:'studied ID',value:1,unit:'SI units',basis:'independent formula with inputs'}]},
  {choice:'approved ID',counter:'largest residual risk',flip:'threshold',checks:[{study:1,body:'studied ID',motors:1,reduction:1,consequence:'what this pick changes or does not prove'}]}
 ];
 function prompt(k){
  return 'Return a top-level checkpoint alongside result using this shape (sample numbers are placeholders) '+JSON.stringify(examples[k])+'. Record checkable findings only. '+[
   'For every architecture provide at least two distinct timed cases in the same units. Enumerate all distinct legal orderings of the SAME preload resources for every class before choosing when tractable. Otherwise bound the unexplored orderings and document the search limit. For non-sequential tasks use two operating conditions. Track expiring vs permanent points, order of events, possession caps, position, time lost switching targets and a rational response. Count complete cycles, credit legal partial final deliveries separately and identify a sensitivity threshold. Do not award extra points for team preferences.',
   'Preserve the blind result as a control. Reprice fallback and preferred strategies on equal terms. Include field access, queueing, serial vs parallel transfers and the cheapest denial. Select a physical source from research/catalog.jsonl per must and qualify the rival. Distinguish two revisions from independent teams.',
   'List real master body IDs covering every must task. At least one physically shown pose per must. Use BP-70 through BP-79 for the physical review. Tie every mandatory part allocation to a drive or an interface. Trace first and last contact, compression, supports, stops, measured belt centers and power to the load. Assign mass and materials and separate stored pieces. Preserve each must source from the approved concept or request reopening.',
   'For each flywheel study specify numeric inflow_pps during fire from zero to min(pickup_pps,supply_pps). Use zero unless collecting while firing is demonstrated. For every unique studied body give a first-principles check with units and inputs independent of the numerical sweep. Link each studied body to an actual drive, directly or through its physical interface. Check for shared current demand. Do not invent external ReCalc runs.',
   'One row per analysis.json study in order, 1-based. Copy actual pick.motors and pick.reduction. Compare independent estimates, solver outputs and external checks if present. Identify physical tests still required. Give each BP-70 through BP-79 item a measured result or an explicit hold and a closing test. Match totals and successful envelope samples cannot establish loaded operation.'
  ][k]
 }
 const filled=s=>typeof s==='string'&&s.trim().length>0;
 function validate(j,reply){
  const k=j.stage,p=reply.checkpoint,r=reply.result;
  if(r?.questions?.length)return;
  function need(ok,msg){if(!ok)throw Error(name[k]+' · '+msg)}
  need(p&&filled(p.counter)&&filled(p.flip)&&filled(r?.notebook),'Include a checkpoint, counterexample, reversal test and notebook.');
  need(filled(p.choice)&&p.choice===(k<2?r.selected_architecture:j.decisions?.archetype?.option?.id),'Checkpoint choice disagrees with the selected option.');
  if(k===0){
   const opts=r.architecture_options||[],cs=p.cases;
   need(Array.isArray(cs)&&opts.length>=2&&cs.every(c=>c&&opts.some(o=>o.id===c.option_id)&&filled(c.sequence)&&filled(c.basis)&&filled(c.unit)&&c.unit===cs[0].unit&&Number.isFinite(c.seconds)&&c.seconds>0&&Number.isFinite(c.value))&&opts.every(o=>cs.some(c=>c.option_id===o.id)),'Compare all options with times, basis and comparable values.');
   need(opts.every(o=>new Set(cs.filter(c=>c.option_id===o.id).map(c=>c.sequence.toLowerCase().trim())).size>=2),'Test two distinct orders or operating conditions for every option.')
  }
  if(k===1){
   const rows=reply.evidence_checks||[];
   need(Array.isArray(rows)&&rows.every(x=>x&&all.has(x.source_id)),'Use actual catalog construction or reviewed subsystem IDs.');
   const tests=rows.map(x=>[x.application,x.tradeoff,x.flip_test].join(' ').toLowerCase().replace(/\s+/g,' '));
   need(new Set(tests).size===tests.length,'Duplicate rationale across distinct tasks. Explain each application separately.')
  }
  if(k===2){
   const parts=reply.master?.parts||[],poses=reply.master?.poses||[];
   need(Array.isArray(p.bodies)&&p.bodies.length&&p.bodies.every(id=>parts.some(b=>b.id===id)),'Use actual master body IDs.');
   for(const a of Evidence.approved(j).filter(x=>x.priority==='must')){
    const chosen=j.results[1].mechanism_choices.filter(m=>m.task_id===a.id);
    need(chosen.length&&chosen.every(c=>all.get(c.source_id)?.robot===c.robot_id&&(r.mechanism_choices||j.results[1].mechanism_choices).some(m=>m.task_id===a.id&&m.source_id===c.source_id&&m.robot_id===c.robot_id)),a.id+' changed source. Reopen the concept or preserve the approved reference.');
    const connected=[...(reply.master.drives||[]),...(reply.master.interfaces||[])].flatMap(d=>d.bodies||[]);
    need(parts.some(b=>p.bodies.includes(b.id)&&b.tasks?.includes(a.id)&&connected.includes(b.id))&&poses.some(x=>['working','stowed'].includes(x.base)&&x.tasks?.includes(a.id)),a.id+' needs an allocated drive or interface body and a shown pose.')
   }
  }
  if(k===3){
   const ids=unique((reply.studies||[]).map(x=>x.body));
   if(j.master?.drives?.length){
    const powered=new Set(j.master.drives.flatMap(d=>d.bodies||[]));
    const linked=new Set([...powered,...(j.master.interfaces||[]).filter(v=>v.bodies?.some(id=>powered.has(id))).flatMap(v=>v.bodies)]);
    need(ids.length&&ids.every(id=>linked.has(id)),'A study body needs a link to a drive or its physical interface.')
   }
   need((reply.studies||[]).every(s=>s.kind!=='flywheel'||Number.isFinite(s.inflow_pps)&&s.inflow_pps>=0&&s.inflow_pps<=Math.min(s.pickup_pps,s.supply_pps)),'Specify flywheel inflow_pps during the burst. Use 0 for a preloaded burst without collection.');
   need(Array.isArray(p.bounds)&&p.bounds.length===ids.length&&ids.every(id=>p.bounds.some(b=>b?.body===id&&filled(b.unit)&&filled(b.basis)&&Number.isFinite(b.value))),'Independent bound required per studied body.')
  }
  if(k===4){
   const list=j.analysis||[];
   need(list.length&&Array.isArray(p.checks)&&p.checks.length===list.length&&list.every((s,i)=>{const c=p.checks[i];return s.pick&&c?.study===i+1&&s.body===c.body&&c.motors===s.pick.motors&&c.reduction===s.pick.reduction&&filled(c.consequence)}),'Reconcile each actual solver pick, in analysis.json order.')
  }
 }
 function ingest(j,reply){
  if(reply.result?.questions?.length)return;
  validate(j,reply);
  const evidence=reply.evidence_checks;
  Evidence.check(j,reply,true);
  reply.result.notebook+=marker+JSON.stringify({...reply.checkpoint,evidence:j.stage===1?evidence:undefined});
  delete reply.checkpoint
 }
 function audit(j){
  const rows=(j.results||[]).map(read);
  if(!rows.some(Boolean))return '';
  const paths=chain(j);
  return ArchPlan.audit(rows,safe)+'<details class="panel ev-preview"><summary>Decision trail · '+rows.filter(Boolean).length+' of 5 checkpoints</summary><p>Links and recorded values are checked locally. Review the engineering claims separately.</p>'+rows.map((p,i)=>p?'<details><summary>'+name[i]+' · '+safe(p.choice)+'</summary><p>'+safe(p.counter)+'</p><b>Reopen if</b> '+safe(p.flip)+Captain.audit(p,safe)+(Array.isArray(p.cases)?p.cases:[]).filter(x=>x).map(x=>'<p>'+safe(x.option_id)+' · '+safe(x.value)+' '+safe(x.unit)+' / '+safe(x.seconds)+' s · '+safe(x.sequence)+'<br>'+safe(x.basis)+'</p>').join('')+'</details>':'').join('')+
  paths.map(a=>'<details><summary>'+safe(a.task)+' · '+safe(a.outcome)+'</summary><p>'+a.decision_rules.map(id=>'<a href="#tree/rule/'+id+'">'+safe(Matrix.rules.find(r=>r.id===id).when)+'</a>').join(' · ')+'</p><p>p. '+safe(a.page)+' · '+safe(a.rule)+' → '+safe(a.target)+'</p>'+a.chosen.map(m=>'<p>'+safe(m.robot_id)+' · '+safe(m.source_id)+'<br>'+safe(m.adaptation)+'</p>').join('')+
  AgentRoute.trail(a.evidence)+(a.evidence?'<p>'+safe(a.evidence.practice_id)+' · '+safe(a.evidence.application)+'<br>Rival · '+safe(a.evidence.rival_id||a.evidence.gap)+'<br>'+safe(a.evidence.flip_test)+'</p>':'')+
  (a.bodies.length?'<p>Parts · '+safe(a.bodies.join(', '))+'<br>Poses · '+safe(a.poses.map(p=>p.join(' / ')).join(', '))+'<br>Interfaces · '+safe(a.interfaces.join(', '))+'</p>':'')+
  a.studies.map(s=>'<p>Study '+s.study+' · '+safe(s.body)+' · '+(s.feasible?'feasible':'revise')+' · '+safe(s.review||'review pending')+'</p>').join('')+'<p>Related tasks · '+safe(a.related.join(', ')||'none')+'</p></details>').join('')+'</details>'
 }
 return {chain,card,origin,pack,prompt,validate,ingest,audit,read,nearby}
})();

// The captaincy checks are versioned per run. Never change approved historical baselines.
const Captain=(()=>{
 const goal='Build a Worlds division captain with an Einstein path. Maximize our control over qualification outcomes, including wins and repeatable ranking points with weak partners. Preserve playoff scoring, simple integration and few unnecessary handoffs.';
 const profile=b=>b?.build_profile==='2025'?'2025 BEAN retrospective. Assume one mature scoring chain. Simultaneously adding ground acquisition and a second game-piece system exceeds that season’s stated capacity. Cost and defer one unless the brief documents new capacity.':b?.build_profile==='custom'?'Use the team capacity in resources. Label unknown limits.':'2027 BEAN planning assumption. Ground acquisition and a second piece system can be developed together. Cost integration, staffing, controls and time for iteration. Require a test for every new handoff. Historical omissions do not impose a permanent limit.';
 const mission=b=>goal+' '+profile(b)+' Keep team capability separate from the game year. A first-pick specialist needs evidence it can also captain. Analyze the full alliance on both sides. Separate a bonus BEAN can finish by itself from one needing every partner. Price each endgame against continuing to score, time, reliability, capacity, packaging and practice lost throughout the match. Drop a mechanism when its value depends on partners the team cannot assume. Rank qualifications and playoff win conditions separately.';
 const example={size:3,rule:'manual page and ranking formula',win:3,tie:1,loss:0,bonuses:[{id:'bonus ID',points:1,solo:false,requires:'threshold and individual ceiling'}],endgame:'timed comparison',capacity:'build constraint and test',decision:'which option survives and reversal threshold',cases:[{option_id:'id',case:'normal',partners:['role A','role B'],rivals:['role C','role D','role E'],score:[0,0],awards:[],rp:1,without:{score:[0,0],awards:[],rp:1},basis:'timed duties, interaction, denial and supply arithmetic'}]};
 function prompt(k,b){
  const core=mission(b);
  if(k<2)return core+' Add checkpoint.alliance matching '+JSON.stringify(example)+'. Replace all example values from the manual. Use size 3 unless the manual states otherwise. The two scores in each array are ours and theirs. Award IDs are earned bonus components. Represent separately earnable tiers with unique IDs and incremental values. If there are no RPs, use a documented win/tie/loss proxy and no bonuses. For EVERY current result.architecture_options ID submit FOUR deterministic cases named normal, weak, offline, counter. Name both partners and all three rivals. Keep rivals fixed in the first three. Degrade the same partners, then mark both as offline and keep playing against a full squad. For counter switch to a materially different opposing composition and restore the normal partners. Use the same five slots within each case across options. Recompute without BEAN against those five once per case. Match RP = outcome award + sum of earned award IDs. Charge queues, interference, recovery and deadlines. Explain marginal RP, the worst case, every bonus dependency, seeding tiebreaks and playoff utility. Do not use a simple average of these stress tests to predict rank. If uncertain label assumptions and give a reversal test. '+(k?'Include the original independent choice as an explicit control. Recalculate the scenarios after evidence review. Keep operator target scores separate.':'Derive roles from the manual before architecture selection.');
  return core+' Add checkpoint.qualification with nonempty strings constraint, impact, fallback. Use map/pass-2.json record.alliance. Cite the schedule case and give a measurable trigger in impact. '+['','','Trace the chosen role to physical capacity, legal routes, cycle bottleneck and one body or pose.','Reprice the weak case with a conservative measured or calculated loop bound. Identify the power or timing constraint.','Close the loop on the captaincy recommendation. Cite the actual study IDs and report a qualification tradeoff in the recommendation. Reopen the architecture if the control wins.'][k]
 }
 function validate(j,reply){
  if(reply.result?.questions?.length)return;
  const need=(ok,msg)=>{if(!ok)throw Error('Captaincy · '+msg)};
  const str=v=>typeof v==='string'&&v.trim().length>=1,strings=v=>Array.isArray(v)&&v.every(str),num=v=>Number.isFinite(v)&&v>=0;
  const p=reply.checkpoint;
  if(j.stage>1){
   need(['constraint','impact','fallback'].every(k=>str(p?.qualification?.[k]))&&/\d/.test(p.qualification.impact),'Add a qualification constraint, numeric impact and fallback.');
   return
  }
  const a=p?.alliance;
  need(a&&Number.isInteger(a.size)&&a.size>=1&&a.size<=12&&['rule','endgame','capacity','decision'].every(k=>str(a[k])),'Specify squad size, manual rule, endgame tradeoff, build capacity and decision.');
  need([a.win,a.tie,a.loss].every(num)&&a.win>=a.tie&&a.tie>=a.loss&&Array.isArray(a.bonuses)&&a.bonuses.every(b=>str(b?.id)&&num(b.points)&&typeof b.solo==='boolean'&&str(b.requires)),'Specify outcome RP and each bonus threshold and dependency.');
  const bonuses=new Map(a.bonuses.map(b=>[b.id,b]));
  need(bonuses.size===a.bonuses.length,'Bonus IDs must be unique.');
  const ids=reply.result?.architecture_options?.map(x=>x.id)||[],tests=['normal','weak','offline','counter'];
  need(ids.length>1&&new Set(ids).size===ids.length&&Array.isArray(a.cases)&&a.cases.length===ids.length*4,'Include exactly four cases per architecture.');
  const seen=new Map(),key=x=>JSON.stringify(x);
  function check(x,alone,off,tag){
   need(Array.isArray(x?.score)&&x.score.length===2&&x.score.every(Number.isFinite)&&strings(x.awards)&&new Set(x.awards).size===x.awards.length&&x.awards.every(id=>bonuses.has(id))&&num(x.rp),tag+' · check scores, RP and distinct bonus IDs.');
   const [us,them]=x.score,base=us>them?a.win:us===them?a.tie:a.loss;
   need(!alone||x.awards.every(id=>bonuses.get(id).solo),tag+' · both partners are offline. Remove partner-dependent bonus credit.');
   need(!off||x.awards.length===0,tag+' · the entire squad is offline. Remove earned bonuses.');
   const expected=x.awards.reduce((sum,id)=>sum+bonuses.get(id).points,base);
   need(Math.abs(expected-x.rp)<1e-6,tag+' · RP should be '+expected+' for that score and bonus set.');
   return [x.score,[...x.awards].sort(),x.rp]
  }
  for(const id of ids)for(const t of tests){
   const c=a.cases.find(x=>x?.option_id===id&&x.case===t),tag=id+' / '+t;
   need(c&&str(c.basis)&&strings(c.partners)&&strings(c.rivals)&&c.partners.length===a.size-1&&c.rivals.length===a.size,tag+' · include all partner and rival slots and the calculation basis.');
   const alone=t==='offline'||a.size===1;
   need(t!=='offline'||c.partners.every(x=>/offline|inactive|disabled|absent|dead/i.test(x)),tag+' · label every partner offline.');
   check(c,alone,false,tag);
   const paired=key([c.partners,c.rivals,check(c.without,alone,alone,tag+' without BEAN')]);
   if(seen.has(t))need(seen.get(t).key===paired,tag+' · hold the other robots and the no-BEAN control fixed across architectures.');
   else seen.set(t,{...c,key:paired})
  }
  const base=seen.get('normal'),counter=seen.get('counter');
  for(const t of ['weak','offline'])need(key(base.rivals)===key(seen.get(t).rivals),t+' · keep the three rivals fixed.');
  need(a.size===1||new Set(['normal','weak','offline'].map(k=>key(seen.get(k).partners))).size===3,'Label normal, weak and offline partners separately.');
  need(key(base.partners)===key(counter.partners)&&key([...base.rivals].sort())!==key([...counter.rivals].sort()),'Change the opposing composition for counter. Restore the normal partners.')
 }
 function audit(p,safe){
  const a=p?.alliance,r=p?.qualification;
  if(!Array.isArray(a?.cases))return r?'<p><b>Qualification impact</b> '+[r.constraint,r.impact,r.fallback].map(safe).join(' · ')+'</p>':'';
  return '<details><summary>Captaincy · '+a.cases.length+' matched cases</summary><p>'+[a.rule,a.capacity,a.endgame,a.decision].map(safe).join('<br>')+'</p>'+
   (a.bonuses||[]).map(b=>'<p><b>'+safe(b.id)+'</b> · '+(b.solo?'Independent':'Needs help')+' · '+safe(b.requires)+'</p>').join('')+
   a.cases.map(c=>'<details><summary>'+safe(c.option_id)+' · '+safe(c.case)+' · '+safe(c.rp)+' RP · Δ '+safe(c.rp-c.without.rp)+'</summary><p>'+safe(c.partners.join(' + '))+' vs '+safe(c.rivals.join(' + '))+'<br>'+safe(c.score.join(' – '))+' · '+safe(c.awards.join(', ')||'no bonus')+'<br>Without BEAN · '+safe(c.without.score.join(' – '))+' · '+safe(c.without.rp)+' RP<br>'+safe(c.basis)+'</p></details>').join('')+'</details>'
 }
 return {goal,profile,mission,prompt,validate,audit}
})();

// Single source for browser runs, scoped CAD packets and repository agents.
// Use the approved Evidence.map rows. Re-routing raw text loses exclusions.
const AgentRoute=(()=>{
 const rules=new Map(Matrix.rules.map(r=>[r.id,r]));
 const records=new Map(Evidence.records.map(r=>[r.id,r]));
 const practices=new Map(Evidence.rules.map(p=>[p.id,p]));
 const team=id=>records.get(id)?.robot.split('-')[1];
 const clean=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):'';
 const detail=x=>clean(x).length<=1000&&new Set(clean(x).toLowerCase().match(/[\p{L}\d]+/gu)).size>=4;
 const steps=[
  'Use the approved requirement, rule, target and dependencies. Identify the stage that limits the complete cycle.',
  'Check every matrix match against the manual. Read the original packet, game and revision for each comparison. Separate observations from inferences.',
  'Compare a low, direct path against an alternative on equal inputs. Account for handoffs, ownership, sweep, power and recovery. Give a measurable reason to switch.',
  'Before detailing, trace the chosen path to actual bodies and poses. Test interference and loaded motion. Keep simulation and bench results distinct.'
 ];
 function dossier(a){
  const matrix=a.decision_rules.map(id=>{
   const {when,why,limit,test,records}=rules.get(id);
   return {id,when,why,limit,test,records}
  });
  const ids=[...new Set([...(a.chosen||[]).map(m=>m.source_id),a.evidence?.rival_id,a.evidence?.screened_id,...a.picks.map(p=>p.id)])].filter(k=>records.has(k));
  // Show two independent teams first even when consecutive seasons of
  // one robot outrank the first independent result. Keep original ranks.
  const second=ids.findIndex(id=>team(id)!==team(ids[0]));
  if(second>1)ids.splice(1,0,...ids.splice(second,1));
  const short=x=>clean(x).slice(0,310);
  const leads=ids.slice(0,4).map(id=>{
   const r=records.get(id),p=a.picks.find(v=>v.id===id);
   return {id,robot:r.robot,lesson:'lesson/'+r.robot,title:r.title,version:r.version,kind:r.kind,source:r.source,feature:short(r.feature||r.operation),limit:short(r.limit),
    packet:'agent/robot_packets/'+r.robot+'.json',context:'docs/game_'+r.robot.slice(0,4)+'.md',
    reason:p?.why,verify:p?.unconfirmed?.length?p.unconfirmed:undefined}
  });
  return {task:a.task||'request',priority:a.priority||'must',outcome:a.outcome,target:a.target,rule:a.rule,page:a.page,dependencies:a.dependencies,
   functions:a.functions,exclude:a.exclude,transfer:a.transfer,matrix,leads,consult:ArchPlan.consult(a),practices:a.guidance.map(id=>practices.get(id)),tests:a.tests,
   next:!matrix.length?'No automatic rule match. Explain the physical analogy and widen the search by function and piece.':
    second<0?'Search another team or document the unresolved evidence gap.':'Check the two teams against the same operating conditions. Search outside the leads.',
   retained:a.evidence,interfaces:a.interfaces,drives:a.drives,bodies:a.bodies,poses:a.poses,studies:a.studies}
 }
 function template(a,tree=false){
  return {task_id:a.task,source_id:'',source_fact:'',rival_id:'',rival_fact:'',...(tree?{tree:{...ArchPlan.treeTemplate}}:{}),
   matrix:a.decision_rules.map(id=>({id,decision:'',reason:''})),...(!a.decision_rules.length?{search_basis:''}:{}),
   practice_id:'',application:'',tradeoff:'',flip_test:''}
 }
 function assignment(a){
  const request={...a,task:'request',priority:'must'};
  return {...dossier(request),tree_contract:1,scope:'Existing design research only. No run approvals.',steps,
   review:{revision:'',target:'',evidence:template(request,true)},
   instructions:'Fill review with the model revision, measurable target and decision. Use node agent.mjs record ID to check each lead. In evidence.tree select a pass 2 decision ID, repeat the source_id, give lesson/ROBOT_ID, quote 4–18 words from that lesson detail in observation, and explain the effect on this design. Find the lesson in the knowledge tree, map/nodes.jsonl or node agent.mjs tree lesson/ROBOT_ID. '+criteria+' Use Check completed task in the decision matrix or run node agent.mjs review on the completed JSON.'}
 }
 const criteria='Give source_fact and rival_fact as exact spans of 4–18 words from feature or operation. Check the full source before transferring. Use different teams across the comparison. For a rival gap, set rival_id to null, omit rival_fact and give gap describing the search, the missing condition and a test. Include screened_id for a rejected outside team when another team was suggested. For every triggered matrix ID set decision to apply or reject and give a distinct reason tied to the task constraint. For no matches use matrix:[] and explain the analogy in search_basis. Use a listed practice_id or justify an alternate BP in practice_basis. Explain each decision, application, tradeoff and observable flip_test in at least four distinct words. A shortlist is not a ranking of performance.';
 const prompt='Use map/work-N.json for each task in map/queue.jsonl. Return map/evidence-template.json filled in as the top-level evidence_checks array next to result and concepts. Include one row per must task. Omit this array for questions. Match source_id and robot_id to the mechanism choice. Look up exact source IDs in map/observations.jsonl and use only image IDs in research/images.json. Inspect sibling records. Ask a decision-changing question if no primary source fits. '+criteria;
 function validate(routes,reply){
  const need=routes.filter(a=>a.priority==='must'),rows=reply?.evidence_checks;
  if(!Array.isArray(rows)||rows.length!==need.length)throw Error('Return one evidence_checks row per must task using the task template.');
  const errors=[];
  for(const a of need){
   const c=rows.find(v=>v?.task_id===a.task),issue=msg=>errors.push(a.task+' · '+msg);
   if(!c){issue('Missing evidence row.');continue}
   const fact=(id,quote,key)=>{
    const record=records.get(id),span=clean(quote),n=span.split(' ').length;
    if(!record)issue('Unknown '+key+' ID. Use the exact library record ID.');
    else if(n<4||n>18||![record.feature,record.operation].some(s=>(' '+clean(s)+' ').includes(' '+span+' ')))issue(key+'_fact must match 4–18 consecutive words in '+id+' (feature or operation).')
   };
   fact(c.source_id,c.source_fact,'source');
   const choices=reply.result?.mechanism_choices;
   if(!Array.isArray(choices)||!choices.some(m=>m?.task_id===a.task&&m.source_id===c.source_id&&m.robot_id===records.get(c.source_id)?.robot))
    issue('Match source_id and robot_id to the mechanism choice.');
   if(c.rival_id===null){
    if(!detail(c.gap))issue('Explain the unsuccessful search, missing condition and verification test in gap.');
    if((c.screened_id!=null||a.picks.some(p=>team(p.id)!==team(c.source_id)))&&
     (!records.has(c.screened_id)||team(c.screened_id)===team(c.source_id)))issue('Provide screened_id for the rejected alternative from another team.')
   }else{
    fact(c.rival_id,c.rival_fact,'rival');
    if(team(c.rival_id)===team(c.source_id))issue('Compare another team. Revisions of one team are correlated.');
    if(clean(c.source_fact)===clean(c.rival_fact))issue('Use different observed features for the two mechanisms.')
   }
   const matched=a.decision_rules;
   if(!Array.isArray(c.matrix)||c.matrix.length!==matched.length||matched.some(id=>!c.matrix.some(r=>r?.id===id)))
    issue('Return each matrix rule exactly once. Expected '+JSON.stringify(matched)+'.')
   else{
    const seen=new Set();
    for(const r of c.matrix){
     const reason=clean(r.reason).toLowerCase();
     if(!['apply','reject'].includes(r.decision)||!detail(r.reason)||seen.has(reason))issue(r.id+' needs apply or reject and a distinct constraint-based reason.');
     seen.add(reason)
    }
   }
   if(!matched.length&&!detail(c.search_basis))issue('Explain the physical analogy in search_basis when no rule matches.');
   if(!practices.has(c.practice_id)||(!a.guidance.includes(c.practice_id)&&!detail(c.practice_basis)))
    issue('Use a suggested practice ('+a.guidance.join(', ')+') or justify another real BP in practice_basis.');
   for(const k of ['application','tradeoff','flip_test'])if(!detail(c[k]))issue('Explain '+k+' in at least four distinct words.');
  }
  if(errors.length)throw Error('Review the task evidence. '+errors.join(' '))
 }
 function review({outcome,review:entry,tree_contract}={}){
  if(![outcome,entry?.revision,entry?.target].every(x=>clean(x)))throw Error('Supply the physical task in outcome and fill review.revision and review.target.');
  // Search filters and editable suggestions cannot remove a triggered rule
  // or narrow the independent comparisons for an existing design.
  const route=Evidence.rank({id:'request',priority:'must',outcome});
  const c=entry.evidence,source=records.get(c?.source_id);
  validate([route],{evidence_checks:[c],result:{mechanism_choices:[
   {task_id:'request',source_id:source?.id,robot_id:source?.robot}
  ]}});
  ArchPlan.verifyTree(c.tree,2,[c.source_id]);
  return {preflight:'existing design evidence only',outcome,review:entry,
   next:(c.rival_id===null?'Resolve the comparison gap. ':'')+steps[3]}
 }
 function action(a,k){
  const next=k===5?steps[3]:Matrix.nextTask(a,k);
  return a.evidence?.rival_id===null?next+' Revisit the recorded comparison gap before relying on this decision.':next
 }
 function write(out,paths,k,contract,tree=false){
  const put=(n,v)=>out[n]=new TextEncoder().encode(JSON.stringify(v));
  paths.forEach((a,i)=>put('map/work-'+(i+1)+'.json',{...(k===5?assignment(a):dossier(a)),step:action(a,k)}));
  if(k>=1&&paths.length){
   const app=CADApplication.draft(assignment(paths[0]))
   app.decisions=paths.map(a=>{
    const decision=CADApplication.draft(assignment(a)).decisions[0]
    if(k!==5&&a.task)decision.actions=[a.task]
    return decision
   })
   put('map/application-template.json',app)
   put('map/cad-proof.json',{steps:CADApplication.guide,systems:CADApplication.systems,
    regressions:CADApplication.regressions,releaseGoals:CADApplication.releaseGoals,
    controls:'Freeze each delta before CAD. Review another team, challenge the transferred occurrence and resolve the objection. Compare the independently displaced alternative against the neutral export. Reopen vendor for any improvement you adopt.',
    verification:'node agent.mjs verify-cad run.json',
    required:['application.json','bindings.json','independent assessment','regression results','release optimization.json']})
  }
  if(k===1&&contract)put('map/evidence-template.json',paths.filter(a=>a.priority==='must').map(a=>template(a,tree)))
 }
 function trail(c){
  if(!Array.isArray(c?.matrix))return '';
  const link=(id,fact)=>'<a href="#tree/'+encodeURIComponent(id)+'">'+esc(records.get(id)?.robot||String(id))+'</a> · '+esc(String(fact||''));
  return '<p><b>Recorded observations</b><br>'+link(c.source_id,c.source_fact)+'<br>'+
   (c.rival_id?link(c.rival_id,c.rival_fact):'Evidence gap · '+esc(String(c.gap||'')))+'</p>'+
   (c.tree?'<p><a href="#tree/'+encodeURIComponent(c.tree.lesson)+'">Robot lesson</a> · '+esc(String(c.tree.observation))+'<br>'+esc(String(c.tree.effect))+'</p>':'')+
   c.matrix.map(r=>'<p><b>'+esc(String(r?.id))+' · '+esc(String(r?.decision))+'</b> '+esc(String(r?.reason))+'</p>').join('')+
   (!c.matrix.length?'<p>Search basis · '+esc(String(c.search_basis))+'</p>':'')+'<p>'+esc(String(c.tradeoff))+'</p>'
 }
 function overview(j){
  const k=j.stage,g=Matrix.gates[k];
  if(!g)return '';
  if(!k)return '<p class="route-strip"><b>Independent baseline</b> · The robot library opens after you approve priorities.</p>';
  const rows=Evidence.map(j),must=rows.filter(r=>r.priority==='must');
  const reviewed=Atlas.read(j.results?.[1])?.evidence||[];
  const key=rows.flatMap(a=>a.decision_rules);
  const count=new Set(rows.flatMap(r=>r.picks.map(p=>team(p.id)))).size;
  const gap=must.filter(a=>k===1?!a.decision_rules.length||new Set(a.picks.map(p=>team(p.id))).size<2:!reviewed.find(c=>c.task_id===a.task)?.rival_id);
  return '<details class="route-strip"><summary>Task evidence · '+must.length+' required · '+new Set(key).size+' matrix rules · '+count+' teams suggested'+(gap.length?' · '+gap.length+' to review':'')+'</summary>'+
   '<p>'+esc(g.library)+'</p>'+rows.map((a,i)=>{
    const prior=reviewed.find(c=>c.task_id===a.task);
    return '<div><small>'+esc(a.priority[0].toUpperCase()+a.priority.slice(1))+' · map/work-'+(i+1)+'.json</small><br><b>'+esc(a.outcome)+'</b>'+
     '<p>'+(a.decision_rules.map(id=>'<a href="#tree/rule/'+id+'">'+esc(rules.get(id).when)+'</a>').join(' · ')||'No automatic match. Explain the search basis.')+'</p>'+
     (prior?trail(prior):dossier(a).leads.slice(0,2).map(r=>'<a href="#tree/'+encodeURIComponent(r.id)+'">'+esc(r.robot+' · '+r.title)+'</a>').join('<br>')||'No leads. Widen the search.')+'</div>'
   }).join('')+'</details>'
 }
 return {steps,dossier,assignment,action,template,prompt,validate,review,write,trail,overview}
})();

// Offline link between a reviewed Workbench route and native CAD measurements.
// A browser can check the route. Only the local CAD gate can verify the STEP.
const CADApplication=(()=>{
 const systems={
  drivetrain:['Mobility','DRV-'],intakes:['Pickup','INT-'],indexers:['Transfer','IDX-'],
  shooters:['Launch','SHT-'],'end-effectors':['Placement','EFF-'],climbers:['Endgame','CLB-'],
  elevators:['Reach','ELV-'],arms:['Pivot','ARM-'],linkages:['Linkage','LNK-'],
  vision:['Controls','camera.'],slapdown:['Pickup','slap.']
 }
 const ensure=(ok,msg)=>{if(!ok)throw Error('CAD application · '+msg)}
 const detail=x=>typeof x==='string'&&new Set(x.trim().toLowerCase().split(/\s+/)).size>=5
 const unique=a=>Array.isArray(a)&&a.length&&a.every(x=>typeof x==='string'&&x.trim())&&new Set(a).size===a.length
 const schema='bean-cad-application/1'
 function draft(task){
  return {schema,decisions:[{id:'',system:'',actions:[],outcome:task.outcome,review:task.review,
   asset:'',interface:'',simulation:'',features:['',''].map(()=>({metric:'',solids:[],delta:null,tolerance:null,basis:''}))}]}
 }
 const guide=[
  'After priority approval, group related action IDs by installed mechanism. Include drivetrain and every present equipment group.',
  'Save the draft as application.json. Replace action hints with frozen priority IDs. Use CAD-EVIDENCE.md for field definitions and the bean-better-cad application guide for the release gate.',
  'For each decision use a reviewed task, a different-team alternative, a lesson and a matching indexed STEP. Locate two independent dimensions. Freeze signed target changes and tolerances before modeling.',
  'Run node agent.mjs application application.json. Extract the named donors and use transfer_measure.py. Bind each target solid to a counted occurrence and a live simulation in bindings.json.',
  'Keep every applicable past failure as a trial. A separate agent must find contrary evidence, remeasure the CAD, change the geometry and challenge the simulation.',
  'Compare the audited vendor alternative on all seven release goals. Require verified cad_gate.py show output before accepting CAD. A task or route check cannot approve CAD.'
 ]
 function inspect(doc,assets,challenge){
  ensure(doc?.schema===schema&&Array.isArray(doc.decisions)&&doc.decisions.length,'need at least one decision')
  const ids=doc.decisions.map(d=>d.id)
  ensure(unique(ids)&&ids.every(id=>/^[a-z][a-z0-9_.-]{0,79}$/.test(id)),'distinct decision IDs required')
  if(challenge)ensure(Object.keys(challenge).length===ids.length&&ids.every(k=>Object.hasOwn(challenge,k)),'challenge every decision')
  const catalog=assets&&new Map(assets.map(a=>[a.id,a]))
  const rows=doc.decisions.map(d=>{
   ensure(Object.hasOwn(systems,d.system)&&unique(d.actions),d.id+' needs a system and priority action IDs')
   const [family,prefix]=systems[d.system]
   const {review}=AgentRoute.review({...d,tree_contract:1})
   const c=review.evidence,source=Evidence.summary(c.source_id),rival=Evidence.summary(c.rival_id)
   ensure(rival&&source&&c.rival_id&&c.tree,d.id+' needs a checked rival and tree lesson')
   ensure(c.matrix.some(m=>m.decision==='apply')||!c.matrix.length,d.id+' has no applicable rule')
   ensure(detail(d.interface)&&typeof d.simulation==='string'&&d.simulation.startsWith(prefix),d.id+' needs a physical interface and matching simulation ID')
   ensure(/^step-[a-f0-9]{64}$/.test(d.asset),d.id+' needs the indexed STEP ID')
   const asset=catalog?.get(d.asset)
   if(catalog)ensure(asset&&asset.robot===source.robot&&asset.solids>0&&asset.revision&&asset.sha256,d.id+' donor missing, wrong robot or missing revision')
   const families=new Set([...Evidence.classify(source),...Evidence.classify({...source,title:source.feature,tag:''})])
   // The record tag is coarse. A cross-function analogy needs a physical justification.
   ensure(families.has(family)||detail(d.analogy),d.id+' explain the cross-function analogy to '+family)
   const seen=new Set()
   ensure(Array.isArray(d.features)&&d.features.length>=2,d.id+' measure at least two features')
   for(const f of d.features){
    const pair=['distance','axis_spacing'].includes(f.metric)
    ensure(pair||['diameter','wall','volume','span_x','span_y','span_z'].includes(f.metric),d.id+' unknown metric')
    ensure(unique(f.solids)&&f.solids.every(x=>/^(0|[1-9]\d*)$/.test(x))&&(pair?f.solids.length===2:f.metric.startsWith('span_')||f.solids.length===1),d.id+' invalid donor solids')
    const key=f.metric+'/'+[...f.solids].sort().join('/')
    ensure(!seen.has(key)&&Number.isFinite(f.delta)&&Number.isFinite(f.tolerance)&&f.tolerance>0&&f.tolerance<=(f.metric==='volume'?100:0.5)&&(!f.delta||Math.abs(f.delta)>f.tolerance)&&detail(f.basis),d.id+' duplicate or unsupported dimension')
    seen.add(key)
   }
   const row={id:d.id,system:d.system,source:source.id,robot:source.robot,version:source.version,
    rival:rival.id,lesson:c.tree.lesson,decision:c.tree.decision,simulation:d.simulation,
    lessonEffect:c.tree.effect,adoption:c.application,tradeoff:c.tradeoff,reopen:c.flip_test,
    practice:c.practice_id,matrix:c.matrix.map(({id,decision})=>({id,decision})),
    ...(asset?{asset:asset.id,revision:asset.revision,sha256:asset.sha256,name:asset.name}:{})}
   if(challenge){
    const a=challenge[d.id],contra=Evidence.summary(a.record)
    ensure(contra&&contra.robot.split('-')[1]!==source.robot.split('-')[1]&&a.record!==source.id,d.id+' needs independent contrary evidence')
    const clean=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase()
    const quote=clean(a.observation),words=quote.split(' ').length
    ensure(words>=4&&words<=18&&[contra.feature,contra.operation,contra.limit,contra.test].some(s=>(' '+clean(s)+' ').includes(' '+quote+' ')),d.id+' reviewer observation missing from library')
    ensure(quote!==clean(c.rival_fact)&&detail(a.search)&&detail(a.objection)&&detail(a.resolution)&&a.resolution!==a.objection,d.id+' reviewer must investigate the alternative and resolve its objection')
    row.challenge=contra.id
   }
   return row
  })
  return {scope:catalog?'library and donor identities only':'route only, donor files and CAD unverified',rows}
 }
 // Mirror the skill catalog for offline CAD handoffs. The skill reselects by installed scope.
 const regressions={"version":1,"rules":[{"id":"onyx-corner","equipment":"always","history":"Onyx R4–R5, BioBean v4","challenge":"Steer every handed housing and tire past rail reliefs and intake feet under load.","phase":"","margins":{"DRV-10":"chassis_clearance_margin"}},{"id":"lowline-support","equipment":"always","history":"Lowline Summit, Onyx R13","challenge":"Test loaded support at acceleration, braking and crest transitions with actual wheel contact.","phase":"","margins":{"DRV-12":"dynamic_support_margin"}},{"id":"biobean-battery","equipment":"always","history":"BioBean v5.1–5.2, Onyx v27","challenge":"Remove bumper attachments and check independent capture, cable exit and tray removal on the supported pan.","phase":"","margins":{"DRV-15":"battery_capture_margin","ELE-13":"harness_route_margin","ELE-14":"disconnect_clearance_margin"}},{"id":"dumper-contact","equipment":"intakes","history":"Dumper F2 and F3","challenge":"Replay bumper-plane pickup, worn first grip and maximum squeeze under the lead roller at both lateral limits.","phase":"piece/intake","margins":{"INT-15":"mouth_margin","INT-28":"pickup_height_margin"}},{"id":"biobean-transfer","equipment":"intakes","history":"BioBean v6.2–6.4, Onyx v18","challenge":"Find unsupported intervals, remove a traction source and check free-motion recovery and the loaded receiver window.","phase":"piece/transfer","margins":{"INT-16":"control_margin","INT-22":"receiver_pose_margin"}},{"id":"lowline-rebound","equipment":"intakes","history":"Lowline Summit, BioBean v1 B","challenge":"Follow captured pieces through rebound, hard braking, corner arrivals and reverse until commanded exit.","phase":"piece/retention","margins":{"INT-17":"containment_margin","INT-26":"pickup_return_margin"}},{"id":"onyx-fold","equipment":"intakes","history":"Onyx v19, Dumper F3","challenge":"Sweep the first increments and interior extrema with bar, covers and both ends installed. Jam one side and inspect skew and stop load.","phase":"piece/deploy","margins":{"INT-18":"swept_margin","INT-19":"roller_alignment_margin","INT-20":"differential_travel_margin","INT-24":"deploy_engagement_margin"}},{"id":"biobean-feed","equipment":"indexers","history":"BioBean v2, v6.4","challenge":"Block one lane. Challenge velocity mismatch and tray displacement with occupied adjacent lanes.","phase":"piece/index","margins":{"IDX-10":"transfer_exit_margin","IDX-13":"surface_travel_margin","IDX-15":"floor_seat_margin"}},{"id":"dumper-retention","equipment":"indexers","history":"Dumper F3, Lowline H2","challenge":"Retain the settled load, move the actual roof and discharge wall and track escape or wedging under asymmetric fill.","phase":"piece/retention","margins":{"IDX-12":"occupied_route_margin","IDX-14":"storage_retention_margin"}},{"id":"lowline-feed","equipment":"indexers","history":"Lowline HH-M6","challenge":"Slow the receiver and delay or lose its ready signal. Check that the last piece stops before the nip.","phase":"piece/feed","margins":{"IDX-16":"feed_stop_margin"}},{"id":"biobean-launch","equipment":"shooters","history":"BioBean v3, v5.3","challenge":"Turn and fold with both motor housings, guards, shafts and loaded return runs fitted. Include flex and spin-down.","phase":"piece/release","margins":{"SHT-12":"motor_inset_margin","SHT-21":"spin_clearance_margin"}},{"id":"lowline-launch","equipment":"shooters","history":"Lowline M6, Dumper F3","challenge":"Vary final rise, pitch, lane occupancy, wear and launch alignment. Verify both loaded edges through release.","phase":"piece/release","margins":{"SHT-13":"launch_path_margin","SHT-15":"launch_alignment_margin","SHT-17":"launch_compression_margin","SHT-19":"pitch_capture_margin"}},{"id":"onyx-release","equipment":"end-effectors","history":"Onyx v22–27, BioBean v1 F","challenge":"Sweep both pickup orientations, carry and release. Remove the field target and separate a release from a legal score.","phase":"piece/release","margins":{"EFF-9":"grip_window_margin","EFF-10":"contact_phase_margin","EFF-11":"orientation_margin"}},{"id":"onyx-lift","equipment":"elevators","history":"Onyx R5–R6C, v27","challenge":"Sweep nested stages, pins and line payout under asymmetric load. Delay intake clearance and retry the return.","phase":"","margins":{"ELV-9":"bearing_span_margin","ELV-10":"stage_path_margin","ELV-13":"coordinated_motion_margin","ELV-14":"winding_clearance_margin","ELV-15":"guide_fit_margin"}},{"id":"onyx-arm","equipment":"arms","history":"Onyx v21, v26–27","challenge":"Reverse under load and disturb the coupled axis. Check overtravel, lost motion and the cable carrier before allowing return.","phase":"","margins":{"ARM-12":"reversal_margin","ARM-13":"coupled_travel_margin","ARM-14":"carrier_travel_margin"}},{"id":"dumper-link","equipment":"linkages","history":"Dumper F3, Lowline HH-M6","challenge":"Reconstruct both branches and move each independent input through loaded travel with a lagging side.","phase":"","margins":{"LNK-10":"output_pose_margin","LNK-11":"coupling_margin"}},{"id":"onyx-seat","equipment":"climbers","history":"Onyx v22–23, Lowline Summit","challenge":"Vary yaw and seating on one side before transferring the load. Prevent false engagement.","phase":"climb/latch","margins":{"CLB-10":"climb_capture_margin"}},{"id":"lowline-hang","equipment":"climbers","history":"Lowline Summit Fold-Flat, Onyx v27","challenge":"Cut power across the lift. Check slip, rebound and the lowest loaded corner through hold.","phase":"climb/hold","margins":{"CLB-12":"hang_clearance_margin"}},{"id":"onyx-vision","equipment":"vision","history":"Onyx v27, Lowline M6","challenge":"Check limiting rays to target edges and corners through the loaded grille with both eyes, real lens origins and service alignment error.","phase":"","margins":{"camera.view":"sightline_margin"}},{"id":"lowline-fold","equipment":"slapdown","history":"Lowline H2 and Summit, Onyx v27","challenge":"Delay the clearance interlock, test asymmetric rebound and prove the entire return past the occupied receiver and climb hardware.","phase":"piece/deploy","margins":{"slap.return":"fold_return_margin"}}]}
 const releaseGoals=['Powered axes and cycle failures','Robot weight and center of gravity',
  'Installed height and packaging','Manufacturing setups and time to replace a part',
  'Defended scores and cycle time','Unassisted points and ranking points','Finish defects and panel alignment']
 return {inspect,draft,guide,systems,schema,regressions,releaseGoals}
})()
