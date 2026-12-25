// Independent, deterministic design reviews. This module is shared by the UI, worker and tests.
// No agent state or archive material is added to an independent manual pass.
const StudyModel=(()=>{
 const version=4;
 const round=x=>Math.round(x*1000)/1000;
 const presets={
  burst:{title:'Loaded burst',unit:'entries',goal:'Maximize the lowest mean number of entries within three seconds of the feed command.',test:'Bench-test all 56 pieces. Compare the last twelve, primer recovery and any stranded pieces against the floor-only control.'},
  fit:{title:'Motion envelope',unit:'in',goal:'Check the entire modeled deployment against height, extension and packaging allowances.',test:'Verify the tightest sampled station in CAD, then measure travel under load. Check out-of-plane motion and flexible components separately.'}
 };
 function kind(c){
  if(c.detail&&c.revision==='F'&&!c.parts.length&&!c.omit.length&&!Object.keys(c.delta).length&&c.q.burst)return 'burst';
  return 'fit'
 }
 const defaults=()=>({height:48,reach:18,tolerance:.25,depth:1,window:3});
 // Planning limits follow the Studio concept through undo, imports and forks.
 function settingsFor(c){
  const v=defaults();
  for(const k of ['tolerance','depth','window']){
   const n=c.studySettings?.[k];
   if(n==null)continue;
   try{validate({...v,[k]:n});v[k]=n}catch{}
  }
  v.height=c.checkLimits?.[0]??v.height;
  v.reach=c.checkLimits?.[1]??v.reach;
  return validate(v)
 }
 function setInputs(c,v){
  validate(v);
  const {height,reach,tolerance,depth,window}=v;
  c.checkLimits=[height,reach];c.studySettings={tolerance,depth,window}
 }
 function validate(v){
  const bounds={height:[0,500],reach:[0,500],tolerance:[0,5],depth:[1,3],window:[1,12]};
  for(const [k,[a,b]] of Object.entries(bounds))if(!Number.isFinite(v[k])||v[k]<a||v[k]>b)throw Error('Check '+k+' · enter a value from '+a+' to '+b+'.');
  if(!Number.isInteger(v.depth)||Math.abs(v.window*10-Math.round(v.window*10))>1e-6)throw Error('Choose a study depth and enter time to one decimal place.');
  return v
 }
 function motion(c,settings){
  const {stations,pairs,peak}=Studio.sweep(c);
  const far=s=>Math.max(s.front,s.rear,s.left,s.right);
  const worst=stations.reduce((a,b)=>far(a)>=far(b)?a:b);
  const high=peak.height,low=peak.floor;
  const samples=stations.map(s=>({pct:round(s.pct),height:round(s.height),floor:round(s.floor),reach:round(far(s)),front:round(s.front),rear:round(s.rear),left:round(s.left),right:round(s.right),collisions:s.collisions}));
  if(samples.length!==55||samples.some(s=>Object.values(s).some(v=>!Number.isFinite(v))))throw Error('Invalid motion sample.');
  const at=s=>round(s.pct);
  const checks=[
   {label:'Maximum height',value:round(high.height),limit:settings.height,pct:at(high),margin:round(settings.height-high.height)},
   {label:'Extension beyond frame',value:round(far(worst)),limit:settings.reach,pct:at(worst),margin:round(settings.reach-far(worst))},
   {label:'Lowest point',value:round(low.floor),limit:0,pct:at(low),margin:round(low.floor)}
  ];
  const tests=[0,1,2].map(n=>{
   const pad=n*settings.tolerance;
   const h=settings.height-high.height-pad,r=settings.reach-far(worst)-pad;
   return {pad:round(pad),height:round(h),reach:round(r),margin:round(Math.min(h,r)),exceeds:stations.filter(s=>s.height+pad>settings.height+1e-6||far(s)+pad>settings.reach+1e-6).length}
  });
  return {samples,checks,tests,pairs:pairs.length,transient:pairs.filter(r=>!r.overview).length,hold:checks.some(c=>c.margin<0),parts:Studio.source(c).parts.length}
 }
 function evidence(c){
  const action=kind(c)==='burst'?'Feed a full width drum through a roller floor and primer without bridging':c.name+' '+(c.reason||'')+' '+(c.risk||'');
  const r=Evidence.rank({outcome:action}),pins=(c.pins||[]).map(k=>/^.+#\d+$/.test(k)?'review:'+k.split('#')[0]+':mechanism:'+(+k.split('#')[1]+1):k+':construction');
  const selected=pins.map(id=>Evidence.summary(id)).filter(Boolean).map(x=>({...x,why:'Pinned to concept'}));
  const items=[...selected,...r.picks].filter((x,i,a)=>a.findIndex(p=>p.id===x.id)===i).slice(0,12);
  return {action,items:items.map(({id,title,robot,why})=>({id,title,robot,why})),guidance:r.guidance.slice(0,3).map(id=>Evidence.rules.find(x=>x.id===id)).filter(Boolean),tests:r.tests}
 }
 function casesFor(c,v){
  validate(v);
  switch(kind(c)){
   case 'burst':{
    const active=compressionMode(c.q);
    return [active,...[0,1,2,3,4].filter(i=>i!==active)].map(i=>({name:compressionModes[i].name,index:i}))
   }
   case 'fit':return [0,1,2].map(i=>({name:i?'+'+round(v.tolerance*i)+' in allowance':'Nominal'}))
  }
 }
 // Re-score the same outcomes. No interpolation, extra random draws, or changes to the saved decision.
 function sensitivity(type,rows,v){
  if(type==='fit')return null;
  const start=1,step=.1,original=v.window;
  const data=Array.from({length:111},(_,i)=>{
   const x=round(start+step*i);
   const scores=rows.map(r=>r.windows[i]);
   if(!scores.every(Number.isFinite))throw Error('Missing sensitivity estimate.');
   const high=Math.max(...scores);
   const leaders=scores.flatMap((n,j)=>Math.abs(n-high)<1e-8?[j]:[]);
   return {x,scores:scores.map(round),leaders}
  });
  const center=Math.round((original-start)/step);
  let low=center,high=center;
  const same=i=>data[i]?.leaders.join()===data[center].leaders.join();
  while(same(low-1))low--;
  while(same(high+1))high++;
  return {label:'Entry window',suffix:' s',unit:presets[type].unit,center,low,high,data}
 }
 function method(type,v){
  if(type==='burst')return `${[0,3,8,20][v.depth]} shared seeds per condition. Rank by the lowest mean entry count within ${v.window} s. Uneven feed drops fill by 12 points and reduces push to 60%. High load adds 30 A and removes five coupling points. Inputs stay within model bounds.`;
  return 'Test the model at 55 stations with nominal, single and double allowances. The score is the smaller height or reach margin. Negative values exceed the planning envelope.'
 }
 function signature(c,v){
  // Older settings also stored unrelated simulation inputs on every study.
  const {height,reach,tolerance,depth,window}=v;
  return JSON.stringify([version,c,{height,reach,tolerance,depth,window}])
 }
 function target(c,v){return kind(c)==='burst'?presets.burst.goal.replace('three seconds',v.window+' s'):presets[kind(c)].goal}
 function conclude(type,rows,geometry,open=0){
  if(!rows.length||!rows.every(x=>Number.isFinite(x.score)))throw Error('Study did not produce finite results.');
  const ranked=rows.slice().sort((a,b)=>b.score-a.score);
  const top=ranked[0],gap=round(top.score-rows[0].score);
  const hold=!!(geometry.hold||open||(type==='fit'&&rows.at(-1).score<0));
  const assessment=type==='fit'?(rows.at(-1).score<0?'Inspect the tightest pose before adding tolerance.':'The height and reach allowances fit at all sampled poses.'):
   (type==='burst'&&top.score===0?'No variant scored in the worst condition. Inspect the firing window and wheel speed.':
   (ranked[1]&&round(top.score-ranked[1].score)===0?'The leading cases tie at the displayed precision. Test the simpler design first.':
   top.name+' leads at '+top.score.toFixed(2)+' '+presets[type].unit+'. '+(gap>0?'The modeled gain over the baseline is '+gap.toFixed(2)+' '+presets[type].unit+'.':'Keep the current baseline for the next trial.')));
  const next=hold?'Resolve '+[geometry.hold?'the motion envelope':type==='fit'&&rows.at(-1).score<0?'the requested allowance':null,open?open+' open blocker'+(open===1?'':'s'):null].filter(Boolean).join(' and ')+' before release. ':'';
  return {winner:top.name,gap,hold,assessment:next+assessment}
 }
 return {version,kind,method,settingsFor,setInputs,sensitivity,defaults,validate,presets,casesFor,signature,target,conclude,motion,evidence}
})();
