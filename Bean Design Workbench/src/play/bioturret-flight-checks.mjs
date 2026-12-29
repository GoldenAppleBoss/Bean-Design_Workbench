// Run after bioturret-series-checks.mjs. Pass its evidence directory.
// Independent free-flight integrator. No import of the live game scorer.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
// Independent RK4 in stationary port frame. Sphere and finite capsule checks.
const {sin,cos,hypot,PI,min,max,abs,atan2}=Math
export function passage(q,deg,k=.057,shift=0){
 const c=cos(deg*PI/180),s=sin(deg*PI/180)
 let X=2.1794709093+(q.x+.184)*c+q.y*s,Y=q.y*c-(q.x+.184)*s-shift,Z=q.z
 let u=q.vx*c+q.vy*s,v=q.vy*c-q.vx*s,w=q.vz
 const h=1/1200,accel=(a,b,d)=>{let D=-k*hypot(a,b,d);return [D*a,D*b,D*d-9.81]}
 const pitch=atan2(w,hypot(u,v))*180/PI,speed=hypot(u,v,w)
 // Separate shape test using a union of balls along the long axis
 // (project capsule). Sample centers at ≤2 mm and subtract a further
 // half-step by the triangle inequality to bound all intermediate balls.
 let capsule=Infinity
 const dc=-sin(q.yaw-deg*PI/180),ds=cos(q.yaw-deg*PI/180)
 let zPlane=null,lateral=null,minimum=Infinity,peak=Z
 for(let i=0;i<1200&&X>-.13&&Z>.02;i++){
  const [a1,b1,c1]=accel(u,v,w)
  const ux=u+a1*h/2,vx=v+b1*h/2,wx=w+c1*h/2
  const [a2,b2,c2]=accel(ux,vx,wx)
  const uy=u+a2*h/2,vy=v+b2*h/2,wy=w+c2*h/2
  const [a3,b3,c3]=accel(uy,vy,wy)
  const uz=u+a3*h,vz=v+b3*h,wz=w+c3*h
  const [a4,b4,c4]=accel(uz,vz,wz)
  const dx=(u+2*ux+2*uy+uz)*h/6,dy=(v+2*vx+2*vy+vz)*h/6,dz=(w+2*wx+2*wy+wz)*h/6
  if(X>0&&X+dx<=0){zPlane=Z-X/dx*dz;lateral=Y-X/dx*dy}
  minimum=min(minimum,hypot(X,max(0,.3048-hypot(Y,Z-1.4478)))-.127-(hypot(u,v,w)+9.81*h)*h)
  if(abs(X)<.24){
   const dxs=.05334/28
   for(let n=-28;n<=28;n++){
    const side=Y+ds*n*dxs,station=X+dc*n*dxs
    const residual=hypot(station,max(0,.3048-hypot(side,Z-1.4478)))-.07366
    capsule=min(capsule,residual-dxs*.5-(hypot(u,v,w)+9.81*h)*h)
   }
  }
  X+=dx;Y+=dy;Z+=dz
  u+=h*(a1+2*a2+2*a3+a4)/6
  v+=h*(b1+2*b2+2*b3+b4)/6
  w+=h*(c1+2*c2+2*c3+c4)/6
  peak=max(peak,Z)
 }
 return {clear:X<=-.13&&capsule>0,capsule,sphereClear:X<=-.13&&minimum>0,minimum,zPlane,lateral,peak,speed,pitch}
}
export function aggregate(list){
 const a={count:list.length,hits:list.filter(r=>r.clear).length,spherePass:list.filter(r=>r.sphereClear).length}
 for(const key of ['minimum','capsule','zPlane','lateral','peak','speed','pitch']){
  const range=list.map(r=>r[key]).filter(Number.isFinite)
  a[key]=range.length?[min(...range),max(...range)]:null
 }
 return a
}
function audit(folder){
 const rows=fs.readdirSync(folder).filter(f=>/^series-[0-9]+[.]json$/.test(f))
  .flatMap(f=>JSON.parse(fs.readFileSync(path.join(folder,f),'utf8')))
 const results={}
 for(const grams of [170,200]){
  const lanes=rows.filter(r=>r.grams===grams).sort((a,b)=>a.deg-b.deg)
  assert.equal(lanes.length,361)
  const fixed=[],scaled=[],miss=[]
  for(const [i,lane] of lanes.entries()){
   assert.equal(lane.deg,i-180)
   assert.equal(lane.releases.length,4)
   for(const exit of lane.releases){
    fixed.push(passage(exit,lane.deg))
    scaled.push(passage(exit,lane.deg,.057*170/grams))
   }
   miss.push(passage(lane.releases[0],lane.deg,.057,.4))
  }
  const report=results[grams]={nominal:aggregate(fixed),massScaled:aggregate(scaled),offTarget:aggregate(miss)}
  assert.equal(report.nominal.hits,1444)
  assert.equal(report.massScaled.hits,1444)
  assert.equal(report.offTarget.hits,0)
  console.log(grams,'g, nominal minimum capsule clearance (mm)',1000*report.nominal.capsule[0])
 }
 fs.writeFileSync(path.join(folder,'flight-audit.json'),JSON.stringify(results,null,2))
}
if(process.argv[1]?.endsWith('bioturret-flight-checks.mjs'))audit(process.argv[2]||'.')
