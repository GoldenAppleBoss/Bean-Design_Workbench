'use strict'
// Clearance to the actual triangle faces, including the curved roof and the
// edge of the sliding panel. Full load is a static packing case.
const assert=require('node:assert/strict')
const m=require('../play/pack-dumper-f3.cjs').readModel()
const DF=require('./motion.js'),T=require(require.resolve('three',{paths:[require('path').resolve(__dirname,'../play')]}))
const balls=DF.load.map(a=>new T.Vector3(...a)),p=DF.pose(m,{crown:6.55})
const tri=new T.Triangle(),tmp=new T.Vector3(),mins={}
for(const [i,part] of m.parts.entries()){
 const key=part.motion==='net'||part.motion==='warp'?'roof':part.group==='Hopper'?'walls':
   part.group==='Collector'||part.shoe?'collector':part.group==='Floor'||part.group==='Primer'?'bed':null
 if(!key)continue
 const {angle,pos,scale}=p[i],rotation=new T.Euler(...angle)
 const [v,t]=m.mesh[part.mesh],points=[]
 for(let j=0;j<v.length;j+=3)points.push(new T.Vector3(v[j]*scale,v[j+1],v[j+2]).multiplyScalar(.001).applyEuler(rotation).add(new T.Vector3(...pos)))
 const box=new T.Box3().setFromPoints(points)
 for(const ball of balls){
  if(box.distanceToPoint(ball)>(mins[key]?.gap??1)+2.955)continue
  for(let j=0;j<t.length;j+=3){
   tri.set(points[t[j]],points[t[j+1]],points[t[j+2]])
   const gap=tri.closestPointToPoint(ball,tmp).distanceTo(ball)-2.955
   if(!mins[key]||gap<mins[key].gap)mins[key]={gap,id:part.id,ball:ball.toArray()}
  }
 }
}
for(const [group,g] of Object.entries(mins))console.log(group,g.id,g.gap.toFixed(5),'in to',g.ball)
for(const g of Object.values(mins))assert(g.gap>.08,g.id)
for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++)assert(balls[i].distanceTo(balls[j])>=5.99)
const byId=new Map(m.parts.map((q,i)=>[q.id,i]))
let worst=0
for(const side of ['l','r']){
 const leaf=byId.get(side+'.wall.leaf'),rear=byId.get(side+'_flank'),j=side==='l'?8:0
 for(let i=0;i<8;i++){
  const k=byId.get('warp'+i+'.'+j)
  const wall=p[k].pos[0]>9.2?leaf:rear
  const top=p[wall].pos[2]+m.parts[wall].size[2]/2
  const dy=Math.abs(p[wall].pos[1])-m.parts[wall].size[1]/2-Math.abs(p[k].pos[1])
  worst=Math.max(worst,Math.hypot(p[k].pos[2]-top,dy)-.086614)
 }
}
console.log('Largest nominal panel-to-roof opening along a full-height side',worst.toFixed(3),'in')
assert(worst<5.91)
