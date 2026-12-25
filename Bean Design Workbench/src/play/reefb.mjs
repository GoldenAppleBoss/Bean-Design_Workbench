// REEFSCAPE studies, measured in metres. Locations approximate the published
// figures, constrained by the simulator's contact point and loaded-piece frame.
import * as T from 'three'
import {grip} from './teams.mjs'
const silver=0xc7cbcb,graphite=0x33373a,rubber=0x161719,steel=0x79838b,
 blue=0x1458be,gold=0xe5b533,ice=0x7da1b6,lime=0x8bb73b,black=0x090b0e,
 both=[-1,1],pi=Math.PI
const clamp=t=>Math.min(1,Math.max(0,t))
const panel=(points)=>{
 const f=new T.Shape()
 points.forEach(([x,z],i)=>i?f.lineTo(x,z):f.moveTo(x,z))
 f.closePath()
 return new T.ExtrudeGeometry(f,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateX(pi/2)
}
export function reefB(b,root,updates,kit,tools){
 const {group,attach:draw,motor,hub,truss,belt,stars}=tools
 const {roller,post,wheel}=kit.shapes
 const t=b.m.teamModel,{id,width,assembly:{nose,radius}}=t
 const bread=id==='bread25',poof=id==='undertow',daisy=id==='daisy25',dog=id==='vortex25'
 const half=width/2
 // Profiled wheel drums use keyways, bearings, annular flanges and visible
 // tread seams. Keep a whole shaft in a single moving batch.
 function drive(parent,x,y,z,w,r,n,c,rate=q=>q.roller,fill=.72,axis='y'){
  const shaft=draw(parent,(p,bar)=>{
   p(0,0,0,.015,w+.016,.015,steel,0,roller)
   for(let i=0;i<n;i++){
    const v=w*((i+.5)/n-.5),d=fill*w/n
    p(0,v,0,r*2,d,r*2,c,0,roller)
    p(0,v,r*.984,.005,d,.002,c===black?steel:graphite)
    if(n<6||i===0||i===n-1)for(const s of both){
     p(0,v+s*d/2,0,1.41*r,.002,1.41*r,graphite,0,roller)
     p(0,v+s*(d/2+.001),0,.60*r,.004,.60*r,silver,0,roller)
    }
   }
  })
  shaft.position.set(x,y,z)
  if(axis==='z')shaft.rotation.x=pi/2
  updates.push(q=>shaft.rotation.y=rate(q)||0)
  return shaft
 }
 function ring(p,x,y,z,r,s,c,n=14){
  p(x,y,z,2*r,.006,2*r,c,0,roller)
  for(let i=0;i<n;i++){
   const a=i*2*pi/n
   p(x+r*.77*Math.cos(a),y+s*.004,z+r*.77*Math.sin(a),r*.21,.004,r*.21,black,0,roller)
   p(x+r*Math.cos(a),y,z+r*Math.sin(a),.007,.008,.007,c,[0,-a,0])
  }
  hub(p,x,y+s*.006,z,r*.48,s,steel)
 }
 // Nested travelling rails with elevator carriage running relative to the
 // inner pair. Taiyaki's carriage faces across the chassis.
 const mx=bread?-.035:poof?.086:daisy?-.067:-.186,my=bread?.235:0
 const slope=dog?.095:0,mast=group(root,mx,my,.145)
 if(bread)mast.rotation.z=-pi/2
 const H=bread?1.012:poof?1.075:daisy?1.03:1.047
 const rail=bread?.161:poof?.19:daisy?.124:.178
 const metal=poof?blue:dog?ice:silver,cap=poof?graphite:daisy?gold:dog?0x283f70:steel
 const moving=group(mast),truck=group(mast)
 mast.name='Fixed elevator';moving.name='Moving elevator'
 for(const j of [0,1]){
  const R=rail-.038*j,L=H-.032*j,dx=.009*j
  draw(j?moving:mast,(p,bar)=>{
   for(const s of both){
    const y=R*s
    p(dx+slope*L/2,y,L/2,.05,.026,L,metal,[0,Math.atan(slope),0])
    if(bread&&j===0){
     p(dx-.026,y,L/2,.004,.021,L-.071,0x1e4178)
     p(dx,y+s*.014,L/2,.037,.003,L-.089,0x1e4178)
    }
    for(const k of both){
     bar(dx+.024*k,y+s*.013,0,dx+.024*k+slope*L,y+s*.013,L,.003,poof?0x81bafa:steel)
     bar(dx+.011*k,y-s*.015,.017,dx+.011*k+slope*L,y-s*.015,L-.02,daisy?.003:.005,daisy?gold:black)
    }
    for(const h of [.042,L-.026]){
     const x=dx+slope*h
     p(x,y+s*.014,h,.053,.006,.065,cap)
     hub(p,x,y+s*.019,h,.017,s,poof?blue:steel)
    }
    for(let i=0;i<16;i++)p(dx+.026+slope*(.091+i*.052),y,.091+i*.052,.002,.006,.006,graphite,0,wheel)
    if(!j){
     const back=bread?.47:poof?-.194:daisy?-.26:-.126
     if(bread||dog)truss(p,back,y,.005,slope*.69,.69,.031,.008,metal,12)
     else bar(back,y,.006,slope*.68,y,.68,poof?.02:.015,metal)
     p(back,y,.021,.064,.036,.042,cap)
    }
   }
   for(const h of [L-.011,.035]){
    p(dx+slope*h,0,h,.033,2*R,.021,metal)
    for(let i=-5;i<=5;i++)p(dx+slope*h+.017,i*R*.16,h,.002,.011,.011,poof?0x0c347c:graphite,0,wheel)
   }
  })
 }
 draw(mast,(p,bar)=>{
  p(0,0,.08,.043,rail*2,.043,silver,0,roller)
  for(const s of both){
   motor(p,-.044,s*.058,.058,s)
   for(let i=0;i<6;i++)p(0,s*(.026+.005*i),.08,.047,.003,.047,daisy?gold:graphite,0,roller)
   if(bread){
    p(0,s*(rail-.034),H-.067,.078,.034,.078,steel,0,roller)
    hub(p,0,s*rail,H-.067,.034,s,graphite)
   }
  }
 })
 draw(truck,(p,bar)=>{
  p(0,0,0,.046,2*rail-.036,.055,metal)
  for(const s of both){
   const y=(rail-.042)*s
   p(.021,y,0,.067,.013,.151,graphite)
   for(const h of [-.057,.057])hub(p,.021,y+s*.012,h,.019,s,cap)
   if(bread)truss(p,-.022,y,0,.105,0,.064,.009,silver,3)
  }
 })
 const carrier=group(root),wrist=group(root)
 // Side-mounted shoulder on Daisy. Link lengths close at the wrist spindle
 // even when the gripper pitches or the carriage reaches its upper stop.
 const arm=group(root)
 const reach=daisy?.173:poof?.142:bread?.086:.162
 const armLength=daisy?.259:poof?.153:bread?.324:.378
 // These are local roller contact centers. Leave space for the .2064 m
 // radius of the algae outside the roller face, instead of putting the ball
 // at the center of the narrow coral pocket. Distances are reconstructions.
 const ballX=daisy?.39:poof?.42:bread?.387:.396
 const ballZ=poof?-.097:bread?.014:dog?.051:0
 wrist.name=t.title+' wrist'
 arm.name=t.title+' link'
 truck.name=t.title+' carriage'
 updates.push(q=>{
  const [x,,z]=grip(q),algae=q.type==='algae',u=clamp(q.bargeLift||0)
  // Load the wrist slightly during the upstroke and unwind to the requested
  // release angle. The piece stays at grip(q) throughout the rotation.
  const cock=algae?Math.sin(pi*u)*(daisy?.17:poof?.055:bread?.081:.129):0
  const angle=(q.wristAngle??-.15)+cock
  const along=algae?ballX:reach,normal=algae?ballZ:0
  const cx=x-along*Math.cos(angle)-normal*Math.sin(angle)
  const cz=z+along*Math.sin(angle)-normal*Math.cos(angle)
  let h=cz-.145,ax=mx+slope*h+.049
  for(let i=0;i<4;i++){
   ax=bread?mx:mx+slope*h+.049
   h=cz-.145+(daisy?-1:1)*Math.sqrt(Math.max(0,armLength**2-(cx-ax)**2))
  }
  const lift=clamp((h-.34)/1.48)*(dog?.902:.853)
  moving.position.set(slope*lift,0,lift)
  truck.position.set(slope*h,0,h)
  carrier.position.set(bread?mx:ax,0,h+.145)
  arm.position.copy(carrier.position)
  arm.rotation.y=-Math.atan2(cz-carrier.position.z,cx-carrier.position.x)
  wrist.position.set(cx,0,cz)
  // The slip-ring manipulator presents the opposite cup for algae.
  wrist.rotation.y=angle+(dog&&algae?pi:0)
 })
 // Feeders and station throat. No star banks on Daisy, where the sprung
 // pickup places the tube straight into the wrist.
 // Lower deck tie members, camera mounts and service harness. 
 draw(root,(p,bar)=>{
  for(const s of both){
   const y=s*(b.hy-.114)
   p(0,y,.156,.55,.024,.023,poof?blue:metal)
   p(s*.197,0,.155,.026,.54,.021,dog&&s<0?0xea8e20:metal)
   p(.245,s*.239,.173,.064,.066,.021,daisy?gold:graphite)
   if(dog){
    p(-.018,s*.201,.162,.446,.024,.022,0x26345d)
    for(let k=0;k<8;k++)p(-.196+k*.052,s*.201,.174,.013,.013,.004,steel,0,post)
   }
   bar(.269,s*.257,.169,.291,s*.255,.223,.008,silver)
   if(dog){
    p(.246,s*.236,.204,.06,.045,.061,0xb46b23)
    p(.28,s*.236,.208,.024,.034,.034,black,0,wheel)
   }
   for(let i=0;i<4;i++){
    const y0=s*(.074+.009*i)
    const col=[black,0xc94c32,graphite,gold][i]
    bar(-.145,y0,.167,-.201,y0*1.9,.18,.005,col)
    bar(-.201,y0*1.9,.18,-.057,y0*2.2,.199,.005,col)
    bar(-.057,y0*2.2,.199,.11,s*.278,.18,.005,col)
    bar(.11,s*.278,.18,.237,s*.235,.18,.005,col)
   }
   if(daisy){
    p(.215,s*.145,.188,.203,.15,.011,silver)
    bar(.309,s*.181,.188,.262,s*.115,.222,.012,steel)
    bar(.31,s*.17,.183,.164,s*.17,.183,.012,graphite)
    p(-.201,.149*s,.212,.084,.052,.039,graphite)
    for(let j=0;j<3;j++)p(-.197+.021*j,s*.149,.235,.016,.037,.006,gold)
   }
  }
  if(daisy){
   p(.213,0,.188,.211,.186,.012,steel)
   for(const s of both)for(let j=0;j<8;j++){
    p(.13+.022*j,.181*s,.194,.009,.009,.003,graphite,0,post)
    p(.129+.022*j,.15*s,.194,.009,.009,.003,graphite,0,post)
   }
   for(let j=0;j<5;j++)p(.136+j*.04,0,.208,.018,.213,.018,graphite,0,roller)
   for(const s of both)bar(.095,s*.092,.205,.309,s*.192,.23,.016,silver)
  }
 })
 // Undertow collects and loads at the rear. Its wrist shoots through the
 // opposite side of the elevator. Keep the station funnel fixed to the frame.
 const intake=poof?group(root):root
 if(poof)intake.rotation.z=pi
 if(!daisy){
  draw(intake,(p,bar)=>{
   const start=dog?-.055:poof?-.125:.025
   p((start+.344)/2,0,.223,.344-start,.278,.008,steel)
   for(const s of both){
    const y=s*.14
    truss(p,start,y,.205,.335,.205,.054,.009,dog?ice:graphite,6)
    for(const x of [start+.02,.298])bar(x,y,.139,x,y,.225,.018,silver)
    p(.138,y,.332,.33,.019,.008,graphite)
    if(dog){
     bar(.056,y,.206,.056,y,.357,.013,ice)
     bar(.25,y,.206,.25,y,.357,.013,ice)
    }else{
     bar(.31,y,.224,.31,y,.333,.012,steel)
     bar(.303,y,.324,.03,y,.327,.013,black)
     p(.29,s*.19,.246,.154,.041,.012,steel,-s*.53)
     p(-.022,y,.244,.135,.007,.113,steel)
    }
   }
  })
  for(const s of both){
   const count=dog?4:bread&&s<0?3:2
   for(let i=0;i<count;i++)stars(intake,.283-i*(dog?.09:bread&&s<0?.112:poof?.28:.208),s*(i?.117:.134),.286,dog?.055:.062,.109,dog?4:2,dog?steel:rubber,'z')
  }
 }
 if(poof){
  // Folded, translucent polycarbonate funnel tapers to the rear indexer.
  // Folding lines converge on the tunnel instead of extending the full
  // width of the funnel into the intake supports. See reef-detail.mjs.
  draw(root,(p,bar)=>{
   for(const s of both){
    const y=s*.315
    bar(-.282,y,.713,-.282,y,.181,.013,blue)
    p(-.13,y,.389,.271,.012,.136,graphite)
    for(let j=0;j<5;j++){
     p(-.172,y+s*.008,.436-.022*j,.105-.012*(j%2),.004,.005,steel)
     p(-.045,y+s*.008,.436-.022*j,.086-.009*(j%3),.004,.005,silver)
    }
    bar(-.282,y,.53,-.084,y,.172,.015,blue)
    bar(-.304,y,.172,-.04,y,.172,.021,blue)
    bar(-.377,s*.215,1.085,-.301,s*.215,.682,.009,black)
    p(-.291,y+s*.005,.851,.114,.009,.114,blue,0,roller)
    p(-.291,y+s*.011,.851,.111,.004,.009,silver,[0,-.36,0])
    p(-.291,y+s*.013,.851,.128,.003,.005,0xca4131,[0,-.43,0])
   }
   p(-.387,0,1.157,.008,.643,.008,graphite)
   p(-.134,0,1.167,.009,.643,.009,graphite)
  })
 }
 // The pickup follows a parallel linkage for 254, a swinging frame with
 // independently sprung lips on 341 and 5940, and curved cheeks on 4946.
 const px=poof?.404:daisy?.304:bread?.259:.239,pz=poof?.226:.274
 const dz=(poof?.111:.089)-pz,dx=nose-px,L=Math.hypot(dx,dz)
 const pickup=group(intake,px,0,pz),lip=group(pickup,L,0,0)
 pickup.name='Floor linkage';lip.name='Intake nose'
 const lipZ=poof?.095:daisy?.061:bread?.07:.043
 const four=poof?group(intake,px,0,pz-.068):null
 updates.push(q=>{
  // Lower the front mouth before an algae carry crosses its sweep. Leave
  // rear pickup independent of the front-mounted hand on Undertow.
  const clear=!poof&&q.type==='algae'&&(q.load||q.intaking||q.feeding)&&!q.hang
   ?clamp((.974-(q.elevator??.49))/.206):0
  const u=Math.max(clamp(q.deploy||0),clear*clear*(3-2*clear))
  const a=(1-u)*(poof?-1.574:bread?-1.249:dog?-1.143:-1.361)+u*Math.atan2(-dz,dx)
  pickup.rotation.y=a
  if(four)four.rotation.y=a
  const deflect=Math.sin(pi*clamp(q.acquire?.age/(t.assembly.handoff||.34)||0))*(daisy?.09:bread?.072:dog?.065:0)
  lip.rotation.y=poof?-a:(1-u)*(-1.63-a)-.559*u+.085*Math.sin(pi*u)+deflect
 })
 draw(intake,(p,bar)=>{
  for(const s of both){
   const y=s*half
   truss(p,px-.115,y,.17,px,pz,.056,.006,poof?graphite:metal,4)
   bar(px+(poof?-.167:.061),y,.173,px,y,pz,.017,poof?graphite:silver)
   motor(p,px,y-s*.05,pz,s)
   hub(p,px,y+s*.012,pz,.029,s,daisy?gold:steel)
   if(poof)hub(p,px,y+s*.012,pz-.068,.022,s,steel)
  }
 })
 draw(pickup,(p,bar)=>{
  if(bread){
   for(const s of both){
    p(L-.204,s*.229,-.041,.193,.123,.009,steel,-s*.21)
    p(L-.215,s*.18,-.021,.216,.009,.044,graphite,-s*.21)
    bar(L-.203,s*.201,-.021,L-.249,s*half,0,.012,steel)
   }
  }
  if(poof){
   p(L-.096,0,.028,.027,width,.027,graphite,0,roller)
   for(const s of both)p(L-.133,s*.209,.004,.126,.163,.007,graphite,-s*.26)
  }
  for(const s of both){
   const y=s*half
   if(poof){
    bar(0,y,0,L,y,0,.021,graphite)
    bar(.03,y,.015,L-.04,y,.015,.006,steel)
   }else if(dog){
    truss(p,0,y,0,.24,.018,.046,.01,gold,6)
    truss(p,.191,y,.018,L,0,.055,.011,ice,5)
    bar(.209,y,.036,L-.026,y,.021,.014,ice)
   }else{
    truss(p,0,y,0,L,0,bread?.054:.034,.009,bread?steel:graphite,8)
    if(bread)truss(p,.012,y-.017*s,-.054,L-.03,-.02,.032,.007,silver,7)
   }
   belt(bar,0,y+s*.012,0,L,0,.016)
   hub(p,L,y+s*.012,0,.026,s,daisy?gold:steel)
  }
 })
 if(four)draw(four,(p,bar)=>{
  for(const s of both)bar(0,s*half,0,L,s*half,0,.016,graphite)
 })
 const cheek=panel(poof?[[-.216,.095],[-.161,.157],[-.064,.134],[.023,.018],[.023,-.074],[-.039,-.095]]:dog?[[-.141,.071],[-.061,.092],[.014,.032],[.032,-.011],[-.011,-.028],[-.079,.047],[-.144,.031]]:[[-.177,.079],[-.139,.128],[.018,.043],[.031,-.019],[-.023,-.043],[-.171,.004]])
 draw(lip,(p,bar)=>{
  for(const s of both){
   const y=s*half
   if(!dog) p(0,y,0,1,.008,1,poof?graphite:silver,0,cheek)
   if(!dog)belt(bar,0,y+.008*s,0,-.129,lipZ,.019)
   hub(p,dog?-.112:-.129,y+.006*s,dog?.051:lipZ,.023,s,daisy?gold:steel)
   if(poof)hub(p,0,y+.012*s,-.068,.018,s,steel)
   if(bread)truss(p,-.216,y,.121,-.019,.021,.029,.013,graphite,5)
  }
  if(daisy){
   p(-.137,0,.003,.121,.512,.014,silver)
   for(const s of both){
    truss(p,-.19,s*.218,.03,-.067,.043,.067,.012,silver,5)
    bar(-.19,s*.225,.023,-.038,s*.082,-.016,.013,steel)
    bar(-.133,s*.136,.047,-.033,s*.109,-.018,.012,graphite)
   }
  }
  if(!dog){
   const count=poof?7:daisy?3:5
   for(let i=0;i<count;i++){
    const y=(i-(count-1)/2)*width/(count+1)
    bar(-.182,y,.119,-.033,y,.036,.009,graphite)
    bar(-.033,y,.036,-.023,y,-.028,.009,graphite)
   }
   p(-.16,0,.108,.019,width,.019,daisy?silver:graphite,0,roller)
  }
 })
 if(dog){
  stars(lip,0,0,0,radius,width,7,steel,'y','pickup')
  stars(lip,-.112,0,.051,radius,width,6,steel,'y','pickup')
 }else{
  drive(lip,0,0,0,width-.019,radius,bread?1:daisy?13:5,daisy?0x66ae32:rubber,q=>q.roller,daisy?.68:.966)
  drive(lip,-.129,0,lipZ,width-.019,.033,daisy?8:poof?5:12,graphite,q=>q.roller,daisy?.36:.85)
  if(bread){
   stars(pickup,L-.103,0,-.008,.046,.54,8,rubber,'y','pickup')
   for(const x of [L-.206,L-.29])drive(pickup,x,0,.01,.212,.045,3,rubber)
   draw(pickup,p=>{
    for(const x of [L-.206,L-.29])p(x,0,.01,.014,width,.014,steel,0,roller)
   })
  }
 }
 // Four distinct end effectors. The wrist local origin is its shoulder pin.
 const feed=q=>q.belt+(q.rotor||0)
 if(bread){
  draw(carrier,(p,bar)=>{
   for(const s of both){
    truss(p,-.106,s*.104,0,.114,0,.058,.009,silver,6)
    bar(s*.108,0,0,s*.108,.224,0,.021,silver)
    bar(s*.108,0,0,s*.108,.214,.045,.012,steel)
    hub(p,s*.102,s*.105,0,.017,s,steel)
   }
   motor(p,.04,.123,0,1)
   ring(p,.04,.15,0,.061,1,silver)
  })
  draw(arm,(p,bar)=>{
   for(const s of both){
    truss(p,0,s*.071,0,armLength,0,.043,.008,silver,7)
    belt(bar,0,s*.078,0,armLength,0,.014)
   }
   p(.012,0,0,.027,.181,.027,graphite,0,roller)
  })
  draw(wrist,(p,bar)=>{
   p(0,0,0,.032,.343,.032,silver,0,roller)
   for(const s of both){
    truss(p,-.085,s*.115,.027,.111,.027,.035,.007,silver,6)
    p(.107,s*.112,.028,.031,.071,.033,graphite)
    bar(.107,s*.121,.02,.13,s*.159,.055,.012,silver)
    p(s*.08,0,.026,.021,.232,.018,silver)
    for(let j=0;j<7;j++)p(-.068+j*.026,s*.115,.047,.008,.008,.004,graphite,0,post)
   }
   for(const s of both){
    const y=s*.157
    truss(p,0,y,0,.103,.097,.043,.009,graphite,3)
    truss(p,.103,y,.097,.184,.014,.034,.008,graphite,2)
    belt(bar,0,y+s*.009,0,.103,.097,.015)
    belt(bar,.103,y+s*.009,.097,.184,.014,.015)
    hub(p,.103,y+s*.009,.097,.021,s,steel)
    hub(p,.184,y+s*.009,.014,.023,s,graphite)
    truss(p,.106,y,.072,.15,.017,.027,.008,graphite,2)
    belt(bar,.103,y+s*.009,.097,.15,.017,.012)
    hub(p,.15,y+s*.009,.017,.014,s,steel)
    truss(p,-.003,s*.076,0,-.089,-.155,.042,.009,graphite,4)
    bar(-.089,.074*s,-.155,-.044,.074*s,-.171,.024,steel)
   }
   motor(p,-.018,.051,.033,1)
  })
  for(const s of both){
   drive(wrist,.184,.124*s,.014,.056,.034,2,rubber,feed)
   drive(wrist,.15,.124*s,.017,.053,.019,2,graphite,feed)
   drive(wrist,-.078,.062*s,-.158,.044,.024,2,rubber,feed)
  }
 }else if(poof){
  draw(carrier,p=>p(0,0,0,.042,.238,.042,steel,0,roller))
  draw(arm,(p,bar)=>{
   for(const s of both)truss(p,0,.082*s,0,armLength,0,.081,.007,graphite,4)
   motor(p,.029,.016,0,1)
  })
  draw(wrist,(p,bar)=>{
   p(0,0,0,.021,.302,.021,steel,0,roller)
   p(.024,0,.025,.031,.237,.031,graphite,0,roller)
   for(const s of both){
    const y=.112*s
    ring(p,0,y,0,.069,s,steel)
    truss(p,0,y,0,.153,-.134,.046,.007,silver,4)
    bar(.151,y,-.134,.235,y,-.111,.014,silver)
    for(let j=0;j<4;j++)p(.161+.021*j,y,-.124+.006*j,.006,.021,.006,graphite,0,roller)
    p(.221,y,-.103,.057,.036,.008,silver,[0,-.23,0])
    bar(-.021,y,.086,.251,y,.069,.013,graphite)
    bar(-.021,y,.086,0,y,0,.015,graphite)

    bar(.067,y,.029,.197,.061*s,-.072,.011,steel)
    bar(.197,.061*s,-.072,.241,y,-.094,.012,silver)
    hub(p,.251,y+s*.006,.069,.022,s,steel)
    bar(-.023,y,.088,.215,y,.081,.006,steel)
   }

   p(.16,0,-.129,.023,.255,.015,steel)
   for(const s of both){
    bar(-.016,s*.05,-.014,.148,s*.071,-.114,.028,graphite)
    bar(.246,s*.102,.068,.152,s*.117,-.121,.006,steel)
    bar(-.022,s*.084,.09,.064,s*.107,-.068,.012,silver)
   }
   motor(p,-.028,-.041,-.058,-1)
  })
  // Cam-operated rear hoop swings clear of a pass-through.
  const hoop=group(wrist,.015,0,.034)
  hoop.name='Wrist hoop'
  draw(hoop,(p,bar)=>{
   for(const s of both){
    bar(0,s*.096,0,.084,s*.073,.024,.007,steel)
    bar(.084,s*.073,.024,.116,s*.044,.022,.007,steel)
   }
   p(.116,0,.022,.007,.089,.007,steel)
  })
  updates.push(q=>hoop.rotation.y=q.type==='algae'?-.77-.51*clamp(q.bargeLift||0):q.set===1&&q.placing?-1.37:0)
  drive(wrist,.251,0,.069,.232,.034,3,graphite,q=>-feed(q),.925)
  drive(wrist,.057,0,-.063,.109,.028,2,rubber,feed)
 }else if(daisy){
  draw(carrier,(p,bar)=>{
   ring(p,.005,-.081,0,.079,-1,gold,20)
   motor(p,.016,.03,-.053,1)
   belt(bar,.005,-.088,0,.004,-.076,.055,gold)
  })
  draw(arm,(p,bar)=>{
   for(const s of both){
    truss(p,0,s*.047,0,armLength,0,.068,.008,silver,6)
    belt(bar,.012,s*.055,0,armLength,0,.022)
   }
   motor(p,.151,0,.009,-1)
   bar(0,-.059,.039,.129,-.062,.046,.006,black)
   bar(.129,-.062,.046,armLength,-.062,.036,.006,black)
   p(armLength,0,0,.02,.138,.02,steel,0,roller)
  })
  draw(wrist,(p,bar)=>{
   ring(p,0,-.053,0,.048,-1,silver,16)
   p(.065,0,0,.146,.052,.038,silver)
   p(.092,0,.034,.055,.055,.079,graphite,0,post)
   p(.104,-.032,0,.061,.012,.043,gold)
   p(.034,0,.052,.045,.053,.041,graphite,0,roller)
   for(const s of both){
    p(.125,s*.057,.013,.071,.006,.093,steel,s*.68)
    p(.145,s*.083,.015,.027,.009,.102,graphite,s*.68)
    p(.162,s*.084,.064,.019,.019,.018,gold,0,post)
   }
   for(const s of both){
    for(const k of both){
     bar(.089,s*.023,k*.039,.173,s*.091,k*.059,.014,silver)
     bar(.089,s*.023,k*.046,.171,s*.094,k*.066,.006,black)
    }
   }
  })
  for(const s of both)drive(wrist,.173,s*.091,0,.159,.032,2,0x5ea22d,q=>s*feed(q),.56,'z')
  // Exposed black cable return on the outside of the tower.
  const snake=draw(mast,p=>{
   for(let j=0;j<29;j++)for(const s of both){
    p(s*.029,-rail-.027,j/29,.02,.03,.032,graphite)
    p(s*.029,-rail-.043,j/29,.009,.004,.009,steel,0,roller)
   }
   p(0,-rail-.027,0,.078,.029,.023,graphite)
  })
  updates.push(q=>{
   const h=truck.position.z
   const top=Math.max(.765,h+.017),bottom=.074+Math.max(0,h-.55)*.51
   snake.position.set(0,0,bottom)
   snake.scale.z=top-bottom
  })
 }else{
  draw(arm,(p,bar)=>{
   p(0,0,0,.056,.255,.056,steel,0,roller)
   for(const s of both){
    truss(p,0,s*.09,0,armLength,0,.051,.008,ice,7)
    bar(.043,s*.09,.029,armLength,s*.09,.029,.007,steel)
   }
   motor(p,.09,.009,.009,1)
  })
  // The continuous spindle has a cup on one face and the opposed algae jaw.
  const jaw=panel([[-.029,.025],[.007,.085],[.044,.111],[.087,.124],[.128,.119],[.154,.105],[.195,.069],[.191,.033],[.17,.022],[.148,.059],[.124,.078],[.088,.087],[.056,.078],[.033,.062],[.023,.021],[-.008,-.023]])
  const cup=panel([[-.029,.043],[.013,.022],[.04,-.014],[.071,-.045],[.105,-.061],[.162,-.066],[.185,-.061],[.193,-.078],[.179,-.096],[.121,-.102],[.082,-.094],[.036,-.071],[-.009,-.029]])
  draw(wrist,(p,bar)=>{
   p(0,0,0,.074,.273,.074,ice,0,roller)
   p(0,0,0,.049,.31,.049,0x263e75,0,roller)
   for(const k of both){
    bar(.049*k,-.103,.086*k,.049*k,.103,.086*k,.013,silver)
    p(.14*k,0,-.078*k,.076,.183,.007,ice)
    p(.114*k,0,.082*k,.018,.203,.018,graphite,0,roller)
   }
   for(const s of both){
    const y=s*.097
    for(const k of both){
     p(0,y,0,1,.011,1,ice,[0,k===1?0:pi,0],jaw)
     p(0,y,0,1,.009,1,ice,[0,k===1?0:pi,0],cup)
     p(.114*k,y+s*.012,.082*k,.035,.012,.035,graphite,0,roller)
     for(const [x,z] of [[.04,.094],[.079,.111],[.158,.085],[.076,-.078],[.127,-.085],[.173,-.079]]){
      p(x*k,y+s*.006,z*k,.008,.004,.008,graphite,0,roller)
     }
     belt(bar,0,y+s*.011,0,.171*k,.046*k,.012)
     hub(p,.171*k,y+s*.011,.046*k,.022,s,graphite)
    }
    ring(p,0,s*.119,0,.05,s,steel)
   }
   p(0,-.153,0,.036,.045,.036,black,0,roller)
   for(const s of both)bar(0,-.178,0,-.093,-.142,s*.049,.005,s<0?gold:0xd93f23)
  })
  for(const k of both)drive(wrist,k*.171,0,k*.046,.187,.034,2,lime,q=>k*feed(q),.42)
 }
 // Spring or rope-actuated cage devices. Simulator requests are normalized
 // deployment and latch fractions, not measured winch or spring curves.
 const y=bread?-.243:poof?-.268:daisy?.005:.236
 const x=daisy?-.282:poof?.035:bread?.021:-.039
 const boom=group(root,x,y,.206)
 const tip=group(root),line=group(boom,0,0,.488)
 // The closed latch remains fixed in cage coordinates as the frame rises.
 // The exposed length of line models the remaining distance to the contact.
 draw(line,p=>{
  if(daisy)for(const s of both)p(0,s*.137,.5,.006,.006,1,black,0,post)
  else p(0,0,.5,.007,.007,1,poof?graphite:gold,0,post)
 })
 if(daisy)draw(tip,(p,bar)=>{
  p(0,0,0,.019,.307,.019,graphite,0,roller)
  for(const s of both){
   const y=s*.137
   bar(0,y,0,.052,y,.032,.016,steel)
   bar(.052,y,.032,.071,y,.021,.016,gold)
  }
 })
 draw(root,(p,bar)=>{
  if(daisy){
   for(const s of both)motor(p,x,y+s*.087,.193,s)
  }else{
   motor(p,x,y-Math.sign(y)*.054,.201,Math.sign(y))
   ring(p,x,y+Math.sign(y)*.021,.206,.049,Math.sign(y),dog?gold:steel)
  }
 })
 draw(boom,(p,bar)=>{
  if(daisy){
   for(const s of both){
    const v=s*.216
    bar(0,v,0,0,v,.488,.023,silver)
    bar(-.025,s*.052,0,0,v,.462,.006,black)
   }
   p(0,0,0,.025,.461,.025,steel,0,roller)
   p(0,0,.488,.034,.456,.034,black,0,roller)
  }else{
   p(0,0,.244,.031,.027,.495,poof?blue:dog?0x25457c:silver)
   for(let j=0;j<16;j++)p(.016,0,.049+j*.026,.002,.007,.007,graphite,0,wheel)
   truss(p,0,0,.301,.068,.465,.019,.008,steel,4)
  }
 })
 if(!daisy)draw(tip,(p,bar)=>{
  for(const s of both){
   if(bread){
    const y=s*(bread?.152:.105)
    bar(0,0,0,.042,y,.1,.015,poof?graphite:steel)
    bar(0,0,0,.042,y,-.038,.014,poof?graphite:silver)
    bar(.042,y,-.038,.042,y,.1,.012,poof?graphite:steel)
    bar(0,0,.049,.042,y,-.038,.009,steel)
    if(poof)p(.042,y*.57,.018,.065,.065,.021,black,0,post)
   }else{
    bar(0,0,0,.054,s*.107,0,.027,ice)
    bar(.054,s*.107,0,.119,s*.107,.018,.022,steel)
    p(.111,s*.107,.014,.037,.028,.037,black,0,roller)
   }
  }
  p(0,0,.038,.027,.031,.107,graphite)
 })
 updates.push(q=>{
  const u=q.hang?.reach||0,c=q.hang?.close||0
  const dx=.565-x,dy=daisy?0:Math.sign(y)*.117-y,dz=(q.dock?.z??.6755)-.206-(q.hang?.up||0)
  const len=Math.hypot(dx,dy,dz)
  const idle=daisy?.11:poof?-.19:.021
  boom.rotation.order='YXZ'
  boom.rotation.x=-u*Math.asin(dy/len)
  boom.rotation.y=idle+(Math.atan2(dx,dz)-idle)*u
  line.scale.z=Math.max(.0001,(len-.488)*u)
  tip.position.set(0,0,.488+line.scale.z).applyQuaternion(boom.quaternion).add(boom.position)
  tip.rotation.order='YXZ'
  tip.rotation.x=boom.rotation.x
  tip.rotation.y=(1-u)*idle-(daisy?.68*c:0)
  tip.rotation.z=dog||daisy?0:c*1.24
 })
}
