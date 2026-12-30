// Neutral traffic keeps each game's pickup, score and endgame action controllers.
// Cube speeds, regular skill and common starts are independent of PCH history.
import {Match,library} from "./engine.mjs";
export function trial(id,seed,pressure,progress=()=>{}){
 const game=library[id].game;
 const actor={crystal:"strata",beforecore:"biobean",reef:"flex",heist:"captain",rebuilt:"darwin"}[game];
 const slots=Array.from({length:6},(_,i)=>({id:i?actor:id,role:i===3&&pressure?"Defend":"Cycle",level:i===0?3:i===3&&pressure?(pressure===1?3:1):2}));
 const m=new Match(game,slots,seed,[],1),b=m.bots[0];
 try{
  // Retain game action controllers. Only the test station has its normal body.
  for(const p of m.bots.slice(1)){
   p.col.setHalfExtents({x:.43,y:.43,z:.43});
   p.col.setTranslationWrtParent({x:0,y:0,z:.296});
   for(let i=0;i<p.body.numColliders();i++){const c=p.body.collider(i);if(c.handle!==p.col.handle)c.setEnabled(false)}
   p.m={...p.m,speed:p.i===3&&pressure?(pressure===1?5:3):4};
  }
  let guard=0,contact=0;
  while(m.ticks<(m.g.auto+3)*60&&!m.done)m.step();
  const auto=b.hits;
  while(!m.done){
   m.step();if(m.ticks%240===0)progress(m.ticks/((m.g.time+3)*60));const d=m.bots[3];
   if(d.guard===0)guard++;
   if(Math.hypot(b.x-d.x,b.y-d.y)<1.05)contact++;
  }
  return {id,seed,pressure,auto,hits:b.hits,tries:b.tries,points:b.earned,exit:game==="crystal"?!!b.hanging:game==="beforecore"?b.end===10:b.end>2,guard,near:contact,others:m.bots.slice(1).map(d=>d.hits)};
 }finally{m.dispose()}
}
