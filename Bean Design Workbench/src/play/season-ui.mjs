import {seasons,riskProfile,fittedWeight,games,models,priors,profile,forecast,sources,seats,defaults,fit} from "./forecast.mjs";

if(typeof document==="undefined"){
  self.onmessage=({data})=>{
    try{postMessage({result:forecast(data,n=>postMessage({n}))})}
    catch(error){postMessage({error:error.message})}
  };
}else queueMicrotask(start);

const fmt=(x,d=1)=>Number(x).toFixed(d);
const pct=x=>fmt(x*100,1)+"%";
const signed=x=>(x>0?"+":"")+fmt(x);
const avg=(r,key,d=1)=>r[key]?fmt(r[key].mean,d):"—";
const band=r=>r?r.lo+"–"+r.hi:"—";
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>"<th>"+h+"</th>").join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>"<td>"+cell+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";
const $=id=>document.getElementById(id);
const inputs=["auto","batch","cycle","accuracy","exit","uptime"];
const rates=["accuracy","exit","uptime"];
const titles=["Season","Matchups","Compare","Team history","Cube trials","Model"];
function start(){
  const theme=()=>document.documentElement.dataset.theme=parent.document.documentElement.dataset.theme||localStorage.getItem("bean.theme.v2")||"dark";
  try{theme();if(parent!==window)new MutationObserver(theme).observe(parent.document.documentElement,{attributes:true,attributeFilter:["data-theme"]})}catch{}
  let worker,result,tab=0,metric="win",pressure=.55;
  for(const [id,name] of Object.entries(games))$("game").add(new Option(name,id));
  for(const key of ["first","second"]){
    for(let i=1;i<=5;i++)$(key).add(new Option("Week "+i,i));
    $(key).value=key==="first"?2:5;
  }
  const benchURL=document.querySelector("[data-bench]").dataset.bench;
  const trials={...defaults};
  $("historyWeight").value=fittedWeight;
  $("game").value="rebuilt";
  const cacheKey=id=>"bean.cubes.2."+benchURL+"."+id;
  for(const id of Object.keys(models))try{
    const rows=JSON.parse(localStorage.getItem(cacheKey(id)));
    if(rows?.length&&rows.every(t=>t.id===id&&Number.isFinite(t.hits)&&Number.isFinite(t.auto))&&fit(id,rows))trials[id]=rows;
  }catch{}
  function measure(id,done){
    if(id==="strata"){hint();return}
    const n=+$("trials").value;
    $("cancel").hidden=$("progress").hidden=false;$("run").disabled=true;
    $("progress").max=3*n;$("progress").value=0;
    $("status").textContent="Loading "+models[id].name+" for "+3*n+" physical trials. This one-time test can take minutes.";
    function fail(msg){stop();$("status").textContent=msg||"Cube test failed. Check the match engine."}
    try{
      worker=new Worker(benchURL,{type:"module"});
      worker.onerror=e=>fail(e.message);
      worker.onmessage=({data})=>{
        if(data.error)return fail(data.error);
        if(data.ready){worker.postMessage({bench:id,n});return}
        if(data.rows){
          stop();trials[id]=data.rows;
          try{localStorage.setItem(cacheKey(id),JSON.stringify(data.rows))}catch{}
          if(id===$("design").value)choose(true);
          done();return;
        }
        $("progress").value=data.completed;
        $("status").textContent=models[id].name+" · Cube match "+Math.min(3*n,1+Math.floor(data.completed))+" of "+3*n+" · "+data.role;
      };
    }catch(e){fail(e.message)}
  }
  $("measure").onclick=()=>{changed();measure($("design").value,()=>$("tools").requestSubmit())};
  function choose(keep=false){
    const id=$("design").value,p=profile(id,trials[id]);
    for(const key of inputs)$(key).value=+fmt(p[key]*(rates.includes(key)?100:1),6);
    $("batch").max=models[id].cap;
    $("basis").textContent=trials[id]?trials[id].length+" physical matches with five cubes. Retesting replaces these inputs.":"Run once to measure this robot against five cubes. The initial test can take minutes. It fills in the inputs below.";
    for(const k of inputs){$(k).disabled=!trials[id];if(!trials[id])$(k).value=""}
    if(!keep)$("compare").value="";
    $("compare").onchange=hint;hint();
  }
  function hint(){
    const blocked=$("design").value==="strata";
    $("run").disabled=$("measure").disabled=blocked;
    if(blocked){$("status").textContent="Onyx is blocked until score, rank and winning alliance accuracy each reach 99% on REBUILT.";return}
    const pending=[$("design").value,$("compare").value].some(id=>id&&!trials[id]);
    $("run").textContent=pending?"Test cubes & forecast →":"Run forecast →";
    if(pending)$("status").textContent="First run includes physical cube matches. Allow several minutes. Results are reused.";
  }
  function game(){
    const key=$("game").value;
    $("coop").hidden=key!=="crystal";
    for(const field of ["design","compare"]){
      $(field).replaceChildren();
      if(field==="compare")$(field).add(new Option("No comparison",""));
      for(const [id,m] of Object.entries(models))if(m.game===key)$(field).add(new Option(m.name,id));
    }
    if(key==="rebuilt")$("design").value="clover";
    choose();
  }
  $("game").onchange=game;$("design").onchange=()=>choose();game();
  $("tabs").innerHTML=titles.map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join("");
  $("tabs").onclick=e=>{if(e.target.dataset.tab!=null){tab=+e.target.dataset.tab;render()}};
  function stop(){
    worker?.terminate();worker=null;$("progress").hidden=true;$("cancel").hidden=true;
    $("run").disabled=false;
  }
  function changed(){
    stop();$("status").textContent="Settings changed. Run to update the forecast.";
    $("results").hidden=true;$("export").disabled=true;
  }
  $("tools").oninput=()=>{changed();hint()};$("cancel").onclick=changed;
  $("tools").onsubmit=e=>{
    e.preventDefault();changed();if($("design").value==="strata"){hint();return}
    const c={};
    for(const key of ["game","design","compare","strategy"])c[key]=$(key).value;
    for(const key of ["first","second","runs","rounds","seed","skill","pressure","uncertainty","historyWeight","travel"])c[key]=+$(key).value;
    if(c.first>=c.second){$("status").textContent="Choose a second visit after the first.";return}
    const ids=[c.design,c.compare].filter(Boolean);
    const pending=ids.find(id=>!trials[id]);
    if(pending)return measure(pending,()=>$("tools").requestSubmit());
    c.trials=Object.fromEntries(ids.map(id=>[id,trials[id]]));
    c.robot=Object.fromEntries(inputs.map(k=>[k,+$(k).value/(rates.includes(k)?100:1)]));
    const initial=profile(c.design,trials[c.design]);
    for(const k of inputs)if(Math.abs(c.robot[k]-initial[k])<.000001)c.robot[k]=initial[k];
    const begin=performance.now();
    $("progress").max=c.runs;$("progress").value=0;$("status").textContent="Drawing teams and schedules…";
    $("cancel").hidden=$("progress").hidden=false;$("run").disabled=true;
    function fail(m){stop();$("status").textContent=m}
    try{
      worker=new Worker(import.meta.url,{type:"module"});
      worker.onerror=e=>fail(e.message||"Cannot load the forecast worker. Check your connection.");
      worker.onmessage=({data})=>{
        if(data.error)return fail(data.error);
        if(data.n!=null){$("progress").value=data.n;$("status").textContent=data.n+" of "+c.runs+" seasons";return}
        stop();result=data.result;$("results").hidden=false;$("export").disabled=false;
        $("status").textContent="Completed in "+fmt((performance.now()-begin)/1000,2)+" s · Seed "+c.seed+" · Statistical forecast";
        tab=0;render();
      };
      worker.postMessage(c);
    }catch(e){fail(e.message)}
  };
  $("export").onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify({model:"PCH forecast 3",build:import.meta.url.split("?")[1],sources,priors,...result})],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="BEAN-2027-"+result.config.design+"-"+result.config.seed+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
  };
  function render(){
    const {config:c,primary:p,comparison:b,delta,grid,stats}=result;
    const who=models[c.design].name,other=models[c.compare]?.name;
    $("headline").textContent=who+" · "+games[c.game];
    $("sample").textContent=c.runs.toLocaleString()+" seasons · 1,000 fast matches · Unvalidated";
    const labels=["Week "+c.first,"Week "+c.second,"DCMP"];
    const metrics=[["Reach DCMP",pct(p.odds),p.events[2].runs+" of "+c.runs+" seasons"],
      ["District rank","#"+p.rank.median,"Middle 80% · "+band(p.rank)],
      ["District points",fmt(p.dp.mean),"Before DCMP · "+band(p.dp)],
      ["Win DCMP",pct((p.events[2].title?.mean||0)*p.odds),"Across all seasons"]];
    $("metrics").innerHTML=metrics.map(([label,value,note])=>'<div><span>'+label+'</span><strong>'+value+'</strong><span>'+note+'</span></div>').join("");
    [...$("tabs").children].forEach((el,i)=>el.setAttribute("aria-pressed",String(i===tab)));
    const page=$("page");
    if(tab===0){
      const rows=p.events.map((e,i)=>[labels[i],e.runs,e.rank?"#"+e.rank.median:"—",band(e.rank),avg(e,"pieces"),avg(e,"points"),avg(e,"rp",2),...["win","captain","title"].map(k=>e[k]?pct(e[k].mean):"—")]);
      const counts=Array.from({length:15},(_,i)=>result.rows.filter(x=>Math.floor((x.rank-1)/5)===i).length);
      page.innerHTML='<h3>Event outlook</h3>'+table(["Visit","Entries","Rank","10–90%","Pieces","Points","RP","Win","Captain","Title"],rows)+
        '<p>Median qualification rank and middle 80% of finishes. Pieces and points are BEAN averages per qualification. DCMP results include only seasons that qualified.</p>'+
        '<h3>District finish after both visits</h3><div class="bars">'+counts.map((v,i)=>'<div title="Ranks '+(i*5+1)+'–'+(i*5+5)+' · '+v+' seasons"><small>'+ (v?fmt(v/c.runs*100,0)+"%":"")+'</small><i style="height:'+v/Math.max(...counts)*84+'px"></i><span>'+(i*5+1)+'</span></div>').join("")+'</div>'+
        '<p>Each bar covers five ranks, starting at the number below it. Top '+seats+' advance in this points-only scenario. Awards, automatic bids and future registration changes are excluded.</p>'+
        '<p class="note">2027 teams and rules are unknown. This is a what-if forecast using the selected game and historical PCH strengths. Change assumptions to see how robust the result is.</p>';
    }
    if(tab===1){
      const levels=[.1,.3,.5,.7,.9];
      const cells=grid.filter(x=>x.pressure===pressure),ceiling=metric==="win"?1:Math.max(1,...grid.map(x=>x[metric]));
      page.innerHTML='<h3>Qualification scenarios · Week '+c.first+'</h3><div class="actions"><label>Pressure on BEAN<select id="press"><option value="0">No defense</option><option value="0.55">Moderate</option><option value="1">Strong</option></select></label><label>Show<select id="metric"><option value="win">Win probability</option><option value="pieces">BEAN pieces</option><option value="points">BEAN points</option><option value="rp">Alliance RP</option></select></label></div>'+
        '<p>Rows show the strength of each partner. Columns show the strength of each opponent. P90 means near the top of the district.</p>'+
        table(["Partners ↓ / Opponents →",...levels.map(q=>"P"+q*100)],levels.map(q=>["P"+q*100,...cells.filter(x=>x.allies===q).map(x=>'<b style="background:rgba(27,151,173,'+(.04+.4*x[metric]/ceiling)+')">'+(metric==="win"?pct(x.win):fmt(x[metric],2))+'</b>')]))+
        '<p>1,000 six-robot matches in total. Each cell contains 13–14 matches. Partner roles vary. Treat small differences cautiously. Export data includes the individual draws.</p>';
      $("press").value=pressure;$("metric").value=metric;
      $("press").onchange=e=>{pressure=+e.target.value;render();$("press").focus()};
      $("metric").onchange=e=>{metric=e.target.value;render();$("metric").focus()};
    }
    if(tab===2){
      if(!b){page.innerHTML="<p>Select a comparison robot above and run again.</p>";return}
      page.innerHTML='<h3>Paired schedules</h3>'+table(["Measure",who,other+" · defaults"],[
        ["Reach DCMP",pct(p.odds),pct(b.odds)],["Mean district points",fmt(p.dp.mean),fmt(b.dp.mean)],
        ...labels.flatMap((l,i)=>["rank","win","pieces","rp","captain","title"].map(k=>[l+" · "+k,...[p,b].map(t=>{const v=t.events[i][k];return !v?"—":["win","captain","title"].includes(k)?pct(v.mean):fmt(v.mean,2)})]))])+
        '<p class="note">BEAN earned more district points in '+pct(delta.ahead)+' of pairs. Mean difference '+signed(delta.dp.mean)+' points (middle 80% '+band(delta.dp)+'). DCMP qualification changed by '+signed(delta.qual.mean*100)+' percentage points.</p><p>Both designs face the same qualifier fields, draws and seeds. Drafts, playoffs and DCMP fields can diverge. Rows here show means. Championship averages are conditional on entry.</p>';
    }

    if(tab===3){
      page.innerHTML='<h3>PCH · Historical strength and simulated qualifications</h3><p>Year columns show average event percentile by estimated scoring contribution, including DCMP. C uses seasons with at least two visits. Blank years are missing history, never zero scores. Strength ranks the regression estimate in the projected field. C measures historical inconsistency. Smaller is steadier. Event risk lasts through playoffs. Match risk is drawn separately for each appearance. Loss is the average production drop when that setback occurs. These are modeled scenarios, including for BEAN. Shared weight '+fmt(c.historyWeight,2)+'. Missing entries indicate no sample or no visit in the field template.</p>'+
        table(["Team",...seasons,"Strength","Events","C","Event risk","Event loss","Match risk","Match loss","Points","Pieces","RP"],[...priors].sort((a,b)=>b.q-a.q).map(t=>{
          const a=stats[t.num],risk=riskProfile(c.historyWeight,t.C);return [t.num,...t.annual.map(v=>v?pct(v.percentile):"—"),t.num===1833?"Robot":pct(t.q),t.historyCount,fmt(t.C,3),pct(risk.event.prob),pct(risk.event.severity),pct(risk.match.prob),pct(risk.match.severity),...["points","pieces","rp"].map(k=>a?fmt(a[k]/a.n,2):"—")];
        }));
    }
    if(tab===4){
      page.innerHTML='<h3>One test robot · five 86 cm cubes</h3><p>Two partners and three opponents use game-specific action controllers with simplified collision bodies. The opposing station cycles or defends with a 3 or 5 m/s speed limit. Partners cycle, flex or defend. Each block varies stations, driver levels and autonomous plans. Clover uses STEP bumper dimensions with assumed capacity, feed and drive rates. Guard time counts frames targeting the test robot. It can be zero. Near means within 1.05 m during teleop.</p>'+
      Object.entries(c.trials).map(([id,rows])=>'<h3>'+models[id].name+'</h3>'+table(["Seed","Station","Openings","Roles","Levels","Opponent","Auto","Hits","Points","Climb","Guard s","Near s","Five cube hits"],rows.map(t=>[t.seed,t.station+1,t.opening.join(" / "),t.roles.join(" · "),t.levels.join(" / "),t.pressure===0?"Score":t.pressure===1?"Strong":"Moderate",t.auto,t.hits,t.points,t.exit?"Yes":"No",fmt(t.guard/60),fmt(t.near/60),t.others.join(" / ")]))).join("");
    }
    if(tab===5){
      page.innerHTML='<h3>From a robot to a district</h3><p>We measure auto and average successful teleop output in three cube scenarios. Resampling matched seeds and interpolating between their outputs sets the defensive slowdown. Climb uses the pooled success rate. Cycle time and batch size are equivalent rates. The actual mechanism timing, opponents, reliability and driver decisions remain uncertain.</p>'+
        '<p>A regression estimates strength from 2022–26 PCH qualifications. C averages within-season drops from peak scoring contribution and percentile, with four neutral observations for sparse histories. The shared weight adjusts setback odds and loss severity using C. Zero gives all teams the same risks. One uses full team differences. Risk estimates use scoring drops of at least 30% in 2022–26 for forward projections and 2022–25 for the 2026 replay. Event risk compares visits against the seasonal peak. Match risk uses alliance shortfalls and assumes three independent stations. A shared healthy production estimate compensates for losses already present in historical averages. These proxies include tactical variation. A low weekend can reflect strategy, partners or repairs. C cannot identify a fault. Less history increases uncertainty. One strength draw persists for the season with weekly development and event noise. BEAN has a separate pace draw and assumed 82nd-percentile placement skill.</p>'+
        '<p>Each team visits twice. We shuffle the 2026 fields, balance qualification counts and exclude surrogate credit. The weakest scorer may defend the fastest scorer. The model estimates Crystal placements, sorting, coop and endgame bonuses. Other games use approximate piece and RP equivalents. These are scenario rules, including the mapping from historical strength to scoring.</p>'+
        '<p>Eight captains draft by projected output, then play double elimination with best-of-three finals. Each alliance has a 6% assumed chance of needing a backup. Estimated district points include rank (4–22), selection and playoff wins. Top '+seats+' advance without awards or automatic bids. The middle 80% describes simulated outcomes under these assumptions. More runs reduce sampling noise, with no guarantee of predictive accuracy.</p>'+
        '<p>Historical event samples · '+sources.join(" · ")+'</p><a href="https://github.com/GoldenAppleBoss/Bean-Design_Workbench/blob/main/Bean%20Design%20Workbench/src/play/pch.json" target="_blank" rel="noopener">View the event data ↗</a>';
    }
  }
  $("tools").requestSubmit();
}
