// Shared browser, vault and per-pass index. Build on first use and scope by actual packet IDs.
const Library=(()=>{
 const path=id=>'agent/robot_packets/'+id+'.json';
 const chapter=y=>'docs/game_'+y+'.md';
 const label={
  source:'Source',image:'Figure',context:'Document',video:'Video',match:'Match',benchmark:'Benchmark',cad:'CAD or code',root:'BEAN Robot Library',season:'Season',robot:'Robot',function:'Function',record:'Mechanism',
  comparison:'Comparison',route:'Decision rule',case:'Architecture',study:'Physical study',port:'Interface',publication:'Publication',parameter:'Parameter'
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
  node('home','root',label.root,'Start with the approved action. Follow a function across games or inspect a season and its complete robots.');
  group('routes','Decision rules','Compare the physical problem, the transfer limit and a challenger.');
  group('seasons','Seasons','Check the original rules and piece before adapting a mechanism.');
  group('functions','Functions','Cross-season leads from mechanism titles, subsystem labels and construction. Verify every match.');
  group('contrasts','Architecture comparisons','Change one premise and check the effect on the whole cycle.');
  const robots=DB.robots.filter(r=>include(r.id));
  for(const g of DB.games.filter(g=>robots.some(r=>r.year===g.year)).sort((a,b)=>b.year-a.year)){
   node('season/'+g.year,'season',g.year+' · '+g.name,chapters[g.year],{file:chapter(g.year),year:g.year});
   link('seasons','season','season/'+g.year)
  }
  const teams=new Map();
  for(const r of robots){
   node(r.id,'robot',r.id+' · '+r.team_name,r.architecture,{robot:r.id,file:path(r.id),year:r.year});
   link('season/'+r.year,'dossier',r.id);
   for(const id of teams.get(r.team)||[])link(id,'same team',r.id);
   teams.set(r.team,[...teams.get(r.team)||[],r.id])
  }
  for(const r of Evidence.records){
   if(!include(r.robot))continue;
   node(r.id,'record',r.robot+' · '+r.title,r.feature,{robot:r.robot,file:path(r.robot),version:r.version,source:r.source,limit:r.limit,test:r.test,images:r.images});
   link(r.robot,'mechanism',r.id);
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
   if(r.previous_revision_id&&include(r.robot_id))link(r.previous_revision_id+':construction','next revision',r.id+':construction')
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
   for(const id of ids)link('compare/'+x.id,'compares',id)
  }
  for(const rule of Matrix.rules){
   const ids=rule.records.filter(id=>nodes.has(id));
   if(!allowed&&ids.length!==rule.records.length)throw Error('Unknown matrix record '+rule.id);
   if(!ids.length)continue;
   const key='rule/'+rule.id;
   node(key,'route',rule.when,rule.why,{test:rule.test,limit:rule.limit});
   link('routes','rule',key);
   for(const id of ids)link(key,rule.records[0]===id?'lead':'contrast',id)
  }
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
   const cite=(id,url)=>{if(url&&byURL.has(url))link(id,'source',byURL.get(url))};
   for(const r of robots){
    for(const key of r.source_ids)link(r.id,'source','source/'+key);
    for(const x of r.images){
     const id='image/'+x.id;
     node(id,'image',r.id+' · '+x.id,x.caption,{robot:r.id,file:path(r.id),source:x.source_url,key:x.id});
     link(r.id,'figure',id);cite(id,x.source_url)
    }
   }
   for(const r of Evidence.records){
    cite(r.id,r.source);
    for(const key of r.images)if(nodes.has('image/'+key))link(r.id,'associated figure','image/'+key)
   }
   for(const post of DB.sourcePosts){
    const id=byURL.get(post.url)||'post/'+post.id;
    if(!nodes.has(id))node(id,'source',post.topic_title+' · '+post.post_number,post.review_status,{source:post.url});
    link(post.robot_id,'thread lead',id)
   }
   for(const x of DB.cadCodeLinks){
    const id='cad/'+x.id;
    node(id,'cad',x.robot_id+' · '+x.kind,x.validation,{source:x.url,robot:x.robot_id});
    link(x.robot_id,'CAD or code',id);cite(id,x.url)
   }
   for(const x of DB.contextDocs){
    const id='context/'+x.id;
    node(id,'context',x.title,x.kind,{file:'context/'+x.id+'.md'});
    link(x.robot_id||(x.year?'season/'+x.year:'sources'),'context',id);
    for(const url of x.source_urls||[])cite(id,url)
   }
   for(const x of DB.videoReviews){
    const id='video/'+x.video_id;
    node(id,'video',x.title,x.review_status,{source:x.url});
    link('season/'+x.season,'video',id);cite(id,x.url)
   }
   for(const x of DB.benchmarks){
    const id='benchmark/'+x.event;
    node(id,'benchmark',x.year+' · '+x.name,x.notes,{source:x.source_url});
    link('season/'+x.year,'benchmark',id);cite(id,x.source_url);cite(id,x.data_url)
   }
   for(const x of DB.einstein){
    const id='match/'+x.key;
    node(id,'match',x.year+' · '+x.name,x.review_status,{source:x.tba_url});
    link('season/'+x.year,'match',id);cite(id,x.video_url);cite(id,x.numeric_source_url);
    for(const team of [...x.red_teams,...x.blue_teams]){
     const robot=x.year+'-'+team;
     if(nodes.has(robot))link(robot,'played',id)
    }
   }
  }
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
 return {graph,write,label,path,chapter}
})();
