import assert from "node:assert/strict";
import {riskProfile,priorRisk,shock,stream,base,defaults,drawField,forecast,models,schedule,fit,priors} from "./forecast.mjs";
assert(!models.sounder);
for(const num of [1771,1261,1002])assert(priors.some(t=>t.num===num));
const field=[...drawField({...base,robot:{}},Math.random).values()];
for(const t of field)assert.equal(new Set(t.weeks).size,2);
for(let w=1;w<=5;w++){
 const a=field.filter(t=>t.weeks.includes(w)),seen=new Map();
 for(const six of schedule(a,12,Math.random)){
  assert.equal(new Set(six).size,6);
  for(const t of six.slice(0,six.credit??6))seen.set(t,1+(seen.get(t)||0));
 }
 for(const t of a)assert.equal(seen.get(t),12);
}
const a=forecast({runs:50,compare:"clover"});
assert.equal(a.fast.length,1000);
assert(a.fast.every(r=>r.production.length===6));
assert.equal(new Set(a.fast.map(r=>r.opening.join())).size,64);
assert.equal(new Set(a.fast.map(r=>r.station)).size,3);
assert.equal(new Set(a.fast.map(r=>r.style)).size,3);
assert(a.fast.some(r=>r.roles.includes("Defend")));
assert.deepEqual(a.rows,a.other);
assert.deepEqual(a.rows,forecast({runs:50}).rows);
assert.equal(a.grid.length,75);
assert.equal(a.grid.reduce((s,t)=>s+t.n,0),1000);
assert.throws(()=>forecast({game:"crystal",design:"strata",trials:{strata:[{}]}}),/blocked/);
const altered=defaults.clover.map(t=>({...t,hits:t.pressure===1?t.auto:t.hits}));
const b=forecast({runs:50,trials:{clover:altered}});
assert(b.grid[62].pieces<a.grid[62].pieces);
assert.equal(a.grid[12].pieces,b.grid[12].pieces);
assert.equal(a.stats[1833].n,1200);
assert.equal(a.primary.events[2].runs,a.rows.filter(r=>r.qual).length);
console.log("Matched pressures, six-robot roles, all opening pairs, exactly 1,000 matches, Onyx gate and paired seasons passed.");

assert.throws(()=>forecast({historyWeight:1.01}),/weight/);
assert.throws(()=>forecast({historyWeight:-.01}),/weight/);
const variants=[0,.5,1].map(historyWeight=>drawField({...base,historyWeight,robot:defaults.clover[0]},stream(77)));
for(const t of priors.filter(t=>t.weeks.length===2)){
  const [zero,half,full]=variants.map(m=>m.get(t.num));
  assert.deepEqual(zero.weeks,full.weeks);
  assert.equal(full.pace,zero.pace);
  assert.equal(full.auto,zero.auto);
  assert.deepEqual(zero.risk,riskProfile(0,t.C));
  assert.deepEqual(full.risk,riskProfile(1,t.C));
  assert.deepEqual(half.risk,riskProfile(.5,t.C));
}
assert.deepEqual(priorRisk(1,2,1771),priorRisk(1,4,1771));
assert.notDeepEqual(priorRisk(1,4,1771),priorRisk(1,6,1771));
for(const k of ["event","match"]){
 const weak=riskProfile(1,.24)[k],strong=riskProfile(1,.06)[k];
 assert(weak.prob>strong.prob&&weak.severity>strong.severity);
 assert.deepEqual(riskProfile(0,.24)[k],riskProfile(0,.06)[k]);
 const draws=Array.from({length:30000},(_,i)=>shock(weak,i,1833,111));
 const losses=draws.filter(Boolean);
 assert(Math.abs(losses.length/draws.length-weak.prob)<.012);
 assert(Math.abs(losses.reduce((s,v)=>s+v,0)/losses.length-weak.severity)<.015);
 assert(draws.every(x=>x>=0&&x<=1));
}
import {assign,scores} from "./forecast-decision.mjs";
assert.deepEqual(assign([[7,9,1],[6,1,0],[1,1,8]]),[1,0,2]);
assert.equal(scores([5,7,7,13]).mode,7);
assert(a.rows.some(t=>t.events[0].eventLoss>0));
assert(a.rows.some(t=>t.events[0].eventLoss===0&&t.events[0].badMatches>0));
console.log("No flat team factor, shared odds, severity, cutoff and rank assignment passed.");

import historyData from './pch-history.json' with {type:'json'};
import coefficients from './pch-model.json' with {type:'json'};
import rates from './risk-fit.json' with {type:'json'};
assert.deepEqual(coefficients.seasons,[2022,2023,2024,2025,2026]);
assert.equal(coefficients.sources.length,32);
assert.equal(rates.forward.match.n,4112);
assert.equal(rates.replay.match.n,3340);
assert.equal(priors.length,121);
assert.equal(coefficients.estimates[1833].annual.filter(Boolean).length,2);
assert.equal(coefficients.estimates[1771].annual[0].visits,3);
// Verify actual C values independently so counting a year without using it fails.
function checkIndex(n,cut,center,expected){
 let total=4*center,count=4;
 for(const y of coefficients.seasons){
   const rows=historyData.rows.filter(([key,num])=>num===n&&key.startsWith(String(y))&&cut(key));
   if(rows.length<2)continue;
   const scale=rows.reduce((s,[key])=>s+historyData.events.find(e=>e.key===key).scale,0)/rows.length;
   const peak=Math.max(...rows.map(r=>r[2])),top=Math.max(...rows.map(r=>r[3]));
   for(const [,,points,q] of rows){
     total+=.5*(top-q+(peak-points)/(peak+.5*scale));count++;
   }
 }
 assert(Math.abs(total/count-expected)<1e-10);
}
for(const t of priors)checkIndex(t.num,()=>true,coefficients.center,t.C);
for(const [id,p] of Object.entries(coefficients.past)){
 const [eventKey,n]=id.split('-');
 const week=historyData.events.find(e=>e.key===eventKey).week;
 checkIndex(+n,key=>!key.startsWith("2026")||historyData.events.find(e=>e.key===key).week<week,p.center,p.C);
}
console.log("All five-season team coefficients and pre-event cutoffs passed.");
