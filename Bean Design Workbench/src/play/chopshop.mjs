// Team 254 CHOPSHOP. Frame, transmission, roller speed and turret sweep
// come from the team's CADathon packet. Other dimensions are fits to its render.
import * as T from 'three'
import {hardware} from './hardware.mjs'
import {marking} from './team-rigs.mjs'
import {panelPose,returnPose} from './mechanisms.mjs'
const blue=0x2732d4,navy=0x192937,black=0x181b21,silver=0xced5dc,teal=0x637bb2
const sides=[-1,1],pi=Math.PI
export function chopshop(b,updates,kit){
 const root=new T.Group(),{group,attach,hub,motor,truss,belt,stars,electronics}=hardware(root,updates,kit)
 const {shapes,shaft,colors}=kit
 const rod=(parent,...args)=>shaft(parent,updates,...args)
 // Exposed keyed faces move with the real shafts, including in solid view.
 function pulley(parent,name,x,y,z,r,angle){
  const face=attach(parent,put=>{
   put(0,0,0,2*r,.008,2*r,black,0,shapes.roller)
   put(0,0,0,r*1.83,.011,r*1.83,silver,0,shapes.roller)
   for(let j=0;j<6;j++){
    const a=j*pi/3
    put(.59*r*Math.cos(a),0,.59*r*Math.sin(a),r*.38,.013,r*.38,j?navy:teal,0,shapes.roller)
   }
   put(.33*r,0,0,r,.014,r*.2,0xffb325)
   put(0,0,0,r*.41,.016,r*.41,navy,0,shapes.roller)
  })
  face.position.set(x,y,z);face.name=name
  updates.push(q=>face.rotation.y=angle(q))
 }
 function ring(put,z,r,w,h,c){
  for(let i=0;i<36;i++){
   const a=i*pi/18
   put(-.116+r*Math.cos(a),r*Math.sin(a),z,w,2*Math.tan(pi/36)*r,h,c,a)
  }
 }
 const frame=attach(root,(put,bar)=>{
  for(const s of sides){
   put(s*.352,0,.12,.032,.648,.052,black)
   put(0,s*.309,.12,.672,.03,.05,black)
   put(s*.409,0,.113,.081,.646,.127,colors[b.team])
   put(0,s*.364,.113,.899,.081,.127,colors[b.team])
   marking(put,254,s,b.hx,true);marking(put,254,s,b.hy,false)
   for(const j of sides){
    const x=s*b.axleX,y=j*b.axleY
    put(x,y,.097,.122,.122,.025,silver,0,shapes.post)
    for(const d of [-.036,.036]){
     put(x*.87+d,y*.92,.157,.059,.059,.091,navy,0,shapes.post)
     put(x*.87+d,y*.92,.204,.051,.051,.006,blue,0,shapes.post)
    }
   }
   // The reveal shows an open blue chair under the turret, separated
   // from the upright guide blocks. Keep the panel's 24-inch bore open.
   const y=s*.211
   for(const x of [-.277,.046]){
    put(x,y,.341,.036,.028,.409,blue)
    for(const z of [.167,.511])for(const t of sides)
     put(x+t*.009,y+s*.016,z,.005,.006,.005,black,0,shapes.roller)
   }
   put(-.116,y,.539,.367,.028,.045,blue)
   bar(-.29,y,.197,.036,y,.49,.014,navy)
   truss(put,-.282,y,.159,.07,.159,.043,.008,blue,5)
   put(.23,s*.355,.638,.045,.034,1.047,blue)
   put(.228,s*.336,.635,.019,.005,1.04,black)
   bar(-.293,s*.315,.144,.22,s*.34,.537,.019,blue)
   for(const z of [.187,.252,.542,.572,1.075,1.122]){
    for(const x of [.22,.24])put(x,s*.373,z,.006,.005,.006,navy,0,shapes.roller)
   }
   for(const z of [.218,.557,1.089]){
    put(.229,s*.334,z,.055,.028,.079,silver)
    for(const t of sides)for(const r of sides)
     put(.229+.017*t,s*.351,z+.027*r,.008,.01,.008,black,0,shapes.roller)
   }
   motor(put,.227,s*.292,.221,s)
   hub(put,.227,s*.374,.207,.034,s,silver)
   hub(put,.227,s*.374,1.113,.026,s,silver)
   belt(bar,.227,s*.38,.207,.227,1.113,.025)
   for(let j=0;j<2;j++)put(-.123,(j?.188:.119)*s,.553,.026,.031,.028,black)
  }
  put(0,0,.069,.589,.564,.013,black)
  put(.23,0,.106,.027,.686,.017,navy)
  ring(put,.568,.162,.118,.028,black)
  for(let j=0;j<36;j++){
   const a=j*pi/18
   put(-.116+.209*Math.cos(a),.209*Math.sin(a),.586,.019,.029,.012,silver,a)
  }
 })
 frame.userData.frame=true
 electronics(b)
 for(const s of sides)for(const j of sides)rod(root,s*b.axleX,j*b.axleY,.049,.049,.045,'wheel',black)
 // Chain pitch radii and witness links share a single closed loop. Two
 // straight runs join semicircles at the actual sprocket axes, including
 // under reverse playback. A marker makes one turn per shaft circumference.
 function chainLoop(parent,name,x,z,u,v,y,r,angle){
  const L=Math.hypot(u-x,v-z),width=L+pi*r,ax=(u-x)/L,az=(v-z)/L
  const marks=Array.from({length:6},(_,i)=>{
   const link=attach(parent,put=>{
    for(const side of sides){
     put(0,side*y,0,.013,.009,.006,i?0x9da7af:0xf4b550)
     put(0,side*y,0,.004,.012,.004,black,0,shapes.roller)
    }
   })
   link.name=name
   return link
  })
  updates.push(q=>{
   const t=angle(q)*r
   marks.forEach((m,i)=>{
    const d=((t+2*width*i/marks.length)%(2*width)+2*width)%(2*width)
    const a=d%width,s=d>=width?-1:1,arc=Math.max(0,a-L)/r
    const p=(s<0?L:0)+s*(Math.min(a,L)+r*Math.sin(arc)),h=s*r*Math.cos(arc)
    m.position.set(x+ax*p-az*h,0,z+az*p+ax*h)
    m.rotation.y=-Math.atan2(az,ax)+arc
   })
  })
 }
 const arm=group(root,.29,0,.237);arm.name='Chain slapdown'
 // Roller centers follow the upper tangent of the bore, with 3–4 mm
 // compression. The previous first roller passed through the bubble center.
 const pickup=[[.396,.003,.044],[.319,.035,.033],[.212,.121,.03]]
 attach(arm,(put,bar)=>{
  for(const s of sides){
   const y=.292*s
   truss(put,0,y,0,.396,.003,.05,.008,blue,7)
   truss(put,0,y,0,.212,.121,.034,.008,blue,4)
   truss(put,.212,y,.121,.396,.003,.041,.008,black,4)
   hub(put,0,y,0,.032,s,blue)
   for(const [x,z] of pickup)hub(put,x,y,z,.023,s,silver)
   belt(bar,0,s*.314,0,.396,.003,.028)
   motor(put,.005,s*.24,.002,s)
  }
  put(0,0,0,.013,.602,.013,silver,0,shapes.roller)
 }).name='Intake links'
 for(const s of sides){
  pulley(arm,'Intake sprocket',.396,s*.314,.003,.028,q=>q.roller)
  pulley(arm,'Chain driver',0,s*.314,0,.028,q=>q.roller)
 }
 chainLoop(arm,'Chain links',0,0,.396,.003,.314,.028,q=>q.roller)
 for(const [x,z,r] of pickup)
  rod(arm,x,0,z,r,.564,q=>q.roller*.044/r,black).name='Pickup roller'
 // Redirect the two six-inch serializers around the parked bubbles.
 // Keep the inlet open on the +X side of the vertical feed.
 const feed=[[.01,.15],[-.234,.246],[.002,.428],[-.234,.344],[.002,.499],[-.234,.442],[.002,.57]]
 for(const s of sides){
  stars(root,.083,.267*s,.298,.0762,.093,3,black,'z')
  attach(root,(put,bar)=>{
   const y=s*.139
   truss(put,-.234,y,.194,-.234,.55,.063,.008,blue,6)
   truss(put,.002,y,.399,.002,.578,.054,.008,navy,3)
   truss(put,-.234,y,.19,.01,.149,.045,.008,blue,4)
   for(const [x,z] of feed)hub(put,x,y,z,.016,s,silver)
   for(const [x,z,a] of [[-.234,.246,.442],[.002,.428,.57]])belt(bar,x,.166*s,z,x,a,.017)
   put(.083,.267*s,.201,.053,.053,.085,black,0,shapes.post)
   put(.083,.267*s,.248,.065,.065,.008,silver,0,shapes.post)
   truss(put,.083,.267*s,.232,.202,.148,.031,.006,blue,4)
   bar(.083,.267*s,.227,.046,.211*s,.227,.025,blue)
  }).name='Upfeed guides'
 }
 for(const [i,[x,z]] of feed.entries()){
  const spin=q=>q.upfeed*(i%2?-1:1)
  rod(root,x,0,z,.031,.25,spin,black).name='Upfeed '+(i+1)
  for(const s of sides)pulley(root,'Feed sprocket',x,s*.166,z,.017,spin)
 }
 chainLoop(root,'Upfeed return',-.234,.246,-.234,.442,.166,.017,q=>-q.upfeed)
 chainLoop(root,'Upfeed drive',.002,.428,.002,.57,.166,.017,q=>q.upfeed)
 const head=group(root,-.116,0,.612),hood=group(head)
 head.name='720° turret';hood.name='Adjustable hood'
 attach(head,(put,bar)=>{
  for(let i=0;i<36;i++){
   const a=i*pi/18
   put(.152*Math.cos(a),.152*Math.sin(a),0,.10,.027,.034,i%9?black:silver,a)
  }
  for(const s of sides){
   const y=.138*s
   truss(put,.14,y,.012,.122,.178,.085,.012,blue,4)
   hub(put,.122,y,.156,.053,s,silver)
   motor(put,.121,s*.187,.156,s)
   truss(put,-.15,y,.018,.122,.156,.049,.007,blue,6)
   for(const x of [-.117,.096])hub(put,x,y,.028,.023,s,silver)
   belt(bar,-.117,s*.151,.028,.122,.156,.021)
  }
 })
 chainLoop(head,'Shooter drive',-.117,.028,.122,.156,.151,.021,q=>q.rotor)
 for(const s of sides)pulley(head,'Shooter idler',-.117,s*.151,.028,.021,q=>q.rotor)
 rod(head,.122,0,.156,.0381,.266,'upper',black).name='Shooter flywheel'
 for(const s of sides){
  pulley(head,'Shooter output',.122,s*.238,.156,.032,q=>q.rotor)
  pulley(head,'Hood drive',0,s*.159,.156,.033,q=>-q.hoodAngle*9)
 }
 hood.position.z=.156
 attach(hood,(put,bar)=>{
  for(const s of sides){
   const y=.147*s
   for(let i=0;i<9;i++){
    const a=i*.13
    put(-.128*Math.cos(a),y,.128*Math.sin(a),.031,.013,.024,blue,[0,a,0])
   }
   truss(put,-.128,y,0,-.128,.153,.04,.008,blue,4)
  }
  put(-.129,0,.144,.023,.31,.026,silver)
 })
 for(const z of [.04,.113])rod(hood,-.116,0,z,.022,.266,'lower',teal)
 const lift=group(root),car=group(root),wrist=group(car),guide=group(root)
 lift.name='Elevator stage';car.name='Panel carriage';wrist.name='85.7:1 wrist'
 attach(lift,(put,bar)=>{
  for(let s of sides){
   put(.23,s*.322,.626,.034,.019,.97,blue)
   for(let z of [.196,.245,1.035,1.084])hub(put,.23,s*.33,z,.013,s,silver)
  }
  put(.23,0,.484,.031,.652,.024,blue)
 })
 attach(guide,(put,bar)=>{
  for(const s of sides){
   for(let z of [-.041,.041])hub(put,0,s*.338,z,.022,s,black)
   put(0,s*.328,0,.06,.019,.122,silver)
  }
 }).name='Elevator bearings'
 const span=group(guide)
 attach(span,(put,bar)=>{
  for(let s of sides)truss(put,0,s*.318,0,1,.002,.047,.011,blue,8)
 }).name='Carriage rails'
 attach(car,(put,bar)=>{
  for(let s of sides)hub(put,0,s*.326,0,.047,s,silver)
  motor(put,-.039,-.204,.012,-1)
  put(0,0,.028,.022,.649,.022,navy,0,shapes.roller)
 })
 // 24-inch panel. End plates sit outside the disc and both rollers
 // touch its surfaces. The backing bar and vacuum shoe are above it.
 attach(wrist,(put,bar)=>{
  for(let s of sides){
   const y=s*.315
   truss(put,0,y,0,.292,-.037,.05,.007,silver,6)
   truss(put,0,y,0,.292,.037,.041,.007,silver,6)
   bar(.292,y,-.037,.292,y,.037,.014,navy)
   for(let z of [-.037,.037])hub(put,.292,y,z,.019,s,silver)
   belt(bar,0,.337*s,0,.292,-.037,.014)
   bar(0,.311*s,.023,.129,.295*s,.027,.013,blue)
  }
  put(.129,0,.027,.041,.63,.026,blue)
  put(.226,0,.028,.011,.626,.011,silver,0,shapes.roller)
  put(.053,0,.031,.055,.121,.037,blue)
  for(const s of sides)bar(.031,.052*s,.024,.125,.041*s,.042,.011,black)
 })
 const cup=group(wrist,.155,0,.044)
 cup.name='Vacuum bellows'
 attach(cup,put=>{
  put(0,0,.005,.193,.096,.01,blue)
  for(const s of sides)for(const t of sides)put(s*.077,t*.036,.005,.008,.008,.016,black,0,shapes.post)
  for(let i=0;i<5;i++){
   const inset=(i%2)*.012
   put(0,0,.012+i*.008,.18-inset,.086-inset,.008,i%2?navy:black)
  }
  // Lip location matches the contact surface in advanceHang.
  put(0,0,.049,.176,.082,.006,0x606569)
  for(let s of sides){
   put(s*.089,0,.05,.005,.088,.008,black)
   put(0,s*.042,.05,.18,.005,.008,black)
  }
 })
 for(let s of sides){
  pulley(root,'Lift winch',.227,s*.38,.207,.025,()=>(guide.position.z-1.06)/.025)
  pulley(root,'Lift idler',.227,s*.38,1.113,.025,()=>(guide.position.z-1.06)/.025)
  pulley(car,'Wrist gear',-.059,s*.352,0,.012,()=>-wrist.rotation.y*4)
  pulley(car,'Wrist output',0,s*.352,0,.047,()=>wrist.rotation.y)
  pulley(wrist,'Panel pinion',.292,s*.337,-.037,.014,q=>-q.panelRoll)
 }
 chainLoop(root,'Lift belt',.227,.207,.227,1.113,.38,.025,()=>(guide.position.z-1.06)/.025)
 chainLoop(wrist,'Panel drive',0,0,.292,-.037,.337,.014,q=>-q.panelRoll)
 for(let z of [-.037,.037]){
  const direction=z>0?1:-1
  rod(wrist,.292,0,z,.031,.612,q=>direction*q.panelRoll,black).name='Panel roller'
 }
 updates.unshift(q=>{
  const grip=q.hang?.reach||0
  // Fold inside the two panel edges before the carriage crosses the intake.
  arm.rotation.y=-(1.91+.018*grip)*(1-q.deploy)
  head.rotation.z=q.turretYaw;hood.rotation.y=-q.hoodAngle
  const h=q.hang
  // Hold the lip on the underside of the plate while the bellows compress.
  const close=h?.close||0
  const grab=q.panelExtension||0
  const receiving=[.15+.61*grab,0,1.06-.57*grab,0]
  const padPitch=-.34*Math.sin(pi*grip)
  const [x,,z,pitch]=h?[.15+(q.dock.padX-.013)*grip,0,1.06+.501*grip+.008*close-h.up,padPitch]:q.returning?returnPose(q):q.type==='panel'&&q.load?panelPose(q,0):receiving
  // Field contact is on the underside of the 12.7 mm cross plate.
  cup.scale.z=.23+grip*(.04165/.054-.23)-.008*close/.054
  car.position.set(x-.292*Math.cos(pitch),0,z+.292*Math.sin(pitch))
  lift.position.z=Math.max(0,(car.position.z-.997)*.94)
  guide.position.set(.23,0,car.position.z)
  span.visible=Math.abs(car.position.x-.23)>.006
  span.scale.x=span.visible?car.position.x-.23:1
  wrist.rotation.y=pitch
 })
 return root
}
