'use strict'
// Install after the runner, guide and pressure plate retrofits. The fixed
// spar seats on two guide extensions. The moving spar seats directly on
// the pressure wall and both of its screwed retainers. Front and rear
// have the same keyed head so the capture shoes are interchangeable.
const K=require('../kernel.cjs'),DF=require('../motion.js')
module.exports=function fitRim(m){
 const H='Hopper',metal='#b9c1c6',black='#202a34'
 const parts=new Map(m.parts.map(p=>[p.id,p]))
 const aluminum={material:'6061-T6 aluminum'}
 const get=id=>parts.get(id)
 const put=(id,p)=>{
  const fitted={...p,id}
  if(get(id))Object.assign(get(id),fitted)
  else m.parts.push(fitted)
 }
 // K generates the facets in the same mesh pool as the rest of the build.
 const section=(id,label,y,width,profile,spec)=>{
  const key='rim.fixture.'+K.parts.length
  const p=K.plate(key,label,H,'y',y,width,profile,[],spec.color||metal,spec)
  put(id,p)
 }
 const nodes=DF.netPoints()
 for(const edge of DF.netEdges){
  const [a,b]=edge,i=Math.floor(a/9),j=a%9,warp=b-a===9
  const id=(warp?'warp':'weft')+i+'.'+j
  const length=nodes[b][warp?0:1]-nodes[a][warp?0:1]
  const pose=DF.roof({edge,size:[length]},nodes)
  const p=K.cyl(id,warp?'50152 · longitudinal cord':'50152 · cross cord',
   H,pose.pos,DF.cord,length,'x',black,{n:12,angle:pose.angle,edge,
    source:'PowerTye 50152 · fitted pocket dimensions',motion:warp?'warp':'net',
    material:'Nylon-sheathed bungee'})
  put(id,p)
 }
 const top=p=>p.pos[2]+p.size[2]/2
 const ends=p=>p.pos[1]+p.size[1]/2
 const baseX=p=>p.pos[0]-p.size[0]/2
 const guide=get('l_guide1'),rearY=guide.pos[1]-guide.size[1]/2
 // The extensions and the fixed guides form a continuous weldment.
 // No load goes through a thin polycarbonate screw hole.
 for(const side of ['l','r']){
  const y=side==='l'?guide.pos[1]:-guide.pos[1]
  const x=baseX(guide),z=top(guide)-guide.size[2]
  section(side+'_anchor_tab','Fixed guide extension · butt joint',y,guide.size[1],
    [[1.33,z],[x,z],[x,top(guide)],[1.33,top(guide)],[1.29,21.8],[1.29,21.39]],
    {...aluminum,review:'Join to the fixed upper guide before installing the rail. Verify the joint and net proof load on the assembled guides.'})
 }
 for(const front of [false,true]){
  const key=front?'front_rail':'net_anchor',n=front?72:0
  const x=nodes[n][0],Y=front?ends(get('l_panel_retainer')):rearY
  const bottom=top(get(front?'hopper_panel':'feed_divider'))
  const motion=front?{motion:'slide',slide:1}:{}
  const outline=pts=>pts.map(([u,z])=>[x+u,z])
  section(key,front?'Sliding net rail · pressure wall':'Fixed net rail · bulkhead',0,2*Y,outline([
   [-.120,bottom],[.120,bottom],[.120,21.49],[.059,21.49],[.059,21.56],
   [.115,21.56],[.115,21.64],[-.115,21.64],[-.115,21.56],[-.059,21.56],
   [-.059,21.49],[-.120,21.49]]),{...aluminum,...motion,
    review:front?'Join the two ends to the upper faces of the bolted panel retainers. Check slide freedom under net tension.':'Join both ends to the upper guide extensions. Check spar deflection under net tension.'})
  // Undercut shoulders bear against the rail flange under load. Cord
  // access slots face away from the payload and are narrower than the
  // cord. The shoes slide onto the rail before the ends are joined.
  const radius=.094,throat=.050,start=Math.asin(throat/radius)
  const bore=Array.from({length:25},(_,i)=>{
   const a=start+(2*Math.PI-2*start)*i/24
   return [radius*Math.cos(a),DF.netZ+radius*Math.sin(a)]
  })
  const shoe=outline([
   [-.068,21.505],[-.17,21.505],[-.17,21.94],[-.125,21.99],
   [.125,21.99],[.17,21.94],[.17,DF.netZ+throat],...bore,
   [.17,DF.netZ-throat],[.17,21.505],[.068,21.505],[.068,21.56],
   [.124,21.56],[.124,21.65],[-.124,21.65],[-.124,21.56],[-.068,21.56]
  ].map(([u,z])=>[front?u:-u,z]))
  for(let j=0;j<8;j++){
   const lo=nodes[n+j][1],hi=nodes[n+j+1][1]
   const stations=hi-lo<1.5?[(lo+hi)/2]:[lo+.45,hi-.45]
   stations.forEach((y,k)=>section('net_anchor.'+key+'.'+j+'.'+k,
    'Captive net shoe · outward service slot',y,.5,shoe,{...motion,color:black,
     material:'Acetal',anchor:[n+j,n+j+1],review:'Trial fit a .100 in throat with the sheathed cord. Measure pullout load, rail fit, chafe and elastic return before release.'}))
  }
 }
}
