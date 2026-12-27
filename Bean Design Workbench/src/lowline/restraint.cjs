// Summit C. Inches in mechanism definitions, mm in CAD, kg for mass.
'use strict'
module.exports=function restraint(model){
 const parts=model.parts, mm=x=>25.4*x, inch=x=>x/25.4
 const find=id=>parts.find(b=>b.id===id), z=i=>find('Z'+i)
 const steel='#68798a',al='#b2bec8',dark='#273342',matrix=s=>[[1,0,0],[0,0,s],[0,-s,0]]
 const add=(id,label,c,size,kg,opts={})=>{
  const b={id:'ZR-'+id,label,center:c.map(mm),size:size.map(mm),kg,shape:'box',angles:[0,0,0],role:'climb',tasks:['hang'],material:'Steel',color:steel,...opts}
  parts.push(b);return b
 }
 const resize=(b,size,center,props={})=>Object.assign(b,{center:center.map(mm),size:size.map(mm)},props)
 const spun=b=>{delete b.bore;Object.assign(b,{spool:true,hexBore:.502})}
 const aluminum={material:'6061-T6',color:al}
 const volume=(cubicInches,density)=>cubicInches*.016387064*density
 if(!z(52)||find('ZR-lock'))throw Error('Expected unmodified Summit B hinge set')
 for(const s of [-1,1]){
  const a=s<0?0:86,L=s<0?'R':'L',y=s*10.23
  // Open CASCADE volumes at nominal density. Both hands share these
  // blanks. Bearings and captive nuts reserve space for races and inserts.
  for(const [i,m] of Object.entries({1:.06345,23:.0073,24:.0137,27:.0382,31:.0143,32:.0065,37:.1069,38:.066,40:.0658,75:.0015,76:.0022}))
   z(a+Number(i)).kg=m
  Object.assign(z(a+32),{material:'Steel',color:steel})
  Object.assign(z(a+22),{material:'Spring-steel strip allocation'})
  for(const j of [0,14]){
   for(const [i,m] of Object.entries({43:.0405,44:.021,45:.0044,46:.0056,47:.0039,48:.0039,51:.0050,54:.0294}))
    z(a+j+Number(i)).kg=m
  }
  const rail=find(s<0?'f000':'f034'),xs=[-4.35,-.10,2.8]
  rail.holes=[...new Set([...(rail.holes||[]),...xs])].sort((a,b)=>a-b)
  const holesZ=xs.map(x=>[x+.8,1.475*s,.196])
  resize(z(a+4),[8.08,3.68,.125],[-.8,s*10.9,4.1975],{holesZ,kg:.164})
  // Leave the +3.375 bumper insert clear of the end. The -3.375
  // insert passes through the lower wall before the saddle is installed.
  const riserHoles=xs.map(x=>[x+.8,0,.196])
  riserHoles.push([-3.375+.8,0,.420])
  add(L+'-riser',L+' rail riser',[-.8,12.375*s,3.9425],[7.80,.72,.385],.0337,{...aluminum,wallX:.05,holesZ:riserHoles})
  resize(z(a+5),[2.48,.125,1.095],[.26,11.8125*s,3.5875],{kg:.015})
  for(let i=0;i<3;i++){
   const id=L+'-mount-'+i,x=xs[i],Y=12.375*s
   add(id,L+' #10-32 through bolt',[x,Y,2.885],[.19,.19,2.75],.009,{shape:'post',bore:0})
   add(id+'-head',L+' cap head',[x,Y,4.355],[.312,.312,.19],.0015,{shape:'post',bore:0})
   add(id+'-nut',L+' prevailing torque nut',[x,Y,1.648],[.368,.368,.204],.002,{shape:'post',bore:.19})
  }
  // Thin, custom square composite tubes. Preserve guide clearances and
  // travel. CF/Epoxy 1.6 g/cm³. No assumption of metal-like joint strength.
  for(let i=0;i<8;i++){
   const mast=z(a+6+2*i),b=inch(mast.size[0]),length=inch(mast.size[2]),wall=i<5?.025:.030
   Object.assign(mast,{wall,material:'Carbon/epoxy laminate estimate',color:dark,kg:volume(4*wall*(b-wall)*length,1.6)})
   if(i<7){
    const guide=z(a+7+2*i),od=b-2*wall,t=(od-(b-.168))/2
    resize(guide,[od,od,.88],guide.center.map(inch),{wall:t,kg:volume(4*t*(od-t)*.88,.94),material:'UHMWPE'})
   }
  }
  // Save mass at the three nonstructural line covers. Keep inside face.
  for(let i=79;i<=81;i++){
   const b=z(a+i),[x,_,h]=b.size.map(inch)
   resize(b,[x,.04,h],[inch(b.center[0]),11.37*s,inch(b.center[2])],{kg:volume(x*.04*h,1.2),material:'Polycarbonate',color:'#adcada'})
  }
  for(let i=82;i<=86;i++)z(a+i).center[1]-=mm(.06)*s
  for(let i=27;i<=29;i++)spun(z(a+i))
  for(let j=0;j<2;j++){
   const p=z(a+25+j),side=(2*j-1)*s
   p.bore=.875;p.kg=.019
   add(L+'-seat-'+j,L+' WCP-2057 hex bearing',[-4.25,inch(p.center[1])+.016*side,5.6],[1,.281,1],.018,{shape:'roller',vendor:'bearing',rotation:matrix(side)})
  }
  for(const f of [-1,1]){
   const b=a+(f===-1?0:14),x=inch(z(b+50).center[0]),name=L+(f>0?'F':'R'),slide={stage:7,face:f}
   // Pivot pin is keyed into the shoe barrel with one end in a spring hub.
   // Distal pad edge retained under a rail clip until slider clears it.
   const sh=z(b+50),drive=z(b+52),base=z(b+49),spine=z(b+53)
   resize(sh,[.19,1.935,.19],[x,y+s*.1875,16.1],{kg:.007,hinge:[x,16.1],bore:0})
   resize(drive,[.46,.075,.46],[x,s*11.3475,16.1],{kg:.0014,bore:.19,label:name+' spring drive collar',hinge:[x,16.1],material:'Spring steel',color:steel})
   add(name+'-head',name+' pivot retainer',[x,s*9.44,16.1],[.297,.02,.297],.0003,{...slide,shape:'roller',bore:0})
   add(name+'-spring',name+' preloaded torsion spring pack',[x,s*11.16,16.1],[.398,.300,.398],.0035,{...slide,shape:'roller',bore:.24,material:'Spring steel winding envelope'})
   // Deployed spine outside face lies .22 in beyond the hinge axis.
   // Buttress engages above the .4 in pivot barrel.
   resize(base,[.128,1.18,.608],[x+f*.284,y,15.995],{kg:.005})
   add(name+'-stop',name+' positive buttress',[x+f*.284,y,16.50],[.128,1.18,.402],.004,{...slide,...aluminum})
   const tip=x-f*5.20
   add(name+'-keeper',name+' pad keeper ledge',[tip,s*9.119,15.972],[.14,.338,.080],.0005,{stage:7,...aluminum})
   add(name+'-post',name+' keeper riser',[tip,s*8.99,15.36],[.14,.08,1.144],.001,{stage:7,...aluminum})
   add(name+'-foot',name+' keeper foot',[tip,s*9.225,14.749],[.14,.55,.078],.0003,{stage:7,...aluminum})
   // Carbon spine with bonded cap ends. Thickness retained in bending.
   Object.assign(spine,{wall:.06,material:'Carbon/epoxy laminate estimate',color:dark,kg:volume(5.08*(.4*1.16-.28*1.04),1.6)})
  }
  // REV UltraSpeed spline at X=2.08 in, local Z -> X. Two opposed-thread
  // nuts share one shaft. The separate 25T horn mates to the output spline.
  const Y=11.96*s,shaft=2.08,axis=15.106,mount=shaft-14.30/25.4
  resize(z(a+71),[43.55/25.4,20.15/25.4,54/25.4],[shaft,Y,axis],{
    label:L+' clamp drive · REV-41-3336 UltraSpeed',vendor:'gateServo',kg:.06,
    material:'REV servo assembly',rotation:[[0,0,1],[-1,0,0],[0,-1,0]]})
  resize(z(a+72),[.184,.15,2.177],[mount+.092,11.48*s,15.5025],{kg:.0028,...aluminum})
  resize(z(a+73),[.184,.445,.36],[mount+.092,11.1825*s,14.901],{kg:.0014,...aluminum})
  for(const h of [14.6974,-34.8026])add(L+'-link'+h,L+' servo lug link',[mount+.092,(11.555+11.96-10/25.4)*s/2,axis-h/25.4],[.184,.405-10/25.4,.228],.00003,{...aluminum,stage:7})
  for(const h of [14.6974,-34.8026])for(const j of [-1,1]){
   const id=L+'-ear'+h+'-'+j,H=axis-h/25.4,B=Y-j*5/25.4
   const v={stage:7,shape:'wheel',bore:0}
   add(id,L+' tapped servo ear boss',[mount+.092,B,H],[.184,10/25.4,.228],.00075,{...aluminum,stage:7,boreX:.119})
   add(id+'-screw',L+' M3 ear clamp',[mount+.033,B,H],[.300,.118,.118],.00045,v)
   add(id+'-head',L+' M3 socket head',[mount-.174,B,H],[.114,.217,.217],.00055,v)
   add(id+'-washer',L+' M3 shim',[mount-.1142,B,H],[.0054,.223,.223],.00003,{...v,bore:.121})
  }
  resize(z(a+74),[.35,.118,.118],[shaft-.001,Y,axis],{label:L+' horn retention M3 · 4.5 mm engagement',bore:0,kg:.0005})
  add(L+'-hornCap',L+' socket head',[shaft+.229,Y,axis],[.11,.222,.222],.0005,{stage:7,shape:'wheel',bore:0,screw:true})
  add(L+'-hornShim',L+' load washer',[shaft+.162,Y,axis],[.024,.315,.315],.0003,{stage:7,shape:'wheel',bore:.12,screw:true})
  // OnDrives 2GT-4PA-022 stock, machined in two variants. Tooth OD is
  // an envelope. A 1.5 mm transverse pin keys the smooth screw journal.
  // YZ coordinates in inches recovered with horn.py from REV-41-3336.
  const splineYZ=[[-0.103522577,-0.003657968],[-0.117757711,-0.016486008],[-0.116923408,-0.021623681],[-0.099360525,-0.029288065],[-0.109958233,-0.045253222],[-0.107872454,-0.050022002],[-0.088955286,-0.053077884],[-0.095249674,-0.071177009],[-0.092043476,-0.075277257],[-0.072960659,-0.073532625],[-0.074556228,-0.092628483],[-0.070431069,-0.095802566],[-0.052381646,-0.08936704],[-0.04917814,-0.108259769],[-0.044393218,-0.110308246],[-0.028511301,-0.099586196],[-0.020710009,-0.117088695],[-0.015565978,-0.117882854],[-0.002849486,-0.103547985],[0.009059409,-0.118560508],[0.01423933,-0.118050449],[0.022991372,-0.101003473],[0.03825959,-0.112582728],[0.043149928,-0.1108005],[0.047387598,-0.092112541],[0.065055781,-0.099530962],[0.069349257,-0.096588548],[0.068806287,-0.07743384],[0.087764278,-0.080225299],[0.091191118,-0.076307582],[0.085901624,-0.057889686],[0.104958222,-0.055878785],[0.107303105,-0.05123193],[0.097599446,-0.034708109],[0.115557255,-0.028021202],[0.116672844,-0.022937188],[0.103164736,-0.009345695],[0.118895401,0.001597056],[0.118711598,0.006798783],[0.102247806,0.016603944],[0.114762912,0.031114966],[0.113291267,0.03610756],[0.09490627,0.041510295],[0.103419447,0.058677807],[0.100752428,0.063147567],[0.081601424,0.063808403],[0.085577757,0.082553707],[0.081882944,0.08621978],[0.063169261,0.082097193],[0.062358903,0.101242453],[0.057868453,0.103874487],[0.040767941,0.095227516],[0.035221809,0.113569764],[0.030217875,0.115002378],[0.015805021,0.102374343],[0.005871599,0.118761068],[0.000668596,0.118904247],[-0.010150987,0.103088613],[-0.023847545,0.116490178],[-0.028922693,0.115334925],[-0.03546917,0.097325447],[-0.052068259,0.106899782],[-0.056696663,0.104518685],[-0.058558696,0.085446965],[-0.077017334,0.090592479],[-0.080908173,0.087135151],[-0.077968763,0.068199536],[-0.097127126,0.068592918],[-0.100035925,0.064276596],[-0.092479766,0.04666688],[-0.111134064,0.042283411],[-0.112878051,0.037379306],[-0.101179925,0.022201972],[-0.11815804,0.013317082],[-0.118627635,0.008133336]]
  const stock={material:'Aluminum timing pulley stock',stock:'2GT-4PA-022',pitchMM:2,grooves:22}
  const dowel=1.5/25.4
  // The supplier shoulder ends 4.20 mm behind the tip. At 7.62 mm
  // blank width the inner face sits at -3.81. Seat the broach on a
  // 0.39 mm shim around the 5.0 mm relief, clear of the shoulder fillet.
  add(L+'-shoulder',L+' servo shoulder shim · 5.3 × 8 × 0.39 mm',[shaft-4.005/25.4,Y,axis],[.39/25.4,8/25.4,8/25.4],.000086,{stage:7,shape:'wheel',bore:5.3/25.4,screw:true})
  for(const i of [75,76])z(a+i).size=[.30,.531,.531].map(mm)
  Object.assign(z(a+76),{...stock,splineYZ,label:L+' clamp pulley · 22T stock, REV 25T broach',kg:.00234})
  delete z(a+76).bore
  Object.assign(z(a+75),{...stock,bore:.361,holesZ:[[0,0,dowel]],label:L+' clamp pulley · 22T stock, pinned journal',kg:.00157})
  z(a+42).holesZ=[[shaft-inch(z(a+42).center[0]),0,dowel]]
  add(L+'-dowel',L+' Ø1.5 × 11 mm screw cross pin',[shaft,y,axis],[dowel,dowel,11/25.4],.000152,{stage:7,shape:'post',bore:0,screw:true})
  // Nominal 6 mm wide runs tangent to the timing blank. Belt tooth relief
  // not modeled here. Pitch diameter 44/pi mm, estimated pitch length 131.884 mm.
  for(const i of [77,78])z(a+i).size=[6,mm(1.73),mm(.029)]
  for(const i of [77,78])Object.assign(z(a+i),{material:'Reinforced polyurethane'})
  for(const i of [42,74,75,76])z(a+i).screw=true
  Object.assign(z(a+42),{label:L+' opposed thread screw · 1 mm lead',material:'Titanium screw, threaded envelope',kg:.1108})
 }
 Object.assign(z(173),{vendor:'hex',rotation:matrix(1),label:'Common WCP-2144 hollow hex drum shaft',material:'7075-T6 aluminum',kg:.14664,spool:true})
 z(175).label='16:1 planetary reducer · envelope'
 spun(z(178))
 // 90 radial locking faces. Increasing Y-axis rotation pays out.
 const web=[],N=90,step=2*Math.PI/N
 for(let i=0;i<N;i++){
  for(let [u,r]of [[0,.91],[0,.96],[.19,.96],[.69,.91]]){
   let t=Math.PI/2+.003/.55+(i+u)*step
   web.push([r*Math.cos(t),r*Math.sin(t)])
  }
 }
 add('lock','90T power-off backstop',[-4.25,-8.52,5.6],[1.92,.26,1.92],.084,{web,spool:true,teeth:N,hexBore:.502,material:'4140 alloy steel'})
 // Two cheeks fasten to existing saddle upright through two shoulder ties.
 for(let j of [-1,1]){
  add('ear'+j,'Backstop bridge cheek',[-4.25,-8.52+j*.195,5.99],[1.1,.10,2.88],.012,
   {...aluminum,holesY:[[0,-.39,.61],[-.40,.81,.165],[.40,.81,.165]]})
  const x=-4.25+j*.40,h=6.80
  add('spacer'+j,'Backstop reaction spacer',[x,-8.9575,h],[.29,.385,.29],.001,{shape:'roller',bore:.165,...aluminum})
  add('tie'+j,'Backstop shoulder tie',[x,-8.8775,h],[.164,1.205,.164],.003,{shape:'roller',bore:0})
  add('nut'+j,'Shoulder locknut',[x,-9.395,h],[.276,.13,.276],.0009,{shape:'roller',bore:.164})
  add('cap'+j,'Shoulder tie head',[x,-8.2475,h],[.265,.055,.265],.0004,{shape:'roller',bore:0})
 }
 z(25).holesY=[[-.40,1.20,.165],[.40,1.20,.165]]
 // Spring-applied plunger with independent release solenoid, between cheeks.
 add('pawl','Hardened contact pawl',[-4.25,-8.52,6.49],[.216,.25,.43],.002,{pawl:true,web:[[.001,.026],[.014,.026],[.051,.077],[.106,.115],[.106,.43],[-.105,.43],[-.105,.12],[.001,.073]]})
 for(let j of [-1,1])add('guide'+j,'Pawl guide block',[-4.25+j*.203,-8.52,6.751],[.186,.290,.30],.002)
 add('stem','Pawl armature',[-4.25,-8.52,7.12],[.118,.118,.4],.0006,{pawl:true,shape:'post',bore:0})
 add('solenoid','Normally engaged pawl · release winding',[-4.25,-8.52,7.244],[.29,.29,.394],.003,{shape:'post',bore:.138,material:'Copper winding allowance'})
 add('spring','Pawl return spring pack',[-4.25,-8.52,6.9835],[.21,.21,.127],.0004,{shape:'post',bore:.133,plungerSpring:true,material:'Spring winding envelope'})
 const drives=model.drives
 if(drives){
  const hinges=drives.findIndex(d=>d.function==='Fold four pad shoes')
  if(hinges>=0)drives.splice(hinges,1)
  const clamp=drives.find(d=>d.bodies.includes('Z71'))
  if(clamp)Object.assign(clamp,{motor:'REV-41-3336 SRS V2 UltraSpeed',packaging:'Opposed 1 mm lead screws, sliding keeper release and four spring hinges'})
  const hoist=drives.find(d=>d.bodies.includes('Z174'))
  if(hoist)Object.assign(hoist,{motor:'Kraken X60',packaging:'16:1 reducer allocation and 90-tooth backstop with spring-applied pawl'})
 }
 return model
}
