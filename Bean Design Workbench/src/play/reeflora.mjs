// Meter-scale reconstructions of the 2025 machines. The binder photographs
// determine the architecture. Link lengths and hidden rigging are estimates.
import {lightningFork,lightningDress,lightningAux,spars,crossPlate} from './op-hardware.mjs'
import {webPlate} from './hardware.mjs'
import {lettering} from './drums.mjs'
import {grip,carried} from './teams.mjs'
import {mounts} from './reef-cage.mjs'

const metal=0xcdd1d7, steel=0x79838e, ink=0x151820, tire=0x0c0d10,
 white=0xfffdf0, gold=0xe49310, sand=0xdac787, blue=0x0749b4,
 sky=0x3585cf, green=0x4cfe92, sides=[-1,1], PI=Math.PI

export function reefFlora(b,root,updates,kit,tools){
 const {shapes,shaft}=kit
 const {group,attach,truss,hub,belt,motor,stars}=tools
 const rod=(p,...a)=>shaft(p,updates,...a)
 const tag=(p,name)=>{p.name=name;return p}
 const lift=q=>Math.min(1,Math.max(0,q.bargeLift??0))
 // Negative rotation about local Y aims the +X release axis upward.
 const pitch=q=>q.wristAngle??(-.15-.76*lift(q))
 const toolBack=(q,d)=>q.type==='algae'?d:0
 const barY=(put,x,y,z,w,r,c)=>put(x,y,z,r*2,w,r*2,c,0,shapes.roller)
 const barZ=(put,x,y,z,w,r,c)=>put(x,y,z,r*2,r*2,w,c,0,shapes.post)
 // Stacked segmented roller, including free axle between the treads.
 function drum(p,x,y,z,w,r,cols,kind,axis='y',sign=1,fill=.56){
  const wheel=attach(p,put=>{
   const tube=axis==='y'?barY:barZ
   tube(put,0,0,0,w,.008,metal)
   const step=w/cols.length
   cols.forEach((c,i)=>{
    if(!c)return
    const d=step*(i+.5)-w/2,Y=axis==='y'?d:0,Z=d-Y
    tube(put,0,Y,Z,step*fill,r,c)
    put(r-.0006,Y,Z,.002,axis==='y'?step*fill:.006,axis==='y'?.006:step*fill,c===tire?0x40434a:steel)
    tube(put,0,Y,Z,step*fill+.005,r*.65,ink)
   })
  })
  wheel.name=kind;wheel.position.set(x,y,z)
  updates.push(q=>wheel.rotation[axis]=sign*(kind==='capture'?15*(q.hang?.close||0):kind==='pickup'?q.roller:kind==='feed'?q.belt:kind==='common'?q.roller+q.rotor+q.belt:q.rotor+q.belt))
 }
 function cog(put,x,y,z,r,c){
  barY(put,x,y,z,.009,r,c)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   put(x+r*Math.cos(a),y,z+r*Math.sin(a),r*.19,.008,r*.25,c,[0,-a,0])
   if(i%2===0)barY(put,x+.68*r*Math.cos(a),y,z+.68*r*Math.sin(a),.011,.13*r,ink)
  }
  barY(put,x,y,z,.014,.32*r,steel)
 }
 function panel(put,x,y,z,w,c){
  put(x,y,z,w,.004,.103,c)
  for(let i=0;i<4;i++){
   const a=x+(i-1.5)*w/4
   put(a,y+Math.sign(y)*.003,z+.012,w*.165,.003,.014,i===1?sky:steel)
   put(a,y+Math.sign(y)*.003,z-.01,w*.125,.003,.006,0x899198)
  }
 }
 // Segmented energy chain with a rolling return bend.
 function chain(parent,x,y,h,c=ink){
  attach(parent,(put,bar)=>{
   for(const s of sides){
    put(x+s*.055,y,h/2,.022,.033,h,c)
    for(let i=.014;i<h;i+=.027)put(x+s*.055,y,i,.023,.035,.004,0x393f47)
   }
   for(let i=0;i<10;i++){
    const a=PI*i/10,d=PI*(i+1)/10
    bar(x+.055*Math.cos(a),y,-.055*Math.sin(a),x+.055*Math.cos(d),y,-.055*Math.sin(d),.023,c)
   }
  })
 }
 function pivots(put,x,y,z,s,r=.035,c=metal){
  hub(put,x,y,z,r,s,c)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   barY(put,x+.69*r*Math.cos(a),y+s*.011,z+.69*r*Math.sin(a),.006,.0025,i%2?metal:tire)
  }
 }
 // A raised waiting pose clears the folded intake. At a low scoring
 // position the loaded wrist keeps the collector out of its sweep.
 function transfer(q,height,clearance){
  const [cx,,cz]=grip(q),d=toolBack(q,clearance),a=pitch(q)
  const x=cx-d*Math.cos(a),target=cz+d*Math.sin(a)
  const wait=!q.load&&!q.placing&&!q.acquire
  // The side climber has its own linkage. Leave the empty wrist above
  // the folded front rollers while the robot pulls up to the cage.
  const folded=1-(q.deploy??0)*(1-lift(q))
  const z=wait?Math.max(target,.49+(height-.49)*folded):target
  const available=Math.max(0,Math.min(1,(z-height+.12)/.12))
  return {x,z,fold:folded*(wait?1:.35+.65*available)}
 }
 const t=b.m.teamModel
 // Interior power distribution, wire trays, strain relief and motor harnesses.
 attach(root,(put,bar)=>{
  for(const s of sides){
   const x=t.id==='spectre'?.14:-.198,y=.269*s
   put(x,y,.194,.133,.061,.019,ink)
   put(x,y,.205,.122,.051,.005,steel)
   for(let i=0;i<5;i++){
    const X=x+.021*(i-2),Y=y-.018*s
    put(X,Y,.214,.015,.019,.016,ink)
    put(X,Y,.223,.01,.009,.004,i===2?0x34e56b:0xb59755)
    bar(X,Y,.209,X-.014,Y-.032*s,.219,.006,i%2?ink:0xa52126)
    bar(X-.014,Y-.032*s,.219,x-.072,Y-.057*s,.19,.006,ink)
   }
   for(let j=0;j<3;j++){
    const Y=y-.011*j*s,C=[0x21212a,0xb2322e,0x282937][j]
    bar(x-.062,Y,.207,x-.097,Y,.213,.007,C)
    bar(x-.097,Y,.213,x-.103,Y-.096*s,.228,.007,C)
    bar(x-.103,Y-.096*s,.228,x-.054,Y-.108*s,.183,.007,C)
   }
  }
 })
 // Lightning. Narrow trussed tower, floating clear pickup, three distinct
 // transfer roller axes, and one slotted side of the cage guide per rail.
 if(t.id==='op25'){
  // Forward is the scoring face. The straightener takes coral through the back.
  root.rotation.z=PI
  lightningDress(root,kit,tools)
  const take=tag(group(root,.362,0,.207),'Lightning pickup')
  const top=group(take,.027,0,.044)
  const inner=group(root,-.058,0), carriage=group(root)
  inner.name='Elevator stage';carriage.name='Carriage';top.name='Floating roller'
  const link=tag(group(carriage),'Lightning pivot arm')
  const hand=tag(group(root),'Lightning gripper')
  link.rotation.order=hand.rotation.order='ZYX'
  link.rotation.z=hand.rotation.z=PI
  const loop=group(root,-.061,.109)
  loop.name='Cable carrier'
  chain(loop,.06,0,.484)
  attach(loop,(put,bar)=>{
   bar(-.01,0,.484,.131,0,.484,.017,ink)
   bar(.117,0,.484,.117,-.06,.408,.018,ink)
  })
  attach(root,(put,bar)=>{
   for(const s of sides){
    const y=.174*s
    spars(put,-.092,y,.633,false)
    put(-.053,y,.575,.017,.026,.883,steel)
    put(-.084,y+.019*s,.72,.01,.006,.51,0xc6b0ff)

    truss(put,-.096,y,.168,.128,.164,.062,.014,metal)
    bar(-.147,y+.023*s,.183,-.147,y+.023*s,1.01,.009,tire)
    for(const z of [.194,.973])pivots(put,-.084,y+s*.014,z,s,.03)
    motor(put,-.19,.109*s,.229,s)
    for(const a of [-.312,-.092])bar(a,y,.261,a,.338*s,.264,.013,metal)
    bar(-.147,y+.023*s,1.01,-.092,y,1.01,.016,metal)
    bar(-.147,y+.023*s,.183,-.092,y,.183,.016,metal)
    bar(-.092,y,.354,-.023,y,.477,.02,metal)

    truss(put,.056,.272*s,.157,.362,.207,.053,.009,metal,9)
    truss(put,.09,.272*s,.161,.247,.338,.049,.009,metal,6)
    truss(put,.247,.272*s,.338,.362,.207,.051,.009,metal,5)
    belt(bar,.247,.284*s,.338,.362,.207,.031)
    motor(put,.247,.224*s,.338,s)
    for(const [x,z] of [[.247,.338],[.362,.207]])pivots(put,x,.28*s,z,s)
    bar(.362,.24*s,.207,.362,.296*s,.207,.015,steel)
    bar(.05,.269*s,.168,.05,.174*s,.168,.024,metal)
    for(let i=0;i<3;i++){
     const x=.291-.075*i,Y=(.138-.022*i)*s
     put(x,Y,.284,.0127,.0127,.17,metal,0,shapes.post,"P204")
     put(x,Y,.364,.047,.044,.008,steel)
     bar(x,Y,.365,x-.058,Y*.92,.365,.008,metal)
    }
   }
   crossPlate(put)
   put(-.094,0,.206,.044,.36,.032,metal)
   bar(-.112,.147,.952,.061,.147,.952,.016,ink)
   for(const s of sides){
    bar(.249,.148*s,.34,.177,.126*s,.379,.011,metal)
    bar(.177,.126*s,.379,.105,.173*s,.342,.012,metal)
    put(.113,.163*s,.386,.037,.032,.052,ink)
    put(.113,.163*s,.413,.032,.026,.008,0xd04727)
    bar(.113,.163*s,.411,.063,.138*s,.403,.007,ink)
    bar(.063,.138*s,.403,-.031,.146*s,.242,.008,ink)
   }
   for(let i=-8;i<=8;i++){
    const a=i*.17
    put(-.239,.071*Math.sin(a),.25-.071*Math.cos(a),.275,.0125,.004,0x373e49,[a,0,0])
   }
   for(const s of sides)for(const x of [-.356,-.22,-.126]){
    put(x,.071*s,.225,.041,.005,.071,0x353940)
    barY(put,x,.076*s,.219,.012,.0045,ink)
   }
  }).name='Fixed elevator and supports'
  for(const s of sides){
   for(let i=0;i<3;i++)drum(root,.291-.075*i,s*(.138-.022*i),.286,.114,.0381,[blue,blue,blue,blue],'feed','z',s,.89)
   rod(root,.249,s*.057,.217,.034,.108,'feed',sky)
   rod(root,.117,s*.052,.246,.029,.096,'feed',ink)
  }
  const cover=attach(take,(put,bar)=>{
   for(const s of sides){
    put(.135,s*.255,-.085,.327,.00635,.063,0xb6d7e9,[0,.567,0],undefined,"P136-R5")
    put(.089,s*.122,.024,.178,.226,.004,0xbbdeef,[0,.13,0])
   }
  })
  cover.material=cover.material.clone();cover.material.opacity=.34;cover.material.transparent=true;cover.material.depthWrite=false
  attach(take,(put,bar)=>{
   for(const s of sides){
    const y=.264*s
    truss(put,0,y,0,.272,-.172,.055,.008,metal,8)
    truss(put,0,y,0,.187,-.037,.035,.007,metal,6)
    belt(bar,0,y+.012*s,0,.272,-.172,.021)
    belt(bar,.187,y+.012*s,-.037,.272,-.172,.021)
    for(const [x,z] of [[0,0],[.187,-.037],[.272,-.172]])hub(put,x,y,z,.022,s)
    for(let j=0;j<11;j++){
     const x=.022+.021*j
     put(x,y+.005*s,-.632*x,.006,.006,.006,steel,0,shapes.roller)
    }
   }
  })
  // The 20-inch shaft folds just above the bumper. Both driven rows
  // move on the cheek plates, the floating row pivots relative to them.
  stars(take,.272,0,-.172,.031,.508,16,ink,'y','pickup')
  stars(take,.187,0,-.037,.044,.504,12,0x0d30a5,'y','pickup')
  attach(top,(put,bar)=>{
   for(const s of sides){
    truss(put,0,.246*s,0,.116,-.012,.039,.008,metal)
    belt(bar,0,.253*s,0,.116,-.012,.017)
    hub(put,.116,.252*s,-.012,.023,s)
   }
   barY(put,.116,0,-.012,.497,.013,metal)
   for(let j=-3;j<=3;j++)barY(put,.116,.07*j,-.012,.042,.016,0xe4e6e9)
  })
  for(let i=-3;i<=3;i++)for(const s of sides)stars(top,.116,.07*i+.013*s,-.012,.061,.014,1,0x1338b6,'y','pickup')
  attach(inner,(put,bar)=>{
   for(const s of sides){
    spars(put,.04,.129*s,.623,true)
    put(.009,.137*s,.553,.012,.014,.79,ink)
    belt(bar,.064,.113*s,.17,.064,.92,.012)
    for(const z of [.173,.923])hub(put,.038,.15*s,z,.021,s)
   }
   for(const z of [.162,1.091])put(.035,0,z,.27,.022,.048,metal,[PI/2,0,PI/2],webPlate(9),z>.5?'P313':'P314')
  })
  carriage.position.x=-.195
  const forkPivot=group(carriage,.195,0,0)
  attach(forkPivot,(put,bar)=>{
   for(const s of sides){
    truss(put,-.027,.11*s,-.129,-.195,0,.064,.007,metal)
    truss(put,-.032,.109*s,.053,-.195,0,.049,.007,metal)
    motor(put,-.05,.044*s,-.053,s)
    truss(put,-.036,.116*s,-.129,-.036,.053,.042,.009,metal,5)
    truss(put,-.169,.11*s,-.027,-.169,.053,.033,.008,metal,2)
    belt(bar,-.05,.103*s,-.053,-.195,0,.021)
    for(const x of [-.13,-.111,-.092,-.073])barY(put,x,.115*s,(x+.195)*.32,.009,.0035,ink)
    cog(put,-.195,.092*s,0,.061,metal)
    for(const z of [-.091,.054])hub(put,-.036,.119*s,z,.022,s)
   }
   put(-.082,0,-.083,.175,.213,.034,metal,0,undefined,"P336")
   put(-.195,0,0,.01905,.226,.01905,steel,0,shapes.roller,"P338")
  })
  attach(link,(put,bar)=>{
   for(const s of sides){
    const y=.066*s
    put(.1285,y,0,.257,.0032,.052,metal,0,webPlate(8),s>0?"P517":"P518")
    put(.127,0,s*.026,.254,.0032,.132,metal,[PI/2,0,0],webPlate(7),"P515")
    bar(.009,y,.03,.052,y,-.031,.012,metal)
    for(let i=0;i<8;i++)barZ(put,.021+.03*i,y*.93,.027,.004,.0028,steel)
    belt(bar,.004,y+.012*s,.003,.263,.001,.024)
    pivots(put,.003,y,0,s,.045,metal)
    hub(put,.264,y+.014*s,0,.034,s)
   }
   for(const x of [.057,.194,.269])barY(put,x,0,0,.152,.009,steel)
  })
  lightningFork(hand,updates,kit,tools)
  updates.push(q=>{
   const {z,fold}=transfer(q,.897,.268)
   take.rotation.y=q.inspector?-q.inspector.intake*PI/180:-2.182*fold
   top.rotation.y=q.inspector?-q.inspector.float*PI/180:q.acquire?-.24*Math.sin(PI*Math.min(1,q.acquire.age/.27)):0
   // OPR25-A50. The hand and chain-driven wrist share one rigid pitch.
   const a=pitch(q)
   const height=q.inspector?.height??Math.max(.255,z+.362*Math.sin(a))
   carriage.position.set(-.195,0,height)
   link.rotation.y=a
   inner.position.z=Math.min(.84,Math.max(0,height-.897))
   loop.position.z=.472+.43*(height-.49)
   hand.position.set(-.195-.362*Math.cos(a),0,height-.362*Math.sin(a));hand.rotation.y=a
  })
  lightningAux(root,updates,kit,tools)
 }
 // Spectre, binder pp. 6–9. Both moving tubes nest *inside* the
 // single fixed tube under the dead axle. The cage slider runs outside it.
 if(t.id==='spectre'){
  const axle=-.223,h=.289,offset=.095
  const boom=tag(group(root,axle,0,h),'Spectre shoulder')
  const stages=[boom,group(boom),group(boom)]
  const wrist=tag(group(stages[2],.537,0,-offset),'Spectre wrist')
  const hand=tag(group(wrist,.099,0,-.038),'Dual-axis gripper')
  const slider=tag(group(boom),'Cage shoulder')
  const pawl=tag(group(slider),'Cage hook')
  attach(root,(put,bar)=>{
   put(.34,0,.151,.033,.465,.031,sand)
   put(.195,0,.141,.168,.194,.073,ink)
   put(.195,0,.18,.141,.178,.012,steel)
   put(.195,0,.187,.12,.144,.006,ink)
   for(const s of sides){
    const y=.139*s
    put(.208,.067*s,.194,.018,.017,.013,s>0?0xb73030:tire)
    bar(.21,.067*s,.196,.118,.086*s,.205,.009,s>0?0xb73030:tire)
    for(const side of [.128,.145]){
     const Y=side*s
     truss(put,-.322,Y,.133,axle,h,.051,.008,metal,5)
     truss(put,-.028,Y,.135,axle,h,.049,.008,metal,7)
     truss(put,-.3,Y,.16,-.012,.155,.042,.008,steel,9)
     bar(-.224,Y,.289,-.17,Y,.158,.009,metal)
    }
    for(let i=0;i<3;i++){
     motor(put,-.197+.064*i,.181*s,.159,-s)
     cog(put,-.197+.064*i,s*.105,.16,.029,steel)
    }
    pivots(put,axle,.152*s,h,s,.033,metal)
    belt(bar,axle,.118*s,h,-.171,.164,.038)
    put(-.232,.172*s,.237,.013,.009,.159,green)
    for(let j=0;j<10;j++)put(-.232,.18*s,.17+j*.015,.015,.005,.006,0xadffb6)
    bar(-.23,.16*s,.286,-.06,.16*s,.164,.008,green)
    put(-.108,.181*s,.214,.044,.024,.035,ink)
    put(-.106,.196*s,.219,.032,.013,.031,0xff9d2d,0,shapes.roller)
    // Fore and aft machine-vision pairs attached to the A frames.
    for(const k of sides){
     const x=axle+k*.064,Y=s*.184
     bar(axle,y,.29,x,Y,.252,.013,metal)
     put(x,Y,.251,.044,.055,.042,ink,[0,-k*.28,0])
     put(x+.025*k,Y,.26,.012,.037,.037,steel,[0,-k*.28,0],shapes.wheel)
     put(x+.032*k,Y,.262,.011,.027,.027,tire,[0,-k*.28,0],shapes.wheel)
     put(x+.039*k,Y,.264,.006,.015,.015,0x294257,[0,-k*.28,0],shapes.wheel)
    }
    put(.009,.258*s,.221,.571,.146,.007,ink)
    put(.004,.328*s,.223,.549,.009,.007,metal)
    put(.008,.24*s,.226,.527,.004,.003,steel)
    for(let i=0;i<6;i++){
     const X=-.198+i*.083
     put(X,.277*s,.226,.071,.043,.004,steel)
     put(X,.277*s,.229,.064,.035,.003,tire)
     put(X,.257*s,.23,.018,.004,.003,white)
     put(X,.306*s,.226,.047,.007,.005,i===3?0xdb425d:white)
     put(X,.213*s,.226,.033,.007,.004,white)
     put(X+.019,.2*s,.226,.046,.005,.003,steel)
    }
   }
   barY(put,axle,0,h,.326,.031,steel)
  })
  attach(boom,(put,bar)=>{
   barY(put,0,0,0,.194,.039,ink)
   cog(put,0,-.083,0,.072,metal)
   for(const s of sides){
    const y=.057*s
    truss(put,-.03,y,.018,.025,-offset,.065,.01,metal,4)
    bar(.028,y,.017,.077,y,-offset,.012,metal)
    barY(put,0,y,0,.015,.044,steel)
    barY(put,0,.073*s,0,.017,.029,tire)
    if(s>0)cog(put,0,.083,0,.046,sand)
    for(const [x,z] of [[-.016,-.055],[.042,-.11]]){
     cog(put,x,y,z,.031,steel)
     barY(put,x,y+s*.006,z,.012,.017,metal)
    }
   }
   belt(bar,0,.006,0,.023,-.123,.024,ink)
   put(.27,0,-.043,.427,.033,.021,ink)
   put(.27,.024,-.043,.419,.004,.008,sand)
  })
  for(let i=0;i<3;i++){
   const w=[.078,.0603,.0476][i],y=w/2,L=.537-i*.008
   attach(stages[i],(put,bar)=>{
    for(const s of sides){
     for(const j of sides)truss(put,.005,s*y,-offset+j*.23*w,L,-offset+j*.23*w,.47*w,.0045,i?steel:metal,23)
     put(L/2,s*y,-offset,L,.006,.007,metal)
     put(L/2,0,-offset+s*y,L,w,.005,i?metal:steel)
     if(!i)belt(bar,.019,s*(y+.006),-offset,L-.012,-offset,y+.008,sand)
     put(L-.007,s*(y+.003),-offset,.034,.011,w+.007,metal)
     for(const j of sides)hub(put,L-.007,s*(y+.006),-offset+j*w*.36,.012,s)
    }
    if(i===2){
     put(.524,0,-offset,.04,.056,.051,metal)
     for(const s of sides)hub(put,.537,s*.032,-offset,.027,s)
    }
   })
  }
  // Wrist roller spacing and shaft layout from the final intake CAD.
  attach(hand,(put,bar)=>{
   for(const s of sides){
    const y=.165*s
    truss(put,-.099,y,.038,.047,.088,.037,.008,metal)
    truss(put,-.099,y,.038,.051,-.068,.041,.009,metal)
    truss(put,-.099,y,.038,-.088,-.067,.027,.008,steel)
    bar(-.088,y,-.067,.051,y,-.068,.011,metal)
    bar(-.063,y,.013,.047,y,.088,.012,metal)
    bar(-.099,.032*s,.038,-.099,y,.038,.018,steel)

    belt(bar,.047,y-.035*s,.088,-.062,.008,.016)
    for(const [x,z] of [[-.099,.038],[.047,.088],[.051,-.068],[-.061,.007]])hub(put,x,y+.012*s,z,.019,s)
    barZ(put,-.056,.102*s,.065,.071,.024,ink)
    barZ(put,-.056,.102*s,.097,.007,.025,steel)
    barZ(put,-.056,.102*s,.105,.01,.019,ink)
    for(const z of [.001,-.015]){
     barZ(put,-.045,.105*s,z,.012,.033,sand)
     barZ(put,-.045,.105*s,z+.006,.011,.02,ink)
    }
    barZ(put,-.045,.105*s,-.048,.103,.008,metal)
    put(-.029,.107*s,-.059,.122,.113,.006,steel)
    put(-.006,.052*s,-.052,.042,.023,.009,ink)
    put(.016,.052*s,-.05,.003,.014,.005,green)
    cog(put,-.052,s*.074,.008,.025,sand)
    belt(bar,-.109,s*.033,.043,-.04,.022,.023,sand)
   }
   motor(put,-.062,0,.05,1)
   barY(put,-.049,0,.006,.333,.009,steel)
  })
  drum(hand,.051,0,-.068,.321,.029,Array(8).fill(tire),'common','y',1,.4)
  drum(hand,.047,0,.088,.321,.031,[tire,tire,tire,tire,0,0,0,tire,tire,tire,tire],'common','y',-1,.5)
  for(const s of sides)drum(hand,-.045,.105*s,-.088,.039,.052,[0x143788],'feed','z',s,.84)
  // Paired one-way latches and compliant wheels ride the fixed section.
  attach(slider,(put,bar)=>{
   for(const s of sides){
    const y=.068*s
    truss(put,-.064,y,-.253,.054,-.095,.031,.009,metal,5)
    bar(.061,y,-.253,-.067,y,-.095,.015,metal)
    bar(.061,y,-.253,-.064,y,-.253,.021,ink)
    truss(put,-.063,y,-.142,-.067,-.011,.05,.008,metal,4)
    truss(put,.064,y,-.14,.013,-.02,.054,.009,metal,4)
    truss(put,.061,y,-.135,-.07,-.135,.038,.009,metal,4)
    bar(.057,y,-.108,-.078,y,-.037,.012,metal)
    for(const x of [-.052,.052])hub(put,x,y,-.113,.017,s)
    bar(.032,y,-.053,-.028,y,-.006,.015,metal)
    barZ(put,-.015,.066*s,-.004,.01,.041,metal)
    barZ(put,-.014,.066*s,.003,.007,.015,ink)
    barZ(put,.039,.068*s,-.051,.067,.023,tire)
   }
   barY(put,-.056,0,-.047,.159,.009,ink)
   put(-.017,0,-.032,.118,.135,.011,metal)
  })
  for(const s of sides)drum(slider,-.015,.066*s,-.016,.031,.046,[tire],'capture','z',s,.84)
  attach(pawl,(put,bar)=>{
   for(const s of sides){
    bar(-.058,.066*s,.012,-.012,.021*s,.012,.013,metal)
    bar(-.012,.021*s,.012,.023,.042*s,.012,.013,metal)
   }
  })
  updates.push(q=>{
   const [x,,z]=grip(q),d=(q.deploy??0)*(1-lift(q))
   const a=pitch(q)*(1-d)+.085*d
   const [X,,Z]=q.acquire?carried(q):[x+(.536-x)*d,0,z+(.121-z)*d]
   const rear=toolBack(q,.236)*(1-d)
   const dx=X-(.099+rear)*Math.cos(a)+.038*Math.sin(a)-axle
   const dz=Z+(.099+rear)*Math.sin(a)+.038*Math.cos(a)-h
   const len=Math.sqrt(Math.max(.01,dx*dx+dz*dz-offset*offset))
   const normal=Math.atan2(dz,dx)+Math.atan2(offset,len)
   const r=q.hang?.reach||0
   // Rear pickup while raised, then the carriage returns to the pivot.
   const track=q.hang?.slide??.161,angle=normal+((q.hang?.shoulder??normal)-normal)*r
   boom.rotation.y=-angle
   slider.position.set(.161+(track-.161)*r,0,.252)
   pawl.rotation.y=-(q.hang?.close||0)*.61
   // Nest both tubes at the shoulder before the pull. Fold the tool
   // back above the front bumper as the boom swings down.
   const travel=(len-.537)*(1-r)
   stages[1].position.x=travel*.5;stages[2].position.x=travel
   wrist.rotation.y=(a+angle)*(1-r)+(.06-2.18*(q.hang?.lift||0))*r
  })
 }
 // Aurelia. Coaxial independent collect arms, four blue frames nested in
 // depth, an exposed bevel pair and a twin vertical-axis differential tool.
 if(t.id==='aurelia'){
  const base=tag(group(root,-.053,0,.198),'Tilting elevator')
  const frames=[base,group(base),group(base),group(base)], carriage=group(base)
  const hand=tag(group(root),'Differential wrist')
  const coral=tag(group(root,.251,0,.265),'Coral intake'),algae=tag(group(root,.251,0,.265),'Algae intake')
  attach(root,(put,bar)=>{
   for(const s of sides){
    const y=s*.306
    truss(put,-.266,y,.165,.273,.171,.045,.027,blue,16)
    truss(put,.112,y,.154,.251,.265,.074,.012,ink)
    hub(put,.251,y,.265,.04,s,blue)
    cog(put,-.053,s*.192,.198,.081,ink)
    motor(put,-.193,s*.115,.218,s)
    belt(bar,-.193,.192*s,.218,-.055,.201,.037)
    bar(-.203,s*.189,.177,-.053,s*.166,.198,.021,metal)
   }
   barY(put,-.053,0,.198,.371,.028,ink)
   for(const s of sides){
    truss(put,-.054,.178*s,.147,.014,.232,.045,.023,blue)
    put(.174,.28*s,.217,.122,.044,.015,blue)
    put(.172,.28*s,.226,.084,.029,.005,0x5787de)
    belt(bar,.034,.198*s,.198,-.196,.228,.024)
    cog(put,-.139,.192*s,.205,.035,steel)
   }
   put(.151,0,.221,.095,.328,.009,ink)
   put(.181,0,.245,.009,.32,.054,ink,[0,.59,0])
   lettering((x,y,z,X,Y,Z,w,c)=>bar(.188+(z-.245)*.55,y,z,.188+(Z-.245)*.55,Y,Z,w,c),'WEBELIEVE',0,.245,.228,.028,white,0,0,.005)

  })
  attach(coral,(put,bar)=>{
   for(const s of sides){
    const y=.272*s
    bar(.29,y,-.144,.357,y,-.22,.031,ink)
    hub(put,.364,y+.009*s,-.189,.028,s)
   }
   put(.299,0,-.216,.033,.537,.018,ink)
   barY(put,.231,0,-.12,.543,.008,steel)
  })
  drum(coral,.364,0,-.189,.52,.044,Array(13).fill(0xabb0b6),'pickup','y',1,.42)
  attach(algae,(put,bar)=>{
   for(const s of sides){
    const y=.243*s
    put(.141,y,0,.295,.026,.041,ink)
    hub(put,.295,y,0,.025,s,ink)
    belt(bar,0,y+.016*s,0,.295,0,.017)
   }
  })
  rod(algae,.295,0,0,.031,.46,'pickup',ink)
  frames.forEach((p,i)=>attach(p,(put,bar)=>{
   const c=i===3?ink:blue
   for(const s of sides){
    const y=s*.155
    truss(put,0,y,0,0,.476,.046,.021,c,16)
    for(let k=0;k<12;k++)barY(put,-.013,y+.012*s,.062+.032*k,.005,.0035,ink)
    bar(.029,y,.121,.029,y,.356,.006,steel)
    put(.023,y,.24,.008,.027,.448,c)
    put(-.026,y,.235,.006,.024,.464,tire)
    for(const z of [.019,.455]){
     put(.019,y,z,.079,.031,.032,ink)
     hub(put,.021,y+.017*s,z,.016,s,steel)
    }
    belt(bar,.019,.129*s,.013,.019,.464,.009,ink)
   }
   for(const z of [.007,.466]){
    put(0,0,z,.041,.31,.021,c)
    for(let j=-4;j<=4;j++)put(.021,.032*j,z,.002,.008,.008,ink)
   }
   if(i===3)for(let j=0;j<3;j++)motor(put,0,.051*(j%2?1:-1),.064+.092*j,j%2?-1:1)
  }))
  for(const i of [1,3]){
   const y=i===1?.188:-.184
   chain(frames[i],-.066,y,.285)
   attach(frames[i],(put,bar)=>{
    bar(-.121,y,.285,-.011,y,.285,.017,ink)
    bar(-.011,y,.285,.005,y*.81,.285,.016,ink)
   })
  }
  attach(carriage,(put,bar)=>{
   for(const s of sides){
    truss(put,0,s*.118,-.084,.157,.011,.079,.018,ink)
    truss(put,.001,s*.118,.044,.157,.011,.047,.013,ink)
    bar(.15,s*.119,.01,.15,.038*s,.01,.037,ink)
    cog(put,.144,.097*s,.011,.047,steel)
    cog(put,.116,.067*s,-.021,.03,sand)
    motor(put,.055,.056*s,-.052,s)
   }
   barY(put,.136,0,0,.166,.021,steel)
  })
  attach(hand,(put,bar)=>{
   put(-.096,0,0,.111,.183,.064,ink)
   barZ(put,-.114,0,.042,.031,.065,ink)
   barZ(put,-.114,0,.061,.013,.061,steel)
   barZ(put,-.114,0,.071,.012,.033,ink)
   barY(put,-.088,0,.061,.183,.009,metal)
   for(const s of sides){
    cog(put,-.077,s*.024,.054,.024,ink)
    barY(put,-.058,s*.045,.057,.014,.022,ink)
    barY(put,-.058,s*.054,.057,.007,.014,metal)
   }
   for(const s of sides){
    for(const z of [-.039,.039]){
     put(-.021,s*.079,z,.197,.056,.015,ink)
     barZ(put,.049,s*.079,z,.019,.045,ink)
    }
    barZ(put,.049,s*.079,0,.171,.009,metal)
    barZ(put,-.077,s*.067,.053,.017,.036,steel)
    barZ(put,-.077,s*.067,.064,.009,.028,ink)
    barZ(put,-.077,s*.067,.07,.009,.01,metal)
    barZ(put,.049,s*.079,.049,.01,.021,steel)
    for(let i=0;i<6;i++){
     const a=i*PI/3
     barZ(put,.049+.033*Math.cos(a),s*.079+.033*Math.sin(a),.053,.009,.005,tire)
    }
    barY(put,-.133,s*.107,0,.011,.051,ink)
   }
  })
  for(const s of sides)drum(hand,.049,s*.079,0,.151,.044,[tire,0,tire],'grip','z',s,.75)
  updates.push(q=>{
   const {x,z,fold}=transfer(q,.842,.255)
   coral.rotation.y=-1.87*fold
   const brace=q.hang?.reach||0
   // The bracing stroke starts at the folded stop. Only the algae
   // collector moves, leaving the coral roller inside the bumper.
   const collecting=-1.32*fold+(q.type==='algae'?.22:-.21)*(1-fold)
   algae.rotation.y=collecting*(1-brace)+(-1.32+.30)*brace
   // Solve tilt and slide together so the tool follows the carried piece.
   const dx=x+.053-.133*Math.cos(pitch(q)),h=z+.133*Math.sin(pitch(q))-.198
   const L=Math.sqrt(Math.max(.014,dx*dx+h*h-.307**2))
   base.rotation.y=Math.atan2(dx,h)-Math.atan2(.307,L)
   for(let i=1;i<=3;i++)frames[i].position.set(i*.052,0,i*Math.max(0,L-.358)/3)
   carriage.position.set(.156,0,L)
   hand.position.set(x,0,z);hand.rotation.y=pitch(q)
  })
  capture('hoop')
 }
 // Firefly. The gold single moving frame carries a separate double-faced
 // pivot. A narrow sideways belt redirects the piece behind the wide axle.
 if(t.id==='firefly'){
  const intake=tag(group(root,.249,0,.294),'Firefly collector')
  const frame=tag(group(root),'Counterbalanced carriage')
  const yoke=group(root),hand=tag(group(root),'Two-sided wrist')
  attach(root,(put,bar)=>{
   for(const s of sides){
    const y=.208*s
    truss(put,-.34,.313*s,.149,.331,.15,.04,.025,gold,18)
    put(-.099,y,.635,.048,.041,.986,gold)
    put(-.081,y+s*.022,.637,.009,.006,.975,white)
    put(-.067,y,.633,.018,.042,.973,ink)
    for(let i=0;i<26;i++)barY(put,-.107,y+.022*s,.181+.036*i,.005,.003,ink)
    truss(put,-.313,y,.148,-.109,.319,.052,.019,white)
    truss(put,-.103,y,.156,.137,.152,.047,.018,gold)
    belt(bar,-.099,y+.032*s,.182,-.099,1.098,.031)
    for(const z of [.198,1.099])pivots(put,-.099,y+.025*s,z,s,.042,gold)
    bar(-.111,.181*s,.188,-.108,.039*s,1.082,.004,white)
    motor(put,-.196,.116*s,.207,s)
    truss(put,.133,.296*s,.156,.249,.294,.068,.011,white)
    cog(put,.249,.287*s,.294,.039,gold)
    motor(put,.209,.218*s,.237,s)
   }
   barY(put,-.099,0,1.099,.419,.027,ink)
   for(let j=-3;j<4;j++)barY(put,-.099,j*.053,1.099,.027,.03,gold)
   barY(put,-.099,0,.198,.425,.03,metal)
   put(-.085,0,1.136,.048,.463,.031,gold)
   for(const s of sides){
    bar(-.118,.201*s,.192,-.118,.201*s,1.093,.012,white)
    for(let j=0;j<18;j++)put(-.057,.213*s,.227+.046*j,.005,.024,.012,j%2?gold:0xffedaf)
    put(-.094,.172*s,1.103,.088,.045,.029,ink,[0,-.48,0])
    put(-.14,.172*s,1.081,.018,.032,.024,steel,[0,-.48,0])
    bar(-.108,.214*s,.298,-.221,.166*s,.193,.023,gold)
   }
   put(-.057,0,1.136,.012,.249,.027,white)
   lettering(bar,'ROBONAUTS',0,1.136,.221,.021,gold,-.049,0,.0037)
   // Transverse belt and guide fences.
   for(const s of sides){
    const y=.164*s
    put(.237,y,.263,.123,.239,.011,tire)
    put(.237,y,.203,.13,.239,.011,ink)
    put(.171,y,.233,.009,.249,.051,gold)
    for(const d of [-1,1])put(.237,y+.119*d,.235,.151,.042,.042,steel,0,shapes.wheel)

    bar(.31,y*1.5,.284,.148,y*.6,.361,.026,white)
   }
  })
  // Wrap each rotating axle in its own axis transform.
  for(const s of sides){
   const pulley=group(root,.236,.044*s,.235)
   pulley.rotation.z=-PI/2
   drum(pulley,0,0,0,.137,.024,[gold,ink,ink,gold],'feed','y',s,.87)
  }
  attach(frame,(put,bar)=>{
   for(const s of sides){
    const y=.169*s
    put(-.041,y,.64,.039,.033,.894,gold)
    put(-.017,y,.64,.012,.027,.879,ink)
    for(const z of [.208,1.069]){
     truss(put,-.098,y,z,-.018,z,.054,.011,white,3)
     hub(put,-.067,y+.012*s,z,.021,s,steel)
    }
    belt(bar,-.017,.147*s,.218,-.017,1.058,.014)
    bar(-.034,y,.278,-.034,.071*s,.208,.019,white)
   }
   put(-.041,0,.199,.039,.353,.033,gold)
   put(-.041,0,1.086,.039,.353,.028,gold)
  })
  attach(intake,(put,bar)=>{
   for(const s of sides){
    const y=.265*s
    truss(put,0,y,0,.243,-.066,.067,.012,gold)
    truss(put,.206,y,-.056,.348,-.206,.073,.015,white)
    truss(put,.224,y,-.054,.353,-.085,.053,.012,white,4)
    bar(.353,y,-.085,.348,y,-.206,.024,white)
    bar(.295,y,-.075,.348,y,-.011,.024,white)
    for(let i=0;i<6;i++)bar(.352+.065*Math.sin(i*.32),y,-.076+.064*Math.cos(i*.32),.352+.065*Math.sin((i+1)*.32),y,-.076+.064*Math.cos((i+1)*.32),.019,white)
    belt(bar,0,y+.011*s,0,.226,-.061,.024,ink)
    for(const [x,z] of [[.226,-.061],[.352,-.085],[.348,-.206],[.348,-.145]])hub(put,x,y+.009*s,z,.022,s,white)
    put(.138,.164*s,-.013,.245,.124,.011,ink,[0,.19,0])
    for(const k of sides)bar(.018,.164*s+.061*k,.016,.263,.164*s+.061*k,-.034,.011,white)
   }
   put(.104,0,.013,.164,.16,.025,gold,[0,.19,0])
  })
  for(const z of [-.206,-.145])rod(intake,.348,0,z,.031,.512,'pickup',white)
  rod(intake,.352,0,-.085,.015,.506,'feed',white)
  drum(intake,.352,0,-.085,.146,.026,[metal,0,metal],'feed')
  attach(yoke,(put,bar)=>{
   for(const s of sides){
    truss(put,-.041,.136*s,-.131,-.041,.072,.092,.019,white)
    truss(put,-.041,.136*s,-.122,.182,.009,.051,.014,gold)
    truss(put,-.041,.136*s,.037,.182,.009,.045,.017,gold)
    cog(put,.174,.147*s,.009,.049,gold)
    motor(put,.044,.069*s,-.013,s)
   }
   put(-.042,0,.019,.054,.278,.041,white)
  })
  attach(hand,(put,bar)=>{
   for(const s of sides){
    const y=s*.126
    truss(put,-.146,y,.023,-.017,-.096,.061,.016,gold)

    hub(put,-.097,y+.015*s,0,.035,s,gold)
    hub(put,.059,y+.014*s,-.118,.034,s,white)

    bar(.059,y,-.117,.067,y,-.181,.022,white)
    bar(.048,y,.185,.096,y,.172,.024,white)
    bar(-.054,y,.094,.044,y,.073,.017,white)
    bar(-.049,y,.103,.036,y,.147,.019,white)
    hub(put,.044,y+.009*s,.073,.022,s,white)
    hub(put,.067,y+.01*s,-.177,.019,s,white)
   }
   barY(put,.051,0,.184,.255,.013,ink)
   for(const y of [-.099,.099])bar(.046,y,.185,-.041,y,.113,.013,white)
   for(let j=0;j<13;j++){
    const a=-.99+j*.178
    put(.078-.132*Math.cos(a),0,.039+.148*Math.sin(a),.009,.128,.03,0x9e1a1c,[0,a,0])
   }
  })
  const sheaves=group(hand,.059,0,-.118)
  attach(sheaves,(put,bar)=>{
   for(const y of [-.096,0,.096]){
    for(const s of sides){
     barY(put,0,y+.01*s,0,.007,.043,white)
     barY(put,0,y+.015*s,0,.006,.03,steel)
     for(let j=0;j<5;j++){
      const a=j*2*PI/5
      bar(0,y+.019*s,0,.039*Math.cos(a),y+.019*s,.039*Math.sin(a),.006,white)
     }
     barY(put,0,y+.021*s,0,.011,.009,gold)
    }
   }
  })
  drum(hand,.059,0,-.118,.24,.046,[white,0,white,0,white],'grip','y',1,.36)
  rod(hand,.067,0,-.177,.023,.207,'gripTop',ink)
  rod(hand,.044,0,.073,.024,.187,'gripBottom',ink)
  updates.push(q=>{
   const {x,z,fold}=transfer(q,.951,.232)
   sheaves.rotation.y=q.rotor+q.belt
   frame.position.z=Math.max(0,z-.913)
   intake.rotation.y=-1.76*fold
   const wristX=x-.097*Math.cos(pitch(q)),wristZ=z+.097*Math.sin(pitch(q))
   yoke.scale.x=(wristX+.041)/.215
   yoke.position.set(-.041+.041*yoke.scale.x,0,wristZ-.009)
   hand.position.set(x,0,z);hand.rotation.y=pitch(q)
  })
  capture('magnet')
 }
 // Separate cage interfaces. Each tracks the common simulation's contact
 // target through approach, close and lift. Their linkage paths are inferred.
 function capture(kind){
  const p=mounts[t.id],x=-p.offset,y=p.pivot,z=p.height
  const head=tag(group(root),'Cage hook'), latch=group(head)
  const prongs=kind==='prongs', hoop=kind==='hoop'
  const finish=hoop?ink:prongs?metal:white
  const support=tag(group(root,x,y,z),'Cage shoulder')
  const w=prongs?.066:hoop?.045:.088
  attach(support,(put,bar)=>{
   for(const s of sides)truss(put,0,w*s,0,1,0,.034,.009,finish,11)
   if(!prongs)put(.5,0,0,1,.038,.022,hoop?blue:gold)
  })
  attach(head,(put,bar)=>{
   if(prongs){
    for(const i of sides){
     const h=i*.07
     bar(-.063,0,h,.106,0,h,.027,ink)
     bar(.106,0,h,.162,0,h-.026*i,.019,ink)
     truss(put,-.072,0,0,-.008,h,.031,.018,metal,3)
    }
    truss(put,-.062,0,-.11,-.062,.11,.039,.022,metal)
    hub(put,-.063,-.026,0,.036,-1)
   }else if(hoop){
    for(let i=0;i<20;i++){
     const a=i*PI/10,d=a+PI/10
     bar(.009+.121*Math.cos(a),0,.041+.156*Math.sin(a),.009+.121*Math.cos(d),0,.041+.156*Math.sin(d),.014,steel)
    }
    for(const s of sides){
     bar(-.013,0,-.095,.053*s,0,.037,.014,steel)
     bar(.053*s,0,.037,.101*s,0,-.037,.013,steel)
    }
    cog(put,-.039,.016,-.094,.049,sand)
    motor(put,-.033,-.044,-.092,1)
   }else{
    for(const s of sides){
     truss(put,-.104,w*s,-.066,-.075,.055,.054,.014,finish)
     truss(put,-.075,w*s,.055,.041,-.011,.039,.014,finish)
     bar(-.098,w*s,-.066,.059,w*s,-.036,.014,finish)
     barZ(put,.047,w*s,.018,.021,.047,gold)
     barZ(put,.047,w*s,.031,.012,.02,steel)
     barZ(put,.047,w*s,.039,.006,.012,ink)
     bar(-.035,w*s,.017,.047,w*s,.018,.014,gold)
     barZ(put,.047,w*s,-.031,.095,.011,metal)
     barZ(put,-.023,w*s,-.005,.093,.028,ink)
    }
    barY(put,-.096,0,-.056,2*w,.011,steel)
    barY(put,-.097,0,.027,2*w,.013,metal)
    put(-.066,0,.071,.067,2*w,.022,gold)
   }
  })
  if(!prongs&&!hoop)for(const s of sides)drum(head,.047,w*s,-.036,.043,.056,[white],'capture','z',s,.88)
  attach(latch,(put,bar)=>{
   for(const s of sides)bar(-.023,w*s,.029,.054,w*.57*s,.044,.012,prongs?ink:finish)
  })
  const a=Math.atan2(p.z-z,p.reach-y)
  support.scale.x=p.length
  updates.push(q=>{
   const r=q.hang?.reach||0
   const angle=1.51*(1-r)+a*r+(q.hang?.swing||0)
   head.position.set(x,y+p.length*Math.cos(angle),z+p.length*Math.sin(angle))
   head.rotation.set(0,(hoop?1.54:0)*(1-r)+(q.hang?.gripPitch||0),p.a,'ZYX')
   latch.rotation.y=-(q.hang?.close||0)*1.1
   support.rotation.set(0,-angle,p.a,'ZYX')
  })
 }
}
