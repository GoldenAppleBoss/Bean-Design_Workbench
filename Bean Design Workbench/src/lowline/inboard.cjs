// All XZ stations below are in the deployed cheek plane, dimensions in inches.
// Use after rollers(). The 6 mm cheeks are the outer load-bearing walls.
// The hinge roots retain both stop flats, sleeves and the driven dowel pair.
'use strict'
module.exports=function inboard(m){
 const U=25.4, mm=n=>n*U, vec=a=>a.map(mm), plate=6/U,root=11.6275
 const near=12.525,far=near+plate,skin=11.7275,wall=1/16,lane=12.20
 const get=id=>{const b=m.parts.find(q=>q.id===id);if(!b)throw Error(id);return b}
 const remove=f=>{m.parts=m.parts.filter(p=>!f(p))}
 const push=p=>{m.parts.push(p);return p}
 const y=(p,v)=>{p.center[1]=mm(v);if(p.work_center)p.work_center[1]=mm(v);delete p.cg}
 const span=(p,side,a,b)=>{
  if(!(b>a))throw Error('Empty stack '+p.id)
  y(p,side*(a+b)/2)
  p.kg*=(b-a)*U/p.size[1]
  p.size[1]=mm(b-a)
 }
 const clone=(p,id,props={})=>push({...structuredClone(p),id,...props})
 const [x,z,A]=get('cheekL').pivot,angle=A*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const xy=p=>[p.work_center[0]/U-x,p.work_center[2]/U-z]
 const stations=['nose','bend','crest','kick','bridge']
 const belts=['i115','i133','i151','B-belt-1','K-belt-1']
 const byAxle=new Map()
 for(const id of belts){
  const b=get(id),side=Math.sign(b.center[1])
  y(b,side*lane)
  for(const end of [b.loop.first,b.loop.last]){
   const hub=get(end)
   y(hub,side*lane)
   byAxle.set(hub.axle+side,hub)
  }
 }
 for(const i of [-1,1])y(get('pivot-collar-R'+i),-lane-i*(.28125+.030))
 // A narrow fixed apron channel remains between the plates throughout
 // the fold. Its cover passes the spline coupling through a clearance bore.
 span(get('tie'),1,-8.56,12.44)
 for(const i of [-1,1])span(get('Shield-apron-lip'+i),1,11.974,12.45)
 const cover=get('Shield-apron-cover')
 span(cover,1,12.45,12.49)
 cover.holesY=[[-get('i097').loop.centers/(2*U),0,.6875]]
 const axes=[...stations,'K-stub']
 for(const axis of axes){
  const shaft=get(axis),jack=axis==='K-stub'
  span(shaft,1,jack?10.72:-12.85,12.85)
  for(const side of jack?[1]:[-1,1]){
   const bearing=get(jack?'K-seat':axis+'-B'+side),hub=byAxle.get(axis+side)
   y(bearing,side*(far-.0781))
   const limit=far-.0781-bearing.size[1]/(2*U)-.005
   const spacer=get(jack?'K-spacer':axis+'-spacer'+(side>0?'L':'R'))
   const start=side>0&&(jack||axis==='nose')?10.96:10.60
   const first=hub?lane-hub.size[1]/(2*U):limit
   if(jack){
    // Flanges face away from one another. The inboard bearing sits on
    // a separate aluminum load plate secured through two fitted standoffs.
    const inner=clone(bearing,'K-inner',{label:'Reverse shaft · inside flanged bearing',
       rotation:[[1,0,0],[0,0,-1],[0,1,0]]})
    y(inner,skin-.1875+.0781)
    const edge=inner.size[1]/(2*U)
    span(spacer,side,start,inner.center[1]/U-edge-.005)
    span(clone(spacer,'K-land',{label:'Reverse shaft · pulley seat',size:vec([.625,.1,.625])}),
        side,inner.center[1]/U+edge+.005,first)
   }else span(spacer,side,start,first)
   if(hub)span(clone(spacer,axis+'-land'+side,{label:axis+' · pulley to inner race',
      size:vec([.625,.1,.625])}),side,lane+hub.size[1]/(2*U),limit)
  }
 }
 // Existing interior spans stop at the new cheek faces. Replace the
 // projecting button heads with shallow #10-32 socket screws. Tap drill
 // diameter represents the thread root. The drive socket is simplified.
 for(const id of ['brace','Guard-tube'])span(get(id),1,-near,near)
 for(const b of m.parts.filter(b=>/^Guard-(?:tiePlug|lug)/.test(b.id)))
    y(b,Math.sign(b.center[1])*(near-.25))
 for(const b of m.parts.filter(b=>/^Guard-(?:tie)?bolt/i.test(b.id))){
   const side=Math.sign(b.center[1])
   delete b.rotation;delete b.vendor
   Object.assign(b,{material:'Steel',label:'#10-32 × 1/2 · thread root',bore:0,size:vec([.157,.5,.157])})
   span(b,side,far-.5,far)
   const cap=clone(b,b.id+'-head',{label:'#10-32 · shallow socket head',color:'#34404c',
     size:vec([.33,.085,.33]),hexBore:.09375})
   span(cap,side,far,far+.085)
 }
 // Remove the redundant external hardware and the two unused old eyelets.
 remove(p=>/^Guard-(?:tie)?washer/i.test(p.id)||['i171','i196'].includes(p.id))
 const gear=get('K-stub'),[gx,gz]=xy(gear)
 const k1=xy(get('Shield-kick-post0')),k2=[gx*2-k1[0],gz*2-k1[1]]
 const axisHoles=b=>b.holesY.filter(q=>Math.abs(q[2]-.875)<1e-7)
 for(const side of [-1,1]){
   const hand=side>0?'L':'R',arm=get('cheek'+hand)
   const layer=(id,label,web,holesY,a,b,mat='6061-T6')=>{
    const body=clone(arm,id,{label,material:mat,web,holesY,
     color:mat==='Polycarbonate'?'#7196af':'#b2bec8'})
    const extent=i=>Math.max(...web.map(p=>p[i]))-Math.min(...web.map(p=>p[i]))
    body.size=vec([extent(0),b-a,extent(1)])
    span(body,side,a,b)
    return body
   }
   const round=(id,label,u,v,d,a,b,props={})=>{
    const body=push({id,label,role:'intake',shape:'roller',kg:.003,material:'Steel',color:'#435260',
     size:vec([d,b-a,d]),pivot:arm.pivot,center:vec([x+u*c-v*s,side*(a+b)/2,z+u*s+v*c]),
     angles:arm.angles.slice(),work_center:vec([x+u,side*(a+b)/2,z+v]),work_angles:[0,0,0],bore:0,...props})
    return body
   }
   const original=arm.web,holes=arm.holesY
   const hinge=layer('Hinge-'+hand+'-root',hand+' pivot root · 6 mm',
    [...original.slice(0,6),[5.85,-.87],[5.85,1.35],...original.slice(-3)],
    holes.filter(q=>[.85,.125].includes(q[2])),root,root+plate,'7075-T6')
   const shieldWeb=[[5.87,-.87],...original.slice(6,original.length-15),
     [20.28,-3.755],[20.28,2.33],...original.slice(-10,-3),[5.87,1.35]]
   const shield=layer('Shield-'+hand+'-liner',hand+' inboard belt liner · 1/16 in',
    shieldWeb,[...axisHoles(arm).map(([u,v])=>[u,v,Math.hypot(u-gx,v-gz)<.01?.916:.73]),
    [...xy(get('brace')),.775]],skin,skin+wall,'Polycarbonate')
   // The right-hand feed belt runs low under the old plate between the
   // hinge and kicker. Carry the waterjet edge below its lower tangent.
   // Keep the original 2910 floor profile from the low boss to the nose.
   if(side<0){
    arm.web=[[-.86,-.54],[-.54,-.91],[11.895,-2.36],...original.slice(10,-2),[-.48,.84],[-.86,.53]]
    shield.web=[[5.87,-1.693],[11.895,-2.36],...shieldWeb.slice(5)]
   }
   if(side===1){
    const a=shield.web.indexOf(original[21]),b=shield.web.indexOf(original[34])
    shield.web.splice(a+1,b-a-1,[17.76,-3.58],[18.78,-3.37])
   }
   // Keep lightening windows away from the projected exterior of every
   // moving span. Only actual shaft and fastener holes may cross a path.
   const clear=([u,v,d])=>belts.every(id=>{
    const b=get(id)
    if(Math.sign(b.center[1])!==side)return true
    const [a,h]=xy(get(b.loop.first)),[e,f]=xy(get(b.loop.last)),du=e-a,dv=f-h
    const t=Math.max(0,Math.min(1,((u-a)*du+(v-h)*dv)/(du*du+dv*dv)))
    return Math.hypot(u-a-du*t,v-h-dv*t)>d/2+.88
   })
   arm.holesY=[[0,0,.71],...axisHoles(arm),...holes.filter(q=>q[2]===.201||q[2]>.875&&clear(q))]
   arm.label=hand+' outer bearing cheek · five common roller axes · 6 mm'
   y(arm,side*(near+plate/2))
   let mount
   if(side===1){
    const du=(k2[0]-gx)/1.1,dv=(k2[1]-gz)/1.1
    const web=[[-1.34,-.17],[-1.13,-.31],[-.24,-.61],[.24,-.61],[1.13,-.31],[1.34,-.17],
      [1.34,.17],[1.13,.31],[.24,.61],[-.24,.61],[-1.13,.31],[-1.34,.17]]
      .map(([a,b])=>[gx+a*du-b*dv,gz+a*dv+b*du])
    mount=layer('K-support','Reverse shaft · inboard aluminum bearing web',web,[[gx,gz,.875]],skin-.1875,skin)
   }
   const stand=(id,[u,v],inner,web)=>{
    const structural=inner===hinge,major=structural?.19:.164
    const tap=structural?.159:.136,through=major+.012
    // The root hardware enters from outside, the light cover hardware
    // from inside. This keeps the stop sleeve and stationary drive clear.
    const seat=structural?root+plate:skin+wall
    const face=structural?far:web?skin-.1875:skin
    const depth=structural?1.0625:web?1.125:1
    const dia=structural?.425:.332
    for(const item of [arm,inner])item.holesY=item.holesY.filter(([a,b,d])=>Math.hypot(a-u,b-v)>d/2+dia/2+.035)
    inner.holesY.push([u,v,structural?tap:through])
    arm.holesY.push([u,v,structural?through:tap])
    if(web)web.holesY.push([u,v,through])
    round(id+'-stand','Clamped standoff',u,v,dia,seat,near,{material:'6061-T6',bore:through,color:'#9ba9b4'})
    const lo=structural?face-depth:face,hi=lo+depth
    round(id+'-screw','Tie screw · thread root',u,v,tap-.001,lo,hi)
    const head=structural?face:face-.065
    round(id+'-head','Shallow socket head',u,v,structural?.339:.301,head,head+.065,{hexBore:.09375})
   }
   for(const [i,point] of [[1.78,.865],[3.63,1.02],[5.41,.88]].entries())
    stand('Hinge-'+hand+'-cross'+i,point,hinge)
   for(const item of m.parts.filter(p=>/^Shield-.*-post/.test(p.id)&&side*p.center[1]>0)){
    const uv=xy(item)
    const isJack=item.id==='Shield-kick-post0'
    stand((isJack?'K-':'')+item.id+'-inside',uv,uv[0]<5.85?hinge:shield,isJack?mount:null)
   }
   if(side===1)stand('K-boss',k2,shield,mount)
 }
 // Polycarbonate edge returns remain attached to each load plate. The
 // inboard liners lift off independently of the shaft register.
 for(const b of m.parts.filter(q=>/^Shield-(?!apron).*?-lip/.test(q.id)))
   span(b,Math.sign(b.center[1]),b.id.startsWith('Shield-nose')?11.91:skin+wall+.015,near)
 // The original 2910 relief cuts across the return strand on the
 // reverse drive. Keep its load-bearing profile and close the open chord
 // with a thin aluminum backer between the tangent lips and outer cheek.
 const upper=get('Shield-kick-lip1'),lower=get('Shield-kick-lip-1')
 const half=get('K-belt-1').loop.centers/(2*U)
 const strip=clone(upper,'Shield-kick-strip',{label:'Inner kick return backing · .032 in',
   material:'6061-T6',color:'#b5bfce',web:[...upper.web.slice(0,18),...lower.web.slice(1,17).reverse()],
   holesY:[-1,1].flatMap(i=>[[i*half,0,.715],[i*(half-1.1),0,.36]])})
 for(const p of [upper,lower])span(p,1,skin+wall+.015,near-.032)
 span(strip,1,near-.032,near)
 remove(p=>/^Shield-(?!apron).*?-(?:cover|post\d+|cap\d+|stem\d+)$/.test(p.id))
 m.intakeInterfaces.inboard={
   routes:[...belts,'i097'],outerBearingPlates:['cheekL','cheekR'],
   pivotRoots:['Hinge-L-root','Hinge-R-root'],jackshaft:['K-seat','K-inner','K-support'],
   note:'Endless drive spans between the bearing plates. Bonded edge returns and inside liners shield the moving belts. Apron has a stationary skin on each face. Check housing stiffness, hub retention, preload and tension on hardware.'
 }
}

// Reconstruct fitted belt endpoints and driving interfaces in mm before
// handing the register to either solver. Never award motor work across
// a missing shaft, displaced pulley, unsupported bearing or open route.
module.exports.verifyRoutes=function verifyRoutes(m){
 const assert=require('node:assert/strict')
 const by=new Map(m.parts.map(p=>[p.id,p]))
 const get=id=>{assert(by.has(id),'Unpowered intake, missing '+id);return by.get(id)}
 const U=25.4,rad=Math.PI/180
 const eq=(a,b,id,e=.02)=>assert(Math.abs(a-b)<=e,id+' registration error '+(a-b)+' mm')
 const overlap=(a,b)=>Math.min(a.center[1]+a.size[1]/2,b.center[1]+b.size[1]/2)-
    Math.max(a.center[1]-a.size[1]/2,b.center[1]-b.size[1]/2)
 const axis=(a,b)=>{for(const k of [0,2])eq(a.center[k],b.center[k],a.id+' / '+b.id)}
 const moving=get('cheekL').pivot
 const engage=(a,b)=>{axis(a,b);eq(overlap(a,b),a.size[1],a.id+' unsupported on '+b.id)}
 const hole=(plate,item,d)=>{
   const phi=plate.angles[1]*rad,c=Math.cos(phi),s=Math.sin(phi)
   assert(plate.holesY.some(([x,z,w])=>Math.abs(w-d)<1e-4&&
     Math.hypot(item.center[0]-plate.center[0]-U*(x*c+z*s),
     item.center[2]-plate.center[2]-U*(z*c-x*s))<.02),plate.id+' missing seat '+item.id)
 }
 const rows=[]
 for(const [id,a,b,axle,driven] of [
  ['i115','i113','i114','pivot-adapter-R','nose'],['i133','i131','i132','nose','bend'],
  ['i151','i149','i150','bend','crest'],['B-belt-1','B-P0','B-P1','crest','bridge'],
  ['K-belt-1','K-P0','K-P1','K-stub','kick'],['i097','i095','i096','pivot-adapter-L','tie']
 ]){
   const belt=get(id),P=get(a),Q=get(b),loop=belt.loop,apron=id==='i097'
   assert(belt.shape==='endless'&&loop?.first===a&&loop.last===b,id+' broken loop')
   assert.equal(loop.axis,'Y')
   if(!apron)assert.deepEqual(belt.pivot,moving)
   const phi=belt.angles[1]*rad,pitch=apron?2:5,l=loop.centers
   const radii=[P,Q].map((hub,i)=>{
     const shaft=get(i?driven:axle),r=(i-.5)*l
     engage(hub,shaft)
     if(!apron){
       assert.deepEqual(hub.pivot,moving)
       assert.equal(hub.vendor,'pulley18')
     }
     eq(hub.center[0],belt.center[0]+r*Math.cos(phi),id+' horizontal')
     eq(hub.center[2],belt.center[2]-r*Math.sin(phi),id+' vertical')
     eq(hub.center[1],belt.center[1],id+' lane')
     assert(Math.abs(hub.center[1]-belt.center[1])+loop.width/2<=(apron?hub.faceMM/2:5.14375))
     eq(loop.inside[i],apron?hub.contactRadiusMM:13.751883,id+' land')
     const radius=(apron?hub.teeth:18)*pitch/(2*Math.PI)
     eq(radius,loop.pitch[i],id+' pitch')
     return radius
   })
   const theta=Math.asin((radii[0]-radii[1])/l)
   const calc=2*l*Math.cos(theta)+radii[0]*(Math.PI+2*theta)+radii[1]*(Math.PI-2*theta)
   eq(calc,loop.length,id+' tangent length')
   eq(calc,loop.teeth*pitch,id+' nominal belt',.30)
   const side=Math.sign(P.center[1]),wall=get(side>0?'cheekL':'cheekR')
   const limit=side*wall.center[1]-wall.size[1]/2
   const margin=limit-Math.max(...[P,Q,belt].map(p=>side*p.center[1]+p.size[1]/2))
   assert(margin>.5,id+' outside supporting cheek')
   rows.push({id,centersMM:l,pitchLengthMM:calc,nominalMM:loop.teeth*pitch,
     pulleyMarginMM:margin,beltMarginMM:limit-side*belt.center[1]-loop.width/2})
 }
 for(const id of ['nose','bend','crest','kick','bridge','K-stub']){
   const shaft=get(id),jack=id==='K-stub'
   assert.equal(shaft.vendor,'hex')
   const ratio=jack||id==='kick'?-1:1
   for(const part of jack?[shaft]:[shaft,get(id+'-tread'),get(id+'-tube'),get(id+'-hubL'),get(id+'-hubR')]){
     axis(part,shaft)
     assert.equal(part.spinRatio,ratio,part.id+' reversed')
     assert.deepEqual(part.pivot,moving)
   }
   for(const side of [-1,1]){
    const bearing=get(jack?side===1?'K-seat':'K-inner':id+'-B'+side)
    const plate=get(jack&&side===-1?'K-support':side>0?'cheekL':'cheekR')
    engage(bearing,shaft)
    assert.equal(bearing.vendor,'bearing')
    assert.deepEqual(bearing.pivot,moving)
    hole(plate,bearing,.875)
    assert(overlap(bearing,plate)>(jack&&side===-1?4.7:5.5))
   }
 }
 for(const [i,shaft] of ['nose','K-stub'].entries()){
   const gear=get('K-reverse'+i)
   engage(gear,get(shaft))
   assert.equal(gear.teeth,40)
   assert.equal(gear.dp,20)
 }
 const u=get('K-reverse0'),v=get('K-reverse1')
 eq(Math.hypot(u.center[0]-v.center[0],u.center[2]-v.center[2]),U*(u.teeth+v.teeth)/(2*u.dp),'reverse mesh')
 eq(u.center[1],v.center[1],'reverse faces')
 for(const s of ['L','R']){
   const cheek=get('cheek'+s),root=get('Hinge-'+s+'-root')
   axis(get('pivot-adapter-'+s),get('pivot-guide-'+s))
   axis(get('pivot-guide-'+s),root)
   for(let j=0;j<3;j++){
    const key='Hinge-'+s+'-cross'+j
    const stud=get(key+'-screw'),post=get(key+'-stand')
    hole(root,stud,.159);hole(cheek,stud,.202)
    engage(post,stud)
    assert(overlap(root,stud)>3.5)
   }
   get('Shield-'+s+'-liner')
 }
 for(const id of ['pickup','fold','Shield-kick-strip','Shield-apron-cover','Shield-apron-back'])get(id)
 axis(get('pickup'),get('pivot-adapter-R'))
 return rows
}
