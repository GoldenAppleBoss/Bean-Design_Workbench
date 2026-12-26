'use strict'
// Independent metrology against the viewer's world-space triangles and
// against the dimensional cord. All input lengths in inches, reports in mm.
const assert=require('node:assert/strict')
const T=require(require.resolve('three',{paths:[require('node:path').resolve(__dirname,'../play')]}))
const m=require('../play/pack-dumper-f3.cjs').readModel(),DF=require('./motion.js')
require('./contact.js')
require('./fuel.js')
const mm=25.4,dt=Fuel.dt,R=Fuel.radius,r=2.2/mm,tol=.02/mm
const g=new DF.Contacts(m),cords=m.parts.filter(p=>p.edge)
const V=(...x)=>new T.Vector3(...x)
const data={cases:0,cordMM:0,facetMM:0,wallMM:0,motionMM:0,netHits:0}
const mat=({pos,angle,scale})=>new T.Matrix4().makeRotationFromEuler(new T.Euler(...angle))
 .setPosition(...pos).scale(V(scale,1,1))
function worldSurface(p,pose){
 const [v,t]=m.mesh[p.mesh],M=mat(pose),pts=[]
 for(let i=0;i<v.length;i+=3)pts.push(V().fromArray(v,i).multiplyScalar(.001).applyMatrix4(M))
 const near=V(),tri=new T.Triangle()
 return probe=>{
  let best=Infinity
  for(let i=0;i<t.length;i+=3){
   tri.set(pts[t[i]],pts[t[i+1]],pts[t[i+2]])
   best=Math.min(best,tri.closestPointToPoint(probe,near).distanceToSquared(probe))
  }
  return Math.sqrt(best)
 }
}
function probe(part,pt,d,axis,fraction){
 const h=g.query(pt.toArray(),R).find(q=>q.part===part)
 assert.equal(!!h,d<R,part.id+' threshold at '+(d-R)*mm+' mm')
 data.cases++
 if(!h)return
 const err=Math.abs(h.d-d)*mm
 const key=part.edge?'cordMM':'wallMM'
 data[key]=Math.max(data[key],err)
 assert(err<1e-6,part.id+' contact error '+err+' mm')
 assert(V(h.nx,h.ny,h.nz).distanceTo(axis)<1e-7,part.id+' normal')
 if(part.edge)assert(Math.abs(h.fraction-fraction)<1e-7,part.id+' span fraction')
 return h
}
// Exercise all live spans at the actual radius of a ball. Place centers
// 20 microns inside and outside contact at a barrel, flat end or end rim.
// Build each probe in world space directly from adjacent knots.
let before
function testNet(q){
 g.update(q,{},dt)
 const knots=DF.netPoints(q.wall,0,q.net).map(v=>V(...v)),pose=DF.placement(m,q)
 for(const p of cords){
  const [a,b]=p.edge,A=knots[a],B=knots[b]
  const axis=B.clone().sub(A).normalize(),mid=A.clone().lerp(B,.37)
  const N=axis.clone().cross(V(.4,.6,-1)).normalize()
  const facet=worldSurface(p,pose(p))
  const current=mat(pose(p)),last=before&&mat(before(p)),inv=current.clone().invert()
  for(const [point,n,frac] of [
   [mid.clone().addScaledVector(N,r),N,.37],
   [A.clone().addScaledVector(N,.63*r),axis.clone().negate(),0],
   [B.clone().addScaledVector(N,r),axis.clone().add(N).normalize(),1]
  ]){
   for(const d of [R-tol,R+tol]){
    const pt=point.clone().addScaledVector(n,d)
    const h=probe(p,pt,d,n,frac)
    const error=Math.abs(facet(pt)-d)*mm
    data.facetMM=Math.max(data.facetMM,error)
    // A 12-gon inscribed in a 4.4 mm circle has 0.075 mm sagitta.
    assert(error<.076,p.id+' CAD deviation '+error+' mm')
    if(h&&last){
     const old=point.clone().applyMatrix4(inv).applyMatrix4(last)
     const e=old.addScaledVector(V(h.vx,h.vy,h.vz),dt).distanceTo(point)*mm
     data.motionMM=Math.max(data.motionMM,e)
     assert(e<1e-6,p.id+' moving material coordinate')
    }
   }
  }
 }
 before=pose
}
const q={fold:0,wall:24.94,net:new Float64Array(81)}
// Reuse one mutable input object and height buffer to catch stale bounds.
for(const [i,w] of [24.94,24.93,24.91,18.62,13.34,24.94].entries()){
 q.wall=w
 for(let k=0;k<81;k++)q.net[k]=i===0?0:3.2+3.2*Math.sin(.7*k+i*.09)
 testNet(q)
}
// Check both sides of the pressure wall and .030 in sliding leaves at
// frame increments below and above the broad-phase refit threshold.
const find=id=>m.parts.find(p=>p.id===id)
const wall=find('hopper_panel'),leaves=[find('l.wall.leaf'),find('r.wall.leaf')]
let old=24.94
for(let i=0;i<=48;i++){
 q.wall=24.94-11.6*i/48
 g.update(q,{},dt)
 for(const p of [wall,...leaves]){
  const center=V(...p.pos)
  center.x+=q.wall-24.94
  const axis=p===wall?0:1,thickness=p===wall?.0625:.030
  const facet=worldSurface(p,DF.placement(m,q)(p))
  for(const side of [-1,1]){
   const normal=V().setComponent(axis,side)
   for(const d of [0,tol,R-tol,R+tol]){
    const pt=center.clone().addScaledVector(normal,thickness/2+d)
    const h=probe(p,pt,d,normal)
    assert(Math.abs(facet(pt)-d)*mm<1e-6,p.id+' triangle mismatch')
    if(h)assert(V(h.vx*dt,h.vy*dt,h.vz*dt).distanceTo(V(q.wall-old,0,0))*mm<1e-6,p.id+' wall travel')
   }
  }
 }
 old=q.wall
}
// Compare every net span against every fuel center in the live loaded
// fixture, including non-hits. This world-space projection does not use
// the collision tree, its transforms or the solver's broad-phase bounds.
const sim=new Fuel(m)
function loaded(){
 const knots=DF.netPoints(sim.wall,0,sim.net.heights).map(v=>V(...v))
 for(const ball of sim.balls){
  const point=V(...ball.p)
  const hits=new Map(sim.geometry.query(ball.p,R).filter(h=>h.part.edge).map(h=>[h.part,h]))
  for(const p of cords){
   const [a,b]=p.edge,axis=knots[b].clone().sub(knots[a]),L=axis.length()
   const line=point.clone().sub(knots[a])
   const along=line.dot(axis.divideScalar(L))
   const radial=line.addScaledVector(axis,-along).length()
   const d=Math.hypot(Math.max(0,-along,along-L),Math.max(0,radial-r))
   const h=hits.get(p)
   assert.equal(!!h,d<R,p.id+' missed or spurious loaded contact')
   data.cases++
   if(!h)continue
   data.netHits++
   assert(Math.abs(d-h.d)*mm<1e-6,p.id+' live contact distance')
  }
 }
}
for(let preload=36;preload<=60;preload++){
 sim.reset('full',{preload,compress:false,feeding:false,pickup:false,field:false})
 assert.equal(sim.balls.length,preload)
 assert.equal(sim.time,0)
 const before=data.netHits
 loaded()
 const hits=data.netHits-before
 assert(hits>0,'Missing net contact at t=0 for '+preload)
 assert.equal(hits,m.fixtures[preload].data.contacts)
 if(preload===36||preload===56){
  console.log(preload,'fuel fixture at t=0,',hits,'net contacts')
  for(let i=0;i<720;i++){sim.tick();if(i===0||i%120===119)loaded()}
 }
}
console.log('F3 collision checks at ±0.020 mm from contact',data)
