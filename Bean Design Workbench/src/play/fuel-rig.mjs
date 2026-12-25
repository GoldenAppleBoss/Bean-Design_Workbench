import {fuelDetails} from './identity.mjs'
import * as T from 'three'
import {outlet,feedLanes,bedHeight} from './machine.mjs'
const black=0x12171d,carbon=0x262c33,alloy=0xbcc4cb
const panels=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.48,depthWrite:false,roughness:.36})
export function fuelRig(b,root,updates,kit,tools){
 const {group,attach,truss,belt,hub,motor}=tools
 const {shaft,shapes,weave,steel}=kit,t=b.m.teamModel,{id,style,stages,assembly}=t
 const {x,z,flywheel:r,clearance}=outlet(t)
 const {shell,accent}=assembly,lanes=feedLanes(t),turret=lanes===1
 const rod=(p,...args)=>shaft(p,updates,...args)
 const sides=[-1,1],poofs=id==='poofs26',op=id==='op26',bear=id==='bear26',valor=id==='downpour'
 const half=turret?.111:.302,body=group(root),front=group(root)
 body.name='Conveyor and feeder';front.name='Hopper carriage'
 const deck=group(root,x,0,z),hood=group(deck)
 deck.name=turret?'Turret':'Drum';hood.name='Hood'
 const bed=v=>bedHeight(assembly,v)-.075
 const thick=poofs||bear,top=poofs?.581:op?.542:bear?.565:.55
 attach(body,(put,bar)=>{
  for(const k of sides){
   const y=k*.321
   truss(put,-.13,y,bed(-.13)-.012,.332,bed(.332)-.012,.048,.012,shell,10)
   truss(put,x-.064,y,.174,.032,top,.05,.009,accent)
   truss(put,.032,y,top,.032,.195,.04,.012,shell)
   for(let j=0;j<stages;j++){
    const u=-.105+.423*j/(stages-1)
    hub(put,u,y+k*.008,bed(u)-.022,.016,k,j%2?alloy:accent)
   }
   belt(bar,-.105,y+.014*k,bed(-.105)-.022,.318,bed(.318)-.022,.017)
   put(.176,y,.269,.327,.026,.019,steel)
   for(let j=0;j<5;j++)put(.064+j*.056,y+k*.009,.269,.008,.015,.008,black,0,shapes.roller)
   if(!turret){
    const a=x-.059
    truss(put,a,y,.182,x,z,.082,.012,shell,7)
    truss(put,a,y,.182,x+.122,.344,.076,.012,accent,5)
    truss(put,x+.122,y,.344,x,z,.052,.012,shell)
    truss(put,x,y,z,.022,top,.044,.012,shell)
    motor(put,x-.023,y-k*.055,.241,k)
    motor(put,x+.094,y-k*.055,.244,k)
    belt(bar,x,y+.022*k,z,x-.023,.241,.031)
    belt(bar,x+.105,y+.021*k,.341,x+.094,.244,.019)
    for(const [u,v,size] of [[x,z,.035],[x-.023,.241,.03],[x+.094,.244,.021],[x+.105,.341,.023]])hub(put,u,y+.021*k,v,size,k)
   }else{
    truss(put,x-.107,k*.143,.177,x-.088,.347,.064,.01,shell)
    truss(put,x-.101,k*.143,.337,.041,.17,.048,.012,accent)
    motor(put,x-.064,k*.119,.207,k)
   }
  }
  if(!turret)for(let j=0;j<=lanes;j++){
   const y=.616*(j/lanes-.5)
   bar(-.061,y,.203,x+.04,y,.328,.009,steel)
   bar(x+.04,y,.328,x+.046,y,.42,.009,carbon)
  }
  if(poofs){
   for(let j=-3;j<=3;j++){
    const y=j*.085
    bar(-.112,y,bed(-.112),.332,y,bed(.332),.043,black)
   }
  }
 })
 for(let i=0;i<stages;i++){
  const u=-.105+.423*i/(stages-1)
  rod(body,u,0,bed(u)-.022,.021,.608,'feed',poofs?black:valor?i%2?0xbba451:black:i%3?carbon:accent)
 }
 if(poofs){
  const treads=attach(body,(put)=>{
   for(let i=0;i<8;i++)for(let j=-3;j<=3;j++){
    const u=-.108+i*.05
    put(u,j*.085,bed(u)+.024,.008,.044,.003,0x555c64)
   }
  })
  updates.push(q=>{treads.position.x=.05-(q.belt*.036)%.05;treads.position.z=treads.position.x*assembly.slope})
 }
 // Side webs telescope with the actual wall and remain attached at the rear posts.
 const side=group(root,.029,0,0)
 attach(side,(put,bar)=>{
  for(const k of sides){
   const y=k*.326
   for(const h of [.256,top])put(.5,y,h,1,.014,.014,shell)
   if(thick)truss(put,0,y,.283,1,.283,.054,.013,accent,12)
   if(!poofs)for(let i=0;i<4;i++){
    const u=i/4
    bar(u,y,.277,u+.25,y,top,.005,carbon)
    if(!op)bar(u+.25,y,.277,u,y,top,.005,carbon)
   }
   if(op||bear||valor)put(.76,y,top-.054,.48,.016,.105,shell)
   if(poofs)put(.5,y,top-.016,1,.024,.021,black)
  }
 })
 attach(side,put=>{
  for(const k of sides)put(.5,k*.323,(top+.263)/2,1,.004,top-.263,poofs?0x1e2530:0x8da4b0)
 }).material=panels
 attach(front,(put,bar)=>{
  for(const k of sides){
   const y=k*.324
   truss(put,0,y,.227,0,top,.03,.012,shell,6)
   hub(put,-.004,y,.256,.024,k)
   if(bear||poofs||op)truss(put,-.158,y,.22,0,.309,.052,.011,accent)
  }
  put(0,0,top,.024,.668,.019,shell)
  put(0,0,.265,.018,.656,.016,shell)
  if(op||valor)put(.002,0,top-.051,.012,.644,.097,shell)
  if(poofs)for(let i=0;i<12;i++)bar(.012,-.314+i*.052,.271,.012,-.262+i*.052,.309,.009,accent)
  if(!poofs)for(let j=-4;j<=4;j++)bar(0,j*.069,.269,0,(j+.4)*.069,top,.004,carbon)
 })
 attach(front,put=>put(0,0,(top+.265)/2,.004,.642,top-.265,poofs?0x151b24:0x8295a4)).material=panels
 updates.push(q=>{
  const wall=q.hopper.front
  front.position.x=wall;side.scale.x=wall-.029
  deck.rotation.z=q.turretYaw;hood.rotation.y=-q.hoodAngle
 })
 fuelDetails(t,root,body,front,side,deck,hood,updates,kit,tools)
 weave(root,updates,top,poofs)
 if(turret){
  if(op){
   const cleats=attach(body,put=>{
    for(let i=0;i<7;i++)for(const k of sides)put(-.102+i*.04,k*.068,.237,.009,.043,.004,alloy)
   })
   updates.push(q=>cleats.position.x=.04-(q.belt*.036)%.04)
   rod(body,-.098,0,.242,.029,.155,'feed',carbon)
   rod(body,-.142,0,.291,.034,.154,'feed',black)
  }else{
  const radius=id==='cyclone'?.2794:.217
  const center=.068
  const carousel=group(body,center,0,.209)
  carousel.name='Singulator'
  attach(carousel,(put,bar)=>{
   put(0,0,0,radius*2,radius*2,.012,carbon,0,shapes.post)
   put(0,0,.011,.105,.105,.025,accent,0,shapes.post)
   const pockets=id==='cyclone'?8:6
   for(let i=0;i<pockets;i++){
    const a=i*2*Math.PI/pockets
    bar(0,0,.017,radius*Math.cos(a),radius*Math.sin(a),.017,.014,accent)
    put(radius*.86*Math.cos(a),radius*.86*Math.sin(a),.036,.022,.022,.056,steel,0,shapes.post)
   }
  })
  updates.push(q=>carousel.rotation.z=q.belt*.123)
  }
  attach(body,(put,bar)=>{
   put(x,0,.355,.314,.314,.021,shell,0,shapes.post)
   for(let i=0;i<40;i++){
    const a=i*Math.PI/20
    put(x+.153*Math.cos(a),.153*Math.sin(a),.367,.012,.013,.016,steel,a)
   }
   if(op)for(const k of sides){
    bar(.199,.068*k,.216,-.094,.068*k,.211,.042,black)
    bar(-.102,.069*k,.213,x,.069*k,.349,.021,carbon)
   }
  })
  attach(deck,(put,bar)=>{
   put(0,0,.386-z,.289,.289,.019,carbon,0,shapes.post)
   for(const k of sides){
    const y=k*(half+.015)
    truss(put,-.126,y,.389-z,.095,.389-z,.046,.012,accent)
    truss(put,.093,y,.389-z,0,0,.041,.013,shell)
    truss(put,-.119,y,.389-z,0,0,.042,.013,shell)
    hub(put,0,y+.007*k,0,.033,k,accent)
    motor(put,-.095,k*.067,-.042,k)
    belt(bar,0,y+.017*k,0,-.095,-.042,.027)
   }
  })
 }
 // Flywheel surfaces and hood guides are concentric with the release arc.
 rod(deck,0,0,0,r,half*2,'lower',id==='omega26'?0x698ade:black,true)
 for(let j=0;j<lanes;j++){
  const y=turret?0:(j+.5-lanes/2)*.606/lanes
  rod(body,x+.096,y,z-.167,.031,half*1.85/lanes,'feed',accent)
  rod(body,x+.035,y,z-.121,.029,half*1.82/lanes,'feed',carbon)
 }
 const R=clearance+.076
 attach(hood,(put,bar)=>{
  const n=turret?2:lanes
  for(let j=0;j<=n;j++){
   const y=half*(2*j/n-1)
   for(let k=-3;k<1;k++){
    const a=.18*k
    bar(R*Math.cos(a),y,R*Math.sin(a),R*Math.cos(a+.18),y,R*Math.sin(a+.18),.009,steel)
   }
   bar(R,y,0,R,y,.101,.01,shell)
   if(!j||j===n){
    truss(put,0,y,0,R,.094,.032,.009,accent)
    truss(put,0,y,0,R,-.057,.03,.009,shell)
    hub(put,0,y,0,.027,j?1:-1)
   }
  }
  put(R,0,.097,.014,half*2,.015,accent)
 })
 if(bear){
  attach(hood,put=>{
   for(let i=0;i<13;i++){
    const a=(i-8)*.068
    put(R*Math.cos(a),0,R*Math.sin(a),.006,.608,.014,alloy,[0,-a,0])
   }
  })
 }else{
  const rollers=poofs||id==='windup26'?2:1
  for(let i=0;i<rollers;i++)rod(hood,R+.023,0,.02-.062*i,.0254,half*2,'upper',op?alloy:accent)
 }
}
