// Pounds and inches, nominal engineering budget. Reference the support triangle,
// not the outside of the bumpers, when finding the least favorable tip limit.
const model=require('./model.js'),motion=require('./motion.js')
function estimate(q,load=true){
 const e=.75*Math.max(0,q.h-29.65),h=q.h
 const items=[
 // frame, drives, controls, ballast-free structure, lift, scoring, winch, wiring
 [15,0,3],[24,3.57,4.5],[11,1,4.9],[8,3.2,16],
 [5,model.rail(19+e),19+e],[5,q.sx-1.8,h-2],[5,(q.sx+q.wx)/2,(q.wz+h)/2],
 [6,(q.x+q.wx)/2,(q.z+q.wz)/2],[6,-6,4.9],[8,1.3,16],[5,-1,7],[7,-12.7-8*q.deploy,22-13*q.deploy],[3,-3,10],
 [15,0,4.1],[14,-2.8,6.3],...(load?[[3.85,q.ring?.[0]??q.x,q.ring?.[2]??q.z]]:[])]
 const weight=items.reduce((n,p)=>n+p[0],0)
 const avg=i=>items.reduce((n,p)=>n+p[0]*p[i],0)/weight,x=avg(1),z=avg(2)
 const reach=Math.hypot(20.35,9.5)
 return {weight,x,z,front:(10.35-x)/z,side:(x+10)*9.5/reach/z}
}
const cases={travel:estimate(model.base()),pick:estimate(motion.sample('intake',1.32)),upper:estimate(motion.sample('high',1.83)),lower:estimate(motion.sample('low',1.45)),cone:estimate(motion.sample('gem',3.3))}
// Paired 0.85 by 1.72 tubes, 0.06 in wall. Account for the lever beyond
// the wrist via the terminal moment plus rigid rotation at the contact point.
function sag(inches,load,E=10e6){
 const I=(.85*1.72**3-.73*1.6**3)/12,L=model.L
 return .5*load*(inches**3-(inches-L)**3)/(3*E*I)
}
module.exports={estimate,cases,sag}
if(require.main===module){console.table(cases);for(const w of [9.85,14.775])console.log(w,sag(37.5,w))}
