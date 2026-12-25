// Pounds and inches, nominal engineering budget. Reference the support triangle,
// not the outside of the bumpers, when finding the least favorable tip limit.
const model=require('./model.js'),motion=require('./motion.js')
function estimate(q,load=true){
 const e=q.x-8,h=q.z+3.85
 const items=[
 // frame, drives, controls, ballast-free structure, lift, scoring, winch, wiring
 [15,0,3],[24,3.57,4.5],[11,1,4.9],[8,-4,18],
 [5,-2,20+Math.max(0,q.z-29.5)],[5,-2.4,h],[7,e*.5,h],
 [4,q.x-1.25,q.z+1.8],[6,-6,4.9],[8,1.3,14],[5,-1,7],[7,-12.7-8*q.deploy,22-13*q.deploy],[3,-3,10],
 [15,0,4.1],[14,-2.8,6.3],...(load?[[3.85,q.ring?.[0]??q.x,q.ring?.[2]??q.z]]:[])]
 const weight=items.reduce((n,p)=>n+p[0],0)
 const avg=i=>items.reduce((n,p)=>n+p[0]*p[i],0)/weight,x=avg(1),z=avg(2)
 const reach=Math.hypot(20.35,9.5)
 return {weight,x,z,front:(10.35-x)/z,side:(x+10)*9.5/reach/z}
}
const cases={travel:estimate(model.base()),pick:estimate(motion.sample('intake',1.32)),upper:estimate(motion.sample('high',1.83)),lower:estimate(motion.sample('low',1.45))}
// A tip load shared by two 0.79 by 1.47 rectangular tubes with 0.060 walls.
// Bound elastic deflection separately from joint clearances. No credit for upper caps.
function sag(inches,load,E=10e6){
 const I=(.79*1.47**3-.67*1.35**3)/12
 return .5*load*inches**3/(3*E*I)
}
module.exports={estimate,cases,sag}
if(require.main===module){console.table(cases);for(const l of [32.4,55.4])console.log(l,sag(l,7.85),sag(l,11.78))}
