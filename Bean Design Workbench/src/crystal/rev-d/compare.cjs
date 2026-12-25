// Point mass design budget. Inches, lbm, seconds. Assumes symmetric left and right placement.
const M=require('./motion.js')
const axis=h=>1.25*h-17.5
function budget(q){
 const z=13.29+(q.h-21)/2,upper=13.29+q.h-21
 const rows=[
  ['Chassis',30,0,3.8],['Controls',12,2,5.5],['Climb',9,-3,16],['Braces',7,-.8,8],
  ['Intake',6,-11,17],['Transfer',2,-6,10],['Lower mast',8,-2,12],
  ['Intermediate',4,axis(z),z],['Inner',3,axis(upper),upper],['Shoulder',4,q.sx,q.h],
  ['Arm',5,(q.wx+q.sx)/2,(q.wz+q.h)/2],['Hand',7,q.x-1,q.z+2],
  ['Battery',13,.75,5.12],['Bumpers',16,0,4.1],['Crystal',3.851,q.x,q.z]
 ]
 const sum=(idx,list=rows)=>list.reduce((a,r)=>a+r[1]*(idx?r[idx]:1),0)
 const lb=sum(),x=sum(2)/lb,h=sum(3)/lb
 const torque=(5*(q.wx-q.sx)/2+7*(q.x-1-q.sx)+3.851*(q.x-q.sx))*.112985
 return {dry:sum(0,rows.slice(0,-3)),lb,x,h,forwardG:(10.5-x)/h,lateralG:10.5*(x+11)/21.5/h,torque}
}
// Two identical stop-to-stop legs. Mechanism travel overlaps driving.
// Unobstructed near supply only. Assumes lift stays low through hard braking.
function cycle(g,v,take,place,d=6.4){
 const a=32.174*g,leg=d>v*v/a?d/v+v/a:2*Math.sqrt(d/a)
 return 2*leg+take+place
}
const poses={carry:['low',0],L1:['low',.4],L2:['high',.4],slot:['slot',.47]}
const results=Object.fromEntries(Object.entries(poses).map(([k,[mode,t]])=>[k,budget(M.sample(mode,M.length[mode]*t))]))
const trials={C:cycle(.20,9,.8,1.3),DsameDrive:cycle(.20,9,.76,.94),D:cycle(.26,11.5,.76,.94),DspeedOnly:cycle(.20,11.5,.8,1.3)}
if(require.main===module){console.table(results);console.table(trials)}
module.exports={budget,results,cycle,trials}
