// Shared browser, vault and per-pass index. Build on first use and scope by actual packet IDs.
const Library=(()=>{
 const path=id=>'agent/robot_packets/'+id+'.json';
 const chapter=y=>'docs/game_'+y+'.md';
 const label={
  collection:'Robot CAD',onshape:'Onshape',step:'Local STEP',
  source:'Source',image:'Figure',context:'Document',video:'Video',match:'Match',benchmark:'Benchmark',cad:'CAD or code',root:'BEAN Robot Library',season:'Season',robot:'Robot',function:'Function',record:'Mechanism',
  comparison:'Comparison',route:'Decision rule',case:'Architecture',study:'Physical study',port:'Interface',publication:'Publication',parameter:'Parameter',
  review:'Source review',lesson:'Transfer conditions',coverage:'Evidence coverage',practice:'BEAN practice',guidance:'Practice section',topic:'Review question',tag:'Dossier tag',
  ledger:'Research scope',account:'Owner account',passage:'Video study',chapter:'Game analysis',decision:'Decision',archetype:'Archetype'
 };
 const chapters={
  2018:'Cube acquisition, wrist reversal and lift stability',
  2019:'Cargo and hatch retention, shared tools and recovery',
  2022:'Cargo control, serialization, rejection and climbing',
  2023:'Cone and cube orientation, reach and handoffs',
  2024:'Note centering, staged release and asymmetric contact',
  2025:'Coral alignment, algae handling and high placement',
  2026:'Fuel collection, bulk flow and shot recovery'
 };
 // Sources are public locators. Only locally installed STEP objects can become geometry.
 const sha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 const surface=a=>a.geometryKind==='surface'&&a.solids===0&&positive(a.faces)&&
  (positive(a.openShells)||positive(a.shells))&&positive(a.surfaceModels);
 const form=a=>surface(a)?'Surface only':a.geometryKind==='mixed'?'Mixed solids and surfaces':undefined;
 // A product number is only meaningful inside its parent STEP snapshot.
 function describeAsset({records,terms,inspect,...a}){
  const snapshot=typeof CAD_ANNOTATIONS==='undefined'?null:CAD_ANNOTATIONS[a.assembly?.source_sha256];
  const note=snapshot?.robot===a.robot?snapshot[a.assembly.id]:null;
  const subset=a.assembly?.source_sha256==='eefb48155d7c309f1af891e4454559727847e8b8e1e6e9bb90c8c8ffa83d38eb'&&a.robot==='2024-1778';
  if(subset){
   if(a.assembly.root)a.name+=' (visible shooter only)';
   a.provenance='Partial export. Only the shooter was visible. Use the hidden-inclusive assembly for the drivetrain, climbers and intake. '+a.provenance
  }
  if(form(a))a.provenance=form(a)+'. Use surface geometry for reference only. Exclude it from volume and mass calculations. '+(a.provenance||'')
  const root=a.assembly?.paths?.[0]?.[0]
  const variant=snapshot?.robot===a.robot&&root?snapshot[root]?.terms:null
  if(variant?.length)return {...a,...note,terms:[...new Set([...variant,...(note?.terms||[])])]}
  return note?{...a,...note}:a
 }
 function geometry(allowed){
  const valid=new Set(DB.robots.map(r=>r.id).filter(id=>id!=='2024-1746'&&(!allowed||allowed.has(id))));
  const sources=(typeof ONSHAPE_LINKS==='undefined'?[]:ONSHAPE_LINKS).filter(r=>!allowed||valid.has(r.robot)&&r.candidates.every(id=>valid.has(id)));
  const seen=new Set();
  const assets=(typeof GEOMETRY_ASSETS==='undefined'?[]:GEOMETRY_ASSETS).filter(a=>{
   if(!a||!valid.has(a.robot)||a.document==='a6db8b72edf0991ef6907a18'||a.url?.includes?.('a6db8b72edf0991ef6907a18')||
      typeof a.id!=='string'||!/^step-[a-f0-9]{64}$/.test(a.id)||seen.has(a.id)||
      !sha(a.sha256)||a.path!=='objects/'+a.sha256+'.step.gz'||!positive(a.bytes)||!positive(a.compressedBytes)||
      typeof a.name!=='string'||typeof a.subsystem!=='string'||(!positive(a.solids)&&!surface(a))||
      [a.provenance,a.revision,a.url,a.validation].some(t=>t!=null&&typeof t!=='string')||
      a.url&&!/^https:\/\/[a-z0-9.-]+\.onshape\.com\/(documents|publications)\/[a-f0-9]{24}(?:\/|$)/i.test(a.url)||
      a.assembly&&(!positive(a.assembly.id)||!sha(a.assembly.source_sha256)||!Array.isArray(a.assembly.parent_ids)||!a.assembly.parent_ids.every(positive)||!Array.isArray(a.assembly.paths)||!a.assembly.paths.every(p=>Array.isArray(p)&&p.every(positive)))||
      a.kernel&&(!a.kernel.ok||(!positive(a.kernel.solids)&&!(surface(a)&&a.kernel.solids===0&&positive(a.kernel.faces))))||a.products&&!Array.isArray(a.products))return false;
   seen.add(a.id);return true
  });
  return {sources,assets:assets.map(describeAsset)}
 }
 function addGeometry({allowed,group,node,link,possible,facts,nodes}){
  const {sources,assets}=geometry(allowed);
  group('geometry','Robot CAD',assets.length+' compressed STEP files installed · '+sources.length+' Onshape references. Verify the version before measuring a mechanism. A link alone does not establish its design or match use.');
  const byBot=new Set(),byLocator=new Map(),byTab=new Map(),byExport=new Map(),byAssembly=new Map();
  const external=new Map();
  for(const n of nodes.values())if(n.source)external.set(n.source,n.id);
  const branch=robot=>{
   const key='geometry/'+robot;
   if(!byBot.has(robot)){
    byBot.add(robot);
    const count=assets.filter(a=>a.robot===robot).length;
    node(key,'collection',robot+' · '+nodes.get(robot).title.split(' · ').slice(1).join(' · '),
     count?count+' local STEP files. Open a subsystem to see its parent assembly, source and retrieval command.':'No local STEP files for this robot. Inspect the source and confirm the team and assembly before export.',{robot});
    link('geometry',count?'Installed STEP':'Sources to inspect',key);
    link(robot,'robot CAD',key)
   }
   return key
  };
  // Use the complete locator as the key. A different workspace, element or configuration
  // is a different export even when several links point into the same document.
  for(const r of sources){
   const key='onshape/'+r.document+'/'+r.url.split('').reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261).toString(16);
   const verified=r.status==='reviewed',description=r.supplemental?.title||r.posts[0]?.title||r.element||r.document;
   const status={release:'Release post',reviewed:'Reviewed reference',conflict:'Conflicting attribution',unassigned:'Unassigned locator',lead:'Discussion lead'}[r.status];
   node(key,'onshape',(r.robot||status)+' · '+description,status+'. Check the linked tab and revision before using this source.',
    {robot:r.robot,source:r.url,version:r.version||r.microversion||(r.workspace?'Workspace snapshot required':'Revision unknown')});
   facts(key,{'Attribution':r.supplemental?.evidence,'Document':r.document,'Element':r.element,'Exported element':r.exportedElement,'Configuration':r.configuration,'Candidates':r.candidates,'Review flags':r.flags,'Public sources':r.posts.map(x=>x.url)});
   if(r.robot)link(branch(r.robot),verified?'Reviewed source':'Candidate source',key);
   else link('geometry',status,key);
   for(const id of r.candidates)if(id!==r.robot)possible(id,'candidate only · attribution unresolved',key);
   for(const u of [...r.sourceUrls,...r.posts.map(x=>x.url)])possible(key,'source context',external.get(u));
   byLocator.set(r.url,key);
   if(verified&&r.workspace&&r.exportedUrl&&r.exportedElement){
    if(!byExport.has(r.exportedUrl))byExport.set(r.exportedUrl,[])
    byExport.get(r.exportedUrl).push([r,key])
   }
   const tab=r.url.split('?')[0]
   if(!byTab.has(tab))byTab.set(tab,[])
   byTab.get(tab).push([r.robot,key])
  }
  const assemblyKey=(a,id)=>JSON.stringify([a.robot,a.url,a.revision,a.assembly.source_sha256,id]);
  for(const a of assets){
   const ass=a.assembly,role=ass?.root?'Source export':a.records?.length||ass?.paths?.some(p=>p.length===2)?'Subsystem':'Nested assembly';
   node(a.id,'step',a.robot+' · '+a.name+' · STEP'+(form(a)?' · '+form(a):''),a.provenance,{robot:a.robot,version:a.revision,source:a.url,
    download:'geometry/'+a.path,compressedBytes:a.compressedBytes,
    limit:'Use the parent assembly for placement. STEP does not preserve Onshape mate constraints or prove performance.'});
   facts(a.id,{'Inspect':a.inspect,'Search terms':a.terms,'Source snapshot':ass?.source_sha256,'Subsystem':a.subsystem,'Product definition':ass?.id,'Part occurrences':ass?.leaf_occurrences,
    'Geometry':form(a),'STEP surface models':a.surfaceModels,'STEP solid definitions':a.solids,'Imported solids':a.kernel?.solids,'Validation':a.kernel?.ok?'Open CASCADE read-back':a.validation,
    'SHA-256':a.sha256,'STEP bytes':a.bytes,'Extract':'node agent.mjs extract '+a.id+' '+a.robot+'-'+(ass?.id||a.sha256.slice(0,12))+'.step',
    'Product names':a.products?.filter(s=>typeof s==='string').slice(0,40)});
   link(branch(a.robot),role,a.id);
   const exact=byLocator.get(a.url)
   if(exact)possible(a.id,'source assembly',exact)
   else for(const [robot,key] of byTab.get(a.url?.split('?')[0])||[]){
    if(robot===a.robot)possible(a.id,'same tab · configuration differs',key)
   }
   for(const [r,key] of byExport.get(a.url)||[]){
    if(a.robot===r.robot&&a.document===r.document&&a.workspace===r.workspace&&a.element===r.exportedElement&&
       (a.configuration??null)===r.configuration&&!a.version&&!a.microversion)
     possible(a.id,r.element?'verified redirect':'verified default tab',key)
   }
   if(ass)byAssembly.set(assemblyKey(a,ass.id),a.id);
   // Explicitly checked by STEP snapshot.
   for(const id of a.records||[])if(nodes.get(id)?.robot===a.robot)possible(id,'inspect mechanism geometry',a.id)
  }
  for(const a of assets)for(const parent of a.assembly?.parent_ids||[])possible(byAssembly.get(assemblyKey(a,parent)),'contains assembly',a.id)
 }
 function build(allowed){
  const nodes=new Map(),edges=[],seen=new Set();
  function node(id,type,title,detail,extra={}){
   if(nodes.has(id))throw Error('Duplicate library node '+id);
   nodes.set(id,{id,type,title,detail,...extra})
  }
  function link(from,relation,to){
   if(!nodes.has(from)||!nodes.has(to))throw Error('Broken library link '+from+' / '+to);
   const key=JSON.stringify([from,relation,to]);
   if(!seen.has(key)){seen.add(key);edges.push([from,relation,to])}
  }
  const include=id=>!allowed||allowed.has(id);
  const group=(id,title,detail)=>{node(id,'root',title,detail);link('home','browse',id)};
  // Keep the original statements and their evidentiary roles together. The
  // browser, offline vault and scoped research files use the same facets.
  const human=s=>s.replaceAll('_',' ');
  function render(v){
   if(v==null)return '';
   if(Array.isArray(v))return v.map(render).filter(Boolean).join(' • ');
   if(typeof v==='object')return Object.entries(v).filter(([,s])=>s!=null).map(([k,s])=>human(k)+' · '+render(s)).join(' / ');
   return String(v).trim()
  }
  function facts(id,fields){
   const n=nodes.get(id);
   for(const [label,v] of Object.entries(fields)){
    const text=render(v);
    if(text)(n.facets??=[]).push({label,text})
   }
  }
  function fields(id,r,keys){
   facts(id,Object.fromEntries(keys.split(' ').map(k=>[human(k[0].toUpperCase()+k.slice(1)),r[k]])))
  }
  const possible=(a,rel,b)=>{if(a!==b&&nodes.has(a)&&nodes.has(b))link(a,rel,b)};
  const index=(map,key,value)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(value)};
  node('home','root',label.root,'Start with the approved action. Follow a function across games or inspect a season and its complete robots.');
  group('routes','Decision rules','Compare the physical problem, the transfer limit and a challenger.');
  group('seasons','Seasons','Check the original rules and piece before adapting a mechanism.');
  group('functions','Functions','Cross-season leads from mechanism titles, subsystem labels and construction. Verify every match.');
  group('contrasts','Architecture comparisons','Change one premise and check the effect on the whole cycle.');
  group('lessons','Transfer conditions','Read the full piece path, failure conditions and gaps before borrowing a design.');
  group('practices','BEAN practices','Use the original BP line in the design guide. Team examples and design advice require a fit check under current rules.');
  group('topics','Engineering questions','These links use explicit text cues. Check each passage for context, polarity and evidence quality. A mention alone does not establish a failure or a solution.');
  group('tags','Robot families and features','Original catalog labels, including prototype and historical context. Confirm the actual installed version.');
  const robots=DB.robots.filter(r=>include(r.id));
  for(const g of DB.games.filter(g=>robots.some(r=>r.year===g.year)).sort((a,b)=>b.year-a.year)){
   node('season/'+g.year,'season',g.year+' · '+g.name,chapters[g.year],{file:chapter(g.year),year:g.year});
   link('seasons','season','season/'+g.year)
   nodes.get('season/'+g.year).source=g.manual_url;
   // Keep the structured analysis navigable without quoting the entire game
   // into every branch of the vault.
   const sections=g.analysis.split(/^## /m).slice(1);
   sections.forEach((section,i)=>{
    const [heading,...body]=section.split(/\r?\n/),id='chapter/'+g.year+'/'+(i+1);
    node(id,'chapter',g.year+' · '+heading.trim(),body.join('\n').trim(),{file:chapter(g.year),year:g.year});
    link('season/'+g.year,'analysis',id);
    if(i)link('chapter/'+g.year+'/'+i,'next section',id)
   })
  }
  const teams=new Map();
  for(const r of robots){
   node(r.id,'robot',r.id+' · '+r.team_name,r.architecture,{robot:r.id,file:path(r.id),year:r.year});
   link('season/'+r.year,'dossier',r.id);
   for(const id of teams.get(r.team)||[])link(id,'same team',r.id);
   teams.set(r.team,[...teams.get(r.team)||[],r.id])
   fields(r.id,r,'robot subsystems versions analysis limits version_audit strict_acceptance coverage selection_scope strategic_priority alliance_role_context');
   if(r.binder_audit)facts(r.id,{'Publication search':r.binder_audit.status,'Coverage boundary':r.binder_audit.interpretation});
   for(const tag of r.tags){
    const key='tag/'+tag.replaceAll('/','-');
    if(!nodes.has(key)){
     node(key,'tag',tag,'Dossier label. Check the original version and source before inferring a shared mechanism.');
     link('tags','catalog label',key)
    }
    link(key,'tagged robot',r.id)
   }
  }
  for(const r of Evidence.records){
   if(!include(r.robot))continue;
   node(r.id,'record',r.robot+' · '+r.title,r.feature,{robot:r.robot,file:path(r.robot),version:r.version,source:r.source,limit:r.limit,test:r.test,images:r.images});
   link(r.robot,'mechanism',r.id);
   facts(r.id,{'Evidence type':r.kind,'Operation':r.operation,'Attributed rationale':r.reason,'Engineering interpretation':r.analysis,'Interfaces':r.interfaces,'PDF pages':r.pages});
   for(const name of Evidence.classify(r)){
    const key='function/'+name;
    if(!nodes.has(key)){
     node(key,'function',name,'Review matching mechanisms across seasons. Open their original dossiers to check the entire path.');
     link('functions','function',key)
    }
    link(key,'candidate',r.id)
   }
  }
  for(const r of DB.mechanismRevisions){
   if(!include(r.robot_id))continue;
   const id=r.id+':construction';
   if(r.previous_revision_id)link(r.previous_revision_id+':construction','next revision',id);
   fields(id,r,'source_locator change_from_previous engineering_interpretation event_label_scope reported_performance visual_review unknowns validation_not_performed')
  }
  for(const [type,rows,field,title,detail] of [
   ['case',DB.architectureCases,'architecture_cases','title','engineering_hypothesis'],
   ['publication',DB.binderSources,'technical_publications','title','review_scope'],
   ['parameter',DB.technicalParameters,'published_parameters','component','published_parameters'],
   ['study',DB.physicalStudies,'physical_studies','version_label','packaging'],
   ['port',DB.mechanismInterfaces,'interface_ports','mechanism_id','role']
  ])for(const x of rows){
   if(!include(x.robot_id))continue;
   const id=type+'/'+x.id;
   node(id,type,x.robot_id+' · '+x[title],x[detail],{robot:x.robot_id,file:path(x.robot_id),field,key:x.id,source:x.source_url||x.url||x.source_urls?.[0]});
   link(x.robot_id,label[type].toLowerCase(),id);
   if(type==='port')link('study/'+x.study_id,'interface',id);
   if(type==='parameter'&&nodes.has('publication/'+x.binder_id))link('publication/'+x.binder_id,'reports',id)
  }
  for(const n of DB.technicalNotes)if(include(n.robot_id)&&nodes.has('publication/'+n.binder_id))link('publication/'+n.binder_id,'documents',n.id+':construction');
  for(const x of DB.designComparisons){
   const ids=x.robots.filter(include);
   if(!ids.length)continue;
   node('compare/'+x.id,'comparison',x.title,x.analysis,{test:x.check});
   link('contrasts','comparison','compare/'+x.id);
   facts('compare/'+x.id,{'Decision':x.decision});
   for(const id of ids){
    link('compare/'+x.id,'compares',id);
    for(const c of DB.architectureCases)if(c.robot_id===id)link('compare/'+x.id,'case on compared robot','case/'+c.id)
   }
  }
  for(const rule of Matrix.rules){
   const ids=rule.records.filter(id=>nodes.has(id));
   if(!allowed&&ids.length!==rule.records.length)throw Error('Unknown matrix record '+rule.id);
   if(!ids.length)continue;
   const key='rule/'+rule.id;
   node(key,'route',rule.when,rule.why,{test:rule.test,limit:rule.limit});
   link('routes','rule',key);
   for(const id of ids)link(key,rule.records[0]===id?'lead':'contrast',id)
   for(const id of ids)for(const fn of Evidence.classify(Evidence.summary(id)))link(key,'candidate function','function/'+fn)
  }
  const byRobot=new Map(robots.map(r=>[r.id,r]));
  const addresses=new Map(),byPage=new Map(),figuresByPath=new Map();
  for(const r of robots)for(const image of r.images)if(image.path)figuresByPath.set(image.path,image.id);
  for(const r of DB.dossierReviews){
   if(!include(r.robot_id))continue;
   const robot=r.robot_id,id='lesson/'+robot,file=path(robot);
   node(id,'lesson',robot+' · '+byRobot.get(robot).team_name,r.whole_robot_explanation,
    {robot,file,limit:render(r.disconfirming_conditions)});
   link('lessons','lesson',id);
   link(robot,'transfer conditions',id);
   fields(id,r,'piece_flow packaging_and_motion revisions transferable_principles remaining_gaps review_date');
   // A URL can be used at two different locators. Keep those accounts
   // separate and label the join as shared provenance rather than proof.
   r.source_reviews.forEach((s,i)=>{
    const key='review/'+robot+'/'+(i+1);
    node(key,'review',robot+' · '+s.title,s.facts,{robot,file,source:s.url,limit:s.limitations});
    fields(key,s,'locator review_basis');
    link(id,'reviewed source',key);
    link(robot,'source review',key);
    index(addresses,robot+' '+s.url,key)
   });
   r.subsystems.forEach((s,i)=>{
    const key='review:'+robot+':mechanism:'+(i+1);
    link(id,'reviewed mechanism',key);
    for(const url of s.source_urls)for(const review of addresses.get(robot+' '+url)||[])link(key,'shares reviewed URL',review)
   })
  }
  for(const x of DB.technicalNotes){
   if(!include(x.robot_id))continue;
   const key=x.id+':construction';
   fields(key,x,'construction_evidence performance_status source_navigation source_locators review_scope visual_limit rejected_video_source code_revision code_locators');
   for(const url of [x.source_url,...x.additional_sources||[]])for(const review of addresses.get(x.robot_id+' '+url)||[])link(key,'shares reviewed URL',review);
   if(x.architecture_case_id)link('case/'+x.architecture_case_id,'documented mechanism',key);
   if(x.physical_study_id)link('study/'+x.physical_study_id,'reconstructed mechanism',key);
   if(x.binder_id)for(const page of x.pdf_pages||[])index(byPage,x.binder_id+'/'+page,key)
  }
  for(const x of DB.binderSources)if(include(x.robot_id))fields('publication/'+x.id,x,'publication_kind identity_basis status reviewed_pdf_pages figure_pages');
  for(const x of DB.technicalParameters)if(include(x.robot_id)){
   const key='parameter/'+x.id;
   fields(key,x,'version_label notation units source_location operating_conditions evidence_status');
   for(const record of byPage.get(x.binder_id+'/'+x.pdf_page)||[])link(record,'same publication page',key)
  }
  for(const x of DB.architectureResearchLedger)if(include(x.robot_id)){
   const key='ledger/'+x.id;
   node(key,'ledger',x.robot_id+' · Architecture review',x.basis,{robot:x.robot_id,file:path(x.robot_id),field:'architecture_research_ledger',key:x.id,source:x.source_url,limit:x.boundary});
   fields(key,x,'review_date selected_navigation code_revision code_paths');
   link(x.robot_id,'review scope',key);
   for(const c of DB.architectureCases)if(c.robot_id===x.robot_id)link('case/'+c.id,'research on this robot',key)
  }
  for(const c of DB.architectureCases)if(include(c.robot_id)){
   const key='case/'+c.id;
   Object.assign(nodes.get(key),{version:c.version_label,limit:c.reversal_conditions,test:c.decision_changing_check});
   fields(key,c,'premises piece_flow packaging independent_motions burdens_avoided burdens_retained rival_explanation unknowns outcome_status owner_attribution');
   for(const n of DB.technicalNotes)if(n.robot_id===c.robot_id&&n.source_url&&c.source_urls?.includes(n.source_url))link(key,'same robot and URL',n.id+':construction');
   for(const p of c.premises){
    const study=p.locator?.split('physical_studies.jsonl#')[1];
    if(study)link(key,'cites physical study','study/'+study)
   }
  }
  for(const x of DB.physicalStudies)if(include(x.robot_id)){
   const key='study/'+x.id;
   fields(key,x,'piece_flow layout dimensions drawing_provenance evidence_status unknowns');
   for(const m of x.mechanisms){
    const record=m.id+':construction';
    link(key,'reconstructed mechanism',record);
    fields(record,m,'operating_sequence transfer unknowns');
    for(const note of m.note_ids)link(record,'based on note',note+':construction')
   }
  }
  const ports=new Map(DB.mechanismInterfaces.map(p=>[p.id,p]));
  for(const x of ports.values())if(include(x.robot_id)){
   const key='port/'+x.id;
   Object.assign(nodes.get(key),{version:x.version_label,limit:x.transfer_limit});
   link(x.mechanism_id+':construction',x.role+' port',key);
   fields(key,x,'piece orientation direction entry_exit_height effective_feed_width velocity compression ownership_readiness occupied_swept_space structural_loads electrical_simultaneity jam_recovery_service requires_turret requires_pneumatics')
  }
  // Only the reconstructed pairs listed here are comparable. Adjacency in
  // the database, robot membership and a shared piece do not imply a fit.
  for(const [study,from,to] of [
   ['2026-2910-original','collectors','serpentine'],['2026-2910-rebuild','slapdown','floor'],['2026-2910-rebuild','floor','launch'],
   ['2026-1678','intake','floor'],['2026-1678','floor','tunnel'],['2024-1690','low-feed','launcher'],
   ['2025-1323','coral','wrist'],['2026-604','intake-hopper','serializer'],['2026-604','serializer','turret-ready'],['2026-27','pickup-floor','restraint-launch']
  ]){
   const base='physical-'+study+'-',a=ports.get(base+from+'-output'),b=ports.get(base+to+'-input');
   if(!a||!b||a.study_id!==b.study_id||a.robot_id!==b.robot_id)throw Error('Review port pairing '+study);
   if(include(a.robot_id))link('port/'+a.id,'check handoff to','port/'+b.id)
  }
  for(const x of DB.evidenceCoverage)if(include(x.robot_id)){
   const key='coverage/'+(x.mechanism_id||x.robot_id+'/'+x.subsystem),r=byRobot.get(x.robot_id);
   const subject=x.mechanism_id?nodes.get(x.mechanism_id+':construction').title:x.robot_id+' · '+x.subsystem;
   node(key,'coverage',subject,x.assessment==='legacy_not_reassessed'?
    'This subsystem has no evidence-specific reassessment. Unknown coverage does not imply an absent mechanism.':human(x.assessment),
    {robot:x.robot_id,file:path(x.robot_id),version:x.version_label});
   link(x.robot_id,'coverage',key);
   if(x.mechanism_id){
    link(x.mechanism_id+':construction','evidence status',key);
    link('study/'+x.study_id,'evidence status',key)
   }else{
    facts(key,{'Dossier synopsis':r.subsystems[x.subsystem]});
    const functions={drivetrain:['Mobility'],intake:['Pickup'],transfer:['Transfer'],scoring:['Launch','Placement'],endgame:['Endgame'],controls:['Controls']};
    for(const fn of functions[x.subsystem]||[])possible(key,'inspect possible function','function/'+fn)
   }
   // The older coverage sheets repeat a single explanation ten times.
   // Preserve the state and scope for every field, including missing data.
   const byState=new Map();
   for(const [field,item]of Object.entries(x.evidence))index(byState,render(item),human(field));
   for(const [text,names] of byState)facts(key,{[names.join(', ')]:text})
  }
  for(const n of DB.technicalNotes)if(include(n.robot_id)&&n.subsystem)possible(n.id+':construction','subsystem review scope','coverage/'+n.robot_id+'/'+n.subsystem);
  // The section mapping follows the actual guide headings. A relationship
  // here suggests what to check, never that a robot followed a practice.
  const guidance=[
   ['principles','Universal design rules',[]],
   ['release','CAD release and review readiness',['Fabrication']],
   ['drive','Drivetrains',['Mobility']],
   ['intake','Intakes',['Pickup']],
   ['elevator','Elevators',['Reach']],
   ['arm','Arms and pivots',['Pivot','Reach']],
   ['linkage','Four-bars and linkages',['Linkage']],
   ['slide','Rack and pinion and linear slides',['Slide']],
   ['tool','End effectors, wrists and grippers',['Placement']],
   ['launch','Shooters, flywheels, hoods and turrets',['Launch']],
   ['index','Indexers and game-piece handling',['Transfer']],
   ['climb','Climbers and endgame',['Endgame']],
   ['control','Electrical, pneumatics, sensors and controls',['Controls']],
   ['build','Materials, fasteners and manufacturing',['Fabrication']]
  ];
  for(const p of Evidence.rules){
   const section=guidance.find(([,prefix])=>p.section.startsWith(prefix));
   const groupID='guidance/'+(section?.[0]||p.section),key='practice/'+p.id;
   if(!nodes.has(groupID)){
    node(groupID,'guidance',p.section,'Review the applicable lines together. The current manual, binding brief and tested geometry govern.');
    link('practices','section',groupID);
    for(const fn of section?.[2]||[])possible('function/'+fn,'consult section',groupID)
   }
   node(key,'practice',p.id+' · '+p.text.split(/\.\s/)[0].slice(0,100),p.text,{file:'research/guide.md'});
   fields(key,p,'section');
   link(groupID,'practice',key);
   for(const fn of section?.[2]||[])possible('function/'+fn,'review practice',key)
  }
  for(const [bp,branch]of [[41,'lessons'],[42,'function/Mobility'],[43,'function/Pickup'],[44,'guidance/release'],[54,'contrasts'],[64,'function/Pickup']])possible('practice/BP-'+bp,'consult',branch);
  // The standalone index also includes discovery material. Keep run exports on attached packets.
  if(!allowed){
   const byURL=new Map();
   group('sources','Source catalog','Discovery material can be incomplete. Confirm authorship, version and scope before use.');
   for(const x of DB.sources){
    const id='source/'+x.id;
    node(id,'source',x.title||x.kind,x.review_basis,{source:x.url,key:x.id});
    const groupID='sources/'+x.kind;
    if(!nodes.has(groupID)){
     node(groupID,'root',x.kind.replaceAll('_',' '),'Verify the source and its review scope.');
     link('sources','category',groupID)
    }
    link(groupID,'reference',id);
    byURL.set(x.url,id)
   }
   const cite=(id,url,rel='source')=>{
    if(!url)return;
    if(byURL.has(url))possible(id,rel,byURL.get(url));
    else if(url.includes('#page='))possible(id,'same PDF',byURL.get(url.split('#page=')[0]))
   };
   // Only URL equality, explicit source keys and same-robot locators
   // establish citations. Keep rejected videos out of positive relations.
   for(const a of DB.architectureOwnerAccounts){
    const id='account/'+a.id;
    node(id,'account',a.attribution+' · '+a.received_on,a.account,{limit:a.unresolved});
    fields(id,a,'kind preferences unverified_opinions');
    link('sources','firsthand account',id);
    for(const c of DB.architectureCases)if(c.premises.some(p=>p.type==='owner_firsthand_account'&&p.locator.includes(a.attribution)&&p.locator.includes(a.received_on)))link('case/'+c.id,'owner testimony',id)
   }
   for(const r of robots){
    for(const key of r.source_ids)link(r.id,'source','source/'+key);
    for(const url of r.primary)cite(r.id,url);
    for(const item of r.binder_audit?.candidate_attempts||[])cite(r.id,item.url,'binder search candidate');
    for(const x of r.images){
     const id='image/'+x.id;
     node(id,'image',r.id+' · '+x.id,x.caption,{robot:r.id,file:path(r.id),source:x.source_url,key:x.id});
     link(r.id,'figure',id);cite(id,x.source_url);
     fields(id,x,'publisher_label label_basis review_status visual_review depicted_team_status');
     if(x.binder_id)possible('publication/'+x.binder_id,'figure',id);
     if(x.path?.startsWith('images/overview/'))link('lesson/'+r.id,'overview only',id)
    }
   }
   for(const r of Evidence.records){
    cite(r.id,r.source);
    for(const key of r.images)if(nodes.has('image/'+key))link(r.id,'associated figure','image/'+key)
   }
   for(const x of DB.dossierReviews){
    const id='lesson/'+x.robot_id;
    for(const item of x.recommended_images){
     const image=figuresByPath.get(item.path);
     if(image)possible(id,'recommended figure','image/'+image);
     cite(id,item.url,'candidate image locator')
    }
    x.subsystems.forEach((s,i)=>{for(const url of s.source_urls)cite('review:'+x.robot_id+':mechanism:'+(i+1),url)})
   }
   for(const x of DB.technicalNotes){
    for(const url of x.additional_sources||[])cite(x.id+':construction',url);
    for(const loc of x.source_locators||[])cite(x.id+':construction',loc.url)
   }
   for(const x of DB.technicalParameters)if(x.source_record_id)link('parameter/'+x.id,'source','source/'+x.source_record_id);
   for(const x of DB.physicalStudies)for(const source of x.source_record_ids||[])link('study/'+x.id,'source','source/'+source);
   for(const [kind,items] of [['case',DB.architectureCases],['port',DB.mechanismInterfaces],['study',DB.physicalStudies]])for(const x of items){
    for(const url of x.source_urls||[])cite(kind+'/'+x.id,url);
    for(const img of x.image_ids||[])possible(kind+'/'+x.id,'associated figure','image/'+img)
   }
   for(const n of nodes.values())if(['review','ledger','publication','season'].includes(n.type))cite(n.id,n.source);
   const postIDs=new Map(),threads=new Map();
   for(const post of DB.sourcePosts){
    const id=byURL.get(post.url)||'post/'+post.id;
    if(!nodes.has(id))node(id,'source',post.topic_title+' · '+post.post_number,post.review_status,{source:post.url});
    link(post.robot_id,'thread lead',id);
    postIDs.set(post.id,id);
    const thread=String(post.topic_id);
    if(!threads.has(thread))threads.set(thread,new Set());
    threads.get(thread).add(post.robot_id);
    if(!nodes.get(id).facets)fields(id,post,'topic_title post_number author created_at navigation_tags review_status thread_association');
    for(const url of post.outbound_links||[])cite(id,url,'outbound link')
   }
   for(const x of DB.cadCodeLinks){
    const id='cad/'+x.id;
    node(id,'cad',x.robot_id+' · '+x.kind,x.validation,{source:x.url,robot:x.robot_id});
    link(x.robot_id,'CAD or code',id);cite(id,x.url);
    if(postIDs.has(x.discovery_post))link(postIDs.get(x.discovery_post),'discovery post for',id);
    else cite(id,x.discovery_post,'discovered via')
   }
   const docs=new Map();
   for(const x of DB.contextDocs){
    const id='context/'+x.id;
    node(id,'context',x.title,x.kind,{file:'context/'+x.id+'.md',robot:x.robot_id||undefined,year:x.year});
    fields(id,x,'review_scope');
    if(x.path)docs.set(x.path,id);
    link(x.robot_id||(x.year?'season/'+x.year:'sources'),'context',id);
    if(x.related_robot_id)possible(id,'related robot',x.related_robot_id);
    if(x.kind==='architecture_case')possible('case/'+x.id,'full case',id);
    if(x.kind==='physical_robot_study')possible('study/'+x.id,'full study',id);
    for(const url of x.source_urls||[])cite(id,url)
   }
   for(const r of robots)if(docs.has(r.optimization_study))link(r.id,'optimization study',docs.get(r.optimization_study));
   for(const x of DB.contextDocs){
    const key='context/'+x.id;
    if(x.kind==='user_supplied_historical_working_document')possible('context/1833-task-list-protocol','historical input',key);
    if(['robot_optimization_study','partial_robot_comparison'].includes(x.kind))possible('context/1833-optimization-references','reference study',key);
    if(x.kind==='mechanism_revision_history')for(const rev of DB.mechanismRevisions)if(x.robot_id===rev.robot_id)link(key,'revision',rev.id+':construction')
   }
   for(const r of robots)if(r.deep_context){
    const doc=DB.contextDocs.find(x=>x.robot_id===r.id&&x.body.trim()===r.deep_context.trim());
    if(doc)link(r.id,'engineering notes','context/'+doc.id);
    else{
     const id='notes/'+r.id;
     node(id,'chapter',r.id+' · Engineering notes',r.deep_context,{robot:r.id,file:path(r.id)});
     link(r.id,'engineering notes',id);
     link('lesson/'+r.id,'check against notes',id)
    }
   }
   for(const x of DB.videoReviews){
    const id='video/'+x.video_id;
    node(id,'video',x.title,x.review_status,{source:x.url});
    link('season/'+x.season,'video',id);cite(id,x.url);
    fields(id,x,'source_summary transfer_analysis transcript_status visual_review');
    const windows=x.navigation_windows.filter(w=>w.topics.length);
    if(windows.length)facts(id,{'Navigation cues only':windows.map(w=>w.start_seconds+'–'+w.end_seconds+' s · '+w.topics.join(', '))});
    fields(id,x,'reviewed_ranges_seconds published_date reviewed_on');
    if(!x.expanded_review)continue;
    const e=x.expanded_review;
    fields(id,e,'remaining_uncertainties enrichment_scope');
    if(docs.has(e.expanded_document))link(id,'full study',docs.get(e.expanded_document));
    e.sections.forEach((s,i)=>{
     const key='passage/'+x.video_id+'/'+(i+1);
     node(key,'passage',s.title,s.source_account,{source:s.url,year:x.season});
     fields(key,s,'engineering_or_strategy_analysis start_seconds end_seconds');
     facts(key,{'Review basis':x.review_status,'Visual review':x.visual_review});
     link(id,'reviewed passage',key);
     if(docs.has(e.expanded_document))link(key,'full study',docs.get(e.expanded_document))
    })
   }
   node('benchmark-method','ledger','Event comparison method',DB.benchmarkGuide);
   node('selection-method','ledger','Robot selection and evidence method',DB.methodology);
   link('sources','method','benchmark-method');link('sources','method','selection-method');
   for(const r of DB.selection)if(byRobot.has(r.year+'-'+r.team)){
    const id=r.year+'-'+r.team;
    link(id,'selection basis','selection-method');
    facts(id,{'Original selection record':r.reason})
   }
   for(const x of DB.benchmarks){
    const id='benchmark/'+x.event;
    node(id,'benchmark',x.year+' · '+x.name,x.notes,{source:x.source_url});
    link('season/'+x.year,'benchmark',id);cite(id,x.source_url);cite(id,x.data_url);cite(id,x.tba_url);
    link(id,'interpret using','benchmark-method');
    fields(id,x,'type week start_date end_date pre_elim_epa_8th pre_elim_epa_top')
   }
   for(const x of DB.einstein){
    const id='match/'+x.key;
    node(id,'match',x.year+' · '+x.name,x.review_status,{source:x.tba_url});
    link('season/'+x.year,'match',id);cite(id,x.video_url);cite(id,x.numeric_source_url);cite(id,x.tba_url);
    fields(id,x,'red_teams blue_teams red_score blue_score score_reading strategic_notes open_review source_issue');
    facts(id,{'Visual evidence boundary':x.visual_audit?.completion_boundary});
    for(const source of x.evidence||[])cite(id,source.url);
    possible('benchmark/'+x.key.split('_')[0],'event context',id);
    for(const team of [...x.red_teams,...x.blue_teams]){
     const robot=x.year+'-'+team;
     if(nodes.has(robot))link(robot,'played',id)
    }
   }
   addGeometry({allowed,group,node,link,possible,facts,nodes});
   // Catalog-only records get an explicit boundary. Do not force a
   // manufacturer, team or event attribution from words in a URL.
   const cited=new Set(edges.filter(([,rel,b])=>rel!=='reference'&&b.startsWith('source/')).map(e=>e[2]));
   for(const x of DB.sources){
    const id='source/'+x.id;
    if(cited.has(id))continue;
    const thread=x.url.match(/^https?:\/\/(?:www\.)?chiefdelphi\.com\/t\/(?:[^/]+\/)?(\d{5,})(?:[\/?#]|$)/i)?.[1];
    if(threads.has(thread)&&x.kind==='team_release'){
     for(const robot of threads.get(thread))link(robot,'same discussion thread',id);
     continue
    }
    if(x.kind==='numeric_api'||x.kind==='event_record'){
     const event=x.url.match(/\/event\/(\d{4}[a-z0-9]+)(?:[/?#]|$)/i)?.[1];
     if(event&&nodes.has('benchmark/'+event)){link('benchmark/'+event,'same event key',id);continue}
    }
    if(!nodes.has('catalog-only')){
     node('catalog-only','ledger','Unassigned sources','These catalog entries have no recorded use in a robot packet, event or research branch. Verify authorship, configuration and scope before assigning them.');
     link('sources','open review','catalog-only')
    }
    link('catalog-only','unassigned source',id)
   }
  }
  // Shared vocabulary is a retrieval hint only. Keep these edges separate
  // from reported facts and instrumented results. Cues never certify a fit.
  const questions=[
   ['value','What additional outcome changes the ranking or match?',/\b(rank(?:ing)? points?|rps?|playoffs?|tie.?break\w*|seeding|point[s]? per second)\b/i,[48,51,52]],
   ['capacity','Where does the complete scoring cycle lose time?',/\b(bottleneck\w*|starv\w*|throughput|cycle times?|queue\w*|balls per second|bps|flow rate)\b/i,[53,62,284,307]],
   ['acquisition','What happens at a glancing or fast first contact?',/\b(off.?axis|off.?cent(?:er|re)\w*|rebound\w*|capture width|acquisition width|lateral offset\w*|approach speed|roller height|floor gap)\b/i,[120,122,123,127]],
   ['contact','Will grip survive piece variation and wear?',/\b(compress\w*|compliant|defor\w*|grip force|contact patch|wheel wear|slippage|squeeze)\b/i,[124,133,280,295]],
   ['ownership','Where can the piece lose support or change orientation?',/\b(hand.?offs?|ownership|reorient\w*|uncontrolled|possession|piece orientation|anti.?rotation)\b/i,[74,254,305,310]],
   ['recovery','How can a jam or double feed be cleared?',/\b(jam(?:s|med|ming)?|bridging|wedg(?:ed|ing)|dead (?:spot|zone)s?|double.?feed\w*|blockage\w*|unclog\w*|reversib\w*)\b/i,[134,303,306,314]],
   ['release','Which release errors dominate useful accuracy?',/\b(shot spread|dispersion|release angle|launch angle|spin.?up|flywheel\w*|shot model|exit (?:speed|velocity)|readiness)\b/i,[279,282,286,293]],
   ['motion','What collides as the mechanism changes pose?',/\b(swept|sweep\w*|interferen\w*|collis\w*|hard.?stops?|singularit\w*|motion envelope|extension limit\w*)\b/i,[76,77,195,196]],
   ['stability','How does the loaded robot behave under acceleration?',/\b(tipp\w*|rollover|cent(?:er|re) of (?:mass|gravity)|cg|com height|wheel slip|traction|braking)\b/i,[60,104,106,330]],
   ['load','What carries shock and sustained load into the frame?',/\b(load paths?|cantilever\w*|crack\w*|fractur\w*|buckl\w*|fatigue|stiffness|deflection|bending|shock load\w*)\b/i,[75,151,190,375]],
   ['transmission','What keeps the drive engaged across travel and wear?',/\b(tension\w*|backlash|chain skip|belt skip|tooth jump|tooth engagement|racking|rigging|pulley alignment|slack)\b/i,[71,78,149,186]],
   ['power','What degrades under simultaneous peak demand?',/\b(brown.?out\w*|voltage sag|current limit\w*|stall current|supply current|power budget|overheat\w*|battery load|voltage drop)\b/i,[107,290,352,353]],
   ['sensing','What happens on a missed, late or false signal?',/\b(latency|beam.?break\w*|odometry|calibrat\w*|false (?:positives?|negatives?)|sensor loss|locali[sz]ation|open.?loop|blind spot\w*)\b/i,[255,305,357,361]],
   ['retain','How is the robot supported after power loss?',/\b(power.?off|power loss|loss of power|back.?driv\w*|ratchet\w*|latch\w*|winch\w*|capture confirm\w*|swing load\w*)\b/i,[154,328,331,334]],
   ['service','How fast can the team inspect and replace a damaged part?',/\b(service\w*|repair\w*|replac\w*|pit reset|spare\w*|tool access|battery access|maintenan\w*)\b/i,[262,335,385,386]],
   ['practice','Can the team build, debug and practice the complete system?',/\b(build season|schedule|drive practice|practice (?:time|bot|robot|field)|fabricat\w*|prototype\w*|iteration\w*|manufactur\w*)\b/i,[40,50,57,58]],
   ['alliance','Does the route survive a disabled partner or active defense?',/\b(defen[cs]\w*|denial|partner\w*|opponent\w*|contested|alliance composition)\b/i,[48,51,100]]
  ];
  for(const [name,title,re,bp]of questions){
   const key='topic/'+name;
   node(key,'topic',title,'Review the linked passages in context. The guidance suggests design checks. A text match may describe an uncertainty, an absence or a rejected idea.',{pattern:re.source});
   link('topics','question',key);
   for(const n of bp)link(key,'consult practice','practice/BP-'+n)
  }
  const inspect=new Set(['record','lesson','study','case','comparison','practice','chapter','match','passage','video','context','route','review','parameter','robot','port']);
  const documents=allowed?null:new Map(DB.contextDocs.map(d=>['context/'+d.id,d.body]));
  for(const n of nodes.values())if(inspect.has(n.type)){
   const text=[n.title,n.detail,n.limit,n.test,documents?.get(n.id),...n.facets?.map(f=>f.text)||[]].join(' ');
   for(const [name,,re] of questions)if(re.test(text))link(n.id,'text cue · verify','topic/'+name)
  }
  Matrix.connect?.({nodes,node,link,group,allowed});
  const ref=DB.packaging?.reference;
  if(ref&&nodes.has(ref.id)&&nodes.has('decision/frame')){
   node('packaging/low-deck','case','Low deck control · '+ref.robot,ref.observation,{source:ref.url,test:DB.packaging.brief,robot:ref.robot,file:path(ref.robot)});
   link('decision/frame','compare control','packaging/low-deck');
   link('archetype/low-clearance','compare control','packaging/low-deck');
   link('packaging/low-deck','observed geometry',ref.id)
  }
  if(!allowed&&nodes.has('decision/finish'))for(const [i,x] of DB.towerSummary.entries()){
   const id='tower/'+(i+1);
   node(id,'benchmark','2026 tower · '+x.group,x.scope,{year:2026,limit:x.source});
   fields(id,x,'alliance_rows valid_tower_rows missing_tower_rows teleop_zero_rows teleop_zero_percent teleop_tower_mean auto_positive_rows auto_tower_mean');
   link('decision/finish','historical opportunity cost',id);
   link('season/2026','tower observations',id);
   link('archetype/climb-cycle','check season-specific value',id)
  }
  if(allowed)addGeometry({allowed,group,node,link,possible,facts,nodes});
  const neighbors=new Map([...nodes.keys()].map(id=>[id,[]]));
  for(const [a,rel,b] of edges){
   neighbors.get(a).push({id:b,rel});
   neighbors.get(b).push({id:a,rel,back:true})
  }
  return {nodes,edges,neighbors}
 }
 let full;
 const graph=()=>full??=build();
 function write(files,allowed){
  const g=allowed?build(allowed):graph();
  const put=(name,rows)=>files['map/'+name+'.jsonl']=new TextEncoder().encode(Array.from(rows,r=>JSON.stringify(r)).join('\n'));
  put('nodes',g.nodes.values());put('edges',g.edges);
  return g
 }
 // Find paths of at most eight hops. Prefer direct record links over
 // design analogies, then discovery cues. Sharing a menu is never evidence.
 const relationLevel=(g,a,e)=>{
  const types=[g.nodes.get(a).type,g.nodes.get(e.id).type];
  if(types.some(t=>['root','ledger'].includes(t))||['method','selection basis','interpret using','unassigned source'].includes(e.rel))return 3;
  if(types.some(t=>['topic','tag','season','function','guidance','onshape'].includes(t))||
    /text cue|possible function|candidate|thread|same team|shares reviewed|same publication page|outbound link|scope/.test(e.rel))return 2;
  if(types.some(t=>['practice','archetype','decision','route','comparison'].includes(t)))return 1;
  return 0
 };
 function trace(start,target,g=graph()){
  if(!g.nodes.has(start)||!g.nodes.has(target))throw Error('Use two exact tree node IDs.');
  if(start===target)return {basis:'Same record',steps:[]};
  const names=['Record links','Design comparison','Discovery leads'];
  // For an actual feed handoff show the two mating port records. A shortcut
  // through the robot or study would omit both sets of interface conditions.
  if(g.nodes.get(start).type==='record'&&g.nodes.get(target).type==='record'){
   const step=(from,e)=>({from,to:e.id,relation:e.rel,reverse:!!e.back,basis:names[0]});
   for(const port of g.neighbors.get(start).filter(e=>g.nodes.get(e.id).type==='port')){
    for(const pair of g.neighbors.get(port.id).filter(e=>e.rel==='check handoff to')){
     const end=g.neighbors.get(pair.id).find(e=>e.id===target);
     if(end)return {basis:names[0],steps:[step(start,port),step(port.id,pair),step(pair.id,end)]}
    }
   }
  }
  for(let level=0;level<names.length;level++){
   const prev=new Map([[start,null]]),queue=[{id:start,depth:0}];
   for(let i=0;i<queue.length;i++){
    const {id,depth}=queue[i];
    if(depth>=8)break;
    for(const e of g.neighbors.get(id)){
     if(prev.has(e.id))continue;
     const weight=relationLevel(g,id,e);
     if(weight>level)continue;
     prev.set(e.id,{from:id,to:e.id,relation:e.rel,reverse:!!e.back,basis:names[weight]});
     if(e.id===target){
      const steps=[];
      for(let cur=target;cur!==start;cur=prev.get(cur).from)steps.unshift(prev.get(cur));
      return {basis:names[level],steps}
     }
     queue.push({id:e.id,depth:depth+1})
    }
   }
  }
  return {basis:'No supported path within eight links',steps:[]}
 }
 return {graph,write,label,path,chapter,trace,geometry}
})();
