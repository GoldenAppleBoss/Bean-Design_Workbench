import assert from "node:assert/strict";
import {multiplier,priorMultiplier,stream,base,defaults,drawField,forecast,models,schedule,fit,priors} from "./forecast.mjs";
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
  assert.equal(multiplier(0,t.C),1);
  assert(Math.abs(full.pace/zero.pace-multiplier(1,t.C))<1e-10);
  assert(Math.abs(half.auto-(full.auto+zero.auto)/2)<1e-10);
}
// Albany's result must not be present in its own prior.
assert.equal(priorMultiplier(1,2,1771),priorMultiplier(1,4,1771));
assert.notEqual(priorMultiplier(1,4,1771),priorMultiplier(1,6,1771));
console.log("Shared weight, identical field draws and historical cutoff passed.");
