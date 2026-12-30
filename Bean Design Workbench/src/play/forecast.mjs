// Fast conditional forecasts. No scene, solver, cached matches or remote data.
import model from "./pch-model.json" with {type:"json"};
export const fittedWeight=model.weight;
import riskData from "./risk-fit.json" with {type:"json"};
// C is an index. Risk and severity share its effect on the odds scale.
// The shared weight controls how far each team departs from pooled odds.
export function riskProfile(weight,C,center=model.center,rates=riskData.forward){
 if(!Number.isFinite(weight)||weight<0||weight>1)throw Error("Choose one history weight between 0 and 1.");
 if(!Number.isFinite(C)||C<0||C>1||!(center>0))throw Error("Invalid history index.");
 const x=Math.max(.01,C/center);
 const adjust=(base,slope)=>{
   const odds=base/(1-base)*Math.pow(x,slope*weight);
   return odds/(1+odds);
 };
 const channel=t=>({prob:adjust(t.prob,.75),severity:adjust(t.severity,.5)});
 return {event:channel(rates.event),match:channel(rates.match),recovery:referenceRecovery(rates)};
}
export function priorRisk(weight,week,num){
 const id=["gadal","gagwi","gacol","gaalb","gagai","gacmp"][week-1];
 const p=model.past["2026"+id+"-"+num];
 if(!p)throw Error("Missing pre-event estimate for "+num);
 return riskProfile(weight,p.C,p.center,riskData.replay);
}
// Reconstruct a league-wide healthy baseline from historical averages.
// This constant is identical for every team and independent of C.
const referenceRecovery=rates=>1/((1-rates.event.prob*rates.event.severity)*(1-rates.match.prob*rates.match.severity));
export function shock(channel,seed,num,salt){
 const draw=stream(seed^Math.imul(num,0x9e3779b1)^salt);
 if(draw()>=channel.prob)return 0;
 const mu=channel.severity;
 return mu+Math.min(mu,1-mu)*(draw()-draw());
}
import history from "./pch.json" with {type:"json"};
import catalog from "./forecast-profiles.json" with {type:"json"};
export const games={crystal:"Crystal Caverns",beforecore:"beforeCore",heist:"Hero Heist",rebuilt:"REBUILT",reef:"REEFSCAPE"};
import reference from "./clover-physics.json" with {type:"json"};
export const models=Object.fromEntries(Object.entries(catalog).filter(([id])=>id!=="sounder"));
export const defaults={clover:reference};
const seconds=g=>g==="heist"?100:g==="rebuilt"?110:g==="crystal"?120:115;
export function fit(id,rows){
 if(!rows?.length)return null;
 const samples=[0,.55,1].map(p=>{
  const a=rows.filter(t=>t.pressure===p&&t.id===id);
  if(!a.length||a.some(t=>!Number.isFinite(t.hits)||!Number.isFinite(t.auto)||t.hits<t.auto))throw Error("Incomplete cube trials");
  return {observations:a.map(t=>t.hits-t.auto),tele:mean(a.map(t=>t.hits-t.auto)),auto:mean(a.map(t=>t.auto)),exit:mean(a.map(t=>+t.exit))};
 });
 const open=samples[0],batch=min(models[id].cap,max(1,open.tele/10));
 const cycle=min(120,seconds(models[id].game)*batch/max(.01,open.tele));
 return {samples,profile:{auto:open.auto,batch,cycle,accuracy:min(1,open.tele*cycle/batch/seconds(models[id].game)),exit:mean(rows.map(t=>+t.exit)),uptime:.96}};
}
function response(samples,p,u){
 const k=p<=.55?0:1,t=k?(p-.55)/.45:p/.55;
 const draw=({observations:a})=>a[floor(a.length*u)];
 return (1-t)*draw(samples[k])+t*draw(samples[k+1]);
}
const {min,max,round,floor,sqrt}=Math;
const clip=x=>min(1,max(0,x));
const sum=a=>a.reduce((x,y)=>x+y,0);
const mean=a=>sum(a)/a.length;
export function stream(seed){
  return ()=>{seed=(seed+0x6D2B79F5)|0;let z=Math.imul(seed^seed>>>15,seed|1);
    z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296};
}
const noise=r=>(r()+r()+r()+r()-2)*Math.sqrt(3);
function shuffle(a,r){
  for(let i=a.length-1;i>0;i--){const j=floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
// Each historical event contributes a within-event EPA percentile.
// DCMP is selected on strength. Never fit a second time on that field.
export const sources=model.sources;
export const seasons=model.seasons;
export const priors=(()=>{
  const map=new Map();
  for(const y of [2025,2026]) for(const [i,e] of history[y].slice(0,5).entries()){
    e.numbers.forEach((num,k)=>{
      if(!map.has(num))map.set(num,{num,visits:[],weeks:[]});
      const t=map.get(num),epa=e.sample[k][0];
      const q=mean(e.sample.map(x=>x[0]<epa?1:x[0]===epa?.5:0));
      t.visits.push({year:y,event:e.event,epa,q});
      if(y===2026)t.weeks.push(i+1);
    });
  }
  for(const n of Object.keys(model.estimates).map(Number)){
    if(!map.has(n))map.set(n,{num:n,visits:[],weeks:[]});
  }
  return [...map.values()].map(t=>{
    const past=t.visits.filter(e=>e.year===2025),recent=t.visits.filter(e=>e.year===2026);
    const avg=a=>a.length?mean(a.map(x=>x.q)):null;
    const prev=avg(past),last=avg(recent);
    // Half a neutral observation of shrinkage. Limit trend extrapolation.
    const w=.55*past.length+recent.length;
    const trend=prev==null||last==null?0:last-prev;
    const estimate=model.estimates[t.num];
    const pool=history[2026].slice(0,5).flatMap(e=>e.numbers);
    const q=estimate?mean([...new Set(pool)].map(n=>{
      const score=model.estimates[n]?.strength??1;
      return score===estimate.strength?.5:+(score<estimate.strength);
    })):.5;
    return {...t,annual:estimate.annual,prev,last,q,C:estimate?.C??model.center,historyCount:estimate?.visits??0,regression:estimate?.strength??1,sd:.21/sqrt(max(.5,w))+.11*Math.abs(trend)};
  });
})();
const roster=priors.filter(t=>t.weeks.length===2);
export const seats=history[2026][5].numbers.length;
export const base={game:"rebuilt",design:"clover",first:2,second:5,seed:1833,rounds:12,runs:500,
  historyWeight:fittedWeight,pressure:.45,skill:1,uncertainty:1,travel:true,compare:"",strategy:"balanced"};
export function profile(id,rows=defaults[id]){
  if(rows?.length)return fit(id,rows).profile;
  return {auto:0,batch:1,cycle:10,accuracy:1,exit:0,uptime:.96};
}
// A draw is a field of uncertain teams, not an assignment of future robots.
function ability(game,q){
  const [auto,batch,cycle,accuracy,exit]={
    crystal:[.25+1.75*q,1,18-10*q,.64+.33*q,.08+.69*q],
    beforecore:[5*q,1+.75*q,15-10*q,.45+.42*q,.12+.7*q],
    rebuilt:[25*q*q,9+37*q*q,31-15*q,.38+.48*q,.12+.65*q],
    reef:[1.8*q,1,23-14*q,.48+.49*q,.1+.73*q],
    heist:[3*q,2+3*q,26-12*q,.46+.44*q,.09+.68*q]
  }[game];
  return {auto,batch,cycle,accuracy,exit,uptime:.79+.19*q};
}
export function team(c,num,q){
  const bean=num===1833;
  return {num,q,...(bean?c.robot:ability(c.game,q)),pace:bean?c.skill:1};
}
export function drawField(c,r){
  const field=new Map();
  for(const t of roster){
    const q=clip(t.q+noise(r)*t.sd*c.uncertainty);
    const drift=noise(r)*.026*c.uncertainty;
    const entry=team(c,t.num,t.num===1833?.82:q);
    entry.risk=riskProfile(c.historyWeight,t.C);
    field.set(t.num,{...entry,weeks:[...t.weeks],drift});
  }
  const bean=field.get(1833);
  // One common robot deviation per season, shared across both visits.
  bean.pace*=max(.55,1+noise(r)*.115*c.uncertainty);
  const others=[...field.values()].filter(t=>t.num!==1833);
  for(const add of [c.first,c.second]){
    if(bean.weeks.includes(add))continue;
    const drop=bean.weeks.find(w=>w!==c.first&&w!==c.second);
    const donor=others.find(t=>t.weeks.includes(add)&&!t.weeks.includes(drop));
    donor.weeks[donor.weeks.indexOf(add)]=drop;
    bean.weeks[bean.weeks.indexOf(drop)]=add;
  }
  // Degree-preserving swaps keep two visits and the original field sizes.
  if(c.travel)for(let k=0;k<others.length*3;k++){
    const a=others[floor(r()*others.length)].weeks,b=others[floor(r()*others.length)].weeks;
    const i=floor(r()*2),j=floor(r()*2);
    if(!a.includes(b[j])&&!b.includes(a[i]))[a[i],b[j]]=[b[j],a[i]];
  }
  return field;
}
// Shuffled rounds with carry, no duplicate team in a match. Final surplus
// seats are surrogates with no extra qualification credit.
export function schedule(teams,count,r){
  const out=[],queue=[];
  for(let i=0;i<count;i++){
    const order=shuffle(teams.slice(),r);
    queue.push(...order.filter(t=>!queue.includes(t)),...order.filter(t=>queue.includes(t)));
    while(queue.length>=6)out.push(queue.splice(0,6));
  }
  if(queue.length){
    const credit=queue.length;
    const extra=shuffle(teams.filter(t=>!queue.includes(t)&&t.num!==1833),r);
    queue.push(...extra.slice(0,6-credit));queue.credit=credit;out.push(queue);
  }
  return out;
}

// Defense costs the defender time. Most pressure lands on the highest
// throughput scorer. Draws for both alliances precede scoring.
function tactics(side,c,r,forced){
  let defender=0,target=0;
  for(let i=1;i<3;i++){
    if(side[i].rate<side[defender].rate)defender=i;
    if(side[i].rate>side[target].rate)target=i;
  }
  const attempt=r(),strength=.35+.65*side[defender].q;
  const press=forced??(attempt<c.pressure?strength:0);
  return {defender,target,press};
}
const stochastic=(x,r)=>floor(max(0,x)+r());
function scoreSide(side,own,opp,c,r,matchSeed){
  const g=c.game,crystal=g==="crystal",reef=g==="reef",fuel=g==="rebuilt",seed=g==="beforecore";
  let move=0,coop=0,match=0,levels=0,slots=0,gem=0,auto=0,end=0,score=0,pieces=0;
  const tele=seconds(g);
  const results=[];
  for(let i=0;i<3;i++){
    const b=side[i],focus=i===own.target?1:.2;
    const defense=opp.press*focus;
    const alive=r()<b.uptime;
    const leave=r()<.81+.18*b.q&&alive;
    const loss=b.risk?shock(b.risk.match,matchSeed,b.num,0x9a43):0;
    const availability=(1-(b.eventLoss||0))*(1-loss);
    const production=b.risk?availability*(c.recover===false?1:b.risk.recovery):1;
    const starts=stochastic(b.auto*production,r);
    const curve=b.num===1833&&c.fit?.samples;
    const scenario=r();
    const factor=c.calibrating&&b.num===1833?1:curve?response(curve,defense,scenario)/max(.01,curve[0].tele):1/(1+.58*defense);
    const rush=clip(b.accuracy-(curve||c.calibrating&&b.num===1833?0:.12*defense));
    const effort=i===own.defender&&own.press>0?.42:1;
    const attempts=stochastic(tele*b.pace*b.form*production*effort*factor/b.cycle,r);
    const mu=attempts*b.batch*rush;
    const made=stochastic(min(attempts*b.batch,max(0,mu+noise(r)*sqrt(mu*(1-rush)))),r);
    const a=alive?starts:0,n=alive?made:0,total=a+n;
    const climb=r()<b.exit*availability&&alive;
    const good=stochastic(total*(.57+.39*b.q),r);
    const high=stochastic(total*(.22+.65*b.q),r);
    const opening=leave?2:0;
    let bonus=climb?(crystal?20:seed?10:fuel?20:reef?12:30):0;
    let initial=0,points=0;
    if(crystal){
      const give=c.strategy==="score"&&b.num===1833?0:min(n,max(0,2-coop));
      coop+=give;
      const count=min(total-give,48-slots);
      const matching=min(count,round(good*count/max(1,total)));
      const upper=min(24-levels,round(high*count/max(1,total)));
      slots+=count;levels+=upper;match+=matching;
      move+=opening+bonus;
      initial=opening+min(count,a)*4;
      points=opening+bonus+2*count+matching+upper+min(a,count);
      if(r()<.45*b.q&&alive&&!climb)gem=i+1;
    }else if(fuel){
      initial=a;points=total+bonus;
    }else if(reef){
      initial=opening+6*a;points=initial+4*n+bonus;
    }else if(seed){
      initial=opening+2*a;points=initial+n+bonus;
    }else{
      initial=3*a;points=initial+3*n+bonus;
    }
    auto+=initial;score+=points;end+=bonus;pieces+=total;
    results.push({loss,auto:a,tele:n,points,pieces:total,defense,active:alive});
  }
  // Approximate color balance by drawing four available colors. Only
  // complete matched sets can earn sorting points.
  let sort=0;
  if(crystal&&match>=16){
    const colors=[0,0,0,0];
    for(let j=0;j<match;j++)colors[floor(r()*4)]++;
    sort=min(2,floor(min(...colors)/4));
  }
  return {results,score,auto,end,pieces,coop,move,sort,gem};
}
function match(c,six,week,seed,forced){
  const r=stream(seed),a=six.slice(0,3),b=six.slice(3);
  const red=tactics(a,c,r),blue=tactics(b,c,r,forced);
  if(forced!==undefined)red.target=0;
  if(c.calibrating){
    blue.defender=0;
    red.defender=a.findIndex((b,i)=>i>0&&b.role==="Defend");
    if(red.defender<0)red.defender=a.findIndex((b,i)=>i>0&&b.role==="Flex"&&r()<.4);
    red.press=red.defender<0?0:.35+.65*a[red.defender].q;
  }
  const x=scoreSide(a,red,blue,c,stream(seed^654321),seed),y=scoreSide(b,blue,red,c,stream(seed^987654),seed);
  if(c.game==="crystal"){
    x.score+=y.coop;y.score+=x.coop;
    const leader=x.coop!==y.coop?(x.coop<y.coop?x:y):x.score!==y.score?(x.score>y.score?x:y):r()<.5?x:y;
    if(leader.gem){leader.score+=30;leader.results[leader.gem-1].points+=30}
  }
  for(const [s,t] of [[x,y],[y,x]]){
    s.win=+(s.score>t.score);s.tie=+(s.score===t.score);
    const bonus=c.game==="crystal"?s.sort+(s.coop>=2)+(s.move>=26):
      c.game==="rebuilt"?(s.pieces>=(week===6?240:100))+(s.pieces>=360)+(s.end>=50):
      c.game==="beforecore"?(s.auto>=25)+(s.pieces>=50)+(s.end>=14):
      c.game==="reef"?(s.auto>=12)+(s.pieces>=20)+(s.end>=14):
      (s.auto>=22)+(s.score-s.end>=100)+(s.end>=70);
    s.rp=bonus+(c.game==="crystal"?s.win:3*s.win+s.tie);
  }
  return [x,y];
}
function prep(b,w,c,r){
  b.form=max(.5,1+(w-2)*(.027+b.drift)+.065*noise(r)*c.uncertainty);
  b.rate=b.batch*b.accuracy*b.pace*b.form/b.cycle;
  b.rp=b.wins=b.points=b.pieces=b.defended=0;
}
export function event(c,field,w,seed,review){
  const r=stream(seed);
  for(const b of field){
    b.eventLoss=b.risk?shock(b.risk.event,seed,b.num,0xc881):0;
    b.badMatches=0;
    b.alliancePoints=b.allianceAuto=b.allianceEnd=0;
    prep(b,w,c,r);
    b.rate*=1-b.eventLoss;
  }
  const draws=review?.draws??schedule(field,c.rounds,r);
  for(const [i,six] of draws.entries()){
    const sides=match(c,six,w,seed+7919*i);
    if(review)review.scores.push(sides.map(s=>s.score));
    for(let j=0;j<(six.credit??6);j++){
      const t=six[j],s=sides[floor(j/3)],u=s.results[j%3];
      t.alliancePoints+=s.score;t.allianceAuto+=s.auto;t.allianceEnd+=s.end;
      t.rp+=s.rp;t.wins+=s.win;t.points+=u.points;t.pieces+=u.pieces;
      if(u.defense>.2)t.defended++;
      if(u.loss>0)t.badMatches++;
    }
  }
  const pool=shuffle(field.slice(),r).sort((a,b)=>b.rp-a.rp||
    (c.game==="rebuilt"?b.alliancePoints-a.alliancePoints||b.allianceAuto-a.allianceAuto||b.allianceEnd-a.allianceEnd:b.points-a.points));
  pool.forEach((t,i)=>{t.rank=i+1;t.pick=t.points/c.rounds});
  const alliances=[];
  function draft(i){
    let k=0;
    for(let j=1;j<pool.length;j++)if(pool[j].pick>pool[k].pick)k=j;
    alliances[i].push(pool.splice(k,1)[0]);
  }
  for(let i=0;i<8;i++){alliances.push([pool.shift()]);draft(i)}
  for(let i=7;i>=0;i--)draft(i);
  // Estimated roster risk. Keep the original draft for selection credit.
  // Draw separately so a substitution never changes qualification draws.
  const risk=stream(seed^0x13579),reserves=pool.slice(),active=alliances.map(a=>a.slice());
  const replacements=[];
  for(let i=0;i<active.length;i++){
    if(reserves.length&&risk()<.06){
      const sub=reserves.shift();
      active[i][floor(risk()*3)]=sub;
      replacements[i]=sub;
    }
  }
  const wins=Array(8).fill(0);
  let k=0;
  function duel(a,b){
    const [x,y]=match(c,active[a].concat(active[b]),w,seed+1000003+7919*k++);
    const order=x.win||x.tie&&r()<.5?[a,b]:[b,a];
    wins[order[0]]++;return order;
  }
  const [a,e]=duel(0,7),[b,g]=duel(3,4),[d,h]=duel(1,6),[j,k2]=duel(2,5);
  const [l]=duel(e,g),[n]=duel(h,k2),[o,p]=duel(a,b),[q,u]=duel(d,j);
  const [s]=duel(l,u),[v]=duel(n,p),[f,y]=duel(o,q),[z]=duel(s,v),[other]=duel(z,y);
  const first=duel(f,other)[0],second=duel(f,other)[0];
  const champ=first===second?first:duel(f,other)[0];
  if(review){
    review.original=alliances[champ].map(t=>t.num);
    review.winner=replacements[champ]?[...review.original,replacements[champ].num]:review.original;
  }
  let result=null;
  for(const t of field){
    const idx=alliances.findIndex(a=>a.includes(t));
    const dp=round(22-18*(t.rank-1)/(field.length-1))+(idx<0?0:16-idx+min(30,5*wins[idx]));
    t.dp+=dp*(w===6?3:1);
    if(t.num===1833)result={eventLoss:t.eventLoss,badMatches:t.badMatches,rank:t.rank,rp:t.rp/c.rounds,win:t.wins/c.rounds,
      points:t.points/c.rounds,pieces:t.pieces/c.rounds,defended:t.defended/c.rounds,
      captain:+(alliances[idx]?.[0]===t),title:+(idx===champ||replacements[champ]===t),dp};
  }
  return result;
}

export function simulate(c,index,stats){
  const seed=(c.seed+Math.imul(index+1,0x9e3779b9))>>>0,r=stream(seed);
  const teams=[...drawField(c,r).values()];
  const bean=teams.find(t=>t.num===1833);
  for(const t of teams)t.dp=0;
  const events=[];
  for(let w=1;w<=5;w++){
    const result=event(c,teams.filter(t=>t.weeks.includes(w)),w,seed+w*65537);
    if(result)events.push(result);
    if(stats)for(const t of teams)if(t.weeks.includes(w)){
      const row=stats[t.num]??={n:0,points:0,pieces:0,rp:0,events:0,badEvents:0,badMatches:0};
      row.events++;row.badEvents+=+(t.eventLoss>0);row.badMatches+=t.badMatches;
      row.n+=c.rounds;row.points+=t.points;row.pieces+=t.pieces;row.rp+=t.rp;
    }
  }
  const ranked=shuffle(teams,r).sort((a,b)=>b.dp-a.dp);
  const rank=ranked.indexOf(bean)+1,qual=rank<=seats,dp=bean.dp;
  const dcmp=event(c,ranked.slice(0,seats),6,seed+6*65537);
  return {seed,rank,dp,qual:+qual,events:[...events,dcmp]};
}
function summary(rows,key){
  const nums=rows.map(r=>r[key]).sort((a,b)=>a-b);
  if(!nums.length)return null;
  return {mean:mean(nums),lo:nums[floor(nums.length*.1)],median:nums[floor(nums.length*.5)],hi:nums[floor(nums.length*.9)]};
}
function aggregate(rows){
  return {runs:rows.length,...Object.fromEntries(["rank","rp","win","points","pieces","defended","captain","title","dp"].map(k=>[k,summary(rows,k)]))};
}
export function report(rows){
  return {odds:mean(rows.map(r=>r.qual)),dp:summary(rows,"dp"),rank:summary(rows,"rank"),
    events:[0,1,2].map(i=>aggregate(rows.map(s=>s.events[i]).filter(Boolean)))};
}
// One stratified 1,000-match batch. Sample intact six-robot controller
// assignments so autonomous output and subsequent cycles remain coupled.
export function benchmark(c){
 const physical=c.trials[c.design];
 const groups=[0,.55,1].map(p=>physical.filter(t=>t.pressure===p));
 if(!groups[0].length||groups.some(a=>a.length!==groups[0].length))throw Error("Complete matched calibration blocks first.");
 for(let i=0;i<groups[0].length;i++)for(const a of groups){
   const t=a[i];
   if(t.id!==c.design||t.seed!==groups[0][i].seed||t.roles.length!==6||t.levels.length!==6||t.others.length!==5||
      t.hits<t.auto||!Number.isFinite(t.hits)||!Number.isFinite(t.auto))throw Error("Invalid calibration block.");
 }
 const fast=[],cells=[],levels=[.1,.3,.5,.7,.9],r=stream(c.seed);
 const baseline=fit(c.design,physical).profile;
 // Matched pressure conditions share a physical seed, except the last draw.
 const blocks=Array.from({length:334},()=>floor(r()*groups[0].length));
 for(let i=0;i<1000;i++){
   const k=floor(i/3),p=i%3,pressure=[0,.55,1][p];
   const allies=levels[floor(k/5)%5],opponents=levels[k%5];
   const t=groups[p][blocks[k]],seed=(c.seed+7919*k)>>>0,draw=stream(seed);
   const order=[t.station,...[0,1,2].filter(j=>j!==t.station),3+t.station,...[3,4,5].filter(j=>j!==3+t.station)];
   const style=["Conservative","Standard","Aggressive"][floor(draw()*3)];
   const pace={Conservative:.91,Standard:1,Aggressive:1.09}[style];
   const lineup=order.map((j,z)=>{
     const q=z===0?.82:clip((z<3?allies:opponents)+.055*(t.levels[j]-1.5)+.04*noise(draw));
     const b=team(c,z||1833,q);
     b.role=t.roles[j];b.drift=0;
     if(z===0){
       // Preserve the sampled autonomous result and the observed net
       // teleop rate. Apply only explicit edits and driving variation.
       b.auto=t.auto*c.robot.auto/max(.001,baseline.auto);
       if(!baseline.auto)b.auto=c.robot.auto;
       b.pace*=pace*(t.hits-t.auto)/max(.001,seconds(c.game)*baseline.batch*baseline.accuracy/baseline.cycle);
     }else{
       // Other robots are strength draws. Use their measured station
       // action (cycle, flex or defend) to assign the traffic policy.
       b.pace*=.85+.1*t.levels[j];
     }
     prep(b,c.first,c,draw);
     return b;
   });
   const opts={...c,fit:null,calibrating:true,pressure:0};
   const [red,blue]=match(opts,lineup,c.first,seed,pressure);
   const u=red.results[0];
   fast.push({index:i,seed,block:t.seed,pressure,allies,opponents,style,station:t.station,
     opening:t.opening,roles:t.roles,levels:t.levels,order,red:red.score,blue:blue.score,
     pieces:u.pieces,tele:u.tele,auto:u.auto,active:u.active,points:u.points,rp:red.rp,win:red.win,
     production:[...red.results,...blue.results].map(o=>o.pieces)});
 }
 for(const pressure of [0,.55,1])for(const allies of levels)for(const opponents of levels){
  const a=fast.filter(t=>t.pressure===pressure&&t.allies===allies&&t.opponents===opponents);
  cells.push({pressure,allies,opponents,n:a.length,...Object.fromEntries(["win","pieces","rp","points"].map(key=>[key,mean(a.map(t=>t[key]))]))});
 }
 return {fast,cells};
}
// Do not double-count driver pace or robot downtime. The empirical shape
// within each pressure bin is normalized to the physical reference mean.
export function prepare(c){
 const {fast,cells}=benchmark(c);
 c.fit=fit(c.design,c.trials[c.design]);
 for(const [i,p] of [0,.55,1].entries()){
  const a=fast.filter(t=>t.pressure===p&&t.active).map(t=>t.tele);
  const sample=c.fit.samples[i];
  if(a.length&&mean(a)>0){const scale=sample.tele/mean(a);sample.observations=a.map(x=>x*scale)}
 }
 return {fast,cells};
}
export function forecast(config,progress=()=>{}){
  const c={...base,...config};
  riskProfile(c.historyWeight,model.center);
  if(!models[c.design]||models[c.design].game!==c.game||c.compare&&models[c.compare]?.game!==c.game||
    ![c.runs,c.first,c.second,c.rounds,c.seed].every(Number.isInteger)||c.first<1||c.second>5||c.first>=c.second||
    c.runs<1||c.runs>10000||c.rounds<6||c.rounds>24)throw Error("Check the game, robot, visit order and season count.");
  if([c.design,c.compare].includes("strata"))throw Error("Onyx blocked. REBUILT validation has not passed 99% on all three measures.");
  c.trials??=defaults;
  if(!c.trials[c.design]?.length||c.compare&&!c.trials[c.compare]?.length)throw Error("Run the cube trials for each design first.");
  c.robot={...profile(c.design,c.trials[c.design]),...c.robot};
  for(const [k,v] of Object.entries(c.robot)){
    if(!Number.isFinite(v)||v<0||v>({cycle:120,auto:80,batch:100}[k]??1))throw Error("Invalid robot input: "+k);
  }
  if(c.robot.cycle<1||c.robot.batch<=0||c.robot.batch>models[c.design].cap)
    throw Error("Check cycle time and capacity ("+models[c.design].cap+" pieces per load).");
  const alt=c.compare?{...c,design:c.compare,fit:fit(c.compare,c.trials[c.compare]),robot:profile(c.compare,c.trials[c.compare])}:null;
  const batch=prepare(c),paired=alt?prepare(alt):null;
  const rows=[],other=[],delta=[],stats={};
  for(let i=0;i<c.runs;i++){
    const row=simulate(c,i,stats);rows.push(row);
    if(alt){
      const b=simulate(alt,i);other.push(b);
      delta.push({dp:row.dp-b.dp,qual:row.qual-b.qual});
    }
    if(i%20===0)progress(i);
  }
  return {config:c,stats,primary:report(rows),comparison:alt?report(other):null,
    delta:alt?{dp:summary(delta,"dp"),qual:summary(delta,"qual"),ahead:mean(delta.map(d=>+(d.dp>0)))}:null,
    grid:batch.cells,fast:batch.fast,paired:paired?.fast,rows,other};
}
