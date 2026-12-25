// Mechanism detail in SI units. The shot solver and the CAD review consume
// the same absolute joint angles. No clocks or per-frame state here.
import * as T from 'three'
import {interviews} from './interviews.mjs'
const yt=id=>'https://www.youtube.com/watch?v='+id
export const fuelProof={
 citrus26:[interviews.citrus26.source,'Limestone’s team specification gives five 1-inch tubes, three 2-inch flex shafts, two reductions and a three-roller linked hood. Floor spacing is fitted to the team mesh.'],
 windup26:[interviews.windup26.btb,'Single-drum rebuild with paired racks. The slide drive and cable bend are reconstructed. Earlier twin-stream footage represents a different revision.'],
 ripcurrent:[yt('XM68R1XuE1E'),'The championship CAD photos show a triangulated turret support and paired corner agitators. Their phasing and speeds are estimates.'],
 poofs26:[yt('GBFg7AJoOjI'),'Team 254 links Overload in Action. The tipping belt floor and linear collector follow its specifications. Belt wrap and linkage travel are estimated.'],
 reblitz:[interviews.reblitz.extra,'Single-pivot championship rebuild from the release and binder. The March BLITZ reveal shows dual intakes. It does not establish the rebuild’s chain or hood timing.'],
 omega26:[interviews.omega26.source,'The rebuild uses three compliant shafts between five tubes and three feeders. Reinforcement and color follow the binder. Plate flex is omitted.'],
 downpour:[interviews.downpour.btb,'The DCMP configuration has a removable floor, adjustable hood and folding twin hooks. Pinion centers, speed ratios and the hook arc are estimated.'],
 bear26:[interviews.bear26.btb,'Mk.II uses the late sliding intake and a curved passive hood. The feeder curvature and linkage spacing are fitted.'],
 cyclone:[interviews.cyclone.extra,'The 22-inch cavity, central hook and separate wheel drive follow the team technical book. The turret support is offset. The inlet remains centered.'],
 darwin:[interviews.darwin.btb,'The published mesh supplies the slam and hood joint centers. Bearing stacks and belt routing are approximated at those centers.'],
 remy:[yt('bnleepQkR7s'),'Orlando Qualification 76, blue alliance. MECO simulation export with independent rack, back rollers and hood. Rack teeth and support details are estimates.'],
 note:[interviews.note.source,'MECO practice export. The intake rotates about the jackshaft. The belt, thrust faces and trim are reconstructed.'],
 kit26:[yt('nTmZXOgHntM'),'The FIRST reveal identifies the baseline KitBot. This Playground adaptation has an extra pivot collector. Transfer and shooter detail are estimates.'],
 shooter:[null,'Practice design. A narrow feeder drives the turret inlet. No competition counterpart.'],
 runner:[null,'Practice design. A wide powered transfer feeds the fixed launcher. No competition counterpart.'],
 tower:[null,'Practice design. A short transfer leaves the overhead space for climbing. No competition counterpart.']
}
const black=0x14161b,soft=0x282b31,silver=0xbac2c8,grey=0x57616c,blue=0x18539e,gold=0xebbc36,teal=0x07888c,pink=0x943555
const S=[-1,1],{sin,cos,PI,hypot,atan2}=Math
// Components from the team simulation exports are triangle soups. Recover
// contiguous same-material islands in inspection only. Keep every indexed
// face exactly once, including the holes left by split polycarbonate.
function splitImport(o){
 const g=o.geometry,xyz=g.attributes.position.array,rgb=g.attributes.color?.array
 if(!rgb||o.userData.records?.length||g.attributes.position.count<9)return
 const idx=g.index?.array,n=(idx?.length??xyz.length/3)/3
 const seen=new Map(),part=new Int32Array(n),find=i=>{while(i!==part[i])i=part[i]=part[part[i]];return i}
 const coord=(i,k)=>Math.round(1000*xyz[i+k])+1024
 for(let i=0;i<n;i++){
  part[i]=i
  for(let j=i*3;j<i*3+3;j++){
   const k=(idx?idx[j]:j)*3
   const key=coord(k,0)+2048*(coord(k,1)+2048*coord(k,2))
   const l=seen.get(key)
   if(l===undefined){seen.set(key,i);continue}
   const a=(idx?idx[3*l]:3*l)*3
   if(rgb[k]===rgb[a]&&rgb[k+1]===rgb[a+1]&&rgb[k+2]===rgb[a+2])part[find(i)]=find(l)
  }
 }
 const islands=new Map()
 for(let i=0;i<n;i++){
  const k=find(i)
  if(!islands.has(k))islands.set(k,[])
  islands.get(k).push(i)
 }
 // Combine tiny disconnected scan fragments to avoid hundreds of specks.
 const groups=[],small=[]
 for(const row of islands.values())if(row.length<10)small.push(...row);else groups.push(row)
 if(small.length)groups.push(small)
 if(!groups.length)return
 const a=new Float32Array(9*n),c=new Float32Array(9*n),records=[]
 let at=0
 for(const row of groups){
  records.push({start:at,label:(o.name||'Imported surface')+' · '+(row===small?'small faces':'mesh '+(records.length+1))})
  for(const i of row)for(let j=i*3;j<i*3+3;j++){
   const k=(idx?idx[j]:j)*3
   for(let l=k;l<k+3;l++){a[at]=xyz[l];c[at++]=rgb[l]}
  }
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.BufferAttribute(a,3))
 out.setAttribute('color',new T.BufferAttribute(c,3))
 o.geometry=out;o.userData.records=records
}
export function fuelDetail(root,b,updates,{chassis,shapes}){
 const id=b.m.id
 if(!fuelProof[id])return
 const base=root.children[0],t=b.teamFuel,rig=t?.assembly
 const group=(parent,name,x=0,y=0,z=0)=>{
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 const attach=(parent,name,fn,opacity=1)=>{
  const o=chassis(fn);o.name=name;parent.add(o)
  if(opacity<1){o.material=o.material.clone();Object.assign(o.material,{transparent:true,opacity,depthWrite:false})}
  return o
 }
 const disk=(p,x,y,z,r,w,c)=>p(x,y,z,r*2,w,r*2,c,0,shapes.roller)
 const plate=(p,y,outline,holes,c,thick=.004)=>{
  const v=points=>points.map(([x,z])=>new T.Vector2(x,z))
  const shape=new T.Shape(v(outline))
  for(const hole of holes)shape.holes.push(new T.Path(v(hole)))
  const geo=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false}).translate(0,0,-thick/2).rotateX(PI/2)
  p(0,y,0,1,1,1,c,0,geo)
 }
 // Place both belt runs on the tangents, not through the pulleys. The
 // inspector receives a trace on each opposing span for low speed review.
 function transmission(parent,name,driven,centers,y,r,c=grey,factor=1,sides=S){
  const carrier=group(parent,name)
  const joints=centers.map(([x,z])=>{
   const hub=attach(carrier,name+' · sheave',p=>{
    for(const s of sides){
     disk(p,0,s*y,0,r,.009,black)
     disk(p,0,s*(y+.005),0,r+.001,.002,c)
     disk(p,0,s*(y+.007),0,r*.415,.003,soft)
     disk(p,0,s*(y+.01),0,r*.246,.004,silver)
     for(let j=0;j<5;j++){
      const a=2*j*PI/5
      disk(p,r*.7*cos(a),s*(y+.006),r*.7*sin(a),r*.132,.003,j===0?silver:black)
     }
    }
   })
   hub.position.set(x,0,z)
   return hub
  })
  attach(carrier,name+' · transmission',(p,bar)=>{
   for(let i=1;i<centers.length;i++){
    const [x,z]=centers[i-1],[u,v]=centers[i],a=atan2(v-z,u-x)
    for(const k of S)for(const s of sides){
     const dx=-k*r*sin(a),dz=k*r*cos(a)
     bar(x+dx,s*y,z+dz,u+dx,s*y,v+dz,.0037,black,{belt:k*Math.sign(factor),r:r*Math.abs(factor)})
    }
   }
  })
  updates.push(q=>{for(const j of joints)j.rotation.y=(q[driven]||0)*factor})
 }
 function roll(parent,name,x,z,r,w,signal,factor,c,n=1){
  const o=attach(parent,name,p=>{
   disk(p,0,0,0,.00794,w+.014,silver)
   for(let j=0;j<n;j++){
    const y=w*((j+.5)/n-.5),len=n===1?w:w*.62/n
    disk(p,0,y,0,r,len,c)
    p(0,y,r,.0025,len,.0016,n===1?grey:soft)
    if(n>1)for(const k of S)disk(p,0,y+k*len/2,0,.009,.002,grey)
   }
  })
  o.position.set(x,0,z);updates.push(q=>o.rotation.y=(q[signal]||0)*factor)
 }
 const find=name=>root.getObjectByName(name)
 const near=(x,z)=>base.children.find(g=>g.isGroup&&Math.abs(g.position.x-x)<.0001&&Math.abs(g.position.z-z)<.0001)
 if(['citrus26','remy','darwin','note','kit26'].includes(id)){
  const names={
   citrus26:['Limestone fixed frame','Intake pivot','Hood jackshaft'],
   remy:['Remy fixed frame','Drum','Encoder hood','Climber hooks','Inclined intake rack','Transfer carriage','Hopper slides'],
   darwin:['Darwin fixed frame','Hood pivot','Slam pivot','Hopper carriage','Upper hopper'],
   note:['Practice chassis','Intake jackshaft']
  }[id]
  if(names)base.children.filter(v=>v.isGroup).forEach((v,i)=>{if(!v.name)v.name=names[i]||'Structure'})
  else base.name='KitBot structure'
  if(chassis.inspect)base.traverse(o=>{if(o.isMesh)splitImport(o)})
 }
 if(id==='citrus26'){
  const pivot=near(.309,.169),hood=near(-.286,.509)
  // The lower hood shaft was exported in the fixed pack. Parent its
  // original surfaces to the jackshaft, removing the duplicate proxy.
  const lower=base.children[0].children.find(v=>v.name==='upper'&&v.position.z===.455)
  if(lower){
   const proxy=hood.children.find(v=>v.name==='upper')
   if(proxy)hood.remove(proxy)
   hood.attach(lower)
  }
  transmission(pivot,'Intake kicker','roller',[[0,0],[.181,.013],[.242,-.008],[.30,-.047]],.346,.013,grey,1.5)
  transmission(hood,'Hood roller drive','rotor',[[.185,.032],[.187,-.015],[.2,-.054]],.34,.013,grey,1.13)
  const pan=group(base,'Dual reduction roller floor')
  // The coarse export bakes floor axles into the belly pan. Inscribe
  // moving contact sleeves above the stationary frame.
  const shafts=[[-.104,.15],[-.067,.148],[-.019,.151],[.044,.166],[.107,.18],[.16,.203],[.212,.21],[.264,.217]]
  shafts.forEach(([x,z],i)=>{
   const flex=i>=2&&i<=4
   roll(pan,flex?'Flex wheel shaft':'Silicone tube',x,z,flex?.0254:.0127,.55,'belt',flex?-1:-2,flex?black:soft,flex?12:1)
  })
  attach(pan,'Service hinge and lock pin',(p,bar)=>{
   for(const s of S){
    const y=.284*s
    bar(-.119,y,.125,.283,y,.196,.017,grey)
    for(const [x,z] of shafts)disk(p,x,y,z,.009,.01,silver)
    disk(p,-.114,y,.12,.012,.023,black)
   }
  })
 }else if(id==='darwin'){
  const slam=near(.317,.186),hood=near(-.264,.486)
  transmission(slam,'Slam pickup','roller',[[0,0],[-.152,.245]],.334,.019,blue)
  transmission(hood,'Hood drive','rotor',[[0,0],[.20,.035]],.338,.02,gold,1.13)
  attach(find('Hopper carriage'),'Cam track and front rim',(p,bar)=>{
   p(.347,0,.51,.012,.694,.013,blue)
   for(const s of S){
    bar(.345,s*.34,.238,.345,s*.34,.51,.013,soft)
    bar(.084,s*.344,.225,.345,s*.344,.225,.012,blue)
    for(let j=0;j<3;j++)disk(p,.341,s*.348,.262+j*.114,.0058,.009,silver)
   }
  })
 }else if(id==='remy'){
  const hood=near(-.10331,.423),car=find('Inclined intake rack')
  transmission(hood,'Hood backspin','rotor',[[-.204,.024],[-.204,-.021]],.318,.015,blue,1.13)
  attach(car,'Intake rack and keeper',(p,bar)=>{
   for(const s of S){
    const y=.347*s
    bar(-.189,y,.269,.316,y,.203,.015,grey)
    for(let i=0;i<29;i++)p(-.163+.016*i,y,.255-.0021*i,.008,.014,.01,black,[0,.131,0])
    disk(p,.315,y,.203,.018,.01,blue)
    bar(.315,y,.203,.315,y,.49,.013,soft)
   }
  })
  attach(find('Hopper slides'),'Slide guides',(p,bar)=>{
   for(const s of S){
    bar(-.266,s*.348,.54,.314,s*.348,.54,.013,blue)
    for(const z of [.334,.48])bar(-.222,s*.35,z,.224,s*.35,z,.009,grey)
   }
  })
 }else if(id==='note'){
  const pivot=find('Intake jackshaft')
  transmission(pivot,'Intake jackshaft drive','roller',[[0,0],[.30048,-.21217]],.169,.019,soft)
  transmission(base,'Shooter drive','rotor',[[-.089,.465],[.027,.293]],.15,.022,grey,-1)
  attach(base,'Hood stays and discharge edge',(p,bar)=>{
   for(const s of S){
    bar(-.089,.142*s,.465,.097,.142*s,.355,.013,0x92549d)
    disk(p,.097,.152*s,.355,.016,.012,silver)
   }
  })
 }else if(id==='kit26'){
  transmission(root,'Shooter belt','rotor',[[.216,.189],[.133,.427]],.29,.021,grey,-1)
  attach(root,'Fixed hood guide ribs',(p,bar)=>{
   for(const s of S){
    const y=s*.214
    const leg=[[.29,.168],[.314,.336],[.319,.473]]
    for(let i=1;i<leg.length;i++)bar(leg[i-1][0],y,leg[i-1][1],leg[i][0],y,leg[i][1],.014,grey)
    for(const [x,z] of leg)disk(p,x,y,z,.012,.015,black)
   }
  })
 }else if(id==='shooter'||id==='runner'||id==='tower'){
  const turret=id==='shooter',wide=id==='runner',w=turret?.169:wide?.465:.318
  const neck=group(base,'Magazine and delivery')
  roll(neck,'Transfer roller',-.099,.25,.024,w,'belt',-1.5,soft,wide?8:3)
  attach(neck,'Hopper throat guides',(p,bar)=>{
   for(const s of S){
    const y=s*(w/2+.01)
    bar(.219,s*.304,.219,-.094,y,.221,.016,silver)
    bar(-.094,y,.221,-.153,y,.313,.016,grey)
    disk(p,-.099,y,.25,.014,.012,black)
   }
   if(turret)for(let i=0;i<20;i++)p(-.21+.145*cos(i*PI/10),.145*sin(i*PI/10),.311,.009,.009,.008,grey,0,shapes.post)
  })
  if(turret)transmission(find('Turret'),'Turret flywheel','rotor',[[.127,.073],[.01,-.054]],.136,.019,grey)
  else transmission(neck,'Feeder','belt',[[-.066,.165],[-.099,.25]],w*.5+.024,.015,grey,-1.5)
 }
 if(!rig)return
 const x=t.x,z=rig.height,nose=rig.nose
 const head=find('Turret')||find('Drum'),hood=find('Hood')||find('Floating hood')||find('Hood sector')
 if(id==='ripcurrent'){
  // The corner agitators stay with the fixed upper plate while the
  // central bearing turns. No corner is attached to the yaw axis.
  const carrier=group(base,'Turret bridge and agitators')
  attach(carrier,'Bearing outriggers',(p,bar)=>{
   for(const s of S){
    for(const [u,v] of [[x+.111,.164],[x+.17,.068],[x-.122,.149]])
     bar(u,s*v,.514,x+.14,s*.243,.514,.011,black)
    for(const [u,v] of [[x+.14,.243],[x-.146,.247]]){
     p(u,s*v,.512,.046,.046,.015,soft,0,shapes.post)
     p(u,s*v,.438,.017,.017,.15,black,0,shapes.post)
     for(const h of [.485,.505,.523])p(u,s*v,h,.028,.028,.005,grey,0,shapes.post)
    }
    for(let j=0;j<=9;j++)p(x-.206,s*(.029+j*.021),.519,.008,.008,.005,silver,0,shapes.post)
   }
  })
  for(const s of S)for(const [u,v] of [[x+.14,.243],[x-.146,.247]]){
   const star=attach(carrier,'Compliant agitator',p=>{
    for(const h of [0,.032]){
     p(0,0,h,.028,.028,.015,black,0,shapes.post)
     for(let i=0;i<9;i++){
      const a=i*PI*2/9+h*8
      p(.028*cos(a),.028*sin(a),h,.041,.009,.008,soft,a-.27*s)
     }
    }
   })
   star.position.set(u,s*v,.345)
   updates.push(q=>star.rotation.z=s*q.belt*.41)
  }
  attach(head,'Turret bearing flange',(p,bar)=>{
   for(const s of S){
    for(let i=0;i<15;i++){
     const a=(i+2)*PI/18
     p(.156*cos(a),.156*s*sin(a),.046,.027,.031,.007,black,a)
     if(i%3===0)p(.156*cos(a),.156*s*sin(a),.051,.006,.006,.004,silver,0,shapes.post)
    }
    bar(-.133,.083*s,.046,.12,.093*s,.046,.012,black)
   }
  })
  transmission(head,'Shooter transmission','rotor',[[-.065,-.094],[-.065,-.032],[0,0]],.121,.018,grey)
 }else if(id==='cyclone'){
  // Floating cartridge, outboard dual motor cans and free-moving cheek
  // plates. They yaw with the head but only the two cheeks follow pitch.
  attach(hood,'Pocketed floating hood cheeks',p=>{
   for(const k of S){
    plate(p,.092*k,[[-.031,-.013],[.01,-.037],[.193,-.043],[.203,-.019],[.2,.04],[.18,.05],[.021,.025],[-.027,.018]],
     [[[.032,.009],[.117,.017],[.042,-.022]],[[.13,.016],[.165,.023],[.164,-.025],[.066,-.024]]],silver)
    for(const h of [-.029,0,.029])disk(p,.185,.098*k,h,.009,.009,grey)
   }
  })
  attach(head,'Outboard shooter drive',p=>{
   for(const k of S){
    disk(p,-.1168,k*.14,0,.029,.059,black)
    for(let i=0;i<3;i++)disk(p,-.1168,k*(.123+i*.005),0,.03,.002,grey)
    disk(p,-.1168,k*.17,0,.022,.004,soft)
   }
  })
  transmission(hood,'Shooter backspin','rotor',[[.02,-.016],[.185,-.029],[.185,0],[.185,.029]],.109,.012,silver,-1)
 }else if(id==='reblitz'){
  // Two idlers around the drum and the upper/lower backer tubes.
  const u=rig.flywheel+.066+.067+.015875
  for(const [cx,cz,R,ratio] of [[0,0,.034,-1],[-.038,.023,.011,2.47],[-.038,-.023,.011,2.47],[u,.022,.015,2.57],[u,-.022,.015,2.57]]){
   const hub=attach(hood,'Hood belt pulley',p=>{
    for(const k of S){
     disk(p,0,k*.341,0,R,.004,cx===0?soft:grey)
     disk(p,0,k*.344,0,.005,.003,silver)
     for(let i=0;i<6;i++)disk(p,R*.65*cos(i*PI/3),k*.344,R*.65*sin(i*PI/3),.13*R,.002,black)
    }
   })
   hub.position.set(cx,0,cz);updates.push(q=>hub.rotation.y=ratio*q.rotor)
  }
  const intake=find('Slapdown pivot').children[0]
  transmission(intake,'Intake chain','roller',[[.442,.214],[nose-.001,.164],[nose-.052,.103]],.342,.013,grey,rig.radius/.0254)
 }else if(id==='downpour'){
  // DCMP binder, climber figure. The shaft sits above the winch. Both
  // hook cheeks fold down along the two uprights and rise together.
  const boom=find('Pivot hooks')
  if(boom){
   boom.clear()
   const L=hypot(.26,.21),pivot=.476,offset=.106
   boom.position.set(.29,0,pivot)
   const winch=group(base,'Climber winch and uprights')
   attach(winch,'Drilled support channels',(p,bar)=>{
    for(const k of S){
     const y=(offset+.022)*k
     p(.29,y,.334,.029,.026,.346,black)
     for(let i=0;i<22;i++)disk(p,.29,y+k*.0135,.197+.013*i,.0035,.003,grey)
     disk(p,.29,y,pivot,.019,.043,grey)
     disk(p,.29,y+k*.024,pivot,.008,.005,silver)
     bar(.257,y,.173,.29,y,.301,.019,soft)
    }
    disk(p,.29,0,.212,.031,.205,black)
    disk(p,.29,0,.397,.006,.24,grey)
    disk(p,.29,0,.235,.043,.018,gold)
    for(let i=0;i<20;i++)disk(p,.29+.033*cos(i*PI/10),.01,.235+.033*sin(i*PI/10),.004,.003,soft)
   })
   attach(boom,'Captured hook arms',p=>{
    disk(p,0,0,0,.013,.273,silver)
    for(const k of S){
     const y=k*offset
     // Looking down the shaft, the throat opens toward the rung as the
     // two plates pass their deployed stop. Retain material at the root.
     plate(p,y,[[-.015,-.011],[.014,-.011],[.014,L-.039],[.019,L-.024],[.021,L-.011],[.005,L+.018],[-.023,L+.02],[-.042,L+.004],[-.042,L-.013],[-.033,L-.018],[-.026,L+.001],[-.014,L+.003],[-.012,L-.012]],[],gold,.01)
     disk(p,0,y,0,.018,.015,gold)
     for(let i=0;i<14;i++)disk(p,0,y+k*.005,.034+.018*i,.003,.002,0x775117)
    }
    for(const h of [.065,.239])disk(p,0,0,h,.006,.22,grey)
   })
   const line=attach(winch,'Winch cable',p=>{for(const k of S)p(0,.077*k,.5,.003,.003,1,grey)})
   line.position.set(.29,0,.212)
   updates.push(q=>{
    const f=q.hang?.reach||0
    const angle=Math.acos((.21-(q.hang?.up||0))/L)
    boom.rotation.y=PI+(angle-PI)*f
    const dx=.239*sin(boom.rotation.y),dz=pivot-.212+.239*cos(boom.rotation.y)
    line.scale.z=hypot(dx,dz);line.rotation.y=atan2(dx,dz)
   })
  }
  // Gear sector cut concentrically about the drum shaft. The frame
  // pinions remain stationary in translation as the holding arc rotates.
  attach(hood,'Hood sector gears',(p,bar)=>{
   for(const s of S){
    const y=s*.33
    for(let i=0;i<29;i++){
     const a=-.58+i*.055
     p(.133*cos(a),y,.133*sin(a),.01,.007,.009,gold,[0,-a,0])
     p(.14*cos(a),y,.14*sin(a),.006,.007,.003,gold,[0,-a,0])
     if(i%7===0)bar(0,y,0,.133*cos(a),y,.133*sin(a),.007,gold)
    }
    p(.192,y,.012,.062,.046,.044,black)
    p(.225,y,.012,.014,.031,.031,grey,0,shapes.wheel)
    p(.233,y,.012,.005,.021,.021,0x0b1a29,0,shapes.wheel)
   }
  })
  const gear=attach(head,'Actuator pinion',p=>{
   for(const s of S){
    disk(p,0,.33*s,0,.017,.01,grey)
    for(let j=0;j<16;j++)p(.018*cos(PI*j/8),.33*s,.018*sin(PI*j/8),.006,.009,.003,silver,[0,-PI*j/8,0])
   }
  })
  gear.position.set(.159,0,0);updates.push(q=>gear.rotation.y=q.hoodAngle*8.5)
  transmission(head,'Shooter belt','rotor',[[0,0],[-.025,.305-z]],.355,.02,grey,-1)
 }else if(id==='bear26'){
  attach(base,'S feeder guide rails',(p,bar)=>{
   for(const s of S)for(const y of [.297,.142]){
    const path=[[-.055,.19],[-.147,.19],[-.186,.224],[-.193,.263],[-.175,.308],[-.146,.339],[-.128,.383]]
    for(let i=1;i<path.length;i++)bar(path[i-1][0],s*y,path[i-1][1],path[i][0],s*y,path[i][1],.009,soft)
   }
  })
  transmission(head,'Shooter belt','rotor',[[0,0],[-.025,.305-z]],.337,.022,grey,-1)
  attach(hood,'Passive hood support bands',(p,bar)=>{
   for(let j=-2;j<=2;j++){
    const R=.198
    for(let n=0;n<9;n++){
     const a=-.602+n*.082
     bar(R*cos(a),j*.106,R*sin(a),R*cos(a+.082),j*.106,R*sin(a+.082),.006,gold)
    }
   }
  })
 }else if(id==='omega26'){
  const floor=find('Active roller floor')
  attach(floor,'Removable floor carrier',p=>{
   for(const s of S){
    const y=s*.306
    plate(p,y,[[-.02,-.043],[.451,.024],[.464,.062],[.439,.078],[.388,.054],[.071,.004],[.004,.009],[-.021,-.004]],[],pink)
    for(let i=0;i<8;i++){
     const u=.437*i/7
     disk(p,u,y+s*.008,u*rig.slope-(i>=2&&i<=4?.026:.022),.012,.009,soft)
    }
   }
  })
  transmission(base,'Feeder chain','belt',[[x+.012,.285],[x+.006,.338],[x,.391]],.338,.016,pink,-1.55)
  const intake=find('Slapdown pivot').children[0]
  transmission(intake,'Slapdown roller','roller',[[nose-.042,.207],[nose-.035,.129]],.336,.017,pink)
 }else if(id==='windup26'||id==='poofs26'){
  const wind=id==='windup26',slide=find('Rack extension')
  // The follower rises while retracting above the bumper. Locate
  // its pinion in the corresponding translating rack frame.
  const gear=attach(base,'Intake rack pinions',p=>{
   for(const k of S){
    const y=(t.width/2+.01)*k
    disk(p,0,y,0,.019,.014,black)
    disk(p,0,y+k*.01,0,.014,.007,wind?silver:blue)
    for(let i=0;i<18;i++){
     const a=i*PI/9
     p(.02*cos(a),y,.02*sin(a),.005,.014,.004,grey,[0,-a,0])
    }
   }
  })
  gear.position.set(.282,0,.184)
  updates.push(()=>{gear.rotation.y=slide.position.x/.020;gear.position.z=.184+slide.position.z})
  if(wind){
   transmission(base,'Feeder drive','belt',[[x+.012,.285],[x+.006,.338],[x,.391]],.34,.015,grey,-1.55)
   transmission(slide,'Intake timing belt','roller',[[nose,.128],[nose-.021,.182],[nose-.159,.212]],.342,.013,teal)
  }else{
   const bed=find('Tipping belt bed')
   transmission(bed,'Floor drive','belt',[[0,-.018],[.437,-.018]],.326,.018,blue,-2)
   attach(bed,'Return tensioners',(p,bar)=>{
    for(const s of S){
     bar(0,.307*s,-.018,.08,.307*s,-.057,.012,blue)
     bar(.08,.307*s,-.057,.155,.307*s,-.014,.012,blue)
     disk(p,.08,.307*s,-.057,.012,.016,silver)
    }
   })
  }
 }
}
