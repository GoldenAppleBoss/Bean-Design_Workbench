const LibraryUI=(()=>{
 const downloads=()=>`<div class="actions"><a class="btn" href="${beanFiles.agentMap}" download="BEAN-agent-map.md">Agent map</a><a class="btn primary" href="${beanFiles.vault}" download="BEAN-vault.zip">Download vault</a></div>`;
 const href=id=>'#tree/'+encodeURIComponent(id).replaceAll('%2F','/');
 const list=a=>'<ol>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 const summary=s=>String(s||'').slice(0,132)+(s?.length>132?'…':'');
 const samples=[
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
    <h2>Five design passes</h2>
    <div class="lib-steps">${Matrix.gates.map(g=>`<button type="button" data-pass="${g.pass}"><span>Pass ${g.pass}</span>${esc(g.title)}</button>`).join('')}</div>
    <div id="lib-gate" aria-live="polite"></div>
    <details><summary>Bean golden rules</summary>${list(Matrix.principles)}</details>
    <details><summary>How to compare options</summary>${list(Matrix.order)}</details>
   </div>
   <section class="panel ev-panel"><div class="hh-head"><h2>Find a precedent</h2><a href="#tree/routes">All decision rules</a></div>
    <p>Describe what the robot needs to do, the object it handles and any constraints. Search across all ${Evidence.records.length} mechanism records.</p>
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
   const g=Matrix.gates[k];
   steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===k)));
   $('#lib-gate').innerHTML=`<div><h3>Action</h3>${esc(g.doThis)}</div><div><h3>Robot Library · ${k?'open':'closed'}</h3>${esc(g.library)}</div><div><h3>Decision</h3>${esc(g.exit)}</div>`
  }
  steps.forEach((el,i)=>el.onclick=()=>select(i));select(0);
  const input=$('#lib-input'),year=$('#pr-year'),answer=$('#lib-answer'),seed=$('#pr-seed'),status=$('#pr-status');
  let like='',limit=6,last='';
  const fileInput=$('#route-file');
  fileInput.onchange=async()=>{
   const file=fileInput.files[0],holder=$('#route-review');
   if(!file||!holder)return;
   fileInput.value='';
   try{
    if(file.size>12e6)throw Error('Task exceeds 12 MB.');
    const {outcome,review:r,next}=AgentRoute.review(JSON.parse(await file.text()));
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
   answer.innerHTML='<div class="route-summary"><b>'+result.decision_rules.length+' matrix '+(result.decision_rules.length===1?'rule':'rules')+' · '+new Set(result.picks.map(p=>p.robot.split('-')[1])).size+' teams</b><div class="actions"><button class="btn small" id="route-export" type="button">Download agent task</button><button class="btn small" id="route-check" type="button">Check completed task</button></div></div><div id="route-review" class="route-strip" role="status" hidden></div>'+Evidence.show(result,true);
   $('#route-check').onclick=()=>fileInput.click();
   $('#route-export').onclick=()=>{
    const task={...AgentRoute.assignment(result),search:{year:year.value||null,like:like||null}};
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
  document.querySelectorAll('.lib-wrap [data-sample]').forEach(el=>el.onclick=()=>sample(+el.dataset.sample));sample(0)
 }
 function tree(){
  const g=Library.graph();
  let id;
  try{id=decodeURIComponent(location.hash.slice(6))}catch{}
  const n=g.nodes.get(id)||g.nodes.get('home');
  const near=g.neighbors.get(n.id),home=n.id==='home';
  const item=(x,subtitle)=>`<a class="lib-row" href="${href(x.id)}"><span>${esc(subtitle||Library.label[x.type])}</span><b>${esc(x.title)}</b></a>`;
  const paths=['home','routes','functions','seasons','contrasts','sources'];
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
  const contents=home?['routes','functions','seasons','contrasts'].map(key=>section(g.nodes.get(key).title,g.neighbors.get(key).filter(x=>!x.back).map(x=>g.nodes.get(x.id)))).join(''):
   [...groups].map(([name,rows])=>section(name,rows)).join('');
  $('#view').innerHTML=heading('Knowledge tree',DB.robots.length+' dossiers · '+Evidence.records.length+' mechanisms · '+g.edges.length.toLocaleString('en-US')+' connections',downloads())+`
   <div class="lib-wrap">
    <div class="lib-search"><input type="search" id="lib-find" placeholder="Search teams, mechanisms, records and sources" aria-label="Search library nodes"><a href="#matrix" class="btn">Decision matrix</a></div>
    <nav class="lib-nav" aria-label="Library branches">${links}</nav>
    <div class="panel lib-node" id="lib-current">
     <div class="eyebrow">${esc(meta)}</div><h2>${esc(n.title)}</h2><p>${esc(n.detail)}</p>
     ${home?'<p>Choose a branch below or search the full index. To use the vault, extract the ZIP and open its folder in Obsidian at <b>Start.md</b>.</p>':''}
     ${n.version?'<p><b>Version</b> '+esc(n.version)+'</p>':''}
     ${n.limit?'<p><b>Transfer limit</b> '+esc(n.limit)+'</p>':''}
     ${n.test?'<p><b>Decision test</b> '+esc(n.test)+'</p>':''}
     ${n.type==='image'&&IMAGE_BY_ID[n.key]?'<div class="gallery">'+figure(IMAGE_BY_ID[n.key])+'</div>':''}
     ${n.type==='context'?'<details><summary>Read document</summary>'+prose(DB.contextDocs.find(x=>'context/'+x.id===n.id).body)+'</details>':''}
     <div class="actions">
      ${n.robot?`<button class="btn" onclick="openDossier('${n.robot}')">Open ${n.robot} dossier</button>`:''}
      ${n.type==='season'?`<button class="btn" onclick="state.game=${n.year};tab('games')">Read game context</button>`:''}
      ${/^https?:\/\//.test(n.source)?link(n.source,'Original source'):''}
     </div>${contents}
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
  const input=$('#lib-find'),results=$('#lib-hits'),current=$('#lib-current');
  input.oninput=()=>{
   const q=input.value.toLowerCase().trim();
   results.hidden=!q;current.hidden=!!q;if(!q)return;
   const terms=q.split(/\s+/),primary=[],secondary=[];
   for(const row of g.nodes.values()){
    const head=(row.id+' '+row.title).toLowerCase();
    if(terms.every(w=>head.includes(w)))primary.push(row);
    else if(terms.every(w=>head.includes(w)||String(row.detail).toLowerCase().includes(w)))secondary.push(row)
   }
   const rows=primary.concat(secondary);
   results.innerHTML='<h3>'+rows.length+(rows.length===1?' match':' matches')+'</h3><div class="lib-branches"></div>';
   page(results.lastElementChild,rows)
  }
 }
 return {matrix,tree}
})();
