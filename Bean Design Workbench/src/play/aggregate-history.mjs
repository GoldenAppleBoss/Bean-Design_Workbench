import fs from 'node:fs';
const events=[2022,2023,2024,2025,2026].flatMap(y=>JSON.parse(fs.readFileSync('hist'+y+'.json')));
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const clip=(x,l,h)=>Math.min(h,Math.max(l,x));
function observed(e){
 const sides=e.q.flatMap(r=>[0,1].map(j=>({ids:r.slice(j*3,j*3+3),score:r[6+j]})));
 const ids=[...new Set(sides.flatMap(a=>a.ids))].sort((a,b)=>a-b);
 const scale=avg(sides.map(t=>t.score))/3;
 const value=Object.fromEntries(ids.map(n=>[n,scale]));
 const games=Object.fromEntries(ids.map(n=>[n,sides.filter(a=>a.ids.includes(n))]));
 for(let i=0;i<45;i++)for(const n of ids){
   const obs=games[n].map(a=>a.score-a.ids.reduce((s,k)=>s+(k===n?0:value[k]),0));
   value[n]=Math.max(0,(avg(obs)*obs.length+2*scale)/(obs.length+2));
 }
 return ids.map(n=>({n,key:e.key,y:+e.key.slice(0,4),w:e.week,dc:+e.key.endsWith("cmp"),points:value[n],strength:value[n]/scale,
  percentile:avg(ids.map(j=>value[j]===value[n]?.5:+(value[j]<value[n])))}));
}
if(new Set(events.map(e=>e.key)).size!==32||events.length!==32||events.some(e=>!e.q.length||e.q.some(row=>row.length!==8||row.some(v=>!Number.isInteger(v)||v<0)||new Set(row.slice(0,6)).size!==6)))throw Error("Incomplete PCH inputs");
const all=events.flatMap(observed);
const levels=Object.fromEntries(events.map(e=>[e.key,avg(e.q.map(t=>(t[6]+t[7])/6))]));
fs.writeFileSync('pch-history.json',JSON.stringify({events:events.map(t=>({key:t.key,week:t.week,qualifications:t.q.length,scale:levels[t.key]})),rows:all.map(t=>[t.key,t.n,t.points,t.percentile])},null,0)+"\n");
