import assert from "node:assert/strict";
import {base,defaults,drawField,forecast,models,schedule,fit,priors} from "./forecast.mjs";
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
assert.equal(defaults.strata.length,18);
assert.equal(fit("strata",defaults.strata).samples[0].tele,68/6);
assert.throws(()=>forecast({game:"reef",design:"manta"}),/cube/);
const a=forecast({runs:50,compare:"strata"});
assert.deepEqual(a.rows,a.other);
assert.deepEqual(a.rows,forecast({runs:50}).rows);
assert.equal(a.grid.length,75);
assert(a.grid[12].pieces>a.grid[62].pieces);
const altered=defaults.strata.map(t=>({...t,hits:t.pressure===1?t.auto:t.hits}));
const b=forecast({runs:50,trials:{strata:altered}});
assert(b.grid[62].pieces<a.grid[62].pieces);
assert.equal(a.grid[12].pieces,b.grid[12].pieces);
assert.equal(a.stats[1833].n,1200);
assert.equal(a.primary.events[2].runs,a.rows.filter(r=>r.qual).length);
console.log("Cube response, paired schedules, championship entry and historical coverage passed.");
