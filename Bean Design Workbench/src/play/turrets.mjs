import {opRace,feed26,slideWeb} from './op-hardware.mjs'
import {dye} from './dye-rotor.mjs'
import {cover} from './tension-net.mjs'
// The three rotor machines share stock, shafts and bearings, but use
// different frames, conveyors, hopper panels and turret structures.
import * as T from 'three'
import {webPlate} from './hardware.mjs'
const {sin,cos,PI,atan2,hypot}=Math
const black=0x13171b,graphite=0x292c32,slate=0x454a52,alu=0xbfc5c9,white=0xf3f2ec,teal=0x09878e,gold=0xd1ae61,red=0xcb2736,blue=0x2659af
const sides=[-1,1]
function arc(put,x,y,z,r,w,h,c,start=0,stop=2*PI,n=36){
 const d=(stop-start)/n
 for(let i=0;i<n;i++){
  const a=start+(i+.5)*d
  put(x+r*cos(a),y+r*sin(a),z,w,(r+w*.28)*Math.abs(d)*1.022,h,c,a)
 }
}
function clear(mesh,opacity=.47){
 mesh.material=mesh.material.clone()
 Object.assign(mesh.material,{transparent:true,opacity,depthWrite:false,roughness:.49})
}
export function turrets(b,root,updates,kit,tools){
 const {group,attach,hub,truss,stars,belt,motor}=tools,{shapes,shaft}=kit
 const {id,x,assembly:a}=b.teamFuel,{height:z,flywheel:r,nose}=a
 const high=id==='ripcurrent',op=id==='op26',bronco=id==='cyclone'
 const cy=a.pivotY
 const W=b.hy-(op?.084:.047),rear=-b.hx+.043,chamfer=high?.122:0
 const colour=high?teal:op?white:alu,H=high?.538:op?.506:.526
 const wall=(put,x1,y1,x2,y2,z,h,w,c,web=0)=>{
  const d=hypot(x2-x1,y2-y1)
  put((x1+x2)/2,(y1+y2)/2,z,d,w,h,c,atan2(y2-y1,x2-x1),web?webPlate(web):undefined)
 }
 const fixed=op?[[.29,W],[rear,W],[rear,.015],[x,.015],...Array.from({length:13},(_,i)=>[x+.199*sin(i*PI/12),cy+.199*cos(i*PI/12)]),[.29,-W]]:[[.29,W],[rear+chamfer,W],...(high?[[rear,W-chamfer],[rear,-W+chamfer]]:[[rear,-W]]),...(high?[[rear+chamfer,-W]]:[]),[.29,-W]]
 function walls(put,glass){
  for(let i=1;i<fixed.length;i++){
   const [u,v]=fixed[i-1],[j,k]=fixed[i]
   if(op&&i>=4&&i<fixed.length-1){if(!glass)wall(put,u,v,j,k,H,.008,.008,black);continue}
   if(glass)wall(put,u,v,j,k,(H+.175)/2,H-.175,.003,high?0x30353a:0xb4c4cc)
   else{
    wall(put,u,v,j,k,H,.011,.012,high?teal:black)
    wall(put,u,v,j,k,.19,.045,.013,high?teal:graphite,6)
    if(high&&Math.abs(v)!==Math.abs(k)){
     // Paired diagonal webs visible through the chamfered polycarbonate.
     const a=atan2(k-v,j-u),mid=(u+j)/2,side=(v+k)/2
     for(let level=0;level<4;level++){
      const z=.267+.074*level
      for(const sign of sides)put(mid,side,z,.177,.009,.009,teal,[0,sign*.414,a])
      put(mid,side,z-.035,.166,.011,.008,teal,a)
     }
    }
    for(const [f,g] of [[u,v],[j,k]])put(f,g,(H+.17)/2,.013,.014,H-.17,high?teal:black)
    for(let n=0;n<9;n++)put(u+(j-u)*n/9,v+(k-v)*n/9,H-.006,.008,.008,.01,slate,0,shapes.post)
   }
  }
 }
 clear(attach(root,put=>walls(put,true)),high?.68:op?.21:.17)
 attach(root,(put,bar)=>{
  walls(put,false)
  for(const s of sides){
   const y=s*W
   put(.147,y,.21,.436,.027,.033,black)
   put(.235,y,.222,.253,.03,.012,alu)
   for(let n=0;n<Math.floor((H-.198)/.018);n++)put(.288,y,.199+.018*n,.019,.02,.006,slate)
   if(bronco){
    put(-.043,y,.235,.566,.009,.079,black)
    for(const u of [-.285,-.26,.14,.165])bar(u,y+s*.006,.259,u+.031,y+s*.006,.211,.009,white)
    for(let j=0;j<10;j++)put(-.296+.053*j,y+s*.007,.202,.008,.006,.008,alu,0,shapes.roller)
   }
   if(high){
    truss(put,rear+.101,y,.226,.275,.226,.092,.006,teal,9)
    for(let n=0;n<13;n++)put(rear+.122+.04*n,y+s*.006,.193,.008,.008,.008,alu,0,shapes.roller)
   }
   if(op){
    truss(put,-.324,y,.202,.221,.208,.069,.009,alu,10)
    bar(-.291,y,.211,-.108,y,.437,.018,alu)
    bar(-.108,y,.437,.095,y,.22,.016,alu)
    truss(put,-.318,s*.21,.211,-.255,.407,.09,.008,graphite,4)
    put(-.279,s*.209,.31,.029,.032,.21,alu)
    bar(-.3,y,.245,-.26,s*.185,.416,.018,black)
   }
  }
  if(high){
   put(rear+.022,0,H+.003,.036,2*(W-chamfer),.011,black)
   for(let i=-16;i<=16;i++)put(rear+.023,.013*i,H+.011,.014,.010,.006,0xffeb9e)
   // Horizontal triangulated bridge carries the bearing at its rear edge.
   for(const s of sides){
    for(const dx of [-.19,-.12])bar(x+dx,0,.513,x+dx,s*W,.513,.012,graphite)
    for(let j=0;j<6;j++)bar(x-(j%2?.12:.19),s*W*j/6,.513,x-(j%2?.19:.12),s*W*(j+1)/6,.513,.008,graphite)
    bar(x-.175,s*.313,.513,x-.025,s*.173,.513,.012,graphite)
    bar(x-.121,s*.279,.513,x+.067,s*.157,.513,.009,black)
   }
  }
 })
 const slide=group(root),offset=op?.297:high?.295:.289
 slide.name='Linear pickup and extending hopper'
 const rail=high?graphite:op?white:alu,fw=W-.019
 const arm=group(slide)
 arm.name='Rack follower'
 const pickup=(x,h,d,w,c)=>shaft(arm,updates,x,0,h,d,w,'pickup',c)
 pickup(nose,.086,a.radius,2*fw-.032,high?0x1a1c1f:black)
 pickup(nose-.042,op?.174:.194,op?.0254:high?.032:.038,2*fw-.041,high?0xf2f0eb:op?0x34383b:black)
 if(!high&&!op)pickup(nose-.116,.276,.027,2*fw-.038,bronco?0x535861:graphite)
 else if(high){
  shaft(root,updates,.421,0,.202,.02,.625,'pickup',black)
  attach(root,(put,bar)=>{
   for(const sign of sides){
    const y=sign*.315
    truss(put,.291,y,.254,.421,.202,.048,.008,graphite,3)
    hub(put,.421,y,.202,.019,sign,graphite)
   }
  })
 }
 attach(arm,(put,bar)=>{
  for(const s of sides){
   const y=s*fw
   if(!op){
   truss(put,nose,y,.087,nose-.118,.274,.079,.011,rail,4)
   truss(put,nose-.103,y,.264,nose-.288,.226,.063,.01,rail,4)
   put(nose-.043,y,.312,.107,.009,.126,rail,[0,-.29,0])
   }else truss(put,nose,y,.086,nose-.059,.264,.039,.006,alu,4)
   for(const [u,v] of (op?[[nose,.086],[nose-.042,.174]]:[[nose,.086],[nose-.042,.194],[nose-.116,.276]])){
    hub(put,u,y+s*.011,v,.023,s,high?graphite:bronco?red:alu)
   }
   belt(bar,nose,y+s*.02,.086,nose-.042,op?.174:.194,.022)
   if(!op)belt(bar,nose-.042,y+s*.02,.194,nose-.116,.276,.022)
   if(!op||s===1)motor(put,nose-.188,y-s*.062,.269,s)
   if(bronco)for(let n=0;n<9;n++)put(nose-.18+.018*n,y+s*.009,.251,.009,.004,.009,black,0,shapes.roller)
  }
 })
 if(op)clear(attach(slide,put=>{
  for(const s of sides){slideWeb(put,s*fw,true);slideWeb(put,s*(fw-.012),false)}
 }),.52)
 attach(slide,(put,bar)=>{
  for(const s of sides){
   const y=s*fw
   put(nose-.268,y,.232,.436,.018,.023,graphite)
   put(nose-.247,y,.207,.346,.022,.012,alu)
   if(high){
    for(let j=0;j<35;j++)put(nose-.012-.009*j,y,.219,.005,.022,.018,black)
    put(nose-.038,y,.34,.082,.012,.36,graphite)
    for(let j=0;j<10;j++)for(const dx of [.012,.068])put(nose-dx,y+s*.008,.192+j*.034,.006,.006,.006,alu,0,shapes.roller)
    for(let j=0;j<5;j++)put(nose-.048,y,.179+.036*j,.015,.024,.061,slate)
   }
   if(op){
    put(nose-.17,y,.355,.332,.003,.136,white,0,undefined,'P583')
    for(let n=0;n<5;n++)put(nose-.27+.049*n,y+s*.006,.355,.026,.004,.028,[blue,slate,black,blue,red][n],.09)
   }
  }
  put(nose-.004,0,high?.24:.32,.013,2*fw,.024,rail)
  put(nose-.012,0,H-.02,.014,2*fw,.014,rail)
  for(const s of sides)put(nose-.012,s*fw,(H+.28)/2,.015,.017,H-.29,rail)
  if(op){
   put(nose-.012,0,.383,.0016,2*fw,.116,white,0,undefined,'P581')
   put(nose-.032,0,.287,.0254,.705,.0508,alu,0,undefined,'P550')
   for(const s of sides)for(let i=0;i<5;i++)bar(nose-.046-.056*i,s*fw,.218,nose-.102-.056*i,s*fw,.293,.016,alu)
  }
  if(bronco){
   for(const h of [.249,.31])put(nose-.007,0,h,.013,2*fw,.012,alu)
   for(const s of sides)bar(nose-.027,s*fw,.291,nose-.278,s*fw,.22,.018,black)
  }
 })
 clear(attach(slide,put=>{
  for(const s of sides)put(nose-.18,fw*s,(H+(high?.192:.25))/2,.34,.004,H-(high?.192:.26),high?0x394049:alu)
  put(nose-.009,0,(H+(high?.222:.32))/2,.004,fw*2,H-(high?.24:.34),high?0x363941:alu)
 }),high?.89:.32)
 updates.push(q=>{
  slide.position.x=(q.deploy-1)*offset
  // A sliding follower keeps the lowest tire above the top seam until
  // the intake has passed the bumper, then cams it down to the carpet.
  const exposed=Math.min(1,Math.max(0,(nose+slide.position.x-b.hx-a.radius-.018)/.089))
  arm.position.z=(q.skid||0)+(.184+a.radius-.086)*(1-exposed*exposed*(3-2*exposed))
 })
 if(op){
  feed26(root,updates,kit,tools,x,cy)
 }else if(bronco){
  cycloneTower(root,x,z,r,rear,H,fw,updates,kit,tools)
  return
 }else{
  const cx=-.014,R=.302
  const rotor=group(root,cx,0,.215)
  rotor.name='Dye rotor with curved vanes'
  attach(root,(put,bar)=>{
   arc(put,cx,0,.224,R,.009,.076,graphite,-.36,2*PI-.81,41)
   arc(put,cx,0,.268,R,.012,.009,black)
   arc(put,cx,0,.184,R-.015,.04,.012,slate)
   for(let i=0;i<20;i++){
    let u=cx+R*cos(i*PI/10),v=R*sin(i*PI/10)
    put(u,v,.23,.009,.009,.095,black,0,shapes.post)
   }
   for(const s of sides){
    put(.208,s*.236,.246,.059,.059,.092,black,0,shapes.post)
    put(.208,s*.236,.293,.053,.053,.01,slate,0,shapes.post)
    bar(.263,s*.295,.249,.091,s*.147,.242,.012,graphite)
   }
  })
  attach(rotor,(put,bar)=>{
   put(0,0,0,2*R-.022,2*R-.022,.009,slate,0,shapes.post)
   arc(put,0,0,.012,.142,.037,.019,black)
   for(let i=0;i<8;i++){
    const f=i*PI/4,d=.33
    bar(.078*cos(f),.078*sin(f),.022,.172*cos(f+d),.172*sin(f+d),.022,.022,black)
    bar(.172*cos(f+d),.172*sin(f+d),.022,.248*cos(f+d*.78),.248*sin(f+d*.78),.022,.019,graphite)
    put(.265*cos(f),.265*sin(f),.008,.012,.012,.012,alu,0,shapes.post)
   }
  })
  updates.push(q=>rotor.rotation.z=q.belt*.139)
  const gate=group(root,x+.092,cy,.302)
  attach(gate,put=>{
   put(0,0,0,.089,.089,.098,black,0,shapes.post)
   for(let n=-1;n<2;n++)arc(put,0,0,n*.038,.05,.023,.022,graphite,0,PI*1.4,13)
  })
  updates.push(q=>gate.rotation.z=-q.belt*.54)
 }
 const head=group(root,x,cy,z),hood=group(head)
 head.name='Turret';hood.name='Hood sector'
 const race=high?.174:op?.11:.155,level=high?.514:op?.405:.422
 if(op)opRace(root,head,hood,slide,updates,kit,tools,x,cy,z,level)
 attach(root,(put,bar)=>{
  if(cy){
   for(const s of sides){
    const u=x+s*.135
    bar(u,cy-.142,level,u,cy+.142,level,.012,alu)
    for(const j of sides)bar(u,cy+.109*j,level,u+.025*s,cy+.113*j,.208,.013,graphite)
    bar(u,cy+.113,level,u+.025*s,cy-.113,.209,.009,alu)
   }
   arc(put,x,cy,level-.052,.094,.011,.063,graphite)
   arc(put,x,cy,level-.012,.128,.013,.01,alu)
  }
  arc(put,x,cy,level,race,.025,.017,black)
  arc(put,x,cy,level+.009,race+.009,.005,.007,slate)
  for(let n=0;n<24;n++){
   const f=n*PI/12
   put(x+race*cos(f),cy+race*sin(f),level+.011,.006,.006,.005,alu,0,shapes.post)
  }
  for(const s of sides){
   const u=x-.046,v=cy+s*(race+.018)
   put(u,v,level-.041,.057,.057,.084,black,0,shapes.post)
   put(u,v,level,.047,.047,.013,slate,0,shapes.post)
   if(high){
    arc(put,x,0,H+.004,.165,.018,.009,black,s<0?-PI:0,s<0?0:PI,24)
    for(let i=0;i<9;i++)arc(put,x,0,H+.006,.137,.009,.008,black,PI*i/9+(s<0?PI:0),PI*(i+.73)/9+(s<0?PI:0),3)
    bar(u,v,level-.012,rear+.089,s*(W-.028),H-.01,.014,black)
    for(let j=0;j<2;j++)bar(rear+.017,s*.16,.316,rear+.024,s*(.09+j*.13),.506,.014,graphite)
   }
  }
 })
 attach(head,(put,bar)=>{
  const dz=level-z
  arc(put,0,0,dz,race-.021,.024,.013,graphite)
  arc(put,0,0,-.097,.094,.014,.009,black)
  for(const s of sides){
   for(const d of [-1,1]){
    bar(.061*d,.077*s,-.096,.114*d,.084*s,dz,.009,graphite)
    bar(.061*d,.077*s,-.096,-.048*d,.105*s,dz,.008,op?alu:black)
   }
   truss(put,-.115,s*.1,dz,.108,dz,.048,.007,graphite,5)
   truss(put,-.079,s*.095,-.076,.064,.012,.051,.009,graphite,3)
   hub(put,0,s*.108,0,.034,s,slate)
   if(high){
    motor(put,-.065,s*.047,-.032,s)
    motor(put,-.065,s*.047,-.094,s)
   }else{
    motor(put,-.066,s*.05,-.048,s)
    if(s<0)motor(put,.004,s*.05,-.081,s)
   }
   belt(bar,-.066,s*.114,-.048,0,0,.022,black)
  }
  if(cy){
   // Side cheeks and timing drive rotate about the actual corner.
   for(const s of sides){
    const y=.094*s
    bar(-.087,y,.018,.054,y,.055,.017,alu)
    bar(-.087,y,-.064,-.087,y,.018,.011,alu)
    for(const u of [-.066,0,.051])hub(put,u,y,.004,.018,s,op?blue:slate)
    put(-.048,y,.049,.08,.009,.021,op?alu:graphite)
   }
  }
  // Camera above the far cheek follows the barrel.
  put(-.096,.081,.031,.038,.056,.022,black)
  put(-.114,.081,.036,.009,.035,.018,high?0x92cf53:blue)
  put(-.123,.081,.037,.013,.014,.014,black,0,shapes.wheel)
 })
 const mainWheel=shaft(head,updates,0,0,0,r,.166,'upper',high?0xd2b767:op?0x383a3e:0xe6c76c,true)
 // Visible tread and rotating wire loom in the 6:18–7:01 turret closeups.
 if(op){
  attach(mainWheel,put=>{
   for(const s of sides)put(0,.029*s,0,2*r+.001,.054,2*r+.001,s>0?0x56b659:blue,0,shapes.roller)
  })
  attach(head,(put,bar)=>{
   for(const s of sides){
    const y=.122*s
    put(-.071,y,-.026,.055,.027,.06,black)
    for(let n=0;n<7;n++)put(-.093+.007*n,y+s*.014,-.025,.003,.004,.038,slate)
    bar(-.085,y,-.046,-.112,y,-.022,.005,red)
    bar(-.112,y,-.022,-.10,y,.058,.005,red)
    bar(-.10,y,.058,-.025,y,.072,.005,red)
    bar(-.025,y,.072,0,y,.023,.005,red)
   }
  })
 }
 attach(hood,(put,bar)=>{
  const rad=r+.13
  for(let n=0;n<9;n++){
   const f=-.68+n*.084
   put(rad*cos(f),0,rad*sin(f),.007,.165,.016,high?graphite:alu,[0,-f,0])
  }
  for(const s of sides){
   const y=.09*s
   truss(put,0,y,0,rad,-.012,.044,.006,high?graphite:alu,4)
   bar(.037,y,-.015,rad*.805,y,-.099,.012,high?black:alu)
   hub(put,rad,y,0,.018,s,slate)
  }
 })
 if(op)for(const s of sides)shaft(hood,updates,r+.142,s*.052,0,.0254,.027,'lower',blue)
 else shaft(hood,updates,r+.132,0,0,.018,.17,'lower',high?black:slate)
 updates.push(q=>{head.rotation.z=q.turretYaw;hood.rotation.y=-q.hoodAngle})
 // Leave the bearing and rotating hood clear throughout extension.
 cover(root,updates,H,fw,x,cy)
}

// Cyclone. The tower in the corner is the fixed end of the cantilever.
// The four-inch flywheel is offset from the vertical inlet by the nip radius.
function cycloneTower(root,x,z,r,rear,H,fw,updates,kit,tools){
 const {attach,group,truss,hub,motor,belt}=tools,{shapes,shaft}=kit
 const R=dye.radius,level=.429,nip=r+.066
 const tub=group(root,x,0,0)
 tub.name='22-inch dye rotor'
 attach(tub,(put,bar)=>{
  arc(put,0,0,.163,.186,.187,.009,slate)
  for(let i=0;i<5;i++)arc(put,0,0,.181+.022*i,R+.002*i,.009,.024,graphite)
  arc(put,0,0,.29,R+.012,.021,.009,black)
  arc(put,0,0,.215,.087,.012,.094,black)
  for(let i=0;i<32;i++){
   const f=PI*i/16
   put(.287*cos(f),.287*sin(f),.296,.007,.007,.006,alu,0,shapes.post)
   put(.265*cos(f),.265*sin(f),.169,.007,.007,.006,black,0,shapes.post)
  }
  for(const s of sides){
   bar(.17,s*.262,.292,.31,s*.343,.319,.024,graphite)
   put(-.23,s*.265,.23,.12,.14,.022,black,-s*.71)
  }
  // A single square corner post, two cameras and the sheet-metal bridge.
  const u=-.269,v=.292
  put(u,v,.303,.0381,.0381,.27,alu)
  put(u-.024,v,.309,.016,.016,.239,black,0,shapes.post)
  for(let i=0;i<14;i++)put(u,v-.02,.196+.015*i,.005,.004,.005,black,0,shapes.roller)
  put(u+.018,v,.381,.055,.055,.081,graphite,0,shapes.post)
  for(const s of sides){
   put(u,v*s,.46,.061,.086,.041,black)
   put(u-.034,v*s,.46,.021,.035,.034,slate,0,shapes.wheel)
   put(u-.045,v*s,.46,.006,.021,.021,black,0,shapes.wheel)
   if(s<0)put(u,v*s,.312,.018,.018,.26,graphite)
   bar(u+s*.025,v+s*.024,level,-.09+s*.067,.083+s*.068,level,.017,alu)
  }
  put(-.17,.184,level,.278,.083,.009,alu,-.823)
  for(const h of [.403,.422,.438])arc(put,0,0,h,.113,.035,.011,h===.422?black:alu)
  for(let n=0;n<42;n++)put(.131*cos(n*PI/21),.131*sin(n*PI/21),.433,.008,.008,.01,slate,0,shapes.post)
 })
 const hook=group(tub,0,0,.224)
 hook.name='Coaxial wedge hook'
 attach(hook,(put,bar)=>{
  arc(put,0,0,.048,.096,.023,.127,graphite)
  for(const s of sides){
   arc(put,.134,.113,.052+s*.033,.119,.018,.02,black,-PI*.63,-PI*.16,15)
   bar(.097,-.002,.052+s*.033,.161,-.003,.052+s*.033,.013,graphite)
  }
  for(let j=0;j<6;j++)put(.119+.023*j,.005*j*j,.032,.027,.021,.113-.015*j,slate,j*.21)
 })
 for(const s of sides)shaft(hook,updates,.005,.091*s,.095,.025,.044,q=>-s*q.hopper.dye.wheels,black)
 const head=group(tub,0,0,z),hood=group(head,-nip,0,0)
 head.name='Turret';hood.name='Floating hood'
 attach(head,(put,bar)=>{
  arc(put,0,0,level-z+.016,.115,.025,.008,slate)
  for(const s of sides){
   const y=s*.106
   truss(put,-.165,y,-.018,.103,-.018,.04,.009,alu,12)
   motor(put,-nip,.043*s,0,s)
   hub(put,-nip,y,0,.031,s,graphite)
   hub(put,.089,y,-.018,.019,s,slate)
   belt(bar,-nip,y+.015*s,0,.089,-.018,.022,black)
   for(let i=0;i<9;i++)put(-.091+i*.02,y+s*.006,-.03,.006,.006,.006,slate,0,shapes.roller)
  }
  put(-.177,0,.008,.039,.067,.034,black)
  put(-.2,0,.008,.013,.029,.029,slate,0,shapes.wheel)
 })
 shaft(head,updates,-nip,0,0,r,.116,'upper',graphite)
 attach(hood,(put,bar)=>{
  for(const s of sides){
   const y=s*.084
   truss(put,0,y,.004,.192,.02,.033,.006,alu,6)
   bar(.022,y,-.025,.184,y,-.028,.009,alu)
   bar(.109,y,-.028,.19,y,.025,.008,alu)
   for(const h of [-.029,0,.029])hub(put,.185,y,h,.011,s,slate)
   hub(put,.02,y,-.016,.019,s,black)
  }
 })
 for(const h of [-.029,0,.029])shaft(hood,updates,.185,0,h,.0127,.153,'lower',h?black:gold)
 updates.push(q=>{
  hook.rotation.z=q.hopper.dye.angle
  head.rotation.z=q.turretYaw
  hood.rotation.y=-q.hoodAngle
 })
 cover(root,updates,H,fw,x)
 cover(root,updates,H,fw,x,0,rear)
}
