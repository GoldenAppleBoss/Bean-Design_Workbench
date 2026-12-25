// Additional REEFSCAPE geometry. Pivot centres are in metres in their owning
// assembly. The photo-derived outlines are not manufacturing drawings.
import * as T from 'three'
const yt=id=>'https://www.youtube.com/watch?v='+id
export const reefProof={
 manta:[yt('Lmd2MSAT4Po'),'AdvantageScope geometry and published setpoints. Tunnel pulley centres follow the team mesh. Belt routing is inferred.'],
 citrus25:[yt('gUJUAoHRq8I'),'Beta model with the event photo’s green roller and blue lift spool. Link travel and cable payout are estimated.'],
 baja25:[yt('iPKM25n6Mhg'),'Team mesh and build log. The wrist tongue is reconstructed. The extra floor roller is a simulator adaptation.'],
 spectre:[yt('kfg6I2UIN_Q'),'Shoulder plates, reduction belts and gripper follow the 2910 binder. Hidden pulley offsets and lateral wheel compression are estimates.'],
 aurelia:[yt('Kdzjr_WtiFU'),'Coaxial collectors and four lift sections follow the binder. Differential timing and tire compliance are estimates.'],
 firefly:[yt('UQoFvZiMdpA'),'The Robonauts binder shows a curved white tool, side belt and counterbalanced lift. Belt travel and contact timing are estimates.'],
 bread25:[yt('rIHCKA93Xww'),'Silicon Valley match. The team release and binder show a floating nose, centering wings and spring drums. Spring travel and preload are estimates.'],
 undertow:[yt('oAOJTfFOP9I'),'Team binder and CAD views show a folded funnel, eight-wheel tunnel and guided wrist. Panel bends and hoop motion are approximate.'],
 daisy25:[yt('YW43NhN5vIA'),'Competition tool and spool follow the binder. Cable lay and pickup deflection are illustrative.'],
 vortex25:[yt('Ryr45uLkGVM'),'Galileo match. Late-season twin collector, star wheels and rotating cup from binder illustrations. Spring travel and cup clearance are estimated.'],
 kit25:[yt('ViJPiD9gEjc'),'FIRST overview. Archived KitBot with a reconstructed station chute. The floor pickup is a simulator addition.'],
 coral:[null,'Practice concept with station guides and a powered tube pocket. No competition counterpart.'],
 algae:[null,'Practice concept with compliant opposing ball rollers. No competition counterpart.'],
 flex:[null,'Practice concept with a tilting lift and a mixed-piece cradle. No competition counterpart.']
}
const S=[-1,1],pi=Math.PI,alloy=0xc1cad2,gun=0x495662,rubber=0x13161c,mid=0x868f99,white=0xf9f8ed,brass=0xc99b47
const group=(p,name,x=0,y=0,z=0)=>{
 const g=new T.Group()
 g.name=name;g.position.set(x,y,z);p.add(g);return g
}
// Pocketed side plates are real extrusions. Round slots are cut through
// both faces rather than inked onto the cheek.
function outline(pts,cuts=[]){
 const path=pts=>pts.map(([x,y])=>new T.Vector2(x,y))
 const s=new T.Shape(path(pts))
 for(const cut of cuts){
  const h=new T.Path()
  if(Array.isArray(cut[0]))h.setFromPoints(path(cut))
  else h.absarc(cut[0],cut[1],cut[2],0,pi*2)
  s.holes.push(h)
 }
 const g=new T.ExtrudeGeometry(s,{depth:1,curveSegments:9,bevelEnabled:false}).translate(0,0,-.5).rotateX(pi/2)
 g.userData.profile=true
 return g
}
export function reefDetail(root,b,updates,{chassis,shapes}){
 const id=b.m.id,main=root.children[0],{roller,post}=shapes
 const attach=(parent,name,fn)=>{
  const m=chassis(fn);m.name=name;parent.add(m);return m
 }
 const at=(x,z)=>main.children.find(m=>m.isGroup&&Math.abs(m.position.x-x)<.00001&&Math.abs(m.position.z-z)<.00001)
 const joint=name=>root.getObjectByName(name)
 const tool=q=>q.rotor+q.belt
 const lift=q=>(q.elevator??.49)-.49
 const plate=(p,y,g,c,w=.006)=>p(0,y,0,1,w,1,c,0,g)
 function pulley(parent,x,y,z,r,w,c,angle,name='Driven pulley'){
  const m=attach(parent,name,(p,bar)=>{
   p(0,0,0,1.77*r,w,1.77*r,gun,0,roller)
   for(const s of S){
    const k=s*(w/2+.0009)
    p(0,k,0,2*r,.0018,2*r,c,0,roller)
    p(0,k+.002*s,0,.56*r,.005,.56*r,gun,0,roller)
    p(0,k+.004*s,0,.34*r,.003,.34*r,alloy,0,roller)
    for(let i=0;i<6;i++){
     const a=i*pi/3
     p(.655*r*Math.cos(a),k+.001*s,.655*r*Math.sin(a),.30*r,.001,.30*r,rubber,0,roller)
    }
    bar(.37*r,k+.0015*s,0,.89*r,k+.0015*s,0,.0025,white)
   }
  })
  m.position.set(x,y,z)
  updates.push(q=>m.rotation.y=angle(q)||0)
 }
 // External tangents of a two-sheave belt. The larger sheave has the
 // longer wrap, and both shaft speeds correspond to the same pitch speed.
 function loop(parent,name,y,[x,z,r],[u,v,R],angle,c=rubber,hub=mid,w=.009){
  const g=group(parent,name,0,y)
  const d=Math.hypot(u-x,v-z),base=Math.atan2(v-z,u-x),sweep=Math.acos((r-R)/d)
  const a=base+sweep,l=base-sweep
  const point=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)]
  const vertices=[]
  for(const [X,Z,rad,A,B] of [[x,z,r,a,l+pi*2],[u,v,R,l,a]]){
   for(let j=0;j<=20;j++)vertices.push(point(X,Z,rad,A+(B-A)*j/20))
  }
  const outer=[],inner=[]
  for(let i=0;i<vertices.length;i++){
   const [X,Z]=vertices[i],X0=i<21?x:u,Z0=i<21?z:v,rad=i<21?r:R
   outer.push([X+(X-X0)*.0015/rad,Z+(Z-Z0)*.0015/rad])
   inner.push([X-(X-X0)*.0015/rad,Z-(Z-Z0)*.0015/rad])
  }
  attach(g,'Continuous belt',p=>plate(p,0,outline(outer,[inner]),c,w))
  const length=Math.sqrt(d*d-(r-R)*(r-R)),ar=r*(l+pi*2-a),aR=R*(a-l),perimeter=2*length+ar+aR
  const markers=3
  for(let i=0;i<markers;i++){
   const lug=attach(g,'Timing belt witness',p=>p(0,0,0,.004,w+.001,.008,c===rubber?mid:gun))
   updates.push(q=>{
    let t=((angle(q)||0)*(-r)+i*perimeter/markers)%perimeter
    if(t<0)t+=perimeter
    let X,Z,A
    if(t<ar){A=a+t/r;[X,Z]=point(x,z,r+.001,A)}
    else if(t<ar+length){A=l;[X,Z]=point(x,z,r+.001,A);X-=(t-ar)*Math.sin(A);Z+=(t-ar)*Math.cos(A)}
    else if(t<ar+length+aR){A=l+(t-ar-length)/R;[X,Z]=point(u,v,R+.001,A)}
    else {A=a;[X,Z]=point(u,v,R+.001,A);X-=(t-ar-length-aR)*Math.sin(A);Z+=(t-ar-length-aR)*Math.cos(A)}
    lug.position.set(X,0,Z);lug.rotation.y=-A
   })
  }
  pulley(g,x,0,z,r,w,hub,angle,'Drive sheave')
  pulley(g,u,0,v,R,w,hub,q=>angle(q)*r/R,'Driven sheave')
 }
 const model=b.m.teamModel
 if(id==='manta'){
  const pivot=at(-.28575,.28575),wrist=at(.1148,.243)
  // Look up the pivots before the first tick, when the measured mesh
  // coordinates are still in the zero pose.
  const arm=pivot.children[0],run=wrist.children[0]
  arm.name='Rear floor collector';run.name='Through wrist'
  for(const s of S){
   const turn=group(run,'Tunnel transmission',0,s*.083,.259)
   turn.rotation.x=pi/2
   loop(turn,'Paired tunnel drive',0,[.087,0,.016],[.305,0,.016],q=>s*(q.ma?.tunnel??q.belt),rubber,alloy)
   loop(arm,'Rear intake drive',s*.29,[-.564,.022,.014],[-.492,.083,.022],q=>-q.roller,rubber,mid)
  }
  attach(arm,'Collector bearing webs',p=>{
   const web=outline([[-.593,.011],[-.573,-.001],[-.549,.001],[-.453,.091],[-.493,.122],[-.522,.108]],
    [[-.564,.022,.008],[-.492,.083,.009],[[-.548,.043],[-.523,.059],[-.511,.083]]])
   for(const s of S)plate(p,.303*s,web,alloy)
  })
 }
 if(id==='citrus25'){
  const carriage=main.children.find(m=>m.isGroup&&m.children.some(k=>k.name==='pickup'))
  // The low processor request can dip below the fixed CAD stage stop.
  const [inner,slide]=main.children.filter(m=>m.isGroup&&m.position.length()===0).slice(1,3)
  updates.push(()=>{
   inner.position.z=Math.max(0,inner.position.z)
   slide.position.z=Math.max(0,slide.position.z)
  })
  const x=-.175,z=.231
  const spool=group(main,'String elevator drive',x,0,z)
  const wind=attach(spool,'Blue winding drum',(p,bar)=>{
   p(0,0,0,.049,.297,.049,alloy,0,roller)
   for(const s of S){
    for(let j=0;j<8;j++)p(0,(.039+.009*j)*s,0,.055,.008,.055,j===4?white:0x2456ba,0,roller)
    for(const y of [.031,.112])p(0,s*y,0,.065,.005,.065,0x12479e,0,roller)
    bar(.028,s*.034,0,.028,s*.113,0,.003,white)
   }
  })
  updates.push(q=>wind.rotation.y=lift(q)/.055)
  for(const s of S)loop(spool,'Lift reduction',.158*s,[0,0,.025],[.061,-.043,.015],q=>lift(q)/.055,rubber,alloy)
  if(carriage){
   carriage.name='Four-bar collector'
   const spindle=carriage.children.find(c=>c.name==='pickup'&&Math.abs(c.position.z-.382)<.001)
   // Parent the segmented contact rings directly to the driven roller.
   if(spindle)attach(spindle,'Green compliant tread',(p,bar)=>{
    for(let j=-5;j<=5;j++){
     const y=j*.052
     p(0,y,0,.077,.021,.077,0x74ce38,0,roller)
     bar(0,y-.009,.038,0,y+.009,.038,.002,gun)
     for(const s of S)p(0,y+.011*s,0,.053,.002,.053,gun,0,roller)
    }
   })
  }
 }
 if(id==='baja25'){
  const rack=main.children.filter(m=>m.isGroup&&m.position.length()===0).at(-1)
  // Preserve the field simulator's contact centre while pitching the
  // receiving roller cassette. Keep the elevator crosshead upright.
  const head=group(rack,'Pitching receiver',.253,0,.28),frame=group(head,'Tool frame',-.253,0,-.28)
  const attached=rack.children.slice()
  for(const drive of attached.filter(child=>child.name==='gripTop'||child.name==='gripBottom')){
   frame.add(drive)
   // shaft() adds its motor housing after the rotor in carriage coordinates.
   const housing=attached[attached.indexOf(drive)+1]
   if(housing?.isMesh&&!housing.name)frame.add(housing)
  }
  updates.push(q=>head.rotation.y=q.wristAngle??0)
  attach(frame,'Receiver cheeks',(p,bar)=>{
   const sheet=outline([[.119,.19],[.239,.154],[.28,.173],[.277,.389],[.239,.405],[.119,.327]],
    [[.252,.181,.013],[.252,.379,.013],[[.14,.201],[.225,.179],[.224,.26],[.14,.24]],[[.141,.267],[.232,.288],[.224,.36],[.143,.316]]])
   for(const s of S){
    plate(p,s*.142,sheet,gun,.005)
    bar(.119,s*.141,.278,.253,s*.141,.28,.017,alloy)
   }
  })
  rack.name='Cascading carriage'
  const locator=group(frame,'Retracting locator',.10,0,.214)
  attach(locator,'Coral tongue',(p,bar)=>{
   const tip=outline([[-.02,-.012],[.122,-.012],[.179,.014],[.178,.029],[.123,.009],[0,.011]],[ [.001,0,.007],[[.023,-.005],[.082,-.005],[.101,.005],[.023,.005]] ])
   for(const s of S)plate(p,.04*s,tip,alloy,.004)
   p(.071,0,.006,.121,.08,.006,gun)
   p(.157,0,.018,.057,.08,.012,0xe65428,[0,-.40,0])
   p(0,0,0,.013,.116,.013,alloy,0,roller)
  })
  updates.push(q=>locator.rotation.y=q.type==='algae'?.53:q.load?.01:.24)
  for(const s of S){
   loop(frame,'Lower roller drive',s*.149,[.151,.219,.017],[.252,.181,.022],q=>-tool(q)*.022/.017,rubber,0xd9542a)
   loop(frame,'Upper roller drive',s*.149,[.151,.307,.017],[.252,.379,.022],q=>tool(q)*.022/.017,rubber,0xd9542a)
  }
 }
 // 2910. The fixed shoulder transmission straddles the moving boom. The
 // large idlers and belt wraps stay on the chassis during extension.
 if(id==='spectre'){
  const head=joint('Dual-axis gripper'),boom=joint('Spectre shoulder')
  const side=outline([[-.258,.277],[-.245,.313],[.014,.486],[.057,.491],[.086,.474],[.093,.446],[.093,.163],[.044,.157],[.032,.399],[-.218,.259]],
   [[-.223,.289,.012],[.055,.453,.014],[[-.199,.308],[-.174,.297],[-.132,.326],[-.167,.332]],[[-.151,.342],[-.11,.335],[-.064,.37],[-.097,.38]],[[-.083,.391],[-.043,.384],[.01,.414],[-.023,.43]],[[.05,.395],[.079,.403],[.078,.302],[.049,.321]],[[.049,.303],[.077,.282],[.076,.199],[.048,.22]]])
  const ankle=outline([[.013,.145],[.115,.145],[.095,.349],[.05,.366],[.024,.25]],
   [[[.044,.186],[.096,.185],[.079,.249]],[[.043,.218],[.076,.268],[.052,.317]]])
  const link=outline([[-.118,.021],[-.101,.059],[.052,.111],[.076,.091],[.079,-.058],[.06,-.091],[-.086,-.085]],[[-.099,.038,.011],[.047,.088,.01],[.051,-.068,.012],[-.061,.007,.009],[[-.05,.056],[.024,.08],[.001,.023]],[[.058,.057],[.015,.009],[.052,-.04]],[[-.05,-.062],[.019,-.064],[-.023,-.011]]])
  for(const s of S){
   const g=group(main,'Fixed shoulder reduction',0,0,0)
   attach(g,'Shoulder support plates',p=>{
    plate(p,s*.138,side,alloy)
    plate(p,s*.144,ankle,mid)
    for(let i=0;i<13;i++)p(-.203+i*.017,s*.142,.311+i*.011,.005,.005,.005,gun,0,roller)
   })
   loop(g,'Shoulder timing belt',s*.156,[-.223,.289,.035],[.055,.453,.074],()=>boom.rotation.y,0xdac489,alloy,.012)
   loop(g,'Motor reduction',s*.116,[.055,.453,.034],[-.067,.162,.024],()=>boom.rotation.y*.47,rubber,mid)
   attach(head,'Gripper gusset',p=>plate(p,s*.161,link,alloy,.004))
   loop(head,'Gripper transmission',s*.183,[-.061,.007,.018],[.051,-.068,.018],q=>q.roller+tool(q),s>0?brass:rubber,alloy)
  }
 }
 if(id==='aurelia'){
  const coral=joint('Coral intake'),algae=joint('Algae intake'),hand=joint('Differential wrist')
  const cheek=outline([[-.02,.014],[.009,.034],[.331,-.099],[.341,-.129],[.394,-.142],[.399,-.22],[.329,-.24],[.287,-.221],[.273,-.16],[.012,-.031],[-.021,-.02]],
    [[0,0,.013],[.364,-.189,.013],[.309,-.207,.006],[.321,-.164,.005],[.378,-.214,.005]])
  for(const s of S){
   attach(coral,'Formed collector cheek',p=>plate(p,s*.272,cheek,0x22252b,.007))
   loop(coral,'Coral roller drive',s*.292,[0,0,.023],[.364,-.189,.017],q=>q.roller*.017/.023,rubber,gun)
   const block=group(hand,'Wrist bevel drive',-.077,s*.066,.054)
   const gear=attach(block,'Bevel crown',(p,bar)=>{
    p(0,0,0,.047,.017,.047,gun,0,roller)
    for(let n=0;n<22;n++){
     const a=n*pi/11
     p(.024*Math.cos(a),0,.024*Math.sin(a),.006,.016,.004,mid,[0,-a,0])
    }
   })
   updates.push(q=>gear.rotation.y=s*tool(q)+hand.rotation.y)
   attach(algae,'Algae drum shaft collar',p=>{
    p(.295,.216*s,0,.057,.024,.057,gun,0,roller)
    p(.295,.232*s,0,.048,.007,.048,alloy,0,roller)
   })
  }
 }
 if(id==='firefly'){
  const hand=joint('Two-sided wrist'),collector=joint('Firefly collector')
  const C=[],slots=[]
  for(let i=0;i<=34;i++){
   const a=-1.46+i*2.99/34
   C.push([.07-.153*Math.cos(a),.031+.174*Math.sin(a)])
  }
  for(let i=34;i>=0;i--){
   const a=-1.46+i*2.99/34
   C.push([.07-.11*Math.cos(a),.031+.13*Math.sin(a)])
  }
  for(let i=0;i<8;i++){
   const a=-1.25+i*.354
   slots.push([.07-.13*Math.cos(a),.031+.152*Math.sin(a),i%2?.007:.009])
  }
  const claw=outline(C,slots)
  const panel=outline([[.177,-.037],[.231,-.032],[.323,-.044],[.379,-.075],[.373,-.214],[.337,-.233],[.316,-.207],[.283,-.121],[.204,-.093]],
   [[.226,-.061,.013],[.352,-.085,.012],[.348,-.145,.012],[.348,-.206,.013],[[.249,-.052],[.311,-.067],[.285,-.097]],[[.31,-.095],[.341,-.111],[.323,-.153]]])
  for(const s of S){
   attach(hand,'Curved capture plate',p=>plate(p,s*.126,claw,white,.009))
   attach(collector,'Pickup end plate',p=>plate(p,s*.256,panel,white,.005))
   loop(hand,'Output belt',s*.154,[-.101,0,.019],[.059,-.118,.029],q=>tool(q)*.029/.019,rubber,white,.011)
   loop(collector,'White roller pair',s*.286,[.348,-.206,.021],[.348,-.145,.021],q=>q.roller,rubber,white)
   // Continuous transverse conveyors. Opposed tread velocities bring
   // the tube toward the centreline from either side of the chassis.
   const conveyor=group(main,'Sideways orienting belt',.237,.164*s,.234)
   conveyor.rotation.z=-pi/2
   loop(conveyor,'Transverse feed',0,[-.119,0,.029],[.119,0,.029],q=>q.belt*s,rubber,gun,.121)
  }
 }
 if(id==='undertow'){
  const wrist=joint(model.title+' wrist')
  // Station chute uses separate folded side cheeks and sloped return.
  // Dimensions use the existing 254 contact path and throat width.
  const bend=group(main,'Station funnel')
  const far=[[-.387,.318,1.157],[-.297,.316,.722],[-.119,.137,.512],[-.041,.109,.355]]
  const near=[[-.134,.318,1.167],[-.062,.312,.722],[-.044,.158,.51],[.018,.109,.355]]
  const sheet=(pts,name)=>{
   const g=new T.BufferGeometry()
   const p=pts.flat()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill([.25,.285,.303]).flat(),3))
   g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide,roughness:.31}))
   m.name=name;bend.add(m)
  }
  const reflect=([x,y,z],s=-1)=>[x,y*s,z]
  for(let i=0;i<3;i++){
   sheet([far[i],far[i+1],reflect(far[i+1]),reflect(far[i])],'Station slope')
   for(const s of S){
    const [a,b,c,d]=[far[i],far[i+1],near[i+1],near[i]].map(p=>reflect(p,s))
    sheet([a,b,c,d],'Folded funnel cheek')
    attach(bend,'Bent edge rails',(p,bar)=>{
     bar(...a,...b,.005,gun)
     bar(...d,...c,.005,gun)
     if(i===0||i===2)bar(...b,...c,.004,gun)
     if(!i)bar(...a,...d,.005,gun)
    })
   }
  }
  for(const s of S){
   loop(wrist,'Gripper belt',s*.132,[-.02,.087,.016],[.251,.069,.014],q=>-tool(q)*.014/.016,rubber,alloy)
   const bank=group(main,'Tunnel drive',0,s*.134,.358)
   bank.rotation.x=pi/2
   loop(bank,'Indexer belt',0,[-.283,0,.024],[-.003,.017*s,.024],q=>-s*q.belt,rubber,gun)
  }
 }
 if(id==='bread25'){
  const elevator=joint('Fixed elevator'),wrist=joint(model.title+' wrist'),moving=joint('Moving elevator')
  const flanges=outline([[-.092,.052],[.113,.052],[.142,.026],[.12,.002],[-.084,.004]],
   [[-.064,.027,.009],[.109,.026,.01],[[-.043,.038],[.013,.038],[-.013,.013]],[[.011,.013],[.071,.013],[.042,.039]]])
  for(const s of S){
   attach(wrist,'Hollow end effector frame',p=>plate(p,s*.124,flanges,alloy,.004))
   pulley(elevator,0,s*.176,.945,.041,.022,alloy,q=>lift(q)/.082,'Constant-force spring cassette')
   const spring=attach(elevator,'Spring strip',p=>p(.04,s*.161,-.5,.002,.021,1,mid))
   spring.position.z=.945
   updates.push(()=>spring.scale.z=Math.max(.009,.945-moving.position.z-.048))
   const wedge=outline([[.009,.212],[.041,.351],[.31,.33],[.332,.25],[.298,.221]],[[.047,.328,.007],[.307,.267,.006]])
   const blade=attach(main,'Centering wedge',p=>plate(p,0,wedge,mid,.004))
   blade.position.y=s*.152;blade.rotation.z=s*.245
   blade.material=blade.material.clone();blade.material.transparent=true;blade.material.opacity=.43;blade.material.depthWrite=false
  }
 }
 if(id==='daisy25'){
  const arm=joint(model.title+' link'),wrist=joint(model.title+' wrist'),mast=joint('Fixed elevator')
  const spool=attach(mast,'Continuous elevator spool',(p,bar)=>{
   p(0,0,0,.05,.249,.05,alloy,0,roller)
   for(const s of S){
    p(0,s*.109,0,.068,.005,.068,gun,0,roller)
    p(0,s*.102,0,.058,.006,.058,brass,0,roller)
    for(let i=0;i<80;i++){
     const a=i*pi/8,c=a+pi/8
     bar(.027*Math.cos(a),s*(.012+.00043*i),.027*Math.sin(a),.027*Math.cos(c),s*(.012+.00043*(i+1)),.027*Math.sin(c),.003,0xf1b32f)
    }
   }
  })
  spool.position.set(0,0,.08)
  updates.push(q=>spool.rotation.y=lift(q)/.027)
  loop(arm,'Wrist timing drive',.068,[.012,0,.022],[.259,0,.024],()=>wrist.rotation.y-arm.rotation.y,rubber,gun)
  for(const s of S){
   const bracket=group(wrist,'Opposed claw drive',0,0,s*.051)
   bracket.rotation.x=pi/2
   loop(bracket,'Compliant wheel belt',0,[.096,0,.018],[.173,.091*s,.018],q=>s*tool(q),rubber,brass)
  }
 }
 if(id==='vortex25'){
  const lip=joint('Intake nose'),wrist=joint(model.title+' wrist')
  const side=outline([[-.164,.042],[-.154,.076],[-.126,.092],[-.082,.086],[-.028,.063],[.015,.031],[.032,.004],[.023,-.024],[-.009,-.029],[-.049,.01],[-.112,.023],[-.149,.018]],
   [[-.112,.051,.012],[0,0,.012],[[-.088,.064],[-.049,.049],[-.025,.033],[-.056,.033],[-.088,.042]]])
  for(const s of S){
   attach(lip,'Curved side plate',p=>plate(p,s*model.width/2,side,0x7196ad,.009))
   loop(lip,'Dual roller belt',s*(model.width/2+.016),[0,0,.016],[-.112,.051,.016],q=>q.roller,rubber,alloy)
  }
  // Brush carrier stays with the link, contacts rotate with the tool.
  const arm=joint(model.title+' link')
  attach(arm,'Fixed slip ring brushes',p=>{
   p(.378,-.163,0,.059,.029,.059,gun,0,roller)
   for(let i=0;i<4;i++)p(.378,-.149-i*.006,0,.061,.003,.061,brass,0,roller)
  })
  attach(wrist,'Rotating slip ring terminals',(p,bar)=>{
   for(let i=0;i<4;i++)bar(.015,-.18,.012-i*.008,.049,-.106,.012-i*.008,.004,[0xbe453a,rubber,brass,alloy][i])
  })
 }
 if(id==='kit25'){
  const tray=joint('L1 roller tray')
  updates.push(()=>tray.position.z=.6)
  attach(root,'Tray uprights',(p,bar)=>{
   for(const s of S){
    bar(-.071,s*.22,.158,-.071,s*.22,.537,.018,alloy)
    bar(.241,s*.22,.158,.193,s*.22,.503,.019,alloy)
    bar(-.071,s*.22,.184,.193,s*.22,.503,.012,gun)
   }
  })
  for(const s of S){
   const g=group(root,'Station guide')
   const wall=outline([[-.359,.665],[-.152,.864],[.246,.716],[.317,.665],[.293,.63],[.018,.551],[-.293,.564]],
     [[-.148,.836,.006],[.208,.701,.006],[-.315,.663,.006]])
   const guard=attach(g,'Transparent chute cheek',p=>plate(p,s*.223,wall,mid,.003))
   guard.material=guard.material.clone();guard.material.transparent=true;guard.material.opacity=.31;guard.material.depthWrite=false
   loop(tray,'Trough feeder',s*.246,[.188,-.102,.023],[.295,.094,.02],tool,rubber,mid)
  }
 }
 if(['algae','coral','flex'].includes(id)){
  const wrist=joint('Scoring wrist')
  const frame=joint('Lift tower')
  // The scoring point is the ball centre, not the roller centreline.
  // Back the pods away from the sphere while keeping the cradle on-axis.
  updates.push(q=>{
   const offset=q.type==='algae'?.259:0
   wrist.position.set(-offset*Math.cos(wrist.rotation.y),0,offset*Math.sin(wrist.rotation.y))
  })
  const tube=id==='coral',ball=id==='algae'
  const tint=ball?0x2ab693:tube?0xf5c645:0x4e9ab8
  const jaw=outline([[-.104,0],[-.068,.075],[.046,.136],[.089,.11],[.06,.067],[-.009,.052],[-.064,-.016]],
    [[-.078,.014,.009],[.046,.106,.014],[[-.056,.06],[.002,.09],[-.019,.057]]])
  for(const s of S){
   attach(wrist,'Roller pocket',p=>{
    plate(p,s*.116,jaw,tint)
    p(0,s*.116,0,1,.006,1,tint,[pi,0,0],jaw)
   })
   loop(wrist,'Wrist feed',s*.153,[-.075,.06,.021],[.045,.109,.024],tool,rubber,tint)
   if(tube)attach(main,'Flared station rails',(p,bar)=>{
    bar(-.312,.29*s,.945,-.086,.12*s,.47,.023,tint)
    bar(-.311,.29*s,.946,-.155,.29*s,.946,.023,gun)
    bar(-.155,.29*s,.946,-.029,.128*s,.471,.014,mid)
   })
   if(!tube){
    const carrier=group(wrist,'Ball contact pod',.042,s*.12,-.067)
    const radius=ball?.052:.039
    attach(carrier,'Angled pod cheeks',(p,bar)=>{
     for(const k of S)bar(0,0,k*.036,.121,.034*s,k*.036,.013,tint)
     p(.121,s*.034,0,.016,.016,.109,alloy,0,post)
    })
    const tire=attach(carrier,'Opposed ball tire',p=>{
     p(0,0,0,2*radius,2*radius,.06,rubber,0,post)
     for(let j=0;j<7;j++)p(radius*.69*Math.cos(j*2*pi/7),radius*.69*Math.sin(j*2*pi/7),.032,.012,.012,.005,tint,0,post)
    })
    tire.position.set(.121,s*.034,0)
    updates.push(q=>{
     carrier.rotation.z=s*(q.type==='algae'?.135:-.08)
     tire.rotation.z=tool(q)*s
    })
   }
   if(!ball)loop(frame,'Lift drive',s*.25,[0,.025,.019],[0,.846,.019],q=>lift(q)/.019,rubber,tint)
  }
 }
}
