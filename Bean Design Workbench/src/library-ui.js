const LibraryUI=(()=>{
 const downloads=()=>`<div class="actions"><a class="btn" href="${beanFiles.agentMap}" download="BEAN-agent-map.md">Agent map</a><a class="btn primary" href="${beanFiles.vault}" download="BEAN-vault.zip">Download vault</a></div>`;
 const href=id=>'#tree/'+encodeURIComponent(id).replaceAll('%2F','/');
 const list=a=>'<ol>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 const summary=s=>String(s||'').slice(0,132)+(s?.length>132?'…':'');
 const anchor=(id,label)=>'<a href="'+href(id)+'">'+esc(label)+'</a>';
 const familyLink=id=>anchor('archetype/'+id,ArchPlan.byId.get(id).title);
 const decisionLink=id=>anchor('decision/'+id,ArchPlan.decisions.find(d=>d.id===id).title);
 let lastQuery='',lastYear='',previousPair=[],lastPass=0,lastStep=0,searchIndex;
 function walkthrough(k){
  const g=Matrix.gates[k],walk=ArchPlan.walk(k+1);
  const choices=walk.map((d,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(d.title)+'</option>').join('');
  $('#lib-gate').innerHTML='<div class="arch-nav"><select id="arch-step" aria-label="Decision in this pass">'+choices+'</select><button class="btn small" id="arch-next">Next decision</button></div><div id="arch-now"></div><details><summary>Pass requirements and approval</summary><p>'+esc(g.doThis)+'</p><p>'+esc(g.library)+'</p><p>'+esc(g.exit)+'</p></details>';
  const select=$('#arch-step'),next=$('#arch-next');
  select.onchange=()=>{
   const i=Number(select.value),d=walk[i];
   lastPass=k;lastStep=i;
   $('#arch-now').innerHTML='<p><b>'+esc(d.question)+'</b></p><p>'+esc(d.check)+'</p>'+
    (k?'<div class="arch-deps">'+anchor(d.open,'Inspect evidence')+'<span>Revisit · '+decisionLink(d.reopen)+'</span></div>':'<small>Manual only · The first pass stays independent.</small>');
   next.disabled=k===4&&i===walk.length-1;
   next.textContent=i<walk.length-1?'Next decision':k<4?'Next pass':'End of review'
  };
  next.onclick=()=>{
   if(+select.value<walk.length-1){select.selectedIndex++;select.onchange()}
   else document.querySelector('.lib-steps [data-pass="'+(k+2)+'"]')?.click()
  };
  if(lastPass===k)select.selectedIndex=lastStep;
  select.onchange()
 }
 function compare(result,year,restore){
  const root=$('#arch-results'),ranked=ArchPlan.match([result]);
  const all=ArchPlan.families;
  const selected=restore&&previousPair.length===2?previousPair:[];
  const first=selected[0]||ranked[0]?.id||'direct-cycle';
  const rival=selected[1]||ArchPlan.byId.get(first).rivals.find(id=>ranked.some(r=>r.id===id))||ArchPlan.byId.get(first).rivals[0];
  const ids=[...new Set([...ranked.map(x=>x.id),...all.map(x=>x.id)])];
  const rule=id=>anchor('rule/'+id,Matrix.rules.find(r=>r.id===id).when);
  const fields=[['when','Use case'],['requires','Prerequisites'],['path','Piece and robot path'],['benefit','Advantage'],['cost','Cost'],['veto','Reject when'],['test','Verification']];
  const options=id=>ids.map(k=>'<option value="'+k+'"'+(k===id?' selected':'')+'>'+esc(ArchPlan.byId.get(k).title)+'</option>').join('');
  root.innerHTML='<div class="arch-deps">'+(result.decision_rules.map(rule).join('')||'<small>No rule matched. Check the physical analogy and search by function.</small>')+'</div>'+
   '<details class="arch-pair" '+(ranked.length?'open':'')+'><summary>Compare robot archetypes</summary><p>'+ (ranked.length?'Matches guide research. Confirm the complete path under equal loads and timing.':'No automatic family match. Choose a pair manually.')+'</p>'+
   '<div class="arch-picker">'+[first,rival].map((id,i)=>'<label>'+(i?'Alternative':'Candidate')+'<select id="arch-'+i+'">'+options(id)+'</select></label>').join('')+'</div><div id="arch-both"></div></details>';
  const fieldsUI=[$('#arch-0'),$('#arch-1')];
  function show(){
   previousPair=fieldsUI.map(x=>x.value);
   const pair=previousPair.map(id=>ArchPlan.byId.get(id));
   const section=(label,fn)=>'<div class="arch-row"><b>'+label+'</b>'+pair.map(f=>'<div>'+fn(f)+'</div>').join('')+'</div>';
   $('#arch-both').innerHTML=section('Research fit',f=>{
    const via=ranked.find(x=>x.id===f.id)?.via[0];
    return familyLink(f.id)+'<br><small>'+esc(via?[...via.rules,via.cue].filter(Boolean).join(' · '):'Contrast only')+'</small>'
   })+fields.map(([k,label])=>section(label,f=>esc(Array.isArray(f[k])?f[k].join(k==='path'?' → ':' · '):f[k]))).join('')+
    section('Partial analogies',f=>f.records.map((id,i)=>{
     const robot=Evidence.summary(id).robot;
     return year&&!robot.startsWith(year+'-')?'':'<p>'+anchor(id,robot)+' · '+esc(f.basis[i])+'</p>'
    }).join('')||'No linked record for this season. Widen the filter.')+
    section('Challenge with',f=>f.rivals.map(familyLink).join(' · '));
   fieldsUI.forEach((el,i)=>{for(const opt of el.options)opt.disabled=opt.value===pair[1-i].id})
  }
  fieldsUI.forEach(el=>el.onchange=show);
  show()
 }
 const samples=[
  ['Bulk feed','Collect fuel from the ground and sustain high throughput through the hopper and primer'],
  ['Irregular placement','Placing an irregularly shaped piece on a scoring location'],
  ['Light ball','Shoot a small lightweight ball during a short scoring window'],
  ['Football','Stage and shoot a foam football without tumbling'],
  ['Passive alignment','Passively auto-align an irregular game piece during pickup'],
  ['Two pieces','Pick up cones and cubes from the floor and place either at height']
 ];
 function matrix(){
  $('#view').innerHTML=heading('Decision matrix','Start with the game. Use the library only after the team approves priorities.',downloads())+`
  <div class="lib-wrap">
   <div class="panel lib-gates">
    <div class="hh-head"><h2>Five design passes</h2><a href="#tree/decisions">${ArchPlan.decisions.length} decisions</a></div>
    <div class="lib-steps">${Matrix.gates.map(g=>`<button type="button" data-pass="${g.pass}"><span>Pass ${g.pass}</span>${esc(g.title)}</button>`).join('')}</div>
    <div id="lib-gate" aria-live="polite"></div>
    <details><summary>Bean golden rules</summary>${list(Matrix.principles)}</details>
    <details><summary>How to compare options</summary>${list(Matrix.order)}</details>
   </div>
   <section class="panel ev-panel"><div class="hh-head"><h2>Compare architectures</h2><a href="#tree/archetypes">${ArchPlan.families.length} archetypes</a></div>
    <p>Describe what the robot needs to do, the object it handles and any constraints. Search ${Evidence.records.length} mechanisms against <a href="#tree/routes">${Matrix.rules.length} decision rules</a>.</p>
    <form class="pr-form" id="lib-form"><textarea name="action" rows="2" id="lib-input" aria-label="Approved action and game piece" maxlength="600" required></textarea>
    <select id="pr-year" aria-label="Filter precedents by season"><option value="">All seasons</option>${DB.games.map(g=>'<option value="'+g.year+'">'+g.year+'</option>').join('')}</select>
    <button class="btn primary">Find evidence</button></form>
    <div class="actions">${samples.map(([title],i)=>`<button class="btn small" data-sample="${i}">${title}</button>`).join('')}</div>
    <div id="pr-seed"></div><div id="pr-status" role="status"></div><div id="lib-answer"></div>
    <input type="file" id="route-file" accept=".json,application/json" hidden>
    <details class="pr-reference"><summary>How search works</summary><p>The Workbench interprets actions, piece geometry and constraints. It compares mechanism descriptions, operations, interfaces and failure reports, then looks for shared details in the strongest examples from different teams. Simple known tasks keep their matrix comparisons. More like this uses the selected record to rerank other robots.</p><p>Search runs locally. An inferred cue can be wrong. Open the source before assuming a mechanism will work.</p></details>
   </section>
  </div>`;
  const steps=[...document.querySelectorAll('.lib-steps [data-pass]')];
  function select(k){
   steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===k)));
   walkthrough(k)
  }
  steps.forEach((el,i)=>el.onclick=()=>select(i));select(lastPass);
  const input=$('#lib-input'),year=$('#pr-year'),answer=$('#lib-answer'),seed=$('#pr-seed'),status=$('#pr-status');
  let like='',limit=6,last='';
  const fileInput=$('#route-file');
  fileInput.onchange=async()=>{
   const file=fileInput.files[0],holder=$('#route-review');
   if(!file||!holder)return;
   fileInput.value='';
   try{
    if(file.size>12e6)throw Error('Task exceeds 12 MB.');
    const data=JSON.parse(await file.text());
    if(data?.schema===CADApplication.schema){
     const {rows}=CADApplication.inspect(data);
     holder.innerHTML='<b>Research checked · CAD verification pending</b>'+
      rows.map(row=>'<p>'+esc(row.id)+' · '+esc(row.source)+' · '+esc(row.lesson)+' → '+esc(row.simulation)+'</p>').join('')+
      '<p>Verify indexed STEP files locally with <code>node agent.mjs application application.json</code>. After independent review run <code>node agent.mjs verify-cad run.json</code>.</p>';
     holder.hidden=false;
     return
    }
    const {outcome,review:r,next}=AgentRoute.review(data);
    holder.innerHTML='<b>Evidence checked · '+esc(r.revision)+'</b><p>'+esc(outcome)+'<br>Target · '+esc(r.target)+'</p>'+
     AgentRoute.trail(r.evidence)+'<p>'+esc(r.evidence.practice_id)+' · '+esc(r.evidence.application)+'</p><p>Reconsider if · '+esc(r.evidence.flip_test)+'</p><p>'+esc(next)+'</p>'
   }catch(e){holder.textContent='Task needs review. '+e.message}
   holder.hidden=false
  };
  function run(){
   const outcome=input.value.trim();
   if(outcome!==last){like='';limit=6;last=outcome}
   const reference=like&&Evidence.summary(like);
   seed.innerHTML=reference?'<div class="pr-focus"><span>Similar to '+esc(reference.robot+' · '+reference.title)+'</span><button class="btn small" type="button">Clear reference</button></div>':'';
   if(reference)seed.querySelector('button').onclick=()=>{like='';limit=6;run()};
   if(!outcome){answer.innerHTML='';status.textContent='Enter an action and a game piece.';return}
   const result=Evidence.rank({outcome},'',{like,year:year.value,limit:limit+1});
   const more=result.picks.length>limit;
   result.picks=result.picks.slice(0,limit);
   const open=[...answer.querySelectorAll('details[open]')].map(el=>el.closest('.pr-record')?.querySelector('[data-precedent]')?.dataset.precedent);
   answer.innerHTML='<div class="route-summary"><b>'+result.decision_rules.length+' matrix '+(result.decision_rules.length===1?'rule':'rules')+' · '+new Set(result.picks.map(p=>p.robot.split('-')[1])).size+' teams</b><div class="actions"><button class="btn small" id="route-export" type="button">Download agent task</button><button class="btn small" id="route-proof" type="button">Download CAD template</button><button class="btn small" id="route-check" type="button">Check task or CAD plan</button></div></div><div id="route-review" class="route-strip" role="status" hidden></div><div id="arch-results"></div>'+Evidence.show(result,true);
   compare(result,year.value,lastQuery===outcome&&lastYear===year.value);
   lastQuery=outcome;lastYear=year.value;
   $('#route-check').onclick=()=>fileInput.click();
   $('#route-proof').onclick=()=>{
    const draft=CADApplication.draft(AgentRoute.assignment(result));
    downloadBlob(new TextEncoder().encode(JSON.stringify(draft,null,2)),'application.json','application/json')
   };
   $('#route-export').onclick=()=>{
    const task={...AgentRoute.assignment(result),comparison:previousPair.map(id=>ArchPlan.byId.get(id)),search:{year:year.value||null,like:like||null}};
    downloadBlob(new TextEncoder().encode(JSON.stringify(task,null,2)),'BEAN-research-task.json','application/json')
   };
   status.textContent=result.picks.length?'Showing '+result.picks.length+(more?' of the closest matches':result.picks.length===1?' match':' matches')+(year.value?' from '+year.value:''):'No matches';
   for(const b of answer.querySelectorAll('[data-precedent]')){
    if(open.includes(b.dataset.precedent))b.closest('.pr-record').querySelector('details').open=true;
    b.onclick=()=>{like=b.dataset.precedent;limit=6;run();seed.querySelector('button')?.focus();seed.scrollIntoView({block:'center'})}
   }
   if(more){
    const button=document.createElement('button');button.type='button';button.className='btn';button.textContent='Show more matches';
    button.onclick=()=>{const start=limit;limit+=6;run();answer.querySelectorAll('.pr-record h4 a')[start]?.focus()};
    answer.querySelector('.pr-end').append(button)
   }
  }
  function sample(i){input.value=samples[i][1];year.value='';like='';limit=6;run()}
  $('#lib-form').onsubmit=e=>{e.preventDefault();like='';limit=6;run()};
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#lib-form').requestSubmit()}};
  year.onchange=()=>{limit=6;run()};
  document.querySelectorAll('.lib-wrap [data-sample]').forEach(el=>el.onclick=()=>sample(+el.dataset.sample));
  if(lastQuery){input.value=lastQuery;year.value=lastYear;run()}else sample(0)
 }
 function tree(){
  const g=Library.graph();
  let id;
  try{id=decodeURIComponent(location.hash.slice(6))}catch{}
  const n=g.nodes.get(id)||g.nodes.get('home');
  const near=g.neighbors.get(n.id),home=n.id==='home';
  const item=(x,subtitle)=>`<a class="lib-row" href="${href(x.id)}"><span>${esc(subtitle||Library.label[x.type])}</span><b>${esc(x.title)}</b></a>`;
  const paths=['home','decisions','archetypes','routes','geometry','topics','functions','practices','lessons','seasons','contrasts','sources'];
  const links=paths.map(k=>`<a href="${href(k)}" ${k===n.id?'aria-current="page"':''}>${esc(k==='home'?'Overview':g.nodes.get(k).title)}</a>`).join('');
  const meta=n.type==='root'?near.length+' connections':Library.label[n.type]+' · '+n.id;
  const groups=new Map();
  for(const x of near){
   const title=(x.back?'Backlinks · ':'')+x.rel;
   if(!groups.has(title))groups.set(title,[]);
   groups.get(title).push(g.nodes.get(x.id))
  }
  const sections=[];
  function section(title,rows){
   if(!rows.length)return '';
   const key=sections.push(rows)-1;
   return `<section class="lib-group"><h3>${esc(title)} <span>${rows.length}</span></h3><div class="lib-branches" id="lib-group-${key}"></div></section>`
  }
  const contents=home?section('Start here',near.filter(x=>!x.back).map(e=>g.nodes.get(e.id))):
   [...groups].map(([name,rows])=>section(name,rows)).join('');
  const details=(n.facets||[]).map(f=>'<div><dt>'+(f.label.startsWith('Analogy · ')?anchor(f.label.slice(10),f.label):esc(f.label))+'</dt><dd>'+esc(String(f.text))+'</dd></div>').join('');
  const trail=n.type==='record'?'<div class="arch-deps">'+
    anchor('season/'+n.robot.slice(0,4),'Original game')+anchor(n.robot,'Robot architecture')+
    anchor('lesson/'+n.robot,'Transfer conditions')+anchor('decision/choice','Compare alternatives')+'</div>':'';
  $('#view').innerHTML=heading('Knowledge tree',DB.robots.length+' dossiers · '+Evidence.records.length+' mechanisms · '+g.edges.length.toLocaleString('en-US')+' connections',downloads())+`
   <div class="lib-wrap">
    <div class="lib-search"><input type="search" id="lib-find" placeholder="Search teams, mechanisms, records and sources" aria-label="Search library nodes"><a href="#matrix" class="btn">Decision matrix</a></div>
    <nav class="lib-nav" aria-label="Library branches">${links}</nav>
    <div class="panel lib-node" id="lib-current">
     <div class="eyebrow">${esc(meta)}</div><h2>${esc(n.title)}</h2>${trail}<p>${esc([n.detail||''].flat().join(' • '))}</p>
     ${home?'<p>Choose a branch below or search the full index. To use the vault, extract the ZIP and open its folder in Obsidian at <b>Start.md</b>.</p>':''}
     ${n.type!=='root'?'<details class="arch-trace"><summary>Trace a connection</summary><p>Search for a second record. Direct references take priority over design analogies and discovery leads.</p><div class="lib-search"><input type="search" aria-label="Trace destination" placeholder="Team, title or node ID" id="arch-target"></div><div id="arch-targets" class="actions"></div><div id="arch-path" role="status"></div></details>':''}
     ${n.version?'<p><b>Version</b> '+esc(n.version)+'</p>':''}
     ${n.limit?'<p><b>Transfer limit</b> '+esc([n.limit].flat().join(' • '))+'</p>':''}
     ${n.test?'<p><b>Decision test</b> '+esc(n.test)+'</p>':''}
     ${details&&n.type!=='step'?'<dl class="arch-facts">'+details+'</dl>':''}
     ${n.type==='image'&&IMAGE_BY_ID[n.key]?'<div class="gallery">'+figure(IMAGE_BY_ID[n.key])+'</div>':''}
     ${n.type==='context'?'<details><summary>Read document</summary>'+prose(DB.contextDocs.find(x=>'context/'+x.id===n.id).body)+'</details>':''}
     <div class="actions">
      ${n.type==='step'?`<a class="btn primary" href="${esc(n.download)}" download="${esc(n.title.replace(/[^a-z0-9_-]+/ig,'-').slice(0,85))}.step.gz">Download STEP.gz · ${(n.compressedBytes/1048576).toFixed(2)} MB</a>`:''}
      ${n.robot?`<button class="btn" onclick="openDossier('${n.robot}')">Open ${n.robot} dossier</button>`:''}
      ${n.type==='season'?`<button class="btn" onclick="state.game=${n.year};tab('games')">Read game context</button>`:''}
      ${/^https?:\/\//.test(n.source)?link(n.source,['step','onshape'].includes(n.type)?'Open in Onshape':'Original source'):''}
     </div>${n.type==='step'?'<dl class="arch-facts">'+details+'</dl>':''}${contents}
    </div>
    <div class="panel" id="lib-hits" hidden></div>
   </div>`;
  function page(el,rows,offset=0){
   const end=offset+12;
   el.insertAdjacentHTML('beforeend',rows.slice(offset,end).map(r=>item(r,r.type==='season'?summary(r.detail):'')).join(''));
   if(rows.length>end){
    const more=document.createElement('button');
    more.className='btn small';more.textContent='Show more · '+(rows.length-end)+' left';
    more.onclick=()=>{more.remove();page(el,rows,end);el.children[end]?.focus()};el.append(more)
   }
  }
  sections.forEach((rows,i)=>page($('#lib-group-'+i),rows));
  if(n.type!=='root'){
   const find=$('#arch-target'),matches=$('#arch-targets'),display=$('#arch-path');
   function showPath(target){
    const path=Library.trace(n.id,target,g);
    matches.innerHTML='';
    find.value=target;
    display.innerHTML='<p><b>'+esc(path.basis)+'</b></p>'+
     (path.steps.length?'<ol>'+path.steps.map(e=>'<li><small>'+esc(e.reverse?'Backlink · '+e.relation:e.relation)+' · '+esc(e.basis)+'</small><br>'+anchor(e.to,g.nodes.get(e.to).title)+'</li>').join('')+'</ol>':'')+
     '<small>A link provides context. Verify transfer and source independence separately.</small>'
   }
   find.oninput=()=>{
    const query=find.value.trim().toLowerCase(),terms=query.split(/\s+/);
    display.innerHTML='';matches.innerHTML='';
    if(!query)return;
    const ids=[];
    for(const row of g.nodes.values()){
     if(row.type==='root'||row.id===n.id)continue;
     const head=(row.id+' '+row.title).toLowerCase();
     if(row.id.toLowerCase()===query){ids.unshift(row);break}
     if(ids.length<6&&terms.every(t=>head.includes(t)))ids.push(row)
    }
    for(const row of ids.slice(0,6)){
     const b=document.createElement('button');
     b.type='button';b.className='btn small';b.textContent=row.title+' · '+row.id;b.onclick=()=>showPath(row.id);matches.append(b)
    }
    if(!ids.length)matches.textContent='No match. Try a team, title or exact node ID.'
   };
   find.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();matches.querySelector('button')?.click()}}
  }
  const input=$('#lib-find'),results=$('#lib-hits'),current=$('#lib-current');
  input.oninput=()=>{
   const q=input.value.toLowerCase().trim();
   results.hidden=!q;current.hidden=!!q;if(!q)return;
   const terms=q.split(/\s+/),primary=[],secondary=[];
   searchIndex??=Array.from(g.nodes.values(),row=>[row,(row.id+' '+row.title).toLowerCase(),
    [row.detail,row.limit,row.test,row.version,row.type==='lesson'?'disconfirming conditions transfer':'',row.type==='context'?DB.contextDocs.find(x=>'context/'+x.id===row.id)?.body:'',...(row.facets||[]).flatMap(f=>[f.label,f.text])].join(' ').toLowerCase()]);
   for(const [row,head,body] of searchIndex){
    if(terms.every(w=>head.includes(w)))primary.push(row);
    else if(terms.every(w=>head.includes(w)||body.includes(w)))secondary.push(row)
   }
   const rows=primary.concat(secondary);
   results.innerHTML='<h3>'+rows.length+(rows.length===1?' match':' matches')+'</h3><div class="lib-branches"></div>';
   page(results.lastElementChild,rows)
  }
 }
 return {matrix,tree}
})();
