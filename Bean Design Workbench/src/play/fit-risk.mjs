// Historical proxies only. No target-event outcomes enter the risk fit.
import fs from "node:fs";
const read=f=>JSON.parse(fs.readFileSync(f));
const events=[2022,2023,2024,2025,2026].flatMap(y=>read("hist"+y+".json"));
const history=read("pch-history.json");
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const points=Object.fromEntries(history.rows.map(([k,n,v])=>[k+"-"+n,v]));
function estimateRisk(raw){
const losses=[],misses=[];
for(const e of raw){
 const teams=[...new Set(e.q.flatMap(q=>q.slice(0,6)))];
 for(const n of teams){
  const values=raw.filter(z=>z.key.slice(0,4)===e.key.slice(0,4)).map(z=>points[z.key+"-"+n]).filter(Number.isFinite);
  if(values.length<2)continue;
  const peak=Math.max(...values);
  if(peak>0)losses.push(1-points[e.key+"-"+n]/peak);
 }
 for(const row of e.q)for(const j of [0,1]){
  const ids=row.slice(3*j,3*j+3);
  const expected=ids.reduce((s,n)=>s+points[e.key+"-"+n],0);
  if(expected>0)misses.push(Math.max(0,1-row[6+j]/expected));
 }
}
function estimate(a,threshold,alliance){
 const tail=a.filter(x=>x>=threshold);
 const freq=tail.length/a.length;
 return {n:a.length,count:tail.length,threshold,prob:alliance?1-Math.cbrt(1-freq):freq,
 severity:mean(tail)};
}
return {event:estimate(losses,.3,false),match:estimate(misses,.3,true)};
}
const fit={forward:estimateRisk(events),replay:estimateRisk(events.filter(e=>+e.key.slice(0,4)<2026))};
console.log(fit);
fs.writeFileSync("risk-fit.json",JSON.stringify(fit,null,2)+"\n");
