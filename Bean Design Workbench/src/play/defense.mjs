// Station strategy is a driving policy. Defenders use exactly the same motors as scorers.
import {protectedZone} from './referee.mjs'
export const roles=['Cycle','Flex','Defend']
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function protectedArea(m,p){
 if(protectedZone(m,p))return true
 if(m.key==='heist')return Math.abs(p.x)>3.62&&p.y< -2.32||Math.abs(p.x)>5.45&&p.y>1.65
 if(m.key==='reef')return Math.abs(p.x)>6.85&&Math.abs(p.y)>2.08
 return Math.abs(p.x)>6.85
}
function target(m,b){
 let choice,cost=Infinity
 for(let w of m.bots){
  if(w.team===b.team||w.engaged||protectedArea(m,w))continue
  let tracked=m.bots.some(a=>a!==b&&a.team===b.team&&a.guard===w.i)
  let v=d(b,w)+(tracked?4:0)-(w.load?2.5:0)-Math.min(w.hits*.018,2)-(b.guard===w.i?2:0)
  if(v<cost){cost=v;choice=w}
 }
 return choice
}
export function defend(m,b){
 const active=m.t>=m.g.auto&&m.left>m.g.end&&b.role!=='Cycle'&&b.cooldown<=0
 const opportunistic=b.role==='Flex'&&(m.key==='rebuilt'?!m.active(b.team):!b.load&&Math.floor((m.t-m.g.auto)/14)%3===0)
 const enabled=active&&(b.role==='Defend'||opportunistic)
 if(!enabled){
  if(b.guard!=null){b.seek=b.goal=null;b.think=0;b.guard=null}
  b.pin=0
  if(b.cooldown>2){
   b.action='Release';return {x:b.backX,y:b.backY,release:true}
  }
  return null
 }
 if(b.guard==null||b.retarget<=m.t||protectedArea(m,m.bots[b.guard])){
  let w=target(m,b)
  if(!w){b.guard=null;b.seek=b.goal=null;return null}
  if(b.guard!==w.i)b.pin=0
  b.guard=w.i;b.retarget=m.t+[.67,.42,.24,.14][b.level];b.seek=b.goal=null
 }
 let w=m.bots[b.guard],range=d(w,b)
 if(b.pin>1.32||b.pinClock>1.65){
  b.cooldown=4.22;b.pin=0;b.guard=null;b.think=0;b.action='Release'
  b.backX=clamp(b.x+2.36*(b.x-w.x),-m.g.x+.7,m.g.x-.7)
  b.backY=clamp(b.y+2.36*(b.y-w.y),-m.g.y+.7,m.g.y-.7)
  return {x:b.backX,y:b.backY,release:true}
 }
 let lead=Math.min(.8,range/(b.speed+1))*(.32+b.level*.23)
 let dx=(w.seek?.x??w.x)-w.x,dy=(w.seek?.y??w.y)-w.y,len=Math.hypot(dx,dy)||1
 let offset=range<1.27?.12:.65
 b.action=b.bump?'Contesting':'Intercept '+(w.team?'B':'R')+(w.i%3+1)
 const maxX=m.key==='rebuilt'?6.45:m.g.x-.83
 return {x:clamp(w.x+w.vx*lead+dx*offset/len,-maxX,maxX),y:clamp(w.y+w.vy*lead+dy*offset/len,-m.g.y+.81,m.g.y-.81),opponent:w}
}
