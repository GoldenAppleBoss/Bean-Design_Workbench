// Run from src/play with Node. Only completed earlier events are visible to features().
import fs from "node:fs";
const data=JSON.parse(fs.readFileSync('pch-history.json'));
const levels=Object.fromEntries(data.events.map(t=>[t.key,t.scale]));
const all=data.rows.map(([key,n,points,percentile])=>({key,n,points,percentile,
 y:+key.slice(0,4),w:data.events.find(t=>t.key===key).week,dc:+key.endsWith('cmp'),strength:points/levels[key]}));
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const clip=(x,l,h)=>Math.min(h,Math.max(l,x));
function scaleOf(h){return levels[h.key]}
function features(p){
 const history=all.filter(h=>h.n===p.n&&(h.y<p.y||h.y===p.y&&h.w<p.w));
 const now=history.filter(h=>h.y===p.y);
 const years=[...new Set(history.map(h=>h.y))].filter(y=>y<p.y).sort((a,b)=>b-a).map(y=>history.filter(h=>h.y===y));
 const yearly=years.filter(a=>a.length).map(a=>avg(a.map(t=>t.percentile)));
 const career=yearly.length?avg(yearly):.5;
 const recent=yearly[0]??.5;
 const cur=now.length?avg(now.map(h=>h.percentile)):recent;
 const best=now.length?Math.max(...now.map(h=>h.percentile)):recent;
 // Downside from each season's own high water mark in percentile points.
 // League neutral prior shrinks short histories.
 const misses=[now,...years].flatMap(a=>a.length<2?[]:a.map(h=>Math.max(...a.map(b=>b.percentile))-h.percentile));
 const drops=[now,...years].flatMap(a=>a.length<2?[]:a.map(h=>{
   const peak=Math.max(...a.map(z=>z.points));
   return (peak-h.points)/(peak+0.5*avg(a.map(scaleOf)));
 }));
 return {history:history.length,misses:misses.map((x,i)=>(x+drops[i])/2),x:[1,+!!yearly.length,recent-.5,career-.5,cur-.5,best-.5,cur*cur-.25,+!!now.length,p.dc,p.dc*(cur-.5),cur**3-.125]};
}
function regress(rows){
 const k=rows[0].x.length;
 let beta=Array(k).fill(0),res=rows.map(r=>r.strength);
 for(let pass=0;pass<400;pass++)for(let j=0;j<k;j++){
   let xx=j?1:0,xy=0;
   for(let i=0;i<rows.length;i++){const v=rows[i].x[j];xx+=v*v;xy+=v*(res[i]+v*beta[j])}
   const next=xy/xx;
   for(let i=0;i<rows.length;i++)res[i]+=rows[i].x[j]*(beta[j]-next);
   beta[j]=next;
 }
 return x=>Math.max(.05,beta.reduce((s,b,j)=>s+x[j]*b,0));
}
const records=all.map(p=>({...p,...features(p)}));
function predict(year,targets){
 const train=records.filter(h=>h.y<year);
 const score=regress(train);
 const neutral=avg(train.flatMap(r=>r.misses));
 return targets.map(t=>{
 const p=score(t.x),m=t.misses;
 const c=(m.reduce((s,x)=>s+x,0)+4*neutral)/(m.length+4);
 return {...t,p,c,neutral,d:p*(neutral-c)};
 });
}
const training=predict(2025,records.filter(h=>h.y===2025)),test=predict(2026,records.filter(h=>h.y===2026));
const weight=clip(avg(training.map(t=>t.d*(t.strength-t.p)))/avg(training.map(t=>t.d*t.d)),0,1);
const next=predict(2027,[...new Set(all.map(t=>t.n))].map(n=>({n,...features({n,y:2027,w:1,dc:0})})));
function stats(rows,w){
 const errors=rows.map(t=>t.p+w*t.d-t.strength);
 return {n:errors.length,rmse:Math.sqrt(avg(errors.map(x=>x*x))),mae:avg(errors.map(Math.abs))};
}

const seasons=[...new Set(all.map(h=>h.y))].sort();
const estimates=Object.fromEntries(next.map(t=>{
 const annual=seasons.map(y=>{
   const visits=all.filter(h=>h.n===t.n&&h.y===y);
   return visits.length?{visits:visits.length,percentile:avg(visits.map(h=>h.percentile))}:null;
 });
 return [t.n,{strength:t.p,C:t.c,visits:t.history,annual}];
}));
const past=Object.fromEntries(test.map(t=>[t.key+"-"+t.n,{C:t.c,center:t.neutral}]));
const statsFor=rows=>({without:stats(rows,0),weighted:stats(rows,weight)});
const model={seasons,sources:data.events.map(t=>t.key),weight,center:next[0].neutral,training:statsFor(training),evaluation:statsFor(test),estimates,past};
fs.writeFileSync('pch-model.json',JSON.stringify(model)+'\n');
console.log(model.weight,model.training,model.evaluation);
