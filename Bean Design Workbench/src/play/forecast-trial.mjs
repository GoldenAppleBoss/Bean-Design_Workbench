import {Match,library} from "./engine.mjs";
import {robots} from "./robots/index.mjs";
import {autos} from "./auto.mjs";
// Clover engineering proxy. Bumper extents from the supplied STEP in mm.
// Speed, mass, capacity, intake reach and four-lane delivery are hypotheses.
robots.clover={half:[.39265,.46885],top:.555,drive:[60,570,1.11,6.35,.247,.31,6.3,.91],
 intake:{depth:.74,span:.355,clear:8,nose:.68},net:{rim:.54,stroke:.075},
 pickupSpeed:2.5,beltSpeed:1.25,model:"rig",pack:[14,34]};
library.clover={id:"clover",name:"Clover · proxy",game:"rebuilt",cap:38,climb:0,speed:4.8,rate:4*4,type:"fuel",extra:""};
export function trial(id,seed,pressure,progress=()=>{},index=0){
 if(id==="strata")throw Error("Onyx forecast blocked pending REBUILT validation.");
 const game=library[id].game;
 const actor={crystal:"strata",beforecore:"biobean",reef:"flex",heist:"captain",rebuilt:"darwin"}[game];
 let state=seed>>>0;
 const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
 const station=index%3,defender=3+station;
 const slots=Array.from({length:6},(_,i)=>({id:i===station?id:actor,role:i===station?(index%5===4?"Flex":"Cycle"):i===defender&&pressure?"Defend":i>=3?"Cycle":["Cycle","Cycle","Flex","Defend"][rand(4)],level:i===station?2+rand(2):i===defender&&pressure?(pressure===1?3:1):rand(4)}));
 const count=autos[game].length,opening=[index%count,rand(count)];
 const m=new Match(game,slots,seed,[],opening),b=m.bots[station];
 try{
  // Retain game action controllers. Only the test station has its normal body.
  for(const p of m.bots.filter(p=>p!==b)){
   p.col.setHalfExtents({x:.43,y:.43,z:.43});
   p.col.setTranslationWrtParent({x:0,y:0,z:.296});
   for(let i=0;i<p.body.numColliders();i++){const c=p.body.collider(i);if(c.handle!==p.col.handle)c.setEnabled(false)}
   p.m={...p.m,speed:p.i===defender&&pressure?(pressure===1?5:3):3+rand(21)/10};p.speed=p.m.speed*[.56,.74,.9,1][p.level];
  }
  let guard=0,contact=0;
  while(m.ticks<(m.g.auto+3)*60&&!m.done)m.step();
  const auto=b.hits;
  while(!m.done){
   m.step();if(m.ticks%240===0)progress(m.ticks/((m.g.time+3)*60));const d=m.bots[defender];
   if(d.guard===station)guard++;
   if(Math.hypot(b.x-d.x,b.y-d.y)<1.05)contact++;
  }
  return {index,station,opening,roles:slots.map(s=>s.role),levels:slots.map(s=>s.level),id,seed,pressure,auto,hits:b.hits,tries:b.tries,points:b.earned,exit:game==="crystal"?!!b.hanging:game==="beforecore"?b.end===10:b.end>2,guard,near:contact,others:m.bots.filter(p=>p!==b).map(d=>d.hits)};
 }finally{m.dispose()}
}
