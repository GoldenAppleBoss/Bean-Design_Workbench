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

// Mesh-level continuity. Drive the wall separately and apply a deliberately
// asymmetric load including incorrect values on all four pinned boundaries.
const links=m.parts.filter(p=>p.edge),shoes=m.parts.filter(p=>p.anchor)
assert.equal(links.length,144)
assert.equal(new Set(links.map(p=>p.edge.join(','))).size,links.length)
assert.equal(shoes.length,28)
assert.equal(new Set(shoes.map(p=>p.anchor.join(','))).size,16)
assert(!m.parts.some(p=>/^cargoHook/.test(p.id)))
let maxNodeError=0
for(let i=0;i<=40;i++){
 const wall=24.94-11.60*i/40
 const net=Float64Array.from({length:81},(_,k)=>3.25*(1+Math.sin(.27*k+.33*i)))
 const q={fold:i%2?108:0,wall,net}
 const place=DF.placement(m,q),nodes=DF.netPoints(wall,0,net)
 const body=id=>m.parts[byId.get(id)]
 const extent=(id,axis,sign)=>{
  const p=body(id)
  return place(p).pos[axis]+sign*p.size[axis]/2
 }
 function mate(a,b){assert(Math.abs(a-b)<2e-6,a+' vs '+b)}
 mate(extent('net_anchor',2,-1),extent('feed_divider',2,1))
 mate(extent('front_rail',2,-1),extent('hopper_panel',2,1))
 for(const [k,s] of [['l',1],['r',-1]]){
  mate(extent('net_anchor',1,s),extent(k+'_anchor_tab',1,-s))
  mate(extent(k+'_anchor_tab',0,1),extent(k+'_guide1',0,-1))
  mate(extent('front_rail',1,s),extent(k+'_panel_retainer',1,s))
  mate(extent('front_rail',2,-1),extent(k+'_panel_retainer',2,1))
 }
 for(const clip of shoes){
  const [a,b]=clip.anchor,[x,y,z]=place(clip).pos
  mate(x,nodes[a][0]);mate(z+.1025,nodes[a][2])
  assert(y-clip.size[1]/2>nodes[a][1]&&y+clip.size[1]/2<nodes[b][1])
 }
 for(const p of links){
  const {angle,pos,scale}=place(p),rot=new T.Euler(...angle)
  const mm=m.mesh[p.mesh][0],span=Math.abs(mm[0])*scale*.001
  for(const [k,node] of p.edge.entries()){
   const tip=new T.Vector3(k?span:-span,0,0).applyEuler(rot).add(new T.Vector3(...pos))
   const err=tip.distanceTo(new T.Vector3(...nodes[node]))
   maxNodeError=Math.max(maxNodeError,err)
   if(node<9||node>=72||node%9===0||node%9===8)mate(tip.z,DF.netZ)
  }
 }
}
console.log('41 independent ram poses and asymmetric loads. Maximum CAD strand endpoint error',maxNodeError,'in')
assert(maxNodeError<.00001)
