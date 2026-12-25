// REBUILT competition revisions. Measured component diameters use the team
// binders. Frame coordinates, pulley spacing, colors and joint fits are
// visual estimates. Keep the outlet and floor in the live ball-path frame.
import * as T from 'three'
import {bedHeight,outlet} from './machine.mjs'
const black=0x101115,graphite=0x24252a,grey=0x42444a,al=0xbec1c5,light=0xe3e4e1,
  gold=0xe9b846,blue=0x1564ba,pink=0x942750,mauve=0x675267,yellow=0xffdc19
const sides=[-1,1],{cos,sin}=Math
const glass=opacity=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity,depthWrite:false,roughness:.4})
const clear=glass(.20),smoke=glass(.62),veil=glass(.34),net=glass(.48),whiteNet=glass(.84)
function plate(put,y,points,c,d=.006,holes=[]){
 const polygon=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)))
 for(const hole of holes)polygon.holes.push(new T.Path(hole.map(([x,z])=>new T.Vector2(x,z))))
 const g=new T.ExtrudeGeometry(polygon,{depth:d,bevelEnabled:false}).translate(0,0,-d/2).rotateX(Math.PI/2)
 put(0,y,0,1,1,1,c,0,g)
}
// Single-line cut vinyl applied to a front face or a pair of side panels.
const strokes={
 V:'001620',G:'200006262313',X:'0026 2006',D:'00061625211000',O:'0006262000',W:'0006132620',N:'06002620',P:'0600202303',U:'00062620',
 R:'0600202303 1326', B:'0006262000 0323',E:'20000626 0313',A:'06002026 0323',M:'0600132026',
 T:'0020 1016',L:'000626',S:'200003232606',C:'20000626',I:'0020 1016 0626',H:'0006 2026 0323',
 J:'20260603',K:'0600 200326',F:'060020 0313',Y:'001320 1316'
}
export function lettering(bar,str,offset,z,width,height,color,fixed,side=0,thickness=.005){
 const step=width/(str.length*3-1)
 for(let j=0;j<str.length;j++)for(const line of (strokes[str[j]]||'').split(' ')){
  const pt=i=>{
   const u=offset-width/2+(j*3+Number(line[i]))*step,h=z+(.5-Number(line[i+1])/6)*height
   return side?[-side*u,side*fixed,h]:[fixed,u,h]
  }
  for(let i=2;i<line.length;i+=2)bar(...pt(i-2),...pt(i),thickness,color)
 }
}
export function drums(b,root,updates,kit,tools){
 const {group,attach,truss,belt,motor}=tools,{shapes}=kit
 const t=b.m.teamModel,{id,assembly:a,width}=t,{x,z,flywheel:r,clearance}=outlet(t)
 const wind=id==='windup26',poof=id==='poofs26',jack=id==='reblitz',omega=id==='omega26',valor=id==='downpour',bear=id==='bear26'
 const frame=wind?0x747780:omega?pink:graphite
 const h=width/2
 const cyl=(p,x,y,z,r,w,c)=>p(x,y,z,r*2,w,r*2,c,0,shapes.roller)
 function cap(p,u,y,v,R,k,color=al){
  cyl(p,u,y,v,R,.012,black)
  cyl(p,u,y+.007*k,v,R*.76,.004,color)
  cyl(p,u,y+.011*k,v,R*.4,.005,black)
  cyl(p,u,y+.014*k,v,.0038,.004,al)
 }
 function roll(parent,u,v,R,w,color,signal,scale=1,n=1,fill=.76,band=grey){
  const rotor=attach(parent,p=>{
   cyl(p,0,0,0,n===1?R*.72:.009,w+.021,al)
   for(let i=0;i<n;i++){
    const len=w/n*(n===1?.985:fill),s=w*((i+.5)/n-.5)
    cyl(p,0,s,0,R,len,color)
    p(0,s,R-.0006,R*.21,len,.002,band)
    if(n<6)for(const k of sides)cyl(p,0,s+k*len/2,0,R*.94,.005,black)
   }
  })
  rotor.name=signal==='roller'?'Intake roller':signal==='belt'?'Conveyor roller':'Shooter roller'
  rotor.position.set(u,0,v)
  updates.push(q=>rotor.rotation.y=q[signal]*scale)
 }
 function canopy(aft,top,frontTop){
 // Textile follows hopper inflation. The sloped nose of Re•Blitz leaves
 // a lower lip than the four straight rows of roof bindings.
 const roof=group(root,aft,0,top)
 const roofSkin=attach(roof,p=>p(.5,0,0,1,.693,1,poof?light:wind?0x303034:jack?0x292a2c:0x17191c,0,new T.PlaneGeometry(1,1,20,20)))
 roofSkin.material=poof?whiteNet:jack?clear:wind?net:veil
 const bindings=attach(roof,p=>{
  for(let i=0;i<20;i++){
   const u=(i+.5)/20
   if(jack){
    for(const j of sides){
     p(u,j*.218,.005,.05,.008,.004,al)
     p(u,j*.334,.006,.05,.005,.006,0x898e94)
    }
    p(u,0,.003,.002,.685,.002,black)
   }
   for(const k of sides)p(u,k*.344,.001,.05,.007,.004,black)
  }
 })
 // Sparse woven strands are rendered as line segments during play. This
 // avoids thousands of tiny cylinders in close-up and wide views.
 const lattice=new T.WireframeGeometry(new T.PlaneGeometry(1,.69,28,28).translate(.5,0,.002))
 const strands=new T.LineSegments(lattice,new T.LineBasicMaterial({color:poof?0x9b9b9b:black,opacity:.23,transparent:true,depthWrite:false}))
 roof.add(strands)
 const layers=[roofSkin,bindings,strands].map(node=>{
  node.frustumCulled=false
  const attr=node.geometry.attributes.position
  return {attr,base:attr.array.slice()}
 })
 let previous=-1,previousLength=-1
 updates.push(q=>{
  roof.scale.x=q.hopper.front-aft
  const lift=Math.max(0,q.hopper.crown-top)
  if(lift===previous&&(frontTop===top||roof.scale.x===previousLength))return
  previous=lift
  previousLength=roof.scale.x
  for(const {attr,base} of layers){
   for(let i=0;i<attr.count;i++){
    const u=base[i*3],v=base[i*3+1]/.35
    attr.setZ(i,base[i*3+2]+lift*Math.min(1,Math.max(0,8*u*(1-u)*(1-v*v)))+(frontTop-top)*Math.max(0,1-(1-u)*roof.scale.x/.12))
   }
   attr.needsUpdate=true
  }
 })
 }
 if(jack)return reBlitz(b,root,updates,kit,tools,{cyl,cap,roll,canopy})
 // Roller beds have a fixed exit tangent. Overload instead raises the
 // leading edge on retraction. Its four belt tracks drive over two axles.
 const bed=u=>bedHeight(a,u)-.076
 const floor=group(root,-.112,0,bed(-.112))
 floor.name=poof?'Tipping belt bed':'Active roller floor'
 const length=.437
 if(poof){
  attach(floor,(p,bar)=>{
   for(let j=0;j<4;j++){
    const y=(j-1.5)*.152
    p(length/2,y,-.016,length,.143,.027,black)
    for(const s of sides)p(length/2,y+s*.07,-.017,length,.006,.027,grey)
   }
   for(const s of sides)truss(p,0,s*.31,-.01,length,-.01,.043,.008,al,12)
  })
  for(const u of [0,length])roll(floor,u,-.018,.018,.616,grey,'belt',-2)
  const seams=attach(floor,p=>{
   for(let j=0;j<4;j++)for(let i=1;i<=10;i++)p(i*.043,(j-1.5)*.152,-.002,.003,.133,.002,grey)
  })
  seams.name='Upper belt run'
  const returns=attach(floor,p=>{
   for(let j=0;j<4;j++)for(let i=0;i<10;i++)p(.005+i*.043,(j-1.5)*.152,-.031,.003,.133,.003,grey)
  })
  returns.name='Lower belt return'
  updates.push(q=>{
   floor.rotation.y=-.061-.245*(1-q.deploy)
   const d=((q.belt*.036%.043)+.043)%.043
   seams.position.x=-d
   returns.position.x=d
  })
 }else{
  const total=wind?14:t.stages
  const axles=Array.from({length:total},(_,i)=>{
   const u=wind?(i<9?i*.025:.246+(i-9)*.047):i*length/(total-1)
   const rubber=omega&&i>=2&&i<=4||valor&&i>=1&&i<=3
   const R=wind&&i<9?.0118:bear?.021:rubber?.026:.022
   const color=wind?al:bear?0xced4d5:omega&&!rubber?mauve:black
   const v=u*a.slope-R
   roll(floor,u,v,R,.607,color,'belt',-.036/R*(valor?1.32-i*.052:1),rubber?13:1,.78,wind?al:grey)
   return [u,v,R]
  })
  attach(floor,(p,bar)=>{
   for(const k of sides){
    const y=k*.315
    const [u,v]=axles.at(-1)
    truss(p,0,y,-.02,u,v,.047,.008,valor?gold:frame,total)
    for(const [xj,zj,R] of axles)cap(p,xj,y+.007*k,zj,R*.73,k,grey)
    belt(bar,0,y+.012*k,-.02,u,v,.012)
   }
  })
 }
 const drum=group(root,x,0,z),hood=group(drum)
 drum.name='Drum';hood.name='Hood'
 roll(drum,0,0,r,.609,wind?0x46474a:omega?0x393339:0x313339,'rotor',-1,1,1,grey)
 const R=clearance+.074
 updates.push(q=>hood.rotation.y=-q.hoodAngle)
 // The bearing rows locate the narrow feeder throat beside the four-wide drum.
 const feeders=omega||valor||wind?3:poof?2:1
 const feedHeight=j=>(feeders===3?.285:.337)+j*.053
 for(let j=0;j<feeders;j++){
  const v=feedHeight(j)
  roll(root,x+.012-j*.006,v,.025,.606,wind?grey:graphite,'belt',-1.55,wind&&j===0?11:1)
 }
 attach(root,(p,bar)=>{
  for(const k of sides){
   const y=.315*k
   const rear=x-.059,motorX=x-.025
   const leg=(u,v,U,V,w,n,c=frame)=>truss(p,u,y,v,U,V,w,.009,c,n)
   leg(rear,.164,rear,z+.039,.042,8)
   leg(rear,.164,x+.135,.326,.043,6)
   leg(x+.135,.326,x,z,.034,5)
   leg(rear,z+.039,x,z,.038,3)
   leg(x+.127,.179,x+.135,.326,.031,4)
   leg(x,.337,x,z,.044,4)
   leg(rear,.215,x+.073,z-.069,.032,5)
   for(let j=0;j<(omega||poof?3:valor&&k<0?1:2);j++){
    const v=.239+.066*j
    motor(p,motorX,y-k*.052,v,k)
    cap(p,motorX,y+k*.008,v,.022,k,omega&&j===2?gold:grey)
    belt(bar,motorX,y+k*(.006+.006*j),v,x,z,.021)
   }
   cap(p,x,y+.014*k,z,.032,k,omega?pink:al)
   for(let j=0;j<feeders;j++){
    cap(p,x+.012-j*.006,y+.014*k, feedHeight(j),.017,k)
    belt(bar,x+.012-j*.006,y+.01*k, feedHeight(j),x+.109,.265,.014)
   }
   if(omega){
    if(k<0)for(const v of [.32,.504]){
     p(rear,0,v,.019,.64,.022,0x705278)
     for(let j=0;j<25;j++)p(rear,-.3+.025*j,v+.011,.006,.006,.002,black)
    }
    cap(p,x-.013,y+.025*k,.37,.044,k,gold)
   }
   if(bear||poof){
    const height=.495
    p(x+.06,y+k*.014,height,.068,.035,.043,black)
    p(x+.095,y+k*.014,height,.012,.029,.029,grey,0,shapes.wheel)
    p(x+.103,y+k*.014,height,.007,.019,.019,0x1f2b40,0,shapes.wheel)
   }
  }
  if(bear)p(x+.029,0,.419,.02,.61,.096,black)
  // The back of the shooter is accessible above the belly pan. Motor
  // looms return down the rear tube to the under-floor controller tray.
  const back=x-.056
  p(back,0,.189,.024,.637,.026,frame)
  p(back,0,.296,.014,.638,.015,omega?pink:black)
  if(!wind)p(back,0,.238,.013,.343,.079,graphite)
  if(poof||wind){
   for(const k of sides){
    const py=.105*k
    truss(p,back-.006,py,.175,back-.006,.42,.026,.034,poof?blue:grey,6)
    p(back-.011,py,.266,.021,.044,.052,black)
    for(let i=0;i<3;i++)p(back-.026,py,.245+.021*i,.004,.017,.006,al)
   }
   p(back,0,.408,.023,.641,.024,black)
   p(back+.014,0,.345,.011,.336,.105,graphite)
  }
  if(bear){
   p(back+.04,0,.293,.007,.616,.189,graphite,[0,-.34,0])
   for(let j=-3;j<=3;j++)bar(back+.009,j*.091,.383,back+.073,j*.091,.205,.007,grey)
  }
  for(const k of sides){
   for(let j=0;j<3;j++){
    const y=k*(.194-.011*j),c=j===0?0xa53021:j===1?black:0x364150
    bar(x-.025,y,.311,back-.025,y,.269,.006,c)
    bar(back-.025,y,.269,back-.019,y*.83,.202,.006,c)
    bar(back-.019,y*.83,.202,x+.062,y*.71,.143,.006,c)
   }
   p(back-.025,.183*k,.268,.009,.047,.009,grey)
   if(poof){
    p(back-.008,.255*k,.356,.038,.082,.046,black)
    p(back-.029,.255*k,.356,.007,.033,.033,grey,0,shapes.wheel)
    p(back-.034,.255*k,.356,.006,.022,.022,0x112336,0,shapes.wheel)
   }
  }
  for(let j=0;j<=(omega?3:4);j++){
   const y=.607*(j/(omega?3:4)-.5)
   bar(-.105,y,.195,x+.036,y,.288,.008,frame)
   bar(x+.036,y,.288,x+.049,y,.378,.008,frame)
  }
 })
 // Bearricade's printed concave hood is intentionally rollerless.
 const count=bear?0:poof?1:valor?3:2
 for(let i=0;i<count;i++){
  const angle=(valor?.128:.046)-.285*i
  roll(hood,(R+.024)*cos(angle),(R+.024)*sin(angle),.0254,.603,wind?0x36373c:grey,'rotor',r/.0254)
 }
 attach(hood,(p,bar)=>{
  for(const k of sides){
   const y=k*.308
   const c=valor?gold:bear?black:frame
   for(const v of [-.077,.053])truss(p,0,y,0,R+.027,v,.025,.006,c,5)
   for(let i=0;i<7;i++){
    const angle=-.47+i*.108,rad=R+.037
    bar(rad*cos(angle),y,rad*sin(angle),rad*cos(angle+.108),y,rad*sin(angle+.108),.012,c)
    if(i%2===0)bar(0,y,0,rad*cos(angle),y,rad*sin(angle),.007,c)
   }
   for(let j=0;j<count;j++){
    const angle=(valor?.128:.046)-.285*j
    cap(p,(R+.024)*cos(angle),y+k*.008,(R+.024)*sin(angle),.019,k,al)
   }
   if(count)belt(bar,0,y+k*.013,0,R+.024,.01,.017)
  }
  if(bear){
   const skin=[]
   for(const sign of [-1,1])for(let j=0;j<=28;j++){
    const theta=-.615+(sign<0?j:28-j)*.777/28,r=R+.004*sign
    skin.push([r*cos(theta),r*sin(theta)])
   }
   plate(p,0,skin,0x474950,.607)
  }
  if(bear){
   p(R+.01,0,.037,.025,.613,.022,yellow)
   p(R+.037,0,.016,.016,.62,.018,yellow)
   for(const k of sides){
    p(R+.05,k*.306,.014,.09,.045,.044,black,[0,0,k*.16])
    p(R+.096,k*.312,.014,.012,.031,.031,grey,0,shapes.wheel)
    p(R+.104,k*.312,.014,.005,.02,.02,0x172338,0,shapes.wheel)
   }
   for(let j=-15;j<=15;j++)p(R+.046,.016*j,.016,.003,.004,.004,graphite)
   for(let j=-2;j<=2;j++)bar(R+.004,j*.106,-.044,R+.004,j*.106,.043,.006,yellow)
  }
  if(poof){
   p(.019,0,.052,.017,.622,.007,blue)
   for(const k of sides)p(.022,k*.166,.058,.022,.18,.007,blue)
  }
  if(valor){
   p(R+.035,0,.057,.02,.603,.084,black)
   lettering(bar,'DOWNPOUR',0,.057,.536,.054,gold,R+.047,0,.006)
  }
 })
 // The carriage overlaps the fixed side sheets. Side skins slide with
 // their own hardware, leaving logos, holes and fasteners full size.
 const top=poof?.55:wind?.526:bear?.541:omega?.516:.545
 const frontTop=omega?.468:top
 const aft=omega?-.018:-.042
 const wall=group(root)
 wall.name='Hopper carriage'
 updates.push(q=>wall.position.x=q.hopper.front)
 const panel=poof||valor||omega||wind?smoke:clear
 const tint=poof?0x171a20:valor?black:omega?0x191419:wind?0x272932:0xb9c4ca
 const lower=bear?.273:.253
 attach(root,(p,bar)=>{
  for(const k of sides){
   const y=.343*k
   if(!wind)bar(aft,y,.216,aft,y,top,.013,frame)
   bar(aft,y,top,.333,y,top,wind?.007:.014,black)
   bar(aft,y,.233,.335,y,lower,.014,frame)
   if(valor){
    // Valor shield on the outboard pulley guard.
    plate(p,y,[[-.301,.55],[-.075,.55],[-.096,.432],[-.19,.254],[-.301,.34]],black)
    const poly=[[-.29,.514],[-.25,.52],[-.198,.522],[-.14,.515],[-.109,.5],[-.115,.445],[-.131,.405],[-.16,.36],[-.197,.316],[-.234,.36],[-.267,.41],[-.282,.46],[-.29,.514]]
    poly.push(null,[-.252,.46],[-.197,.385],[-.125,.51])
    for(let i=1;i<poly.length;i++)if(poly[i]&&poly[i-1]){
     let [x0,z0]=poly[i-1],[x1,z1]=poly[i]
     bar(x0,y+k*.008,z0,x1,y+k*.008,z1,.015,gold)
    }
    for(let i=0;i<4;i++){
     const u=-.11+.105*i
     bar(u,y,.245,u+.105,y,top,.01,graphite)
     bar(u,y,top,u+.105,y,.245,.01,graphite)
    }
    bar(-.304,y,top,aft,y,top,.015,black)
    p(-.219,k*.165,.546,.049,.282,.009,gold)
    for(let j=0;j<5;j++){
     bar(-.219+(j%2?.022:-.022),k*(.023+j*.056),.551,-.219+(j%2?-.022:.022),k*(.079+j*.056),.551,.004,black)
    }
    truss(p,-.309,y,.2,-.304,top,.043,.009,black,6)
   }
   if(wind){
    for(let j=0;j<7;j++)p(.01+j*.049,y,top,.013,.015,.014,black)
    for(let j=0;j<3;j++)p(.163,y,.255+j*.085,.035,.009,.022,al)
    p(.287,y+k*.015,.3,.009,.005,.135,0xfa1c23)
    // Standalone forward camera towers and rack pinions.
    p(.303,y,.348,.024,.026,.27,graphite)
    p(.315,y,.461,.048,.065,.026,black,[0,.32,0])
    p(.341,y,.454,.016,.022,.022,grey,0,shapes.wheel)
    p(.309,y,.495,.036,.036,.015,al,0,shapes.post)
    p(.316,y+.012*k,.436,.073,.011,.031,black,[.26*k,0,-.48*k])
    p(.301,y+.023*k,.441,.014,.016,.014,grey,0,shapes.roller)
    p(.303,y-.032*k,.461,.044,.07,.028,graphite,.68*k)
    if(k<0)p(.299,y,.402,.027,.028,.044,0xf38c16,0,shapes.post)
    p(.301,y,.241,.068,.055,.052,grey)
    cap(p,.305,y+k*.032,.242,.03,k)
   }
   if(omega){
    p(.149,y,.38,.365,.009,.268,black)
    p(.15,y+k*.005,.495,.367,.003,.019,0xbe2634)
    lettering(bar,'CTRL ALT DEFEAT',-.15*k,.466,.325,.019,light,.351,k,.0036)
    for(let j=0;j<4;j++){
     const u=.012+j*.088
     p(u,y+k*.009,.332,.066,.004,.005,light)
     p(u,y+k*.009,.318,.043,.004,.005,light)
    }
    lettering(bar,'ARGOSY',-.053*k,.395,.114,.017,al,.352,k,.003)
    lettering(bar,'GOOGLE',-.233*k,.395,.094,.017,al,.352,k,.003)
    truss(p,-.014,y,.226,.158,.313,.091,.01,pink,4)
    for(let j=0;j<3;j++)bar(.045+.09*j,y,.251,.13+.09*j,y,.516,.007,pink)
   }
   if(poof){
    for(let j=0;j<4;j++)p(.05*j+.102,y,top-.01,.004,.014,.008,al)
    truss(p,-.31,y,.18,-.292,.523,.071,.01,black,8)
    truss(p,-.31,y,.188,-.055,.501,.056,.008,black,6)
    truss(p,-.298,y,.524,-.045,top,.036,.006,graphite,6)
    for(let j=0;j<4;j++){
     cap(p,-.092,y+k*.012,.308+j*.057,.018,k)
     if(j>0)belt(bar,-.092,y+k*.015,.308+j*.057,-.092,.251+j*.057,.013)
    }
   }
   if(bear){
    // Mk II black side covers have a yellow head stripe and gray claw marks.
    p(.042,y,.454,.58,.008,.16,graphite)
    p(.042,y+k*.005,.53,.58,.004,.024,yellow)
    for(let i=0;i<4;i++)p(-.203+i*.036,y+k*.006,.445,.015,.005,.124,grey,[0,.41,0])
    for(let j=0;j<4;j++){
     const u=-.062+.042*j
     bar(u,y+k*.006,.382,u+.094,y+k*.006,.517,.023,j===3?yellow:0x8b8e8c)
    }
    p(.053,k*.358,.408,.234,.011,.046,graphite)
    lettering(bar,'BEAR METAL',-.055*k,.408,.218,.023,light,.366,k,.003)
    for(let j=0;j<4;j++)p(.192+.032*j,y+k*.005,.446,.013,.004,.131,grey,[0,.36,0])
   }
  }
 })
 attach(root,p=>{
  for(const k of sides){
   const y=k*.338
   if(!valor)plate(p,y,[[aft,.224],[aft,top],[.343,top],[.343,lower]],tint,.003)

  }
 }).material=panel
 attach(wall,(p,bar)=>{
  for(const k of sides){
   const y=k*.351
   const edge=wind?.006:bear?.008:.016
   bar(0,y,lower,0,y,frontTop,edge,wind?al:black)
   bar(-.309,y,lower,0,y,lower,edge,frame)
   if(omega){
    bar(-.32,y,top,-.12,y,top,.012,black)
    bar(-.12,y,top,0,y,frontTop,.012,black)
   }else bar(-.317,y,top,0,y,top,edge,black)
   if(valor){
    p(-.123,y,.396,.246,.011,.286,graphite)
    bar(-.206,y+k*.01,.279,-.106,y+k*.01,.414,.008,black)
    p(-.255,y,.394,.018,.015,.3,black)
   }
   if(bear){
    for(let j=0;j<2;j++)p(0,y,.318+.18*j,.014,.015,.038,yellow)
    for(let j=0;j<3;j++){
     const u=-.233+.064*j
     bar(u,y+.004*k,.451,u+.102,y+.004*k,.534,.008,black)
    }
   }
   if(wind){
    p(-.162,y,.412,.299,.008,.193,graphite)
    p(-.162,y+.004*k,.504,.303,.004,.008,0xf5b31a)
    for(let j=0;j<4;j++){
     const u=-.27+j*.067
     p(u,y+.006*k,.354,.052,.004,.006,al)
     p(u,y+.006*k,.342,.045,.004,.004,al)
    }
    lettering(bar,'BAE SYSTEMS',.167*k,.47,.21,.021,light,.358,k,.003)
    lettering(bar,'ANALOG DEVICES',.167*k,.427,.186,.015,al,.358,k,.003)
    lettering(bar,'PTC',.248*k,.393,.058,.014,light,.358,k,.003)
    lettering(bar,'RTX',.14*k,.393,.062,.014,light,.358,k,.003)
   }
   if(poof){
    // Simplified vinyl rows, based on the stowed Overload CAD render.
    const decals=['GREG AND','GLORIA SHEAN','VIVIDHOSTING','LINKEDIN','BOEING','FAMILY','JOHNSON','NVIDIA']
    for(let j=0;j<4;j++)for(let i=0;i<2;i++){
     const u=-.217+i*.138,v=top-.044-j*.053
     if(j!==1)cyl(p,u-.056,y+.004*k,v,j===0?.009:.007,.006,light)
     lettering(bar,decals[j*2+i],-u*k,v,j===1?.106:.089,.015,light,.358,k,.0025)
     if(j===3)p(u,y+.005*k,v-.016,.072,.003,.003,al)
    }
    truss(p,-.305,y,.245,0,.245,.033,.01,black)
   }
  }
  p(0,0,frontTop,.014,.713,.011,black)
  if(!wind)p(0,0,lower,.014,.706,.017,graphite)
  if(wind){
   p(.003,0,.412,.003,.313,.171,0x137579)
   for(const k of sides){
    p(.008,k*.086,.441,.007,.078,.078,light,0,shapes.wheel)
    p(.014,k*.093,.434,.004,.041,.043,black,0,shapes.wheel)
    p(.017,k*.082,.445,.003,.009,.009,light,0,shapes.wheel)
   }
   p(.009,0,.381,.006,.227,.05,0xed991f)
   p(.014,0,.377,.004,.243,.008,0x75320d)
   p(.018,0,.514,.006,.342,.015,0x71452b)
   for(let j=-5;j<=5;j++)p(.005,.059*j,top,.011,.014,.016,black)
  }
  if(poof){
   p(.004,0,.404,.005,.139,.139,0x1346a1,0,shapes.wheel)
   bar(.013,-.07,.352,.013,.083,.464,.009,0xe24538)
   lettering(bar,'NASA',0,.406,.123,.028,light,.018,0,.004)
   p(.004,0,.285,.007,.687,.045,black)
   lettering(bar,'BELLARMINE COLLEGE PREP',0,.285,.449,.022,light,.012,0,.0035)
  }
 })
 attach(wall,p=>{
  p(0,0,(lower+frontTop)/2,.004,.698,frontTop-lower,tint)
  for(const k of sides){
   const shape=[[-.31,lower],[-.31,top],[-.12,top],[0,frontTop],[0,lower]]
   if(!valor)plate(p,.35*k,shape,tint,.003)
  }
 }).material=panel
 canopy(aft,top,frontTop)
 const slide=a.kind==='slide'
 const px=slide?0:.289,pz=slide?0:.222
 const arm=group(root,px,0,pz),pickup=group(arm,-px,0,-pz)
 arm.name=slide?'Rack extension':'Slapdown pivot'
 const n=a.nose
 const rows=poof?
  [[n-.036,.165,.0397,graphite],[n-.097,.202,.0254,black]]:
  wind?[[n,.128,.0254,al],[n-.021,.182,.01905,grey],[n-.159,.212,.009525,al]]:
  bear?[[n,.117,.024,0x59a064,3],[n-.021,.171,.024,0x59a064,3],[n-.045,.224,.019,al,3]]:
  omega?[[n-.035,.129,.039,graphite],[n-.067,.211,.009,black],[n-.13,.214,.009,black]]:
  [[n,.099,.012,gold],[n-.019,.161,.042,black],[n-.003,.218,.013,gold]]
 for(const [u,v,R,color,num] of rows)roll(pickup,u,v,R,width,color,'roller',a.radius/R,num||1,bear?.952:.68,grey)
 attach(root,(p,bar)=>{
  for(const k of sides){
   const y=(h+.012)*k
   if(slide){
    p(.157,y,.224,.369,.018,.044,poof?graphite:al)
    p(.163,y+k*.011,.231,.351,.008,.009,black)
    for(let i=0;i<7;i++)cyl(p,.01+i*.05,y+.015*k,.215,.006,.005,black)
    motor(p,.194,y-k*.048,.217,k)
   }else{
    truss(p,.117,y,.171,px,pz,.074,.011,frame,4)
    truss(p,.167,y,.235,px,pz,.035,.008,frame,3)
    motor(p,.202,y-k*.05,.207,k)
    cap(p,px,y+.009*k,pz,.038,k,valor?gold:frame)
    belt(bar,px,y+.012*k,pz,.202,.207,.026)
   }
  }
 })
 attach(pickup,(p,bar)=>{
  for(const k of sides){
   const y=(h+.007)*k
   if(slide){
    p(n-.182,y,.222,.393,.022,.023,wind?al:graphite)
    p(n-.183,y+k*.014,.232,.371,.005,.006,al)
    for(let i=0;i<16;i++)p(n-.027-i*.022,y,.207,.009,.017,.006,grey)
    if(wind){
     truss(p,n-.051,y,.235,n+.009,.096,.049,.008,al,4)
     truss(p,n-.157,y,.208,n+.013,.122,.036,.009,al,4)
     bar(n-.157,y,.211,n-.033,y,.226,.009,al)
    }else if(poof){
     truss(p,n-.04,y,.263,n+.007,.119,.034,.009,blue,4)
     motor(p,n-.152,y-k*.049,.187,k)
     cap(p,n-.152,y+k*.013,.187,.023,k,blue)
     belt(bar,n-.152,y+k*.014,.187,n-.036,.165,.015)
     plate(p,y,[ [n-.189,.211],[n-.109,.274],[n,.269],[n+.012,.188],[n-.04,.21] ],graphite)
    }else{
     plate(p,y,[[n-.085,.244],[n-.062,.176],[n-.015,.092],[n+.029,.098],[n+.019,.172],[n-.026,.244]],al)
     bar(n-.163,y,.216,n-.042,y,.23,.016,grey)
    }
   }else{
    if(valor){
     plate(p,y,[[n-.146,.215],[n-.1,.252],[n+.005,.252],[n+.025,.228],[n+.02,.088],[n-.005,.068],[n-.088,.123]],graphite)
     bar(px,y,pz,n-.096,y,.201,.038,black)
     bar(px,y,pz,n-.134,y,.241,.013,grey)
    }else{
     truss(p,px,y,pz,n-.124,.214,.075,.009,pink,5)
     truss(p,px,y,pz,n-.177,.155,.043,.009,pink,3)
     truss(p,n-.183,y,.147,n-.126,.214,.04,.01,pink,3)
     bar(n-.144,y,.21,n-.043,y,.214,.013,graphite)
     bar(n-.145,y,.204,n,y,.123,.013,pink)
    }
    belt(bar,px,y+k*.009,pz,n-.026,.204,.019)
   }
   for(let i=0;i<rows.length;i++){
    const [u,v]=rows[i]
    cap(p,u,y+k*.007,v,poof?.012:.017,k,bear?yellow:poof?blue:al)
    if(i)belt(bar,u,y+k*.013,v,rows[i-1][0],rows[i-1][1],poof?.009:.014)
   }
  }
  if(poof){
   for(const v of [.23,.268])p(n+.006,0,v,.013,width+.04,.009,blue)
   for(let j=0;j<12;j++)bar(n+.006,(width+.04)*(j/12-.5),j%2?.23:.268,n+.006,(width+.04)*((j+1)/12-.5),j%2?.268:.23,.009,blue)
  }
  if(omega||valor)p(n-.06,0,.247,.018,width+.01,.017,omega?0x57465b:black)
  if(omega){
   p(n+.01,0,.154,.017,width+.013,.049,0x604966)
   for(let j=-15;j<=15;j++)for(let i=0;i<3;i++)p(n+.02,j*.019,.14+.013*i,.003,.005,.005,black)
   for(const k of sides){
    motor(p,n-.042,(h-.055)*k,.207,k)
    truss(p,n-.039,h*k,.221,n+.011,.133,.05,.009,pink,3)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)cyl(p,.297+.012*i,(h+.012)*k,.216-.012*j,.003,.004,black)
   }
  }
 }).name='Intake transmission'
 if(poof){
  // Spring-loaded titanium kicker. The bumper lifts its contact edge
  // while the rack retracts. Team 254 2026 technical binder p. 12.
  const kicker=group(pickup,n-.133,0,.133)
  attach(kicker,(p,bar)=>{
   for(const k of sides){
    bar(0,h*k,0,.144,h*k,-.097,.012,blue)
    cyl(p,0,h*k,0,.011,.011,blue)
   }
   for(let j=0;j<4;j++)cyl(p,.144-.026*j,0,-.097+.0175*j,.006,width+.012,al)
  })
  updates.push(q=>kicker.rotation.y=-.81*(1-Math.min(1,q.deploy*1.19)))
 }
 if(wind){
  // Moving and fixed ends of the cable carrier. The bend travels half
  // the rack stroke, preserving the combined length of the straight runs.
  const loop=group(root),fixed=group(root),moving=group(root)
  const y=-.365,R=.07
  attach(loop,(p,bar)=>{
   for(let j=0;j<14;j++){
    const a=Math.PI*(j/14+.5),b=a+Math.PI/14
    bar(R*cos(a),y,.31+R*sin(a),R*cos(b),y,.31+R*sin(b),.014,graphite)
    cyl(p,R*cos(a),y,.31+R*sin(a),.004,.018,grey)
   }
  })
  for(const [part,v] of [[fixed,.24],[moving,.38]])attach(part,p=>p(.5,y,v,1,.014,.014,graphite))
  updates.push(q=>{
   const x=.035+.135*q.deploy
   loop.position.x=fixed.position.x=moving.position.x=x
   fixed.scale.x=.245-x
   moving.scale.x=Math.max(.01,q.hopper.front-.216-x)
  })
 }
 if(omega)attach(pickup,p=>{
  for(const k of sides)plate(p,h*k,[[n-.152,.245],[n-.141,.145],[n-.008,.075],[n+.026,.099],[n+.009,.226],[n-.057,.262]],mauve)
 }).material=veil
 updates.push(q=>{
  const stow=1-q.deploy
  if(slide){
   // Keep the bottom roller above the bumper until the carriage clears
   // its outer face, then allow the collector to settle to pickup height.
   const retract=(.344-n)*stow
   const clear=Math.min(1,Math.max(0,(n+retract-b.hx-rows[0][2]-.006)/.095))
   const rise=(poof?.058:wind?.082:.09)*(1-clear*clear*(3-2*clear))
   arm.position.set(retract,0,rise+(q.skid||0))
  }
  else arm.rotation.y=-(omega?1.72:1.73)*stow-(q.skid||0)/.33
 })
}

// 2910, championship Re•Blitz. The single hinged pickup and sliding five-sided
// hopper are distinct from Blitz's two four-bars. Workbench figures 7–9 and
// 2910's CAD release (posts 7, 11, 13) provide side elevations and belt detail.
function reBlitz(b,root,updates,kit,tools,{cyl,cap,roll,canopy}){
 const {attach,group,motor,truss,belt}=tools,{shapes}=kit
 const t=b.m.teamModel,{x,z,flywheel:r,clearance}=outlet(t)
 const satin=0x898e94,machined=0xd1d3d2,chain=0x2c3036,nylon=0x19191c
 const shell=group(root),head=group(root,x,0,z),hood=group(head)
 const mid=.304,pivot=.223,arm=group(root,mid,0,pivot),intake=group(arm,-mid,0,-pivot)
 const front=group(root)
 shell.name='Re•Blitz chain drive'
 head.name='Drum'
 hood.name='Hood'
 arm.name='Slapdown pivot'
 front.name='Hopper carriage'
 // A 0.6-inch pocketed aluminum cheek follows the bumper top and curves
 // around the lower roller. Black intake sleeves have bare shaft collars.
 const nose=t.assembly.nose
 const lower=[nose-.052,.103,.0254],upper=[nose-.001,.164,.0254]
 for(const [u,v,R] of [lower,upper])roll(intake,u,v,R,.622,0x17171a,'roller',t.assembly.radius/R,1,1,graphite)
 attach(intake,(p,bar)=>{
  p(.636,0,.207,.033,.643,.039,machined,[0,.079,0])
  p(.655,0,.223,.002,.63,.004,al)
  for(const [u,v] of [[.441,.214],[.307,.224]])cyl(p,u,0,v,.008,.64,black)
  for(const k of sides){
   const y=k*.319
   plate(p,y,[[.275,.224],[.282,.201],[.308,.198],[.434,.177],[.49,.118],[.541,.082],[.577,.072],[.595,.077],[.599,.097],[.589,.121],[.598,.143],[.615,.149],[.642,.14],[.657,.149],[.657,.225],[.463,.243],[.443,.257],[.416,.254],[.38,.246],[.309,.248],[.286,.245]],al,.01524,[
    [[.337,.206],[.388,.198],[.363,.23],[.334,.233]],
    [[.372,.231],[.399,.198],[.425,.237]],
    [[.451,.184],[.486,.141],[.499,.197]],
    [[.473,.229],[.518,.227],[.501,.205]],
    [[.505,.195],[.527,.222],[.54,.191]],
    [[.494,.132],[.533,.104],[.501,.183]],
    [[.509,.181],[.541,.105],[.545,.178]],
    [[.554,.18],[.555,.13],[.583,.163]],
    [[.556,.19],[.586,.167],[.605,.211]],
    [[.541,.214],[.557,.192],[.6,.215]]
   ])
   // Bearing lands, captive screws and pressed-in collars.
   for(const [u,v,R] of [lower,upper]){
    cyl(p,u,k*.295,v,R+.001,.025,machined)
    cyl(p,u,k*.305,v,R+.002,.004,graphite)
    cap(p,u,y+k*.011,v,.015,k,satin)
   }
   for(let j=0;j<3;j++){
    const v=.196+j*.011
    cyl(p,.644,y+k*.008,v,.0034,.005,black)
    p(.636,k*(.295-.013*j),.229,.007,.007,.003,black,0,shapes.post)
   }
   for(const [u,v] of [[.333,.236],[.329,.2],[.444,.193],[.513,.21],[.55,.187],[.543,.1],[.582,.126],[.601,.219]])cyl(p,u,y+.008*k,v,.003,.003,black)
   motor(p,.442,.265*k,.214,k)
   cap(p,.442,y+.009*k,.214,.027,k,grey)
   cap(p,mid,y+.012*k,pivot,.03,k,grey)
   // Offset square rails and chain slack guides between the pinions.
   bar(.299,y+.015*k,.245,.423,y+.015*k,.246,.013,machined)
   belt(bar,.442,y-.018*k,.214,.631,.164,.014,chain)
   belt(bar,.631,y-.018*k,.164,.58,.103,.012,chain)
   belt(bar,mid,y-.017*k,pivot,.442,.214,.019,chain)
  }
 }).name='Pocketed slapdown and impact rail'
 // All ten 1.25-in tubes and the tower share a common chain speed. The
 // front sheet is the taped deflector added before the Houston event.
 const tube=.015875,speed=-.036/tube
 const rows=[]
 for(let j=0;j<10;j++){
  const u=-.148+.039*j,v=bedHeight(t.assembly,u)-.076-tube
  rows.push([u,v])
  roll(shell,u,v,tube,.604,0x292b30,'belt',speed)
 }
 const tower=[[-.197,.218],[-.215,.26],[-.215,.3],[-.215,.34],[-.215,.38],[-.215,.42]]
 for(const [u,v] of tower)roll(shell,u,v,tube,.603,graphite,'belt',speed)
 roll(shell,-.044,.332,.022,.601,0x467331,'belt',-speed,10,.44)
 attach(shell,(p,bar)=>{
  p(.252,0,.277,.11,.621,.007,0x313337,[0,-.262,0])
  for(const s of sides){
   const y=s*.311
   // The rear frame is a set of lightened uprights, with an exposed
   // triangular support for the sliding window on each side.
   const outline=[[-.321,.134],[-.304,.506],[-.275,.535],[-.079,.53],[-.029,.462],[-.018,.311],[.182,.251],[.218,.234],[.219,.157],[.201,.157],[.198,.218],[-.173,.151],[-.204,.128]]
   plate(p,y,outline,satin,.007,[
    [[-.289,.446],[-.312,.17],[-.25,.3]],
    [[-.302,.17],[-.24,.28],[-.219,.148]],
    [[-.222,.176],[-.23,.339],[-.15,.24]],
    [[-.216,.34],[-.203,.434],[-.152,.26]],
    [[-.181,.457],[-.137,.275],[-.08,.463]],
    [[-.132,.261],[-.034,.327],[-.064,.448]],
    [[-.097,.489],[-.169,.496],[-.14,.52]],
    [[-.267,.516],[-.198,.515],[-.219,.484]],
    [[-.114,.243],[-.019,.297],[-.021,.225]],
    [[.012,.214],[.165,.246],[.023,.283]]
   ])
   for(const [u,v] of rows)cap(p,u,y+s*.008,v,.0127,s,grey)
   for(const [u,v] of tower)cap(p,u,y+s*.01,v,.0127,s,al)
   belt(bar,rows[0][0],y+s*.008,rows[0][1],rows[9][0],rows[9][1],.013,chain)
   belt(bar,-.148,y+s*.01,.181,-.215,.26,.014,chain)
   belt(bar,-.215,y+s*.01,.26,-.215,.42,.014,chain)
   for(let j=0;j<25;j++)cyl(p,-.145+j*.014,y+s*.013,.17+j*.0037,.0028,.004,satin)
   for(let j=0;j<4;j++){
    const u=-.277,v=.211+j*.068
    motor(p,u,s*.26,v,s)
    cap(p,u,y+.016*s,v,.025,s,grey)
    belt(bar,u,y+.01*s,v,j<2?-.215:x,j<2?.26:z,.021)
   }
   for(let j=0;j<2;j++){
    const u=-.015+j*.21
    bar(u,y,.273,u,y,.492,.011,machined)
    bar(u,y,.492,u+.114,y,.307,.01,machined)
    bar(u+.114,y,.307,u,y,.273,.009,al)
    for(const v of [.312,.477])cap(p,u,s*.337,v,.009,s,grey)
   }
   plate(p,s*.338,[[.229,.14],[.277,.241],[.315,.26],[.341,.232],[.339,.151],[.319,.129]],al,.005,[
    [[.246,.148],[.279,.213],[.288,.149]],[[.291,.162],[.325,.215],[.324,.16]]
   ])
   cap(p,mid,s*.345,pivot,.023,s,al)
  }
  // Three fixed backing tubes carry a smooth plate. These are not
  // driven feeder stages in the team's championship configuration.
  p(-.047,0,.421,.006,.607,.133,black)
  for(const v of [.371,.412,.452])cyl(p,-.059,0,v,.0095,.623,al)
  for(let j=-3;j<=3;j++)p(-.035,j*.09,.412,.026,.005,.115,black)
  p(-.297,0,.528,.025,.634,.024,al)
  for(let j=-14;j<=14;j++)p(-.297,.021*j,.541,.007,.007,.003,grey,0,shapes.post)
  for(const k of sides){
   for(let j=0;j<3;j++){
    const y=k*(.19+j*.008)
    bar(-.277,y,.406,-.317,y,.282,.005,j===1?0xad3926:black)
    bar(-.317,y,.282,-.288,y*.8,.142,.005,black)
   }
  }
 })
 // Re•Blitz has a flat belt loop tangent to the outside of the drum
 // pulley and two small idlers behind it. The paired hood rollers spin
 // with ~80 percent of drum surface speed (team's release, post 83).
 roll(head,0,0,r,.61,0x29282b,'rotor',-1)
 attach(head,p=>{
  for(const k of sides)cyl(p,0,k*.281,0,r+.0006,.039,satin)
 })
 const hoodR=clearance+.067+tube
 for(const v of [-.022,.022])roll(hood,hoodR,v,tube,.613,0x26272b,'rotor',.8*r/tube)
 attach(hood,(p,bar)=>{
  for(const k of sides){
   const y=k*.31
   plate(p,y,[[-.052,-.036],[-.038,-.047],[.193,-.047],[.214,-.032],[.214,.031],[.196,.044],[-.04,.044],[-.052,.036]],satin,.007,[
    [[.038,.006],[.094,.006],[.094,.034],[.038,.034]],
    [[.1,.006],[.158,.006],[.158,.034],[.1,.034]],
    [[.038,-.036],[.091,-.036],[.038,-.006]],
    [[.051,-.006],[.095,-.006],[.095,-.033]],
    [[.1,-.036],[.158,-.036],[.158,-.006],[.1,-.006]]
   ])
   cap(p,0,y+.012*k,0,.032,k,grey)
   for(const d of sides){
    cap(p,-.038,y+k*.012,d*.023,.012,k,al)
    cap(p,hoodR,y+k*.012,d*.022,.016,k,al)
    bar(-.038,y+k*.015,d*.035,hoodR,y+k*.015,d*.038,.005,black,{belt:d,r:r*.8})
    bar(-.042,y+k*.015,d*.011,-.032,y+k*.015,0,.004,black)
    for(const u of [.04,.102,.161])cyl(p,u,y+.004*k,d*.019,.0035,.004,graphite)
   }
   bar(hoodR+.016,y+k*.015,-.022,hoodR+.016,y+k*.015,.022,.005,black)
  }
 })
 // Sliding polycarbonate walls with a beveled nose, two long guide slots
 // on either side, short black bindings and a crosswise carbon stiffener.
 const aft=-.029,top=.538,frontTop=.424
 canopy(aft,top,frontTop)
 attach(shell,(p,bar)=>{
  for(const k of sides){
   const y=.334*k
   bar(-.035,y,top,.274,y,top,.009,black)
   bar(-.035,y,.275,.305,y,.275,.011,black)
   for(const v of [.307,.481]){
    bar(-.02,y,v,.267,y,v,.008,nylon)
    for(let j=0;j<5;j++)cyl(p,-.02+j*.067,y+.004*k,v,.004,.006,al)
   }
   for(let j=0;j<6;j++)p(.05*j,y,top,.013,.018,.015,satin)
   // Shield and camera pods over the drive-side gear train.
   // Open cheek window, radiused drive flange and triangular rails.
   for(const z of [.211,.476])p(-.163,y,z,.285,.012,.027,nylon)
   for(let j=0;j<3;j++){
    const u=-.294+j*.088
    bar(u,y,.224,u+.088,y,.468,.011,machined)
    bar(u,y,.468,u+.088,y,.225,.008,grey)
    cap(p,u+.034,y+.01*k,.281,.023,k,satin)
   }
   bar(-.29,y+.01*k,.491,-.29,y+.01*k,.208,.007,grey)
   bar(-.29,y+.01*k,.208,-.038,y+.01*k,.208,.007,grey)
   for(let j=0;j<7;j++)cyl(p,-.29,y+.013*k,.232+.041*j,.003,.004,al)
   for(let j=0;j<8;j++)cyl(p,-.285+j*.034,y+.007*k,.478,.003,.005,al)
   for(let j=0;j<3;j++){
    p(-.282+j*.096,y+.013*k,.453,.045,.018,.035,0x34353a)
    p(-.282+j*.096,y+.028*k,.453,.033,.031,.024,black)
    cyl(p,-.282+j*.096,y+.046*k,.453,.011,.006,grey)
    cyl(p,-.282+j*.096,y+.051*k,.453,.008,.005,0x192330)
   }
   p(-.177,y+.007*k,.331,.235,.004,.074,black)
   lettering(bar,'JACK',.184*k,.346,.125,.032,light,.345,k,.005)
   lettering(bar,'IN THE BOT',.184*k,.311,.148,.014,al,.345,k,.003)
   for(let j=0;j<5;j++)p(-.279+j*.05,y+.009*k,.24,.033,.004,.007,al)
  }
 })
 attach(shell,p=>{
  for(const k of sides)p(.125,k*.332,.399,.313,.002,.277,black)
 }).material=net
 attach(front,(p,bar)=>{
  for(const k of sides){
   const y=k*.344
   const outline=[[-.424,.291],[-.424,top],[-.12,top],[0,frontTop],[0,.264],[-.26,.264]]
   for(let i=0;i<outline.length;i++){
    const [u,v]=outline[i],[U,V]=outline[(i+1)%outline.length]
    bar(u,y,v,U,y,V,.011,black)
   }
   for(const v of [.307,.481]){
    const end=v>.4?-.106:-.038
    bar(-.407,y,v,end,y,v,.008,black)
    bar(-.407,y+k*.003,v,end,y+k*.003,v,.003,grey)
   }
   for(let j=0;j<8;j++){
    cyl(p,-.405+.039*j,y+.005*k,top-.003,.004,.006,al)
    p(-.394+j*.04,y,top,.015,.016,.017,black)
   }
   for(let j=0;j<3;j++)cyl(p,-.008,y+.005*k,.293+.046*j,.003,.006,al)
   p(-.253,y,.399,.299,.004,.085,black)
   // Abstract small markings where sponsor text cannot be resolved.
   for(const [u,w] of [[-.359,.077],[-.25,.062],[-.162,.049]]){
    cyl(p,u-.006,y+.004*k,.417,.011,.004,light)
    p(u+w/2+.009,y+.004*k,.424,w,.003,.006,light)
    p(u+w/2+.003,y+.004*k,.413,w-.012,.003,.004,al)
   }
   for(let j=0;j<4;j++)p(-.362+.072*j,y+.004*k,.367,.047,.004,.005,al)
  }
  for(const [u,v] of [[-.12,top],[0,frontTop],[0,.263]]){
   p(u,0,v,.014,.697,.014,black)
   for(let j=-6;j<=6;j++){
    p(u,j*.053,v,.019,.013,.018,satin)
    p(u+.009,j*.053,v,.003,.006,.006,black,0,shapes.wheel)
   }
  }
  // Applied strip on the lower window, separate from the rear shield.
  p(.001,0,.307,.004,.621,.062,black)
  for(const k of sides){
   for(let n=0;n<4;n++){
    const v=.256+.021*n
    bar(.002,k*v,.349,-.12,k*v,top,.004,al)
   }
   bar(-.12,.342*k,top,0,.343*k,frontTop,.014,satin)
   bar(-.412,.347*k,.283,-.248,.347*k,top,.008,satin)
   for(let n=0;n<4;n++){
    const u=-.172+.042*n
    bar(u,.347*k,.276,u+.038,.347*k,.349,.006,machined)
   }
  }
  lettering(bar,'RE BLITZ',0,.304,.142,.019,light,.007,0,.0035)
  for(const k of sides)for(let j=0;j<2;j++){
   p(.006,.216*k,.297+j*.014,.003,.129-.02*j,.005,light)
   p(.006,.304*k,.306,.004,.017,.018,al)
  }
 })
 attach(front,p=>{
  p(0,0,.346,.003,.686,.164,black)
  for(const k of sides)plate(p,.342*k,[[-.424,.291],[-.424,top],[-.12,top],[0,frontTop],[0,.264],[-.26,.264]],black,.003)
 }).material=glass(.29)
 updates.push(q=>{
  arm.rotation.y=-1.55*(1-q.deploy)-(q.skid||0)/.33
  front.position.x=q.hopper.front
  hood.rotation.y=-q.hoodAngle
 })
}
