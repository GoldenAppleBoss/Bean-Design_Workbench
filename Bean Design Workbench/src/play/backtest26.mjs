// Rolling-origin evaluation. Never pass played scores, ranks, draft or winners
// to predict(). Actual pairings condition the pre-event forecast.
import {assign,scores} from "./forecast-decision.mjs";
import fs from "node:fs";
import {stream,event,team,base,prepare,profile,priorRisk,fittedWeight} from "./forecast.mjs";
import history from "./pch.json" with {type:"json"};
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
const limit=(x,l,h)=>Math.max(l,Math.min(h,x));
const key=a=>[...a].sort((x,y)=>x-y).join("-");
function prior(num){
 const samples=[];
 for(const e of history[2025].slice(0,5)){
  const i=e.numbers.indexOf(num);
  if(i>=0)samples.push(mean(e.sample.map(x=>x[0]<e.sample[i][0]?1:x[0]===e.sample[i][0]?.5:0)));
 }
 const q=(sum(samples)+.25)/(samples.length+.5);
 return 4+104*q**2.6;
}
// Nonnegative regularized least squares on PREVIOUS events only.
// Each alliance contributes a single observation, including foul points.
function train(past,week){
 const ids=[...new Set(past.flatMap(a=>a.slice(0,3)))],value=new Map(ids.map(n=>[n,prior(n)]));
 for(let pass=0;pass<36;pass++)for(const n of ids){
  let num=5*prior(n),den=5;
  for(const [a,b,c,y,w] of past){
   if(n!==a&&n!==b&&n!==c)continue;
   const weight=.86**(week-w);
   num+=weight*(y-value.get(a)-value.get(b)-value.get(c)+value.get(n));den+=weight;
  }
  value.set(n,limit(num/den,0,380));
 }
 return value;
}
function predict(draws,week,past,trials,version){
 const ids=[...new Set(draws.flat())].sort((a,b)=>a-b);
 const priorScores=train(past,week);
 // Infer the change in league scoring scale only from prior observations.
 const exposure=past.map(([a,b,c,y,w])=>[prior(a)+prior(b)+prior(c),y,.72**(week-w)]);
 const scale=(1000+sum(exposure.map(([x,y,w])=>w*y)))/(1000+sum(exposure.map(([x,y,w])=>w*x)));
 const adjusted=version==="adaptive"||version==="blended";
 const rolling=version!=="prior";
 const c={...calibration,recover:!process.argv.includes("--raw")};
 const q20=new Map(ids.map(n=>[n,priorScores.get(n)??prior(n)]));
 const nRuns=1000;
 const tally=ids.map(()=>ids.map(()=>0));
 const totals=draws.map(()=>[[],[]]),ranks=new Map(ids.map(n=>[n,0])),wins={},starters={};
 for(let k=0;k<nRuns;k++){
  const seed=replaySeed+Math.imul(k,65537)+week*9137,r=stream(seed);
  const field=ids.map(n=>{
   const score=rolling?q20.get(n):prior(n),q=limit(Math.sqrt(score/145),0,1);
   const b=team(c,n,q);b.drift=0;b.dp=0;
   const noise=(r()+r()+r()-1.5)*2;
   if(n!==1833){
    const calibrated=rolling;
    const visits=past.reduce((s,row)=>s+Number(row.slice(0,3).includes(n)),0)/12;
    const growth=adjusted?limit(scale**(1/(1+visits))*1.08,.8,2.1):1;
    const expected=(calibrated?score:prior(n))*growth;
    const output=Math.max(0,expected*(1+noise*(rolling&&priorScores.has(n)?.22:.42)));
    // Convert a historical alliance contribution into expected production.
    const accuracy=.5+.4*q,uptime=.8+.17*q,batch=6+31*q;
    Object.assign(b,{auto:.2*output/uptime,batch,accuracy,uptime,exit:.06*q,
      cycle:110*accuracy*batch*uptime/Math.max(.1,.85*output)});
   }else {
     // Treat the simulated robot as a prior worth six matches. The first
     // event has no Clover-specific match history.
     const count=past.filter(row=>row.slice(0,3).includes(n)).length;
     if(version==="blended"&&count){
       const physical=mean(c.fit.samples.map(s=>s.tele));
       const relative=limit((score-b.auto)/Math.max(1,physical),.5,2.5);
       b.pace*=1+(relative-1)*count/(count+6);
     }
     b.pace*=Math.max(.45,1+.13*noise);
   }
   b.risk=priorRisk(weight,week,n);
   return b;
  });
  const byId=new Map(field.map(t=>[t.num,t]));
  const review={draws:draws.map(a=>a.map(n=>byId.get(n))),scores:[]};
  event(c,field,week,seed,review);
  review.scores.forEach((pair,i)=>pair.forEach((v,j)=>totals[i][j].push(v)));
  field.forEach((t,i)=>tally[i][t.rank-1]++);
  for(const t of field)ranks.set(t.num,ranks.get(t.num)+t.rank/nRuns);
  const winner=key(review.winner);wins[winner]=(wins[winner]||0)+1;
  const original=key(review.original);starters[original]=(starters[original]||0)+1;
 }
 const meanOrder=[...ids].sort((a,b)=>ranks.get(a)-ranks.get(b));
 const order=assign(tally).map(i=>ids[i]);
 const estimates=totals.map(pair=>pair.map(scores));
 return {winShare:Math.max(...Object.values(wins))/nRuns,starting:Object.keys(starters).sort((a,b)=>starters[b]-starters[a])[0],scores:estimates.map(a=>a.map(t=>t.mean)),estimates,meanOrder,order,winner:Object.keys(wins).sort((a,b)=>wins[b]-wins[a])[0],beanWins:sum(Object.entries(wins).filter(([s])=>s.split("-").includes("1833")).map(([,v])=>v))/nRuns};
}
function assess(events,trials,version){
 const past=[],report=[];
 for(const [idx,[name,e]] of Object.entries(events).entries()){
  const draws=e.quals.map(a=>a.slice(0,6));
  const p=predict(draws,idx+1,past,trials,version);
  const scores=e.quals.map((row,i)=>({teams:draws[i],actual:row.slice(6),predicted:p.scores[i],estimates:p.estimates[i]}));
  const ranks=e.ranks.map((num,i)=>({num,actual:i+1,predicted:p.meanOrder.indexOf(num)+1,assignment:p.order.indexOf(num)+1}));
  report.push({name,scores,ranks,source:e.source,actual:key(e.winner),starters:key(e.winner.slice(0,3)),final:key(e.final),winShare:p.winShare,starting:p.starting,predicted:p.winner,beanWins:p.beanWins});
  for(const row of e.quals)for(let j=0;j<2;j++)past.push([...row.slice(j*3,j*3+3),row[6+j],idx+1]);
 }
 return report;
}
function metrics(report){
 const s=report.flatMap(e=>e.scores),r=report.flatMap(e=>e.ranks);
 const err=s.flatMap(row=>row.actual.map((a,i)=>Math.abs(a-row.predicted[i])));
 const estimators=Object.fromEntries(["mean","median","mode","smoothed"].map(k=>{
  const errors=s.flatMap(row=>row.actual.map((v,i)=>Math.abs(v-row.estimates[i][k])));
  return [k,{mae:mean(errors),exact:errors.filter(x=>!x).length}];
 }));
 const coverage=mean(s.flatMap(row=>row.actual.map((v,i)=>+(v>=row.estimates[i].p10&&v<=row.estimates[i].p90))));
 const rank=r.map(row=>Math.abs(row.actual-row.predicted));
 return {coverage,estimators,assignedRanks:r.filter(x=>x.assignment===x.actual).length,matches:s.length,exactScores:mean(err.map(v=>+(v===0))),scoreMAE:mean(err),
 scoreWAPE:sum(err)/sum(s.flatMap(row=>row.actual)),ranks:r.length,exactRanks:mean(rank.map(v=>+(v===0))),rankMAE:mean(rank),
 exactStarters:mean(report.map(row=>+(row.starters===row.starting))),
 exactWinners:mean(report.map(row=>+(row.actual===row.predicted)))};
}
const [data,measures,dest]=process.argv.slice(2);
const events=JSON.parse(fs.readFileSync(data)),trials=JSON.parse(fs.readFileSync(measures));
const preview=process.argv.includes("--preview");
const calibration={...base,design:"clover",game:"rebuilt",trials:{clover:trials},robot:profile("clover",trials)};
const {fast}=prepare(calibration);
if(fast.length!==1000||new Set(fast.map(t=>t.index)).size!==1000)throw Error("Need 1,000 unique matches");
if(Object.keys(events).join()!=="2026gadal,2026gagwi,2026gacol,2026gaalb,2026gagai,2026gacmp")throw Error("Expected six PCH events in week order.");
for(const e of Object.values(events)){
 const teams=new Set(e.quals.flatMap(a=>a.slice(0,6)));
 if(e.quals.some(a=>a.length!==8||new Set(a.slice(0,6)).size!==6)||teams.size!==e.ranks.length||
   e.ranks.some(n=>!teams.has(n)||e.quals.filter(q=>q.slice(0,6).includes(n)).length!==12))throw Error("Invalid event");
}
const weight=Number(process.argv.find(a=>a.startsWith("--weight="))?.slice(9)??fittedWeight);
const replaySeed=Number(process.argv.find(a=>a.startsWith("--seed="))?.slice(7)??1833);
if(!Number.isSafeInteger(replaySeed))throw Error("Invalid replay seed");
const file={preview,replaySeed,weight,recover:!process.argv.includes("--raw"),trialCount:trials.length,fast};
for(const v of process.argv.includes("--quick")?["blended"]:["prior","rolling","adaptive","blended"]){
 const report=assess(events,trials,v);
 const all=metrics(report),last=metrics(report.slice(-2));
 console.log(v,all,last);
 file[v]={report,all,last,passed:!preview&&["exactScores","exactRanks","exactWinners"].every(k=>all[k]>=.99&&last[k]>=.99)};
}
fs.writeFileSync(dest,JSON.stringify(file,null,2));
