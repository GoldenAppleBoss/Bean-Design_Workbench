import {goals,pivot,advance,release} from './trajectory.mjs'
import {mount,update,shotTimeStep} from './launcher.mjs'
import fs from 'node:fs'
const {sin,cos,PI}=Math
export function pose(g,d,e,u,v,da=0){
 const a=g.normal+da,c=cos(g.normal),s=sin(g.normal)
 return {x:g.x+c*d-s*e-pivot*cos(a),y:g.y+s*d+c*e-pivot*sin(a),a,
   vx:c*u-s*v,vy:s*u+c*v,omega:0,ax:0,ay:0}
}
export function trial({index=0,d=2,e=-3,u=0,v=2,da=0,mass=.17,layer=1,manual=false,delta=0,mu=1,wind,air,prime=0,trigger=0,stale=false,trace=false,brake=0,tmax=5,park}={}){
 const g=goals[index],b=pose(g,d,e,u,v,da),h=mount(b,{mass,layer,delta,mu,manual,park}),record=[],flight=[]
 let end,phases=[],last
 for(let i=0;i<tmax/shotTimeStep;i++){
  const t=i*shotTimeStep
  if(h.fire&&brake&&t-h.fire.feed>.04)b.ax=brake
  const current={...b,age:stale?.12:.016}
  update(h,current,g,{prime:t>=prime,trigger:t>=trigger})
  if(h.reason!==last){phases.push([t,h.reason]);last=h.reason}
  if(trace)record.push([t,b.x,b.y,b.a,b.vx,b.vy,h.head.q,h.grip.q,h.p.x,h.p.y,h.p.z,h.p.yaw,h.p.pitch,h.p.mask,h.reason])
  Object.assign(b,advance(b,shotTimeStep))
  if(h.exit){end=release(h.exit,g,{wind,air,trace:trace?flight:null});break}
  if(h.phase==='Fault')break
  if((b.x-g.x)*cos(g.normal)+(b.y-g.y)*sin(g.normal)<.66)break
 }
 return {index,d,e,u,v,mass,layer,manual,delta,da,mu,outcome:end?.outcome??h.reason,delay:h.delay,
  exit:h.exit,feed:h.fire,end,peak:h.p.peak,bore:h.p.bore,coast:h.coast,yawNm:[h.head.need,h.grip.need],
  lowerGap:h.lowerGap,upperGap:h.upperGap,tilt:h.peakTilt,tipP:h.s.tipP,tipN:h.s.peakTip,twist:h.twist,peakA:h.peakCurrent,draws:h.draws,speeds:[h.head.speed,h.grip.speed],skew:h.worstError,reactions:[h.head.peakReaction,h.grip.peakReaction],impulse:[h.head.impulse,h.grip.impulse],
  yawDuty:[h.head,h.grip].map(({overload,longest,excess,commandLimited,drift})=>({overload,longest,excess,commandLimited,drift})),holdError:h.peakOff,phases,...(trace?{record,flight}:{})}
}
if(process.argv[1]?.endsWith('experiment.mjs')){
 let rows=[]
 for(const [d,e,u,v] of [[2,0,0,0],[2,-3,0,2],[2,3,0,-2],[2,-4.5,0,3],[1.7,-3.5,0,2.5],[3.5,0,-1,0],[.8,0,.65,0],[3.1,-2.1,-.7,1.45]])for(const mass of [.17,.2]){
  const r=trial({d,e,u,v,mass});rows.push(r)
  console.log(d,e,u,v,mass,r.outcome,r.delay?.toFixed(4),r.end?.margin?.toFixed(3),r.feed?.feed,r.phases.slice(-2),r.bore?.toFixed(4))
 }
 fs.writeFileSync('first-motion.json',JSON.stringify(rows))
}

