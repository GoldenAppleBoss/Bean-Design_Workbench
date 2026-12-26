import {webPlate} from './hardware.mjs'
import * as T from 'three'
// OPR25 A20, A60 and OPR26-B A10/A41. Lengths in metres.
// Bore spacing, cable anchors and installed poses are reconstruction estimates.
const alloy=0xb7c1c9,blue=0x145cb9,ink=0x1d232e,steel=0x646d79,signs=[-1,1],pi=Math.PI
const cache=new Map()
export function sheet(w,h,t,holes=[]){
 const key=JSON.stringify([w,h,t,holes])
 if(cache.has(key))return cache.get(key)
 const path=new T.Shape()
 path.moveTo(-w/2,-h/2);path.lineTo(w/2,-h/2);path.lineTo(w/2,h/2);path.lineTo(-w/2,h/2);path.closePath()
 for(const [x,y,r] of holes){
  const c=new T.Path();c.absarc(x,y,r,0,pi*2,true);path.holes.push(c)
 }
 const g=new T.ExtrudeGeometry(path,{depth:t,bevelEnabled:false,curveSegments:14}).translate(0,0,-t/2)
 g.userData={holes}
 cache.set(key,g)
 return g
}
export function lightningAux(root,updates,kit,tools){
 const {group,hub,motor,attach,truss}=tools,{post,roller}=kit.shapes
 const cradle=group(root,.093,0,.255)
 cradle.name='Coral cradle'
 for(const s of signs){
  attach(cradle,(put,bar)=>{
   for(let j=0;j<9;j++){
    const a=s*(j+.5)*pi/19
    put(0,.068*Math.sin(a),.018-.068*Math.cos(a),.107,.012,.006,ink,[a,0,0])
   }
   for(const x of [-.039,.039]){
    put(x,s*.075,.014,.023,.014,.023,steel)
    put(x,s*.066,.014,.011,.006,.011,0xe52927,0,roller)
    bar(x,s*.077,.003,x,s*.088,-.087,.008,ink)
   }
  }).name=s>0?'P200-R1 · Cradle and sensors':'P201-R1 · Cradle and sensors'
 }
 // The lightweight inspector uses the drawing frame. Present the A60
 // guides out of -Y, the same +Y side as the rotated match assembly.
 const frame=group(root,.094,-.195,.193),arm=group(frame),spool=group(frame,-.085,0,.065)
 frame.rotation.z=-pi/2
 frame.name='Climber winch';arm.name='Climber arm';spool.name='Winch drum'
 attach(frame,(put,bar)=>{
  for(const s of signs){
   truss(put,0,s*.041,0,-.085,.065,.064,.008,alloy,5)
   hub(put,0,s*.044,0,.027,s)
   hub(put,-.085,s*.044,.065,.033,s)
  }
  motor(put,-.061,0,.011,-1)
  put(-.085,.015,.103,.055,.01,.012,ink,[0,.29,0])
 }).name='P600-R2 · Winch plates and pawl'
 attach(spool,put=>{
  put(0,0,0,.01905,.066,.01905,steel,0,roller)
  for(let i=0;i<14;i++){
   let a=i*pi/7
   put(.031*Math.cos(a),.031,.031*Math.sin(a),.008,.008,.01,ink,[0,-a,0])
  }
  put(0,.031,0,.059,.006,.059,steel,0,roller)
  for(let i=0;i<13;i++)put(0,-.026+.0033*i,0,.025,.0032,.025,0x4776ab,0,roller)
 })
 attach(arm,(put,bar)=>{
  truss(put,0,0,0,.399,.01,.051,.038,alloy,11)
  truss(put,.346,0,.01,.482,-.05,.041,.023,steel,5)
  put(.491,0,-.051,.08,.027,.039,ink,[0,.26,0])
  for(const s of signs){
   let a=.29+.102*(s+1)/2
   bar(a,0,0,a+.021,0,-.111,.024,alloy)
   bar(a+.021,0,-.111,a+.01,0,-.181,.024,ink)
   bar(a+.01,0,-.181,a-.016,0,-.208,.017,ink)
   for(const u of [-.016,.016])put(a+u,0,0,.009,.057,.009,steel,0,roller)
  }
  truss(put,.108,0,0,.063,-.073,.024,.018,alloy,2)
  hub(put,.063,.006,-.073,.015,1)
 }).name='P604-R2 · Cage arm and guides'
 const cord=attach(frame,put=>put(0,0,.5,.003175,.003175,1,0x2d78e5,0,post))
 cord.name='Winch line'
 updates.push(q=>{
  const a=(q.inspector?.climber??(96-64*(q.hang?.reach||0)+48*(q.hang?.up||0)/.24))*pi/180
  arm.rotation.y=-a
  const eye=new T.Vector3(.063,0,-.073).applyAxisAngle(new T.Vector3(0,1,0),-a)
  const vector=eye.clone().sub(spool.position),length=vector.length()
  cord.position.copy(spool.position);cord.scale.z=length
  cord.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),vector.clone().normalize())
  spool.rotation.y=-length/.009525
  root.userData.line=[length,eye.cross(vector.normalize()).length()]
 })
}
export function feed26(root,updates,kit,tools,x,cy){
 const {group,attach,hub,motor}=tools,{shaft,shapes}=kit
 const bed=group(root);bed.name='Silicone conveyor'
 for(let i=0;i<11;i++){
  const short=i<5,u=.302-.042*i,y=short?(i<3?.113:.072):0
  const drum=shaft(bed,updates,u,y,.19+u*.067,.01905,short?(i<3?.378:.46):.61,'feed',0x292d32)
  drum.name=(short?(i<3?'P408':'P409'):'P402')+' · Silicone roller'
 }
 attach(bed,(put,bar)=>{
  for(const s of signs){
   put(.074,.314*s,.193,.518,.008,.063,alloy,[0,-.061,0])
   for(let j=0;j<11;j++){
    let u=.302-.042*j
    if(s===-1&&j>=6)continue
    hub(put,u,.318*s,.19+u*.067,.017,s)
   }
   for(let j=0;j<10;j++){
    let a=(j+.5)*pi/20
    put(x-.094*Math.sin(a),cy+s*.083,.39-.12*Math.cos(a),.021,.013,.013,steel,[0,a,0])
   }
   put(x,cy+s*.086,.345,.145,.005,.118,0x909aa7)
   bar(x-.09,cy+s*.083,.362,x-.196,s*.277,.21,.016,alloy)
  }
  for(let j=0;j<2;j++){
   const y=cy+.016+.113*j
   put(.057,y,.226,.35,.032,.009,ink)
   for(let k=0;k<20;k++)put(-.108+.0174*k,y,.232,.003,.032,.003,steel)
  }
  bar(-.237,.287,.246,-.105,cy+.102,.278,.018,alloy)
  bar(-.207,.312,.238,-.018,cy+.155,.246,.009,steel)
  motor(put,-.245,.11,.241,1)
 })
 const kick=group(bed,-.122,cy+.109,.29)
 kick.name='P159-R1 · Vertical kicker'
 attach(kick,put=>{
  put(0,0,0,.0127,.0127,.19,steel,0,shapes.post)
  for(const h of [-.034,.034]){
   put(0,0,h,.064,.064,.032,blue,0,shapes.post)
   put(.03,0,h,.006,.005,.032,ink)
  }
 })
 updates.push(q=>kick.rotation.z=-q.belt)
 for(const s of signs)shaft(bed,updates,x-.072,cy+s*.047,.353,.0254,.03,'feed',ink)
}
function gearRing(){
 if(!cache.has('gear')){
  const s=new T.Shape(),h=new T.Path()
  s.absarc(0,0,.125,0,2*pi);h.absarc(0,0,.108,0,2*pi,true);s.holes.push(h)
  const g=new T.ExtrudeGeometry(s,{depth:.00635,bevelEnabled:false,curveSegments:48}).translate(0,0,-.003175)
  g.userData.holes=[[0,0,.108]];g.userData.profile=true;cache.set('gear',g)
 }
 return cache.get('gear')
}
export function opRace(root,head,hood,slide,updates,kit,tools,x,y,z,level){
 const {attach,group}=tools,{shapes}=kit
 const ring=group(root,x,y,level);ring.name='Turntable'
 attach(ring,put=>{
  const h=[[0,0,.1016]]
  for(let n=0;n<16;n++)h.push([.118*Math.cos(n*pi/8),.118*Math.sin(n*pi/8),.0034])
  put(0,0,-.01,1,1,1,alloy,0,sheet(.258,.258,.00635,h),'P150')
  for(let n=0;n<16;n++)put(.118*Math.cos(n*pi/8),.118*Math.sin(n*pi/8),-.005,.009,.005+.004,.005,steel,0,shapes.post)
 })
 attach(head,put=>{
  put(0,0,level-z+.007,1,1,1,steel,0,gearRing(),'P106')
  for(let i=0;i<100;i++){
   const a=i*pi/50
   put(.127*Math.cos(a),.127*Math.sin(a),level-z+.007,.006,.004,.00635,alloy,a)
  }
  for(const s of signs){
   const holes=[[-.054,0,.013],[0,0,.017],[.045,.003,.01],[-.03,.022,.003],[.043,-.023,.003]]
   put(-.016,s*.104,-.021,1,1,1,ink,[pi/2,0,0],sheet(.164,.076,.003175,holes),'P105-R1')
  }
 })
 attach(hood,put=>{
  for(let i=0;i<24;i++){
   const a=-.84+i*2*pi/155
   put(.147*Math.cos(a),-.111,.147*Math.sin(a),.009,.007,.004,ink,[0,-a,0],undefined,'P110-R1')
  }
 })
 for(const s of signs){
  const rack=group(slide,0,s*.305,.208);rack.name='Intake rack'
  attach(rack,put=>{
   put(.414,0,0,.376,.012,.009,alloy)
   for(let j=0;j<37;j++)put(.233+.00997*j,0,-.007,.0048,.012,.007,steel)
  })
  const pin=group(root,.287,s*.305,.179)
  pin.name='Extension pinion'
  attach(pin,put=>{
   put(0,0,0,.034,.016,.034,steel,0,shapes.roller,'P551')
   for(let j=0;j<12;j++)put(.019*Math.sin(j*pi/6),0,.019*Math.cos(j*pi/6),.005,.015,.006,alloy,[0,j*pi/6,0])
  })
  updates.push(q=>pin.rotation.y=slide.position.x/.01905)
 }
}

// Profile tracing uses the dimensioned extents of OPR25 sheets 146,
// 157, 195 and OPR26-B sheets 111–112. Small cutouts are approximate.
function profile(coords,holes,windows,depth){
 const poly=pts=>pts.map(([x,y])=>new T.Vector2(x,y))
 const s=new T.Shape(poly(coords))
 for(const window of windows)s.holes.push(new T.Path(poly(window)))
 for(const [x,y,r] of holes){
  const circle=new T.Path();circle.absarc(x,y,r,0,2*pi,true);s.holes.push(circle)
 }
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:10}).translate(0,0,-depth/2)
 g.userData={holes,profile:true}
 return g
}
function rect(x,y){return [[-x,-y],[x,-y],[x,y],[-x,y]]}
export function spars(put,x,y,z,moving){
 const key=moving?'P312':'P301'
 if(!cache.has(key)){
  const L=(moving?36.63:38)*.0254,w=.0508,d=moving?.0254:.0508,t=.003175,parts=[]
  for(let side=0;side<2;side++){
   const H=side?d:w,windows=[],holes=[],step=(L-.21)/34
   if(!moving||side===0)for(let j=-17;j<=17;j++){
    const mid=j*step,f=j%2?1:-1,a=.016*f
    if(!moving&&Math.abs(j)<2){if(!j)holes.push([0,0,.0145]);continue}
    windows.push([[mid-.0168,-a],[mid+.0168,-a],[mid,a]])
   }
   for(const k of signs)for(let j=0;j<5;j++){
    const u=k*(L*.5-.013-.017*j)
    holes.push([u,.006,.0026],[u,-.006,.0026])
   }
   const g=profile(rect(L*.5,H*.5-(side?t:0)),holes,windows,t)
   for(const k of signs)parts.push(side?g.clone().rotateY(-pi/2).translate(k*(w-t)/2,0,0):g.clone().rotateZ(pi/2).rotateX(pi/2).translate(0,k*(d-t)/2,0))
  }
  const a=parts.flatMap(g=>[...g.attributes.position.array])
  const body=new T.BufferGeometry()
  body.setAttribute('position',new T.Float32BufferAttribute(a,3))
  body.userData.profile=true;cache.set(key,body)
 }
 put(x,y,z,1,1,1,alloy,0,cache.get(key),key)
}
export function crossPlate(put){
 if(!cache.has('P350-R1')){
  const pts=[[0,-.2159],[.105,-.2159],[.15,-.134],[.15,.134],[.105,.2159],[0,.2159],[0,.19],[.081,.19],[.103,.132],[.103,-.132],[.081,-.19],[0,-.19]]
  const windows=[],holes=[]
  for(let j=0;j<9;j++){
   const y=(j-4)*.027,x=j%2?.109:.144
   windows.push([[x,y-.02],[x,y+.02],[.253-x,y]])
  }
  for(const s of signs)for(let i=0;i<4;i++)holes.push([.013+.017*i,.203*s,.0035])
  cache.set('P350-R1',profile(pts,holes,windows,.009525))
 }
 put(-.12,0,1.121,1,1,1,alloy,0,cache.get('P350-R1'),'P350-R1')
}
export function slideWeb(put,y,side){
 const key=side?'P511':'P512'
 if(!cache.has(key)){
  const L=side?.57371:.57386
  const pts=side?[[0,0],[.53,0],[L,.076],[.525,.2277],[.495,.2277],[.44,.185],[.389,.178],[.383,.147],[.457,.078],[.44,.047],[.016,.047]]:[[0,0],[.552,0],[L,.071],[.538,.1356],[.443,.1356],[.465,.063],[.013,.063]]
  const holes=[[.505,.078,.01905],[.481,.095,.003],[.531,.07,.003],[.518,.046,.003],[.455,.119,.0035],[.014,.025,.003]]
  if(side)holes.push([.503,.204,.004],[.416,.159,.004])
  const windows=side?[[[.464,.13],[.50,.193],[.529,.129]]]:[]
  cache.set(key,profile(pts,holes,windows,.005994).rotateX(pi/2))
 }
 put(.095,y,.205,1,1,1,0x96b9ca,0,cache.get(key),key)
}

// Lightning's fork is a pair of waterjet plates around a common belt drive.
// The open U faces the scoring end. Keep all four treads on the two shafts.
export function lightningFork(hand,updates,kit,tools){
 const {post,roller}=kit.shapes,{attach,hub}=tools
 const cobalt=0x123fc4
 const ring=r=>Array.from({length:48},(_,i)=>[r*Math.cos(i*pi/24),r*Math.sin(i*pi/24)])
 if(!cache.has('op-spoke')){
  const windows=[]
  for(let i=0;i<10;i++){
   const a=i*pi/5,pt=(r,d)=>[r*Math.cos(a+d),r*Math.sin(a+d)]
   windows.push([pt(.012,-.18),pt(.032,-.258),pt(.032,0),pt(.032,.258),pt(.012,.18)])
  }
  cache.set('op-spoke',profile(ring(.0381),[[0,0,.0064]],windows,.0254))
  const outline=[[-.118,-.068],[-.046,-.068],[.019,-.111],[.069,-.111],[.081,-.102],[.081,-.081],[.061,-.069],[.011,-.061],[-.023,-.037],[-.031,0],[-.023,.037],[.011,.061],[.061,.069],[.081,.081],[.081,.102],[.069,.111],[.019,.111],[-.046,.068],[-.118,.068]]
  const holes=[[-.094,0,.012],[-.052,0,.009]],cuts=[]
  for(const k of signs){
   holes.push([.058,k*.092,.007],[-.099,.054*k,.004],[-.045,k*.054,.003],[-.017,k*.062,.003])
   cuts.push(...[[[-.108,.021],[-.078,.019],[-.081,.056]],[[-.07,.017],[-.051,.047],[-.071,.056]],[[-.061,.015],[-.037,.011],[-.042,.048]],[[-.029,.051],[.009,.074],[.032,.101]],[[.019,.075],[.04,.079],[.036,.096]]].map(t=>t.map(([x,y])=>[x,y*k])))
  }
  cache.set('op-fork',profile(outline,holes,cuts,.0048))
 }
 attach(hand,(put,bar)=>{
  for(const s of signs){
   put(0,0,.022*s,1,1,1,alloy,0,cache.get('op-fork'),null,'Pocketed fork plate')
   const y=.092*s
   put(.058,y,0,.0127,.0127,.13,steel,0,post,'P341')
   put(.058,y,0,.043,.043,.019,ink,0,post)
   put(-.053,.044*s,0,.031,.031,.039,ink,0,post)
   for(const k of signs){
    bar(-.053,.044*s+.015*k,0,.058,y+.016*k,0,.005,ink)
    put(.058,y,.029*k,.025,.025,.008,steel,0,post)
    put(.058,y,.064*k,.015,.015,.004,alloy,0,post)
    put(-.099,.054*s,.024*k,.010,.010,.005,steel,0,post)
   }
   hub(put,-.098,.068*s,0,.023,s)
  }
  put(-.098,0,0,.018,.161,.018,alloy,0,roller)
  put(-.054,0,-.059,.052,.052,.068,ink,0,post)
  put(-.054,0,-.027,.057,.057,.01,steel,0,post)
 })
 for(const s of signs){
  const spin=attach(hand,put=>{
   for(const h of signs){
    put(0,0,.049*h,1,1,1,cobalt,0,cache.get('op-spoke'),null,'AndyMark 50A grip')
    put(0,0,.049*h,.019,.019,.027,steel,0,post)
   }
  })
  spin.name='grip';spin.position.set(.058,.092*s,0)
  updates.push(q=>spin.rotation.z=s*(q.rotor+q.belt))
 }
}

export function lightningDress(root,kit,tools){
 const {attach}=tools,{post,roller}=kit.shapes
 const blueSkin=0xb6d5e7
 attach(root,(put,bar)=>{
  for(const k of signs){
   const y=.177*k
   // Bent three-sided corner skins with an inboard return.
   const panel=(x1,y1,x2,y2)=>put((x1+x2)/2,(y1+y2)*k/2,.213,Math.hypot(x2-x1,y2-y1),.003,.137,blueSkin,k*Math.atan2(y2-y1,x2-x1))
   const face=[[-.399,.129],[-.399,.262],[-.311,.351],[-.085,.351],[-.085,.247],[-.23,.129]]
   const inset=[[-.35,.129],[-.35,.228],[-.311,.351],[-.085,.351],[-.085,.247],[-.23,.129]]
   for(let i=0;i<3;i++){
    const tri=new T.BufferGeometry(),xyz=[]
    for(const [row,j,h] of [[face,i,.145],[face,i+1,.145],[inset,i,.282],[inset,i,.282],[face,i+1,.145],[inset,i+1,.282]]){
     xyz.push(row[j][0],row[j][1]*k,h)
    }
    tri.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    put(0,0,0,1,1,1,blueSkin,0,tri,null,'Folded corner guard')
   }
   panel(-.085,.351,-.085,.267)
   const top=inset
   put(0,0,.282,1,1,1,blueSkin,0,profile(top.map(([x,v])=>[x,v*k]),[],[],.002))
   bar(-.327,.226*k,.261,-.092,y,.638,.024,alloy)
   bar(-.087,y,.632,-.019,.26*k,.204,.023,alloy)
   bar(-.019,.26*k,.204,.108,.26*k,.194,.022,alloy)
   put(-.079,y,.623,.046,.043,.046,steel,0,roller)
   put(-.079,y,.623,.029,.051,.029,alloy,0,roller)
   bar(-.346,.226*k,.265,-.11,y,.638,.008,steel)
   for(let j=0;j<18;j++)put(-.336+.013*j,(.225-.0027*j)*k,.283+.0207*j,.007,.009,.009,0xf5ecba,[0,-1,0])
   for(const z of [.164,.22,.968,1.048,1.079]){
    put(-.092,.202*k,z,.01,.008,.01,steel,0,roller)
    put(-.118,.177*k,z,.006,.008,.008,ink,0,kit.shapes.wheel)
   }
   for(let i=0;i<4;i++)put(-.095,.212*k,1.057+.012*i,.021,.008,.007,steel)
  }
  for(const s of signs){
   put(-.068,.177*s,1.101,.104,.05,.026,alloy)
   put(-.057,.179*s,1.096,.024,.058,.024,steel,0,roller)
   put(-.057,.179*s,1.096,.011,.064,.011,ink,0,roller)
   for(let i=0;i<4;i++)put(-.104+.014*i,s*.205,1.101,.006,.008,.006,ink,0,roller)
  }
  put(-.094,0,1.097,.385,.043,.049,alloy,[pi/2,0,pi/2],webPlate(11))
  for(let i=-7;i<=7;i++)put(-.117,i*.023,1.094,.005,.008,.008,ink,0,kit.shapes.wheel)
  // RSL and stepped bezel on the outboard mast tab.
  const x=-.089,y=-.222
  put(x,y,.74,.051,.059,.018,ink)
  for(const [z,r,h,c] of [[.76,.026,.038,ink],[.784,.027,.012,steel],[.799,.026,.018,0xff8900],[.813,.022,.01,0xffa511],[.822,.014,.008,0xff8a00]])
   put(x,y,z,2*r,2*r,h,c,0,post)
 }).name='Lightning shields and status light'
}
