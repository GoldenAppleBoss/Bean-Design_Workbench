// Packaging check, inches and lb. All masses are estimates for the adaptation.
const B=require('./model.js'),M=require('./motion.js')
function estimate(q){
 const e=Math.max(0,q.sx-B.base().sx-18.45*Math.cos(Math.atan(.65)))
 const items=[
  [14,0,3.3],[36,0,4.5],[9,0,4.7],[8,1,12],[6,e*.75,13.56+.65*e*.75],
  [5,q.sx,q.h-2],[3,(q.sx+q.wx)/2,(q.h+q.wz)/2],[4,q.x-3,q.z+1],
  [5,-7,5],[4.6,5,6.75],[4.6,-.5,18.5],[2.4,-.5,32.8+q.hook-39.45],[2.8,-2.33,19],[2.8,3.9,31],[4,-11.35-7*q.deploy,17-10*q.deploy],[4,-2,10],[5,0,6],
  [14,0,5.87],[15,0,4.1],[3.85,q.ring?.[0]??q.x,q.ring?.[2]??q.z]
 ]
 const weight=items.reduce((t,p)=>t+p[0],0),avg=i=>items.reduce((t,p)=>t+p[0]*p[i],0)/weight
 const x=avg(1),z=avg(2)
 return {weight,x,z,front:(9.69-x)/z,side:9.69/z}
}
const cases={travel:estimate(B.base()),acquire:estimate(M.sample('intake',1.1)),lower:estimate(M.sample('low',1.45)),upper:estimate(M.sample('high',1.82))}
module.exports={estimate,cases}
if(require.main===module)console.table(cases)
