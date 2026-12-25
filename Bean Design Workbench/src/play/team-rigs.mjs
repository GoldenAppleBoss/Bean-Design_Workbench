import {reefB} from './reefb.mjs'
import {reefFlora} from './reeflora.mjs'
import {drums} from './drums.mjs'
import {turrets} from './turrets.mjs'
import {reefDetails} from "./identity.mjs"
// Original simplified assemblies for the documented team configurations.
// Mesh coordinates and live mechanism paths share a metre-based working frame.
import * as T from 'three'
import {hardware} from './hardware.mjs'
import {collector} from './collector.mjs'
import {fuelRig} from './fuel-rig.mjs'
import {grip} from './teams.mjs'
// Paint block digits directly on the outer face of the bumper. The number
// stays part of the same batch as the rails at all camera distances.
const jersey=[
 '10 40 50 5A 4B 1B 0A 01|23 29 39 33',
 '20 40 4B 1B 19 29 23 03 02',
 '00 40 51 55 46 27 28 29 59 5B 0B 07 16 35 32 22 23 03',
 '00 40 51 54 45 56 5A 4B 0B 09 39 36 16 14 34 32 02',
 '30 50 57 67 69 59 5B 3B 39 09 06|37 33 17',
 '00 50 52 22 24 44 55 5A 4B 0B 09 39 36 06',
 '10 50 52 22 24 44 55 5A 4B 1B 0A 01|26 29 39 36',
 '00 50 53 2B 0B 32 03',
 '10 40 51 54 45 56 5A 4B 1B 0A 06 15 04 01|22 24 34 32|26 29 39 36',
 '10 40 51 5A 4B 0B 09 39 37 17 06 01|22 25 35 32'
].map((path,i)=>{
 const loop=s=>s.split(' ').map(([x,y])=>new T.Vector2((parseInt(x,16)-(i===4?3:2.5))*.0105,(5.5-parseInt(y,16))*.0083))
 const [outer,...cuts]=path.split('|')
 const shape=new T.Shape(loop(outer))
 shape.holes=cuts.map(s=>new T.Path(loop(s)))
 return new T.ShapeGeometry(shape)
})
export function marking(put,n,side,radius,front,z=.111,scale=1){
 const digits=String(n)
 for(let i=0;i<digits.length;i++){
  const p=side*(i-(digits.length-1)*.5)*.069*scale,d=side*(radius+.0018)
  put(front?d:-p,front?p:d,z,scale,1,1,0xfffaf5,[Math.PI/2,0,front?side*Math.PI/2:side>0?Math.PI:0],jersey[+digits[i]])
 }
}
const pad=new T.Shape()
pad.moveTo(-.46,-.5);pad.lineTo(.46,-.5);pad.quadraticCurveTo(.5,-.5,.5,-.12)
pad.lineTo(.5,.12);pad.quadraticCurveTo(.5,.5,.46,.5)
pad.lineTo(-.46,.5);pad.quadraticCurveTo(-.5,.5,-.5,.12)
pad.lineTo(-.5,-.12);pad.quadraticCurveTo(-.5,-.5,-.46,-.5)
const cushion=new T.ExtrudeGeometry(pad,{depth:.91,bevelThickness:.045,bevelSize:.003,bevelSegments:2,curveSegments:4}).translate(0,0,-.455)
export function studyRig(b,updates,kit){
 const {chassis,shapes,shaft,weave,colors,steel,dark}=kit
 const root=new T.Group(),t=b.m.teamModel,ink=t.tint,paint=t.id==="op25"&&b.team===1?0x175bb1:colors[b.team],metal=0x415161
 const {style,id,stages,width}=t,reef=t.year===2025,half=width/2
 const two=[-1,1],pi=Math.PI
 const group=(p,x=0,y=0,z=0)=>{const q=new T.Group();p.add(q);q.position.set(x,y,z);return q}
 const draw=(p,build)=>{let mesh=chassis(build);p.add(mesh);return mesh}
 const rod=(p,...args)=>shaft(p,updates,...args)
 const base=draw(root,(put,bar)=>{
  // Box tube, module mounts, service panel, battery and removable bumpers.
  const x=b.hx-.084,y=b.hy-.084,tide=id==="ripcurrent",op=t.team===2056,wall=op?.0254:.03,ht=op?(reef?.0762:.0508):.055
  put(0,0,.083,x*2-.04,y*2-.04,op?.0016002:.013,dark,0,undefined,op?(reef?'P005':'P001'):null)
  for(const k of two){
   put(k*(x-wall/2),0,.117,wall,2*y,ht,steel,0,undefined,op?(reef?'P004':k>0?'P003':'P004'):null)
   put(0,k*(y-wall/2),.117,x*2-2*wall,wall,ht,metal,0,undefined,op?(reef?'P003':'P002'):null)
   if(tide){
    const c=.123
    put(k*(x+.041),0,.112,.082,k>0?2*y:2*(b.hy-c)+.022,.125,paint)
    put(c/2,k*(y+.041),.112,2*b.hx-c,.082,.125,paint,0,cushion)
    put(-b.hx+c/2+.028,k*(b.hy-c/2-.028),.112,c*1.415,.081,.125,paint,k*pi/4)
    put(-b.hx+.035,k*(b.hy-c),.112,.072,.072,.125,paint,0,shapes.post)
    put(-b.hx+c,k*(b.hy-.035),.112,.072,.072,.125,paint,0,shapes.post)
   }else{
   put(k*(x+.041),0,.112,2*y+.045,.082,.125,paint,pi/2,cushion)
   put(0,k*(y+.041),.112,b.hx*2,.082,.125,paint,0,cushion)
   }
   if(t.team){marking(put,t.team,k,b.hx,true,.111,id==="op25"?1.68:1);marking(put,t.team,k,b.hy,false,.111,id==="op25"?1.68:1)}
   for(let j of two)if(!tide||j===1){
    put(j*(b.hx-.071),k*(y+.084),.112,.004,.003,.114,0x191f27)
    put(j*(b.hx-.039),k*(y+.042),.112,.076,.082,.122,paint,0,shapes.post)
   }
   for(const s of two){
    const a=k*b.axleX,d=s*b.axleY
    put(a,d,.101,.115,.105,.027,steel)
    put(a,d,.124,.079,.079,.028,metal,0,shapes.post)
    put(a*.83,d,.161,.052,.052,.093,dark,0,shapes.post)
    put(a*.83,d,.199,.053,.053,.009,ink,0,shapes.post)
    for(let j=-1;j<=1;j+=2)put(a+.045*j,d,.118,.008,.008,.01,ink,0,shapes.post)
   }
  }
  put(-.11,0,.126,.18,.164,.078,0x27333e)
  put(-.11,0,.169,.13,.109,.01,ink)
  for(let i=0;i<7;i++)put(.1,.054-i*.018,.14,.121,.013,.041,i===1?ink:steel)
 })
 base.userData.frame=true;base.name='Chassis'
 for(const k of two)for(const s of two)rod(root,k*b.axleX,s*b.axleY,.049,.049,.043,'wheel',0x2b3440)
 const tools=hardware(root,updates,kit)
 const {stars,truss,hub,belt,motor}=tools
 const sh=t.assembly?.shell||metal,trim=t.assembly?.accent||ink
 tools.electronics(b)
 const build={op25:reefFlora,spectre:reefFlora,aurelia:reefFlora,firefly:reefFlora,bread25:reefB,undertow:reefB,daisy25:reefB,vortex25:reefB,windup26:drums,poofs26:drums,reblitz:drums,omega26:drums,downpour:drums,bear26:drums,ripcurrent:turrets,cyclone:turrets,op26:turrets}[id]
 if(build){build(b,root,updates,kit,tools);return root}
 collector(b,root,updates,kit,tools)
 // Independent intake wheels turn the tube before it reaches the wrist.
 if(reef){
  const align=style==='fork'||style==='funnel'||id==='bread25'
  if(align||style==='arm'||style==='boom'){
   const n=align?4:2
   for(const k of two)for(let j=0;j<n;j++){
    const x=.338-j*.087,y=k*(.144-.018*j)
    stars(root,x,y,.296+.019*j,.051,.082,2,style==='fork'?0x277bcc:trim,'z')
   }
  }
  for(const k of two){
   rod(root,.298,k*.087,.203,.035,.162,'feed',sh)
   rod(root,.198,k*.076,.266,.026,.143,'feed',trim)
  }
  draw(root,(put,bar)=>{
   for(const k of two){
    const v=k*(half+.012)
    truss(put,.11,v,.181,.333,.274,.074,.008,sh)
    truss(put,.328,v,.277,.363,.364,.046,.008,trim)
    bar(.374,v,.357,.041,k*.113,.408,.012,steel)
    bar(.336,v,.281,.15,.126*k,.324,.012,sh)
    for(let j=0;j<4;j++){
     const x=.338-j*.087,y=k*(.144-.018*j)
     if(align)put(x,y,.348+j*.019,.032,.032,.011,steel,0,shapes.post)
     else put(x,v,.273,.028,.016,.028,trim,0,shapes.roller)
    }
    if(style==='arm'){
     bar(.298,.136*k,.227,.061,.102*k,.361,.023,0x292929)
     bar(.286,.136*k,.347,.056,.102*k,.226,.017,0x242329)
    }
   }
   if(id==='aurelia')put(.19,0,.253,.272,.418,.01,trim,[0,.2,0])
   if(id==='bread25')for(let s of two)put(.037,s*.136,.237,.13,.034,.086,0x141a1f)
  })
 }
 if(reef){
  const boom=style==='boom',ax=t.assembly?.base??(boom?-.263:-.157)
  const stand=style==='arm'?.349:.181,spacing=boom?.108:style==='shoulder'?.135:style==='fork'?.164:.219,rail=group(root,ax,0,stand)
  rail.name=boom?'Shoulder pivot':'Lift tower'
  draw(root,(put,bar)=>{
   for(let k of two){
    const y=spacing*k
    truss(put,ax-.113,y,.156,ax,stand+.083,.061,.012,sh,4)
    truss(put,ax+.092,y,.165,ax,stand+.105,.06,.012,sh,4)
    hub(put,ax,y+.023*k,stand,.047,k,trim)
    motor(put,ax+.021,y-.052*k,.214,k)
    if(style==='funnel'){
     for(let i=0;i<6;i++){
      const x=-.318+i*.045,u=k*(.298-i*.038),z=.96-i*.088
      bar(x,u,z,x+.028,u*.32,z-.113,.014,sh)
      bar(x,u,z,x+.045,u-k*.038,z-.088,.011,trim)
     }
     truss(put,-.324,.298*k,.229,-.314,.941,.044,.01,sh,11)
     truss(put,-.316,.288*k,.94,-.093,.497,.047,.009,trim)
    }
    if(boom){
     belt(bar,ax,y+.026*k,stand,ax+.105,.225,.028)
     put(-.24,k*.206,.17,.241,.108,.04,0x9d7943)
    }
    if(style==='shoulder')bar(-.324,k*.253,.189,ax,y,.785,.018,steel)
    if(id==='bread25'){
     put(-.162,k*.302,.209,.31,.066,.071,sh)
     for(const u of [-.251,-.085])put(u,k*.337,.212,.043,.024,.043,0x1e2730,0,shapes.roller)
    }
   }
   if(style==='tilt')put(.208,0,.285,.21,.46,.019,ink,[0,.22,0])
   if(boom)put(-.21,0,.23,.112,.271,.087,metal)
  })
  const length=id==='firefly'?.882:boom?.682:stages===2?.873:stages===3?.698:.596
  for(let i=0;i<stages;i++){
   const spread=spacing-i*(boom?.02:.028)
   const stage=draw(rail,(put,bar)=>{
    for(const k of two){
     const y=k*spread
     if(style==='fork'||id==='vortex25'||boom){
      truss(put,0,y,.008,0,length-.008,.058,.023,i%2?steel:sh,13)
     }else put(0,y,length/2,.043,.024,length,i%2?steel:sh)
     for(let v of [.025,length-.027])hub(put,0,y+k*.018,v,.021,k,trim)
     put(.023,y,length/2,.005,.021,length-.023,trim)
     put(-.024,y,length/2,.005,.009,length-.013,dark)
     for(const z of [.023,length-.022])put(0,y,z,.049,.036,.049,ink,0,shapes.roller)
     for(let j=0;j<8;j++)put(.008,y+.0125*k,.071+j*(length-.129)/8,.008,.002,.008,0x253642)
    }
    if(!boom){
     for(const k of two){
      const y=k*(spread-.014)
      for(const x of [-.018,.018])bar(x,y,.02,x,y,length-.021,.006,dark)
      for(const z of [.022,.058,length-.024])put(.025,y,z,.025,.018,.025,steel,0,shapes.roller)
     }
    }
    put(0,0,length-.023,.032,spread*2,.033,trim)
    bar(-.01,spread,.032,-.01,-spread,.156,.014,steel)
   })
   stage.name='Lift stage '+i
   updates.push(q=>{
    const [x,,z]=grip(q)
    const run=boom?x-.099-ax:style==='tilt'?.053+.163*(z-.49):0
    const lengthToGrip=Math.hypot(z-stand,run)
    rail.rotation.y=Math.atan2(run,z-stand)
    stage.position.z=Math.max(0,lengthToGrip-length+.04)*i/(stages-1)
   })
  }
  if(style==='funnel'){
   for(const z of [.54,.65,.76])rod(root,-.16-.38*(z-.54),0,z,.03,.314,'feed',ink)
  }
  const carriage=group(root),wrist=group(carriage)
  carriage.name='Elevator carriage';wrist.name='Scoring wrist'
  reefDetails(t,root,rail,carriage,wrist,updates,kit,tools)
  const bridge=group(carriage)
  draw(bridge,(put,bar)=>{
   for(const k of two){
    const y=k*.102
    truss(put,-.06,y,0,-.45,.018,.068,.012,sh,8)
    bar(-.423,y,-.012,-.105,y,.069,.015,trim)
   }
  })
  draw(carriage,(put,bar)=>{
   for(const k of two){
    const y=k*.105
    motor(put,-.075,y-.044*k,0,k)
    hub(put,-.073,y+.013*k,0,style==='shoulder'?.076:.041,k,trim)
    if(boom)truss(put,-.106,y,0,0,0,.066,.014,sh)
    put(-.073,y,0,style==='shoulder'?.149:.078,.018,style==='shoulder'?.149:.078,ink,0,shapes.roller)
   }
  })
  draw(wrist,(put,bar)=>{
   for(const k of two){
    const y=k*.124
    truss(put,-.088,y,0,.056,.105,.039,.008,sh)
    truss(put,-.088,y,0,.056,-.105,.039,.008,sh)
    belt(bar,.045,y+.014*k,-.109,.045,.109,.028)
    for(const h of [-.109,.109])hub(put,.045,y+.018*k,h,.029,k,trim)
    if(id==='undertow'){
     bar(.14,k*.183,-.062,-.03,y,-.086,.019,steel)
     bar(.14,k*.183,-.062,.083,k*.06,-.101,.019,steel)
    }
    if(id==='op25')for(const h of [-.095,.095]){
     put(.144,y,h,.177,.036,.036,0x23282d,0,shapes.wheel)
     put(.231,y,h,.075,.022,.022,dark,0,shapes.wheel)
    }
    if(id==='spectre')truss(put,-.119,y,.013,.111,.068,.079,.012,trim)

    put(.056,y,0,.015,.013,.21,steel)
    if(style==='fork'||style==='arm')bar(-.014,y,-.125,.165,y,-.123,.014,dark)
   }
  })
  if(id==='daisy25')draw(carriage,(put,bar)=>{
   for(let i=0;i<18;i++)put(-.073+.079*Math.cos(i*pi/9),.118,.079*Math.sin(i*pi/9),.011,.033,.011,steel,0,shapes.roller)
  })
  if(id==='aurelia'||id==='firefly'){
   for(const side of two)rod(wrist,.099,side*.14,-.121,.057,.041,'feed',0x36b399)
  }
  for(const k of two)rod(wrist,.045,0,k*.109,.042,.23,k>0?'gripTop':'gripBottom',k>0?0x35c1ab:trim,true)
  rod(wrist,-.075,0,.06,.031,.201,'feed',metal)
  updates.push(q=>{
   const [x,,z]=grip(q)
   carriage.position.set(x,0,z)
   bridge.visible=!boom
   bridge.scale.x=(x-ax-(style==='tilt'?.053+.163*(z-.49):0))/.447
   wrist.rotation.y=q.wristAngle??-.15
  })
 }else{
  fuelRig(b,root,updates,kit,tools)
 }
 return root
}
