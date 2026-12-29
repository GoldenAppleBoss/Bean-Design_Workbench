import '../crystal/stickers.js'
import '../sponsor-panels.js'
import '../sponsor-lowline.js'
import {gateParts} from './summit-fire.mjs'
import {otherDetail} from './other-detail.mjs'
import {reefDetail} from './reef-detail.mjs'
import {fuelDetail} from './fuel-detail.mjs'
import {solid,turnPart} from './study-shapes.mjs'
import {dumperRig} from './dumper-rig.mjs'
import {strata,crystalShape,onyxPreview} from './cavern-view.mjs'
import {dyes} from './cavern.mjs'
import {cover} from './tension-net.mjs'
import {reefPiece} from './reef-items.mjs'
import {beanRobot,beanField,football} from './bio-model.mjs'
import {rackTilt,notePivot} from './meco.mjs'
import {studyLift} from './climbing.mjs'
import {splitCages,cageRig} from './reef-cage-view.mjs'
import {rad,maxSlam,darwinFront,stageX,stageZ} from './advantage.mjs'
import {lightning} from './lightning.mjs'
import {grip} from './teams.mjs'
import {hardware} from './hardware.mjs'
import {lettering} from './drums.mjs'
import {marking,studyRig} from './team-rigs.mjs'
import * as T from 'three'
import {panelHalf,panelRadius,mailbox} from './mechanisms.mjs'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
export const colors=[0xff394d,0x328aff],steel=0xaabcd0,dark=0x142430,amber=0xff9c37
export const V=T.Vector3,pi=Math.PI
export const skin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,metalness:.13,roughness:.68})
const cubes=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,48).rotateX(pi/2),sphere=new T.SphereGeometry(.5,32,20)
export const chassis=(fn)=>{
 const records=chassis.inspect?[]:null
 const pos=[],colors=[],v=new V(),color=new T.Color(),e=new T.Euler(),q=new T.Quaternion(),m=new T.Matrix4()
 function put(x,y,z,w,d,h,c,angle=0,g=cubes,drawing=null,label=null){
  if(records)records.push({start:pos.length,size:[w,d,h],label,drawing,profile:g.userData.profile,holes:g.userData.holes,center:[x,y,z],angle,axis:g===cyl?2:g===shapes.roller?1:g===shapes.wheel?0:null,box:g===cubes})
  color.set(c)
  if(Array.isArray(angle))e.set(...angle,'ZYX')
  else e.set(0,0,angle,'ZYX')
  m.compose(new V(x,y,z),q.setFromEuler(e),new V(w,d,h))
  const a=g.attributes.position,i=g.index?.array
  for(let j=0;j<(i?.length||a.count);j++){
   v.fromBufferAttribute(a,i?i[j]:j).applyMatrix4(m);pos.push(v.x,v.y,v.z)
   colors.push(color.r,color.g,color.b)
  }
 }
 function bar(x,y,z,a,b,c,w,t,trace){
  let v=new V(a-x,b-y,c-z),length=v.length()
  let e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,0,1),v.normalize()),'ZYX')
  put((x+a)/2,(y+b)/2,(z+c)/2,w,w,length,t,[e.x,e.y,e.z])
  if(records&&trace?.belt)Object.assign(records.at(-1),{trace,label:'Belt span'})
 }
 fn(put,bar)
 const body=mesh(pos,colors)
 if(records)body.userData.records=records
 return body
}
function mesh(p,c){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 return new T.Mesh(g,skin)
}
const cache=new Map()
async function bin(id){
 if(!cache.has(id))cache.set(id,(async()=>{
  const bio=/^biobean(?:\d+(?:\.\d+)?)?$/.test(id)
  const r=await fetch(id+'.bin',bio?{cache:'no-cache'}:undefined)
  if(!r.ok)throw Error('Missing model '+id+' (HTTP '+r.status+')')
  const bytes=new Uint8Array(await r.arrayBuffer())
  // Some servers send Content-Encoding: gzip and the browser unwraps the file.
  if(/^bioturret-r2(?:-match)?$/.test(id)&&bytes[0]===66&&bytes[1]===84&&bytes[2]===82&&bytes[3]===50)return bytes
  if(bio&&bytes[0]===123)return bytes
  if(bio&&(bytes[0]!==31||bytes[1]!==139))throw Error(id+'.bin did not contain a model')
  return gunzipSync(bytes)
 })().catch(error=>{cache.delete(id);throw error}))
 return cache.get(id)
}
export async function cad(id,team){
 if(id==='beforecore'||id==='crystal')return beanField(bin,skin,id)
 const data=await bin(id),field=team===undefined
 const a=new Int16Array(data.buffer,data.byteOffset,data.length/2),n=a.length/12
 let p=new Float32Array(n*9),c=new Float32Array(n*9),col=new T.Color()
 for(let i=0,j=0;i<n*12;i+=12){
  let r=a[i+9],g=a[i+10],b=a[i+11]
  if(id==='kit26'&&r===234&&g===234&&b===234&&a[i+2]<190&&Math.max(Math.abs(a[i]),Math.abs(a[i+1]))>=415)col.set(colors[team])
  else if(!field&&a[i+2]<220&&a[i+2]>12&&(r>110&&g<85&&b<90||b>105&&r<80&&g<127))col.set(colors[team])
  else col.setRGB(r/255,g/255,b/255,T.SRGBColorSpace)
  for(let k=0;k<9;k+=3){
   p[j]=a[i+k]/1000;p[j+1]=a[i+k+1]/1000;p[j+2]=a[i+k+2]/1000
   c[j++]=col.r;c[j++]=col.g;c[j++]=col.b
  }
 }
 const body=mesh(p,c)
 return id==='reef'?splitCages(body):body
}
const radial=[],shapes={box:cubes,post:cyl,roller:cyl.clone().rotateX(-pi/2),wheel:cyl.clone().rotateY(pi/2)}
// Each rigid group shares one pivot. Recover the pivot from CAD's stowed and
// deployed transforms so the arm rotates on a circle instead of scaling in place.
const asV=q=>new V(...q)
function hinge(pos,closed,theta){
 const c=Math.cos(theta),s=Math.sin(theta),d=2*(1-c)
 const dx=closed[0]-c*pos[0]-s*pos[2],dz=closed[2]+s*pos[0]-c*pos[2]
 return new V(((1-c)*dx+s*dz)/d,0,((1-c)*dz-s*dx)/d)
}
function weave(root,updates,rim=.55499,smoke=false){
 const rows=22,cols=24,geometry=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array((rows+1)*(cols+1)*3),3),indices=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const k=i*(cols+1)+j
  if(i)indices.push(k,k-cols-1)
  if(j)indices.push(k,k-1)
 }
 geometry.setAttribute('position',vertices);geometry.setIndex(indices)
 const web=new T.LineSegments(geometry,new T.LineBasicMaterial({color:smoke?0x101921:0x58717d,transparent:true,opacity:smoke?.84:.56}))
 web.frustumCulled=false;root.add(web)
 updates.push(b=>{
  const h=b.hopper
  if(!h)return
  let front=h.front
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   let u=i/rows,v=j/cols,x=.042164+u*(front-.042164),y=(v-.5)*.704
   let shape=Math.min(1,Math.pow(4*u*(1-u),.41)*1.35,Math.pow(4*v*(1-v),.41)*1.38)
   let z=rim+(Math.max(rim,h.crown)-rim)*shape
   // Local bumps under the flexible crown follow the uppermost spheres.
   if(h.crown>.559)for(const c of b.cargo){
    let a=c.ball
    if(!a||a.z<z-.079)continue
    let d=.00578-(x-a.x)**2-(y-a.y)**2
    if(d>0)z=Math.max(z,a.z+Math.sqrt(d))
   }
   vertices.setXYZ(i*(cols+1)+j,x,y,z)
  }
  vertices.needsUpdate=true
 })
}
function shaft(parent,updates,x,y,z,r,width,kind,colour,driver=false){
 const wheel=chassis(put=>{
  put(0,0,0,r*2,width,r*2,colour,0,shapes.roller)
  // Split tread and witness marks on the rim, end plate and keyed shaft.
  put(0,0,r*.983,r*.47,width*.98,.0035,0xf9efd2)
  put(0,0,-r*.983,r*.36,width*.98,.0035,0x152433)
  for(let s of [-1,1]){
   const t=s*(width*.5+.0016)
   put(0,t,0,r*1.64,.003,r*1.64,0x324551,0,shapes.roller)
   put(r*.28,t+s*.002,0,r*1.13,.003,r*.26,0xffc85b)
   if(kind!=='wheel'&&width>.11){
    for(let j=0;j<8;j++){
     const a=j*pi/4
     put(.67*r*Math.sin(a),t+s*.002,.67*r*Math.cos(a),.006,.006,.006,steel,0,shapes.roller)
    }
   }
   put(0,t+s*.0039,0,r*.46,.006,r*.46,0xc2d4e2,0,shapes.roller)
  }
 })
 wheel.position.set(x,y,z);wheel.name=typeof kind==='function'?'Powered roller':kind;parent.add(wheel)
 if(driver){
  const base=chassis(put=>{
   put(x,y+width*.5+.049,z,.056,.072,.056,0x101f2b,0,shapes.roller)
   for(let k=0;k<4;k++)put(x,y+width*.5+.027+k*.014,z,.058,.004,.058,0x556977,0,shapes.roller)
  })
  parent.add(base)
 }
 if(kind==='wheel'){
  wheel.userData.frame=true
  updates.push(b=>{
   const pod=b.pods?.[(x>0?2:0)+(y>0?1:0)]
   if(pod){
    wheel.rotation.set(0,pod.roll*.0508/r,pod.angle??0,'ZYX')
    return
   }
   const u=b.vx*Math.cos(b.a)+b.vy*Math.sin(b.a)-b.omega*y
   const v=b.vy*Math.cos(b.a)-b.vx*Math.sin(b.a)+b.omega*x
   if(Math.hypot(u,v)>.075)wheel.rotation.z=Math.atan2(v,u)
   wheel.rotation.y=b.meters/r
  })
 }else if(typeof kind==='function')updates.push(b=>wheel.rotation.y=kind(b))
 else updates.push(b=>wheel.rotation.y=kind==='gripTop'?b.rotor+b.belt:kind==='gripBottom'?-b.rotor-b.belt:kind==='lower'?-b.rotor:kind==='pinion'?b.rotor*60/36:kind==='upper'?b.rotor:kind==='pickup'?b.roller:-b.belt)
 return wheel
}
function studyMesh(b,parts,steps,profiles={}){
 const groups=new Map(),root=new T.Group(),bases=[],frame=[]
 const tint=colors[b.team]
 for(const [shape,size,xyz,angles,c,bumper,motion,stowed,delta,spin,id,climb] of parts){
  if(motion==='net')continue
  const pos=xyz.map(n=>n*.001),dims=size.map(n=>n*.001),angle=angles.map(x=>x*pi/180)
  let parent=root,offset=new V()
  const gate=b.m.id==='summit'&&gateParts[id]
  if(gate){
   const [lane,type,stroke,pinion]=gate,arm=new T.Group()
   arm.name=(lane?'Left':'Right')+(type==='in'?' inlet':' discharge')+(pinion?' pinion':' gate')
   arm.position.fromArray(pos);offset.copy(arm.position);root.add(arm);parent=arm
   groups.set('gate'+id,{arm})
   steps.push(q=>{
    const f=type==='in'?q.inletGate||0:q.gates?.[lane]||0
    if(pinion)arm.rotation.y=(type==='out'?1:-1)*stroke/.455*f
    else arm.position.z=pos[2]-.0254*stroke*f
   })
  }else if(climb){
   const {stage,hinge:shoe,face=0,jaw=0,line,tape,spool,screw}=climb
   const summit=(b.m.mechanism||b.m.id)==='summit'
   const group=line||tape||spool||screw?'reel'+id:'tower'+JSON.stringify(climb)
   if(!groups.has(group)){
    const arm=new T.Group(),origin=shoe?new V(shoe[0]*.0254,0,shoe[1]*.0254):line||tape||spool||screw?asV(pos):new V()
    arm.position.copy(origin);root.add(arm);groups.set(group,{arm,origin})
    steps.push(bot=>{
     const q=bot.hang
     arm.position.copy(origin);arm.rotation.set(0,0,0);arm.scale.z=1
     if(!q)return
     const payout=q.reach-q.up
     arm.position.z+=payout*stage/(summit?7:3)
     if(line||tape){arm.scale.z=1+payout/dims[2];arm.position.z+=payout/2}
     if(shoe)arm.rotation.y=face*q.unfold*pi/2
     if(face)arm.position.x+=q.jaw*face
     if(jaw)arm.position.y-=.0254*q.close*jaw
     if(spool)arm.rotation.y=payout/.01397
     if(screw)arm.rotation.x=2*pi*q.jaw/.001
    })
   }
   parent=groups.get(group).arm;offset.copy(groups.get(group).origin)
  }else if(motion==='pivot'){
   const theta=delta*pi/180,point=hinge(pos,stowed,theta)
   const group='arm'+delta+' '+point.x.toFixed(3)+' '+point.z.toFixed(3)
   if(!groups.has(group)){
    let arm=new T.Group();arm.position.copy(point);root.add(arm)
    groups.set(group,{arm,rows:[]})
    steps.push(bot=>arm.rotation.y=bot.hopper?-bot.hopper.angle-(bot.skid||0)/.389:theta*(1-bot.deploy))
   }
   parent=groups.get(group).arm;offset.copy(parent.position)
  }
  let local=asV(pos).sub(offset)
  const [label,role,opacity,tri,beltPath]=profiles[id]||[id,'',1,null]
  const geo=solid(shape,size,tri,shapes[shape]),paint=bumper&&(!chassis.inspect||!b.dumper)?tint:c
  const group=({intake:'Intake',transfer:'Transfer',score:'Shooter',frame:'Frame',drive:'Drive modules',bumper:'Bumpers'})[role]||role
  if(motion==='pivot')parent.name='Intake pivot'
  if(climb)parent.name='Climber'
  if(spin||opacity<1){
   const body=chassis(put=>put(0,0,0,...dims,paint,0,geo,null,label))
   body.name=spin||label
   if(spin)turnPart(body,steps,spin,dims[0]/2,local,angle)
   else{
    body.position.copy(local);body.rotation.set(...angle,'ZYX')
    body.material=skin.clone()
    Object.assign(body.material,{transparent:true,depthWrite:false,opacity,forceSinglePass:true})
   }
   if(body.userData.records)Object.assign(body.userData.records[0],{studyId:id,assembly:group||spin})
   if(spin==='wheel')body.userData.frame=true
   parent.add(body)
  }else{
   const row=[...local.toArray(),...dims,paint,angle,geo,null,label]
   row.assembly=group;row.id=id;row.beltPath=beltPath
   if(parent===root)(bumper||pos[2]<.168?frame:bases).push(row)
   else {parent.userData.rows??=[];parent.userData.rows.push(row)}
  }
 }
 const make=rows=>{
  const body=chassis(put=>{for(let row of rows)put(...row)})
  body.userData.records?.forEach((r,i)=>Object.assign(r,{assembly:rows[i].assembly,studyId:rows[i].id,beltPath:rows[i].beltPath}))
  return body
 }
 if(b.m.id==='summit'&&!chassis.inspect)for(const p of globalThis.BeanLowlineMatchPanels||[])globalThis.BeanPanels.install(T,root,p,.001)
 const chassisFrame=make(frame)
 chassisFrame.userData.frame=true
 root.add(make(bases),chassisFrame)
 for(let {arm} of groups.values())if(arm.userData.rows){arm.add(make(arm.userData.rows));delete arm.userData.rows}
 return root
}
function accessory(b,root,steps){
 if(b.m.type==='panel')return
 const rf=b.m.game==='reef',hh=b.m.game==='heist',swing=new T.Group()
 if(b.m.id==='kit26'||b.m.id==='kit25'){
  root.add(chassis((put,bar)=>{
   for(const s of [-1,1]){
    if(rf){
     // The decimated station chute retains its fasteners. Bridge them
     // with the missing edge rails along the measured bolt centres.
     bar(-.359,s*.224,.665,-.152,s*.232,.864,.012,steel)
     bar(-.152,s*.232,.864,.246,s*.232,.716,.014,steel)
     bar(.246,s*.232,.716,.317,s*.23,.665,.012,steel)
    }
    put(0,.416*s,.11,.37,.007,.112,colors[b.team])
    lettering(bar,'KITBOT',0,.11,.267,.062,0xfffefa,.422,s,.012)
   }
   const x=rf?.496:.416
   for(const s of [-1,1]){
    put(x*s,0,.11,.37,.007,.112,colors[b.team],pi/2)
    const f=(...args)=>bar(s*args[0],s*args[1],args[2],s*args[3],s*args[4],args[5],args[6],args[7])
    lettering(f,'KITBOT',0,.11,.267,.062,0xfffefa,x+.006,0,.012)
   }
  }))
 }
 swing.position.set(.318,0,rf?.255:.221)
 const drive=hardware(root,steps,{chassis,shapes,shaft,steel,dark})
 const frame=chassis((put,bar)=>{
  for(let s of [-1,1]){
   if(!hh){
    drive.truss(put,0,s*.298,0,.233,-.114,.057,.013,dark)
    drive.hub(put,.233,s*.31,-.114,.028,s,steel)
    drive.belt(bar,0,s*.313,0,.233,-.114,.022)
    drive.motor(put,-.033,s*.246,.018,s)
   }
   bar(0,s*.298,0,.233,s*.298,-.114,.038,steel)
   put(0,s*.298,0,.084,.036,.084,colors[b.team],0,shapes.roller)
  }
 })
 swing.add(frame);root.add(swing)
 shaft(swing,steps,.233,0,-.114,.048,.56,'pickup',0x28b398,true)
 steps.push(bot=>swing.rotation.y=-(1-bot.deploy)*2.19-(bot.skid||0)/.245)
 if(rf){
  const arm=drive.group(root)
  arm.name='L1 roller tray'
  shaft(arm,steps,.188,0,-.102,.038,.41,'gripBottom',0x167968,true)
  shaft(arm,steps,.295,0,.094,.032,.41,'gripTop',0x183343)
  drive.attach(arm,(put,bar)=>{
   for(let k of [-1,1]){
    drive.truss(put,-.07,k*.22,-.067,.291,.094,.053,.012,steel)
    drive.truss(put,-.07,k*.22,-.067,.19,-.102,.044,.012,steel)
    drive.belt(bar,.188,k*.23,-.102,.295,.094,.021)
    put(.074,k*.22,-.063,.324,.02,.028,dark,[0,.12,0])
   }
  })
  steps.push(bot=>arm.position.z=grip(bot)[2])
 }else if(!b.m.group.startsWith('Online')){
  const pitch=hh?pi/4:Math.atan2(.179,.103)
  const head=drive.group(root,hh?-.225:-.21,0,hh?.425:.412)
  if(b.turret){
   head.name='Turret'
   steps.push(q=>head.rotation.z=q.turretYaw)
   drive.attach(root,put=>put(-.21,0,.305,.298,.298,.017,steel,0,shapes.post))
   drive.attach(head,(put,bar)=>{
    put(0,0,-.087,.283,.283,.016,dark,0,shapes.post)
    for(let k of [-1,1]){
     drive.truss(put,-.074,k*.115,-.09,.128,.073,.052,.014,colors[b.team])
     drive.hub(put,.128,k*.127,.073,.031,k)
     bar(-.128,k*.115,-.073,.125,k*.115,.073,.024,dark)
    }
   })
  }
  for(let k of [-1,1])shaft(head,steps,k*.146*Math.sin(pitch),0,k*.146*Math.cos(pitch),hh?.062:.0745,b.turret?.213:.456,k>0?'upper':'lower',0x344755)
 }else{
  let kit=b.m.id==='kit26'
  if(kit){
   shaft(root,steps,.216,0,.189,.032,.512,'feed',0x222529,true)
   drive.attach(root,(put,bar)=>{
    for(const k of [-1,1]){
     drive.truss(put,.216,k*.268,.189,.133,.427,.051,.009,steel)
     drive.belt(bar,.216,k*.278,.189,.133,.427,.021)
     drive.hub(put,.133,k*.281,.427,.03,k)
    }
   })
  }
  shaft(root,steps,kit?.133:-.261,0,kit?.427:.422,kit?.051:.047,.508,'lower',0x364b5b)
 }
}
import {chopshop} from './chopshop.mjs'
import {bioTurretRobot} from './bioturret-model.mjs'
export async function robot(b,local,crystalMatch=false){
 if(!local&&b.m.id==='strata')return onyxPreview(b,colors,chassis.inspect,crystalMatch)
 if(!local&&b.m.id==='sounder')return strata(b,skin,colors,chassis.inspect)
 if(!local&&(b.m.id==='bioturret'||b.m.id==='bioturret-fixed'))return bioTurretRobot(b,bin,skin,colors,chassis.inspect||b.fullCAD)
 if(!local&&b.m.id==='biobean')return beanRobot(b,bin,skin,colors,chassis.inspect||b.fullCAD)
 const updates=[],root=new T.Group()
 if(!local&&!chassis.inspect&&b.m.id==='op25'){
  root.add(await lightning(b,updates,bin,skin,colors))
 }else if(!local&&b.m.id==='dumper')root.add(dumperRig(await bin('dumper-f3'),b,updates,{skin,colors,inspect:chassis.inspect}))
 else if(!local&&b.chop)root.add(chopshop(b,updates,{chassis,shapes,shaft,weave,colors,steel,dark}))
 else if(!local&&b.m.teamModel)root.add(b.m.teamModel.cad?await advantageRig(b,updates):studyRig(b,updates,{chassis,shapes,shaft,weave,colors,steel,dark}))
 else if(!local&&b.m.group.startsWith('Filler')&&b.m.game==='reef'){
  const type=b.m.id==='algae'?'arm':b.m.id==='coral'?'funnel':'tilt'
  const teamModel={id:b.m.id,team:0,year:2025,style:type,tint:colors[b.team],stages:type==='arm'?3:2,width:.59}
  root.add(studyRig({...b,m:{...b.m,teamModel}},updates,{chassis,shapes,shaft,weave,colors,steel,dark}))
 }
 else if(!local&&b.m.group.startsWith('Filler')&&b.m.game==='rebuilt')root.add(cycler(b,updates))
 else if(!local&&['manta','darwin','remy','note'].includes(b.m.id))root.add(await advantageRig(b,updates))
 else if(!local&&b.m.game==='heist'&&b.m.group.startsWith('Filler'))otherDetail(root,b,updates,{chassis,shaft,shapes,colors,steel,dark,panelLift})
 else if(!local&&b.m.group.startsWith('BEAN')){
  const parts=JSON.parse(new TextDecoder().decode(await bin('studies')))[b.m.id]
  root.add(studyMesh(b,parts,updates))
 }else{
  root.add(local?local.clone():b.m.group.startsWith('Online')?await cad(b.m.id,b.team):filler(b))
  if(!local)accessory(b,root,updates)
 }
 if(!local&&b.m.game==='reef'&&b.m.id!=='op25')reefDetail(root,b,updates,{chassis,shapes})
 if(b.m.game==='reef'&&b.m.climb){
  if(['citrus25','baja25','bread25','undertow','daisy25','vortex25'].includes(b.m.id))cageRig(root,b,updates,{chassis,shapes})
  else if(['coral','algae','flex'].includes(b.m.id))cageHooks(b,root,updates)
 }else if(!b.chop&&b.m.climb&&(!studyLift(b)&&!b.remy||local))climbKit(b,root,updates)
 if(!local&&b.m.game==='rebuilt'&&!['op26','dumper'].includes(b.m.id))fuelDetail(root,b,updates,{chassis,shapes})
 root.tick=bot=>{for(const update of updates)update(bot)}
 root.tick(b)
 return root
}
// Dual upright lift, open stack and telescoping knob gripper. Only the structural
// members are fixed. Lift, slide and wrist follow the panel's actual constraints.
function commander(b){
 return chassis((put,bar)=>{
  let t=colors[b.team],graphite=0x263848
  put(0,0,.113,.876,.876,.144,t)
  put(0,0,.19,.705,.695,.042,dark)
  for(let s of [-1,1]){
   let y=s*.344
   put(0,y,.212,.72,.038,.04,steel)
   for(let k of [-1,1]){
    put(.281*k,y,.12,.115,.037,.115,0x111821,0,shapes.roller)
    put(.235*k,y,.339,.033,.025,.231,graphite)
    put(.235*k,y,.451,.044,.029,.024,t)
   }
   for(let i=0;i<3;i++)put(.019,y*.83,.235+i*.092,.23,.089,.017,0x47576a)
   put(-.302,y,.786,.063,.056,1.16,graphite)
   put(-.266,y,.807,.029,.041,1.098,steel)
   put(-.333,y+s*.022,.821,.016,.014,1.027,0xf4c861)
   for(let z of [.293,1.307]){
    put(-.303,y,z,.067,.08,.067,t,0,shapes.roller)
    put(-.303,y,z,.029,.089,.029,dark,0,shapes.roller)
   }
   bar(-.295,y,.896,.249,y,.224,.028,steel)
   put(.328,y,.239,.074,.052,.088,graphite)
   put(.309,y,.276,.089,.051,.089,0x41beab,0,shapes.roller)
  }
  put(-.301,0,1.352,.062,.748,.044,steel)
  put(-.301,0,1.384,.052,.506,.025,t)
 })
}
export function panelLift(team){
 const root=new T.Group(),runner=new T.Group(),t=colors[team]
 const yoke=chassis(put=>{
  for(let k of [-1,1]){
   let y=k*.337
   put(-.218,y,0,.078,.064,.192,steel)
   put(-.218,y,.038,.084,.068,.062,t)
   put(-.236,y,-.077,.036,.038,.162,0x8395a8)
   put(-.253,y,.019,.02,.049,.206,dark)
  }
  put(-.179,0,0,.057,.704,.048,0x394653)
 })
 const slide=chassis(put=>{
  for(let k of [-1,1]){
   put(.5,k*.042,0,1,.032,.032,steel)
   put(.27,k*.042,0,.54,.044,.047,0x425569)
  }
 })
 const hand=chassis(put=>{
  put(0,0,.094,.078,.149,.051,dark)
  put(0,0,.111,.092,.083,.033,t)
  for(let s of [-1,1]){
   put(0,.061*s,.067,.05,.016,.063,steel)
   put(0,.048*s,.035,.04,.042,.012,0x303943)
  }
 })
 const extensions=chassis(put=>{
  for(let s of [-1,1]){
   put(-.247,.341*s,.5,.029,.035,1,steel)
   put(-.247,.319*s,.5,.014,.008,1,0x33465a)
  }
 })
 root.add(runner,hand,extensions);runner.add(yoke,slide)
 return {root,set(x,y,z,pitch){
  const h=z+.095*Math.cos(pitch),end=x+.095*Math.sin(pitch)
  extensions.visible=h>1.19
  extensions.position.z=1.117
  extensions.scale.z=Math.max(.095,h-1.1)
  runner.position.z=h;slide.position.set(-.175,0,0)
  slide.rotation.z=Math.atan2(y,end+.175)
  slide.scale.x=Math.hypot(end+.175,y)
  hand.position.set(x,y,z);hand.rotation.y=pitch
 }}
}
// Filler fuel path follows genericFuel in mechanisms.mjs. Parked balls sit
// on the same spaced lanes as the live cargo array.
function cycler(b,updates){
 const group=new T.Group(),paint=colors[b.team],high=b.m.cap>24
 const drive=hardware(group,updates,{chassis,shapes,shaft,steel,dark})
 drive.electronics(b)
 const z=high?.624:b.m.cap>12?.483:.392
 const frame=chassis((put,bar)=>{
  for(const s of [-1,1]){
   put(s*(b.hx-.04),0,.106,.08,2*b.hy,.128,paint)
   put(0,s*(b.hy-.04),.106,2*b.hx-.16,.08,.128,paint)
   put(0,s*.323,.172,.682,.029,.051,steel)
   bar(-.24,s*.319,.17,.29,s*.319,z,.017,dark)
   for(const x of [-.095,.368])bar(x,s*.32,.168,x,s*.32,z,.017,steel)
   bar(-.097,s*.32,z,.368,s*.32,z,.017,steel)
   for(let i=0;i<6;i++)bar(-.094,s*.32,.222+(z-.222)*i/6,.368,s*.32,.222+(z-.222)*i/6,.004,0x516477)
   if(b.turret){
    drive.truss(put,-.32,s*.119,.165,-.21,.305,.047,.012,dark)
    drive.motor(put,-.203,s*.077,.21,s)
    continue
   }
   drive.truss(put,-.332,s*.249,.172,-.081,.485,.066,.012,dark)
   drive.belt(bar,-.289,s*.256,.339,-.081,.485,.028)
   drive.motor(put,-.186,s*.214,.222,s)
   drive.hub(put,-.081,s*.257,.485,.035,s,paint)
   drive.hub(put,-.289,s*.257,.339,.035,s,paint)
   bar(-.32,s*.213,.164,-.205,s*.213,.51,.034,dark)
   bar(-.12,s*.211,.187,-.205,s*.211,.51,.024,steel)
   for(const h of [.29,.41,.51])put(-.21,s*.212,h,.065,.029,.065,paint,0,shapes.roller)
  }
  for(let j=0;j<=8;j++)bar(-.094,j*.079-.316,z,.366,j*.079-.316,z,.003,dark)
  for(let j=0;j<=6;j++)bar(-.094+j*.076,-.32,z,-.094+j*.076,.32,z,.003,dark)
  for(const s of [-1,1]){
   for(const x of [-.094,.365]){
    put(x,s*.325,z-.032,.036,.006,.064,paint)
    for(const h of [.012,.046])put(x,s*.331,z-h,.009,.008,.009,steel,0,shapes.roller)
   }
   bar(-.093,s*.32,z,.365,s*.32,.204,.009,dark)
  }
  for(let i=-4;i<=4;i++)bar(.366,i*.076,.18,.366,i*.076,z,.005,dark)
  put(.366,0,z,.015,.65,.016,steel)
  for(let i=-2;i<=2;i++)bar(-.11,i*.15,.18,.32,i*.15,.18,.013,steel)
 })
 frame.userData.frame=true;group.add(frame)
 for(const s of [-1,1])for(const t of [-1,1])shaft(group,updates,b.axleX*s,b.axleY*t,.051,.051,.041,'wheel',dark)
 for(let i=0;i<6;i++)shaft(group,updates,-.066+i*.072,0,.165,.019,.606,'feed',i%2?steel:dark)
 accessory(b,group,updates)
 return group
}
export function filler(b){
 if(b.m.type==='panel')return commander(b)
 return chassis((put,bar)=>{
  const t=colors[b.team],rf=b.m.game==='reef',panel=rf||b.m.type==='panel'
  put(0,0,.11,.82,.82,.145,t)
  put(0,0,.177,.67,.67,.06,dark)
  for(let s of [-1,1]){
   put(0,s*.316,.212,.655,.047,.045,steel)
   for(let k of [-1,1])put(k*.275,s*.276,.095,.105,.037,.105,0x20222a,0,shapes.roller)
   if(panel){
    put(-.17,s*.213,.602,.047,.056,.807,steel)
    put(-.12,s*.213,.617,.04,.045,.791,dark)
    bar(.24,s*.215,.21,-.17,s*.215,.84,.034,steel)
    put(.06,s*.214,.52,.44,.033,.127,t,[0,-.21,0])
   }else{
    put(-.04,s*.27,.38,.6,.039,.306,steel)
    put(-.04,s*.27,.451,.62,.052,.042,t)
    bar(.24,s*.281,.25,-.28,s*.281,.59,.028,dark)
   }
  }
  if(panel){
   put(-.16,0,1.009,.08,.48,.043,t)

  }else{
   const hh=b.m.game==='heist',pitch=hh?pi/4:Math.atan2(.179,.103),x=hh?-.225:-.21,z=hh?.425:.412
   for(let k of [-1,1]){
    const cx=x+k*.146*Math.sin(pitch),cz=z+k*.146*Math.cos(pitch)
    put(cx,0,cz,.023,.596,.023,steel,0,shapes.roller)

    for(let s of [-1,1]){
     bar(cx,s*.248,cz,-.166,s*.248,.284,.04,t)
     put(cx,s*.285,cz,.062,.048,.062,amber,0,shapes.roller)
    }
    put(.076,k*.21,.263,.49,.025,.035,steel)
   }
   if(b.m.extra==='hybrid')for(let k of [-1,1])put(-.302,k*.328,.473,.052,.042,.509,steel)
  }

 })
}
export function heist(sim){
 return chassis((put,bar)=>{
  put(0,0,-.111,16.52,8.27,.218,0x405262)
  const line=(x,y,a,w,d,c=0xe2ebee)=>put(x,y,.004,w,d,.006,c,a)
  for(let j=-8;j<=8;j++)line(j,0,0,.012,8.2,0x526779)
  for(let j=-4;j<=4;j++)line(0,j,0,16.4,.012,0x526779)
  for(let side of [-1,1]){
   for(let j=-10;j<=10;j++)put(j*.816,side*4.12,.24,.04,.045,.51,steel)
   for(let z of [.09,.48])put(0,side*4.12,z,16.55,.055,z<.1?.165:.043,z<.1?dark:steel)
   const x=side*4.14,c=colors[side>0?0:1]
   line(x-.47*side,0,0,.055,8.2)
   line(x+.47*side,0,0,.075,8.2,c)
   line(side*5.95,-2.8,0,4.55,.065,c)
   line(side*5.94,-.026,.381*side,4.79,.075,0xc084ff)
   for(let j=0;j<3;j++){
    put(side*8.29,-2.68+j*2.25,.5,.11,2.23,1,0x253744)
    put(side*8.25,-2.68+j*2.25,.94,.17,2.2,.147,c)
    for(let k of [-1,1])put(side*8.26,-2.68+j*2.25+k*1.085,1.07,.07,.065,2.11,steel)
    put(side*8.25,-2.68+j*2.25,2.08,.11,2.23,.06,steel)
    let y=(j-1)*1.58
    put(x,y,1.67,.3302,.6096,.0127,c)
    for(let s of [-1,1]){
     put(x+s*.15875,y,1.74,.0127,.6096,.1524,c)
     put(x+s*.15875,y,1.809,.019,.613,.014,steel)
    }
   }
   for(let s of [-1,1]){
    let xx=x+.12*s
    for(let z of [1.705,1.96])put(xx,0,z,.048,8.82,.048,steel)
    for(let j=-16;j<16;j++)bar(xx,j*.27,j%2?1.72:1.958,xx,(j+1)*.27,j%2?1.958:1.72,.027,0x788da0)
    for(let y of [-4.27,4.27]){
     put(xx,y,.964,.062,.23,1.94,0x8696ad)
     put(x,y,.11,.42,.45,.22,dark)
     put(x,y,1.05,.34,.28,.26,c)
    }
   }
   for(let j=-8;j<=8;j++)put(x,j*.53,1.96,.295,.035,.034,steel)
   for(let j=-2;j<=2;j++)line(side*7.72,j*.9-.145,0,.32,.045,c)
   put(side*6.49,-4.21,.39,1.39,.29,.78,0x253443)
   put(side*6.49,-4.18,.81,1.43,.32,.09,c)
   put(side*6.17,-4.05,.492,.706,.09,.109,0x0b1521)
   put(side*6.17,-3.999,.439,.719,.176,.02,steel)
   put(side*7.51,-4.157,.366,.43,.212,.732,dark)
   put(side*7.51,-4.018,.27,.229,.11,.226,0x0b1521)
   put(side*7.51,-4.031,.693,.448,.106,.07,c)
   for(let x of [6.17,7.51])for(let k of [-1,1])line(side*x+k*.52,-3.563,0,.032,.99,0xbcc9ce)
  }
  for(let p of sim.goals){
   let c=Math.abs(p.x)>5?(p.x>0?0xffb642:0xff783b):(p.y>0?0x9054e6:0x31bd90)
   const part=(x,y,z,w,d,h,t)=>put(p.x+x*Math.cos(p.a)-y*Math.sin(p.a),p.y+x*Math.sin(p.a)+y*Math.cos(p.a),z,w,d,h,t,p.a)
   const {z,pitch,top,face}=mailbox(p),base=p.upper?.95:0
   const angled=(x,y,h,w,d,tone,thick)=>put(p.x+x*Math.cos(p.a)-y*Math.sin(p.a),p.y+x*Math.sin(p.a)+y*Math.cos(p.a),h,w,d,thick,tone,[0,pitch,p.a])
   const wall=(x,y,lo,hi,w,d,t)=>{if(hi>lo)part(x,y,(lo+hi)/2,w,d,hi-lo,t)}
   wall(.233,0,base,p.z-.074,.196,.84,dark)
   for(let k of [-1,1]){
    wall(-.054,k*.382,base,p.z-.05,.58,.087,dark)
    wall(-.332,k*.392,base,p.z-.01,.055,.053,steel)
    part(.298*k,0,p.z-.055,.088,.754,.15,steel)
    part(0,.316*k,p.z-.055,.69,.124,.15,c)
   }
   if(top){
    wall(-.312,0,base,p.z-.1,.043,.738,c)
    part(-face,0,z-.412,.165,.682,.026,steel)
    for(let k of [-1,1]){
     wall(-.49,k*.205,z-.401,z,.035,.258,0x19222f)
     wall(-.408,k*.332,z-.425,z+.04,.19,.035,dark)
     part(-.488,k*.214,z+.008,.057,.258,.018,steel)
    }
    wall(-.49,0,z-.409,z-.28,.035,.244,0x19222f)
   }else{
    // Recessed slot with a raised centre keyway for the mushroom knob.
    wall(-.327,0,0,z-.046,.057,.739,c)
    wall(-.327,0,z+.105,p.z-.113,.057,.739,c)
    for(let k of [-1,1]){
     wall(-.327,k*.211,z+.037,z+.106,.057,.277,c)
     wall(-.321,k*.354,z-.047,z+.04,.065,.044,steel)
     angled(-.357,k*.208,z+.041,.074,.26,0x152337,.019)
     angled(-.391,k*.323,z-.024,.119,.024,steel,.032)
     const x=-face+Math.cos(pitch)*.204
     put(p.x+x*Math.cos(p.a)-k*.164*Math.sin(p.a),p.y+x*Math.sin(p.a)+k*.164*Math.cos(p.a),z-.204*Math.sin(pitch)-.037,.065,.229,.065,0x4f636f,p.a,shapes.roller)
    }
    angled(-face,0,z-.046,.13,.651,steel,.023)
    angled(-.197,0,z-.055-.166*Math.sin(pitch),.31,.646,0x1a2734,.035)
   }
   part(.348,0,p.z+.145,.05,.84,.31,c)
   part(.31,0,p.z+.15,.04,.77,.185,dark)
  }
 })
}
function panelGeometry(team){
 let rim=new T.Shape()
 rim.absarc(0,0,panelRadius-.002,0,2*pi,false)
 // Cut three radiused, annular windows from a continuous sheet.
 const a0=.031/2,r=.061,R=.274
 for(let i=0;i<3;i++){
  let a=i*2*pi/3,b=a+2*pi/3,hole=new T.Path()
  const inner=Math.asin(a0/r),outer=Math.asin(a0/R)
  hole.absarc(0,0,r,a+inner,b-inner,false)
  hole.lineTo(R*Math.cos(b-outer),R*Math.sin(b-outer))
  hole.absarc(0,0,R,b-outer,a+outer,true)
  hole.closePath();rim.holes.push(hole)
 }
 const web=new T.ExtrudeGeometry(rim,{curveSegments:36,depth:panelHalf*2-.004,bevelSegments:3,bevelThickness:.002,bevelSize:.002})
 web.translate(0,0,-panelHalf+.002)
 const knob=new T.CylinderGeometry(.5,.5,1,64).rotateX(pi/2)
 return chassis(put=>{
  put(0,0,0,1,1,1,colors[team],0,web)
  for(let [z,d,h,c] of [[.009,.068,.006,0x161a1f],[.029,.052,.037,0x292f36],[.047,.083,.009,0x171b22],[.055,.101,.012,0x1b2029],[.062,.092,.005,0x3e434a],[.065,.043,.003,0x11161e],[.067,.038,.003,0xc5c9ca]])put(0,0,z,d,d,h,c,0,knob)
  for(let j=0;j<3;j++)put(.029*Math.cos(j*2*pi/3),.029*Math.sin(j*2*pi/3),.013,.005,.005,.004,steel,0,cyl)
 }).geometry
}
export function itemShape(k,t){
 if(k==='crystal')return crystalShape()
 if(k==='gemstone'){
  // Revolve the measured field profile, including the flange and hollow bottom.
  const profile=[[3.17,0],[4,0],[4,.25],[3.8,.5],[3.26,.5],[3.11,1.25],[2.96,2.01],[2.81,2.76],[2.67,3.51],[2.52,4.27],[2.22,5.77],[1.92,7.28],[1.62,8.79],[1.04,11.8],[.84,12],[.38,12],[.38,11.9],[.92,11.9],[3.17,.4],[3.17,0]]
  return new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(.0254*r,.0254*z)),36).rotateX(pi/2)
 }
 if(k==='seed')return football()
 if(k==='coral'||k==='algae')return reefPiece(k)
 if(k==='panel')return panelGeometry(t)
 return k==='fuel'?new T.IcosahedronGeometry(.075057,3):new T.SphereGeometry(.0889,12,8)
}
export function itemColor(k,t){return k==='crystal'?dyes[t]:k==='seed'?0xffce21: k==='coral'?0xfff9ea:k==='algae'?0x16d8c3:k==='fuel'?0xffcf25:colors[t]}
export function carpetShadow(){
 let c=document.createElement('canvas');c.width=c.height=64
 let ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,6,32,32,32)
 grad.addColorStop(0,'rgba(0,0,0,.78)');grad.addColorStop(.58,'rgba(0,0,0,.53)');grad.addColorStop(1,'rgba(0,0,0,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 return new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(c)})
}

// The compact CAD format stores RGB only. Restore transparency to the
// hopper sheets by part and surface, leaving the rails and motor groups solid.
const clearSheet=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide,roughness:.38})
function hopperSheet(id,index,a,i){
 const x=a[i],y=Math.abs(a[i+1]),z=a[i+2],red=a[i+9]
 if(id==='windup26')return !index&&red===234&&y>330||index===2&&red===85&&z>188
 if(id==='citrus26')return index===3||index===2&&red===207&&(z>=340||y>310||x>310)
 if(id==='darwin')return index===3||index===4&&red===64
 if(id==='remy')return index===3&&red===230||index===5&&red===204
 return false
}
// 6328 CAD is packed as subassemblies with keyed rollers. Each mesh retains
// its original chassis coordinates until it is attached to a physical joint.
async function advantageRig(b,updates){
 const data=await bin(b.m.id+'-rig'),n=data.indexOf(10)
 const info=JSON.parse(new TextDecoder().decode(data.subarray(0,n)))
 const bytes=data.slice(n+1),a=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
 const root=new T.Group(),parts=Array.from({length:b.m.teamModel?9:b.manta||b.remy?7:5},()=>new T.Group())
 let at=0
 for(const {index,motor,axis,c,span,r,count} of info){
  const group=parts[index],p=new Float32Array(count/12*9),rgb=new Float32Array(p.length),color=new T.Color()
  const sheets=[],solid=[]
  for(let i=at,j=0;i<at+count;i+=12){
   if(!motor&&b.hopper){
    const dst=hopperSheet(b.m.id,index,a,i)?sheets:solid
    dst.push(j/3,j/3+1,j/3+2)
   }
   let red=a[i+9],green=a[i+10],blue=a[i+11]
   if(b.m.id==='citrus25'&&[5,6,7].includes(index)&&red>128&&green<112&&blue<99)color.set(0x69be48)
   else if(!index&&a[i+2]>22&&a[i+2]<225&&(red>105&&green<83&&blue<89||blue>110&&red<79&&green<124))color.set(colors[b.team])
   else color.setRGB(red/255,green/255,blue/255,T.SRGBColorSpace)
   for(let k=0;k<9;k+=3){
    p[j]=a[i+k]*.001;p[j+1]=a[i+k+1]*.001;p[j+2]=a[i+k+2]*.001
    rgb[j++]=color.r;rgb[j++]=color.g;rgb[j++]=color.b
   }
  }
  at+=count
  const obj=mesh(p,rgb)
  if(sheets.length){
   const panel=new T.Mesh(new T.BufferGeometry(),clearSheet)
   for(const [name,attr] of Object.entries(obj.geometry.attributes))panel.geometry.setAttribute(name,attr)
   panel.geometry.setIndex(sheets)
   panel.name='Polycarbonate'
   group.add(panel)
   if(!solid.length)continue
   obj.geometry.setIndex(solid)
  }
  if(!motor){group.add(obj);continue}
  const axle=new T.Group()
  axle.name=motor
  axle.position.set(...c.map(v=>v*.001));obj.position.copy(axle.position).negate()
  const stripe=chassis(put=>{
   if(axis==='y'&&r>=26&&span>=98)for(const k of [-1,1]){
    const y=k*(span*.0005+.001)
    put(0,y,0,.0013*r,.004,.0013*r,steel,0,shapes.roller)
    put(.0003*r,y+.003*k,0,.00075*r,.004,.00018*r,amber)
   }
   if(axis==='y')put(0,0,.001*r,.00043*r,.00095*span,.0038,0xffb44e)
   else put(0,r*.001,0,.00043*r,.0038,span*.00095,0xffb44e)
  })
  axle.add(obj,stripe);group.add(axle)
  updates.push(bot=>{
   const q=bot.ma
   axle.rotation[axis]=motor==='drum'?-bot.rotor:motor==='pickup'?bot.roller:motor==='rear'?-bot.roller:
    motor==='algae'?(q?.algae??bot.roller)*(c[0]>180?1:-1):motor==='tunnel'?(q?.tunnel??bot.belt)*Math.sign(c[1]):
    motor==='upper'?bot.rotor*1.13:-bot.belt
  })
 }
 function joint(i,x,y,z){
  let pivot=new T.Group()
  pivot.position.set(x,y,z);parts[i].position.set(-x,-y,-z)
  pivot.add(parts[i]);root.add(pivot);return pivot
 }
 root.add(parts[0])
 const bib={manta:[6328,.441,.081],darwin:[6328,.427,.099],baja25:[3467,.448,.124],citrus25:[1678,.392,.089],citrus26:[1678,.408,.104],remy:[8324,.427,.1]}[b.m.id]
 if(bib)root.add(chassis(put=>{
  const [n,width,z]=bib
  for(const s of [-1,1])marking(put,n,s,width,false,z)
 }))
 if(b.m.id==='citrus25'){
  // The team event photo shows a black side panel and violet light bar
  // over the fixed Beta mast. Keep the carriage and inner stage free.
  root.add(chassis((put,bar)=>{
   put(-.175,.247,.718,.184,.009,.572,0x121421)
   for(const s of [-1,1]){
    put(-.175+s*.093,.247,.715,.006,.013,.58,0x313041)
    put(-.175+s*.09,.243,.729,.008,.008,.566,0x8b46c1)
   }
   put(-.175,.247,1.021,.205,.028,.038,0x313341)
   for(let i=0;i<15;i++)put(-.261+.012*i,.263,1.024,.009,.004,.012,0xe8c3ff)
   lettering(bar,'SUBLIME',.175,.74,.154,.038,0x9bd050,.254,1,.004)
   for(const [name,h] of [['CITRUS',.9],['CIRCUITS',.858]]){
    lettering(bar,name,.175,h,.133,.022,0xededee,.254,1,.003)
   }
   for(let j=0;j<6;j++)put(-.177,.253,.45+.033*j,.084+j%3*.018,.003,.008,0x797b8c)
  }))
  const algae=joint(1,-.303,0,.178),wrist=joint(4,-.17,0,.47)
  const backLink=joint(5,.144,0,.236),frontLink=joint(6,.272,0,.182)
  root.add(parts[2],parts[3],parts[7],parts[8])
  shaft(parts[7],updates,.283,0,.382,.036,.596,'pickup',0x252930)
  parts[7].add(chassis(put=>{
   for(let j=-5;j<=5;j++)put(.283,j*.052,.382,.075,.023,.075,j%2?0x5aaf3a:0x23282c,0,shapes.roller)
  }))
  wrist.add(chassis((put,bar)=>{
   for(const k of [-1,1]){
    bar(.165,k*.082,.038,.364,k*.102,.101,.018,steel)
    bar(.165,k*.082,.038,.364,k*.102,-.101,.018,steel)
   }
  }))
  for(const k of [-1,1])shaft(wrist,updates,.364,0,k*.101,.034,.187,k>0?'gripTop':'gripBottom',k>0?0x232725:0xdbb328)
  updates.push(q=>{
   const lift=(q.elevator??.49)-.49
   const ext=grip(q)[0]-.195
   algae.rotation.y=q.type==='algae'&&!q.hang?-1.79*q.deploy:0
   parts[2].position.z=.5*lift;parts[3].position.z=lift
   wrist.position.set(-.17+ext,0,.47+lift)
   wrist.rotation.y=(q.wristAngle??-.15)+.15
   const a=1.335*q.deploy
   backLink.rotation.y=frontLink.rotation.y=a
   parts[7].position.set(.343*Math.sin(a),0,.343*(Math.cos(a)-1))
   parts[8].position.x=q.deploy*.13
  })
 }else if(b.m.id==='baja25'){
  root.add(parts[1],parts[2])
  const arm=joint(3,.23,0,.23)
  shaft(arm,updates,.204,0,.242,.044,.393,'pickup',0xe35a38,true)
  for(let k of [-1,1])shaft(parts[2],updates,.252,0,.28+k*.099,.035,.275,k>0?'gripTop':'gripBottom',k>0?0x151e27:0xd85234,true)
  updates.push(q=>{
   const lift=(q.elevator??.49)-.49
   parts[1].position.z=lift*.51
   parts[2].position.set(grip(q)[0]-.253,0,.32+lift)
   arm.rotation.y=1.18*q.deploy
  })
 }else if(b.m.id==='citrus26'){
  // Limestone uses two rigid stages. The original assembly's third
  // group contains the rear and side sheets. It must never follow the nose.
  const roller=joint(1,.309,0,.169),hood=joint(4,-.286,0,.509)
  const carriage=parts[2],shell=parts[3]
  carriage.name='Slotted front carriage';shell.name='Rigid upper hopper'
  root.add(carriage,shell)
  const charcoal=0x1b2022,trim=0x68777d,lime=0x85c532
  const sheet=chassis(put=>{
   put(.343,0,.42,.005,.653,.261,0x293237)
   for(const s of [-1,1])put(.137,s*.353,.411,.406,.00318,.252,0x41494b)
  })
  sheet.material=clearSheet.clone();sheet.material.opacity=.74
  carriage.add(sheet)
  carriage.add(chassis((put,bar)=>{
   for(const side of [-1,1]){
    const y=side*.356
    put(.34,y,.418,.013,.021,.27,charcoal)
    put(.139,y,.543,.411,.008,.012,charcoal)
    for(const h of [.318,.476]){
     put(.142,y,h,.338,.003,.0127,0x0a0e10)
     for(const u of [-.027,.311])put(u,y,h,.013,.005,.013,charcoal,0,shapes.roller)
    }
    bar(.166,y,.29,.272,y,.436,.013,charcoal)
    for(let i=0;i<7;i++)put(.341,y+side*.011,.31+.035*i,.006,.007,.006,steel,0,shapes.roller)
   }
   put(.343,0,.542,.014,.702,.013,charcoal)
   lettering(bar,'CITRUS CIRCUITS',0,.446,.364,.032,0xe8ece7,.35,0,.004)
  }))
  const upper=chassis(put=>{
   // Bent corrugated back and paired 3/4 inch tube supports.
   put(.119,0,.531,.437,.642,.005,0x1b2228)
   for(const side of [-1,1])put(.115,side*.315,.434,.422,.003,.189,0x30383e)
   put(-.089,0,.467,.005,.639,.139,0x182028,[0,-.14,0])
  })
  upper.material=clearSheet.clone();upper.material.opacity=.87;shell.add(upper)
  shell.add(chassis(put=>{
   for(const side of [-1,1]){
    put(.122,side*.311,.52,.432,.01905,.01905,charcoal)
    for(let n=0;n<4;n++)put(-.065+.124*n,side*.311,.535,.009,.009,.006,steel,0,shapes.post)
    put(.278,side*.278,.372,.019,.018,.313,trim)
    put(.295,side*.258,.504,.061,.046,.031,charcoal)
    put(.318,side*.258,.484,.016,.042,.038,lime)
   }
   put(.28,0,.504,.026,.572,.026,charcoal)
  }))
  root.add(chassis(put=>{
   for(const k of [-1,1]){
    put(.276,k*.279,.311,.029,.029,.25,charcoal)
    for(const h of [.318,.476]){
     put(.285,k*.362,h,.0508,.003,.0508,trim,0,shapes.roller)
     put(.285,k*.367,h,.0127,.008,.0127,steel,0,shapes.roller)
    }
   }
  }))
  // The main drum and two hood rollers are present in the source mesh.
  shaft(hood,updates,.177,0,-.058,.018,.558,'upper',0x2c2d2a)
  shaft(roller,updates,.3,0,-.047,.0254,.606,'pickup',0x252626)
  shaft(roller,updates,.242,0,-.008,.015875,.602,'pickup',charcoal)
  for(const k of [0,1])shaft(roller,updates,.126+.055*k,0,.013,.00794,.604,'feed',charcoal)
  updates.push(q=>{
   roller.rotation.y=-1.63*(1-q.deploy)-(q.skid||0)/.31
   carriage.position.x=q.hopper.front-.332
   shell.position.z=q.hang?.clamped?Math.max(0,.182-q.hang.up):q.hang?.reach?.182*q.hang.reach:Math.max(0,q.hopper.crown-.55)
   hood.rotation.y=.1745-q.hoodAngle
  })
 }else if(b.m.id==='windup26'){
  const hood=joint(1,-.215,0,.48)
  root.add(parts[2],parts[3])
  updates.push(q=>{
   hood.rotation.y=.1745-q.hoodAngle
   parts[2].position.set(.29*q.deploy,0,-.09*q.deploy)
   parts[3].position.x=q.hopper.front-.332
  })
  weave(root,updates)
 }else if(b.remy){
  const drum=joint(1,-.104,0,.425),hood=joint(2,-.10331,0,.423),hooks=joint(6,-.290,0,.512)
  root.add(parts[3],parts[4],parts[5])
  updates.push(bot=>{
   const d=bot.hopper.angle,x=d*Math.cos(rackTilt)
   parts[3].position.set(x,0,-d*Math.sin(rackTilt)+(bot.skid||0))
   parts[4].position.x=parts[5].position.x=x
   drum.rotation.y=bot.rotor;hood.rotation.y=bot.hoodAngle
   hooks.rotation.y=-(bot.hang?.hookAngle||0)
  })
 }else if(b.note){
  const intake=joint(1,...notePivot)
  root.add(chassis((put,bar)=>{
   for(const k of [-1,1])lettering(bar,'MECO',0,.086,.151,.036,0xfff8f4,.231,k,.005)
  }))
  // 160 degrees measured between stops. Thin team strip on the practice chassis.
  root.add(chassis(put=>{for(let k of [-1,1])put(0,k*.224,.086,.437,.01,.059,colors[b.team])}))
  updates.push(bot=>intake.rotation.y=-160*rad*(1-bot.deploy)-(bot.skid||0)/.21)
 }else if(b.darwin){
  const hood=joint(1,-.264,0,.486),intake=joint(2,.317,0,.186)
  root.add(parts[3],parts[4])
  updates.push(bot=>{
   hood.rotation.y=10*rad-bot.hoodAngle
   intake.rotation.y=maxSlam-bot.hopper.angle-(bot.skid||0)/.31
   parts[3].position.x=bot.hopper.front-darwinFront(maxSlam)
   parts[4].position.z=bot.hopper.crown-.55
  })
 }else{
  root.add(parts[1],parts[2],parts[3])
  const wrist=joint(4,.1148,0,.243),cage=joint(5,-.0508,.3429,.32),arm=joint(6,-.28575,0,.28575)
  const angle=82*rad
  updates.push(bot=>{
   const q=bot.ma
   let inner=Math.max(.0254,q.travel+.32417+.0254-.88821)
   let middle=Math.max(0,inner-.8636+.2032)
   parts[1].position.set(.0825+middle*Math.cos(angle)-.085,0,.029+middle*Math.sin(angle)-.028953)
   parts[2].position.set(.0825+inner*Math.cos(angle)-.088604,0,.029+inner*Math.sin(angle)-.056446)
   const x=stageX(q.travel),z=stageZ(q.travel)
   parts[3].position.set(x-.114798,0,z-.242732)
   wrist.position.set(x,0,z);wrist.rotation.y=-q.wrist
   arm.rotation.y=q.ground
   cage.rotation.x=q.arm-35*rad
  })
 }
 return root
}

// Fold the REEFSCAPE hooks along the frame rails, then winch the robot
// toward a fixed contact on the cage. The two links keep their length.
function cageHooks(b,root,updates){
 const {group,attach,truss,hub,motor}=hardware(root,updates,{chassis,shapes,shaft,steel,dark})
 const paint=b.m.teamModel?.assembly?.accent||dark
 const x=.125,z=.214,L=.377
 for(const k of [-1,1]){
  const y=k*.058,arm=group(root,x,y,z),fore=group(arm,L,0,0),hook=group(fore,L,0,0)
  arm.name='Cage shoulder';hook.name='Cage hook'
  attach(root,put=>{
   motor(put,x,y-.049*k,z,k)
   hub(put,x,y+.009*k,z,.042,k,paint)
  })
  for(const [member,s] of [[arm,0],[fore,1]])attach(member,put=>{
   truss(put,0,s*k*.019,0,L,0,.042,.011,s?steel:dark,10)
   hub(put,L,.024*k,0,.022,k,paint)
  })
  const latch=group(hook,.038,0,-.039)
  attach(hook,(put,bar)=>{
   bar(-.029,k*.019,0,.011,k*.019,.068,.021,paint)
   bar(.011,k*.019,.068,.078,k*.019,.043,.021,paint)
   put(.079,k*.019,.024,.021,.029,.049,steel)
   put(.02,k*.019,-.032,.043,.023,.022,steel)
  })
  attach(latch,put=>put(.028,k*.019,0,.064,.012,.013,amber))
  updates.push(q=>{
   const t=q.hang?.reach||0
   const dx=.15+((q.hang?.grip?.[0]??.475)-x-.15)*t
   const dz=.09+((q.hang?.grip?.[2]??.6585)-z-.09)*t
   const a=Math.acos(Math.min(1,Math.hypot(dx,dz)/(2*L)))
   arm.rotation.y=-Math.atan2(dz,dx)-a
   fore.rotation.y=2*a
   hook.rotation.y=-arm.rotation.y-fore.rotation.y
   latch.rotation.y=-.87*(q.hang?.close||0)
  })
 }
}
// Filler mechanisms are mounted from the first frame. The drum, telescoping
// rails and carriage are driven by the same stroke that raises the chassis.
function climbKit(b,root,updates){
 if(b.m.id==='citrus26')return
 if(b.m.id==='downpour'){
  const boom=new T.Group()
  boom.position.set(.29,0,.415)
  root.add(boom)
  boom.name='Pivot hooks'
  boom.add(chassis((put,bar)=>{
   for(let k of [-1,1]){
    const y=k*.12
    bar(0,y,0,.192,y,.282,.027,steel)
    bar(.192,y,.282,.26,y,.282,.025,0xe3b33d)
    bar(.26,y,.282,.26,y,.239,.019,0xe3b33d)
   }
   put(0,0,0,.061,.307,.061,dark,0,shapes.roller)
  }))
  updates.push(q=>{boom.rotation.y=-2.86*(1-(q.hang?.reach||0))+.61*(q.hang?.lift||0)})
  return
 }
 const hh=b.m.game==='heist'
 const team=colors[b.team],rail=hh?.259:.073,base=hh?0:.301
 const seat=hh?.681:.421,stages=hh?3:5
 const fixed=chassis((put,bar)=>{
  for(const k of [-1,1]){
   let y=k*rail
   put(base,y,.204,.119,.095,.051,dark)
   put(base,y,(.17+seat)/2,.081,.073,seat-.17,0x273e53)
   put(base+.043,y,(.212+seat)/2,.009,.043,seat-.212,team)
   bar(base-.155,y,.205,base,y,seat-.04,.018,steel)
   put(base,y,seat-.023,.089,.081,.024,amber)
   put(base-.106,y,.243,.082,.042,.082,dark,0,shapes.roller)
  }
  put(base-.105,0,.243,.014,2*rail+.07,.014,steel,0,shapes.roller)
  put(base-.105,0,.243,.066,.093,.066,0x203447,0,shapes.roller)
 })
 root.add(fixed)
 const mast=[]
 for(let i=1;i<=stages;i++){
  const width=.068-i*.009,length=hh?.411:.308
  const tubes=chassis(put=>{
   for(let s of [-1,1]){
    const y=rail*s
    put(base,y,seat-length/2,width,width,length,i%2?0x87a7c3:0x42596c)
    put(base,y,seat-.011,width+.004,width+.005,.016,team)
   }
  })
  mast.push(tubes);root.add(tubes)
 }
 const lift=new T.Group();root.add(lift)
 const bridge=chassis(put=>{
  put(base,0,0,.055,2*rail+.052,.031,0x425b78)
  for(let s of [-1,1]){
   put(base,s*rail,.017,.051,.054,.042,team)
   put(base,s*rail,.03,.033,.062,.033,amber,0,shapes.roller)
  }
  if(hh)put(0,0,-.041,.413,.026,.026,steel)
 })
 lift.add(bridge)
 const jaws=[]
 for(let s of [-1,1]){
  const hand=new T.Group();lift.add(hand);jaws.push(hand)
  if(hh){
   hand.add(chassis(put=>{
    for(let side of [-1,1]){
     put(0,side*rail,.022,.027,.068,.138,team)
     put(-s*.018,side*rail,.033,.009,.091,.096,0x131d26)
     put(-s*.055,side*rail,-.038,.115,.045,.025,0x384e64)
    }
    put(0,0,-.038,.029,.545,.024,steel)
   }))
  }else{
   const boom=chassis(put=>{
    put(0,s*rail,-.02,.157,.022,.031,steel)
    put(.044,s*rail,-.001,.086,.028,.059,team)
    put(.089,s*rail,-.029,.019,.03,.083,team)
    put(.034,s*rail,.021,.093,.032,.012,0x10191f)
    put(-.052,s*rail,-.017,.036,.036,.036,amber,0,shapes.roller)
    put(-.127,s*rail,-.035,.177,.021,.023,0x6b8397)
   })
   const latch=chassis(put=>{
    put(.035,0,0,.081,.019,.014,amber)
    put(0,0,0,.023,.034,.023,dark,0,shapes.roller)
   })
   latch.position.set(.006,s*rail,-.068);hand.add(boom,latch)
   updates.push(bot=>latch.rotation.y=(1-(bot.hang?.close||0))*1.27)
  }
 }
 const cables=chassis(put=>{for(const k of [-1,1])put(base-.048,rail*k,0,.005,.005,1,0xffc25d)})
 const winch=chassis(put=>{
  for(let i=-5;i<=5;i++)put(0,i*.005,0,.065,.004,.065,0xf7ae44,0,shapes.roller)
  put(0,0,.033,.021,.064,.003,0xf9e1a5)
  for(let k of [-1,1])put(0,.031*k,0,.071,.008,.071,steel,0,shapes.roller)
 })
 winch.position.set(base-.106,0,.243);root.add(winch,cables)
 updates.push(bot=>{
  const h=bot.hang,reached=h?.reach||0,closed=h?.close||0,up=h?.up||0
  const travel=hh?reached-up:(bot.dock.z-.004-seat+.055)*reached-up
  mast.forEach((arm,i)=>arm.position.z=travel*(i+1)/stages)
  lift.position.z=seat+travel
  cables.position.z=(.25+seat+travel)/2;cables.scale.z=seat+travel-.25
  winch.rotation.y=travel/.032
  jaws.forEach((hand,i)=>{
   if(hh)hand.position.x=(i*2-1)*(.217-.03*closed)
   else hand.position.x=base+.224*reached
  })
 })
}
