// Robot-specific fittings in local assembly frames. Moving parts stay on the
// joint that carries them. No overlay textures, external fonts or network calls.
const steel=0xbecbd1,black=0x191d21,blue=0x1963be,white=0xeff2f0
const two=[-1,1],pi=Math.PI
export function reefDetails(t,root,rail,carriage,wrist,updates,kit,tools){
 const {id,assembly:a}=t
 if(!a)return
 const {attach,hub,truss,belt,motor,stars}=tools,{shapes,shaft}=kit
 const rod=(p,...args)=>shaft(p,updates,...args)
 if(id==='op25'){
  attach(root,(put,bar)=>{
   for(const s of two){
    for(let i=0;i<4;i++)put(.247-i*.055,s*(.112-.011*i),.234+.025*i,.053,.021,.025,steel)
    const y=s*.318
    truss(put,-.307,y,.201,-.058,.672,.099,.013,steel,8)
    put(-.143,y,.372,.306,.006,.17,white)
    bar(-.06,y+s*.006,.449,-.157,y+s*.006,.376,.017,blue)
    bar(-.157,y+s*.006,.376,-.102,y+s*.006,.376,.017,blue)
    bar(-.102,y+s*.006,.376,-.2,y+s*.006,.301,.017,blue)
    motor(put,.194,s*.167,.224,s)
   }
  })
  for(const s of two)stars(wrist,.105,s*.096,-.031,.047,.069,3,blue,'z')
 }else if(id==='spectre'){
  attach(rail,(put,bar)=>{
   for(const k of two){
    for(let i=0;i<3;i++)motor(put,-.053+i*.062,k*.163,.068,k)
    put(0,k*.126,.315,.01,.009,.532,0x4dff96)
    belt(bar,-.03,k*.118,.028,-.03,.663,.016,0xe6d7a4)
   }
  })
  for(const s of two)stars(wrist,.057,s*.108,0,.042,.173,4,blue,'z')
 }else if(id==='aurelia'){
  attach(carriage,(put,bar)=>{
   for(const k of two){
    motor(put,-.139,.061*k,.041,k)
    hub(put,-.018,.156*k,.01,.052,k,steel)
    belt(bar,-.139,.148*k,.041,-.018,.01,.029)
   }
  })
  rod(root,.308,0,.274,.038,.545,'feed',blue)
  for(const s of two)stars(root,.24,.22*s,.275,.061,.106,3,0x32c284,'z')
 }else if(id==='firefly'){
  // Counterweights and four crossing belt runs at the base.
  for(const k of two){
   const weight=attach(rail,put=>put(-.05,k*.13,.569,.043,.032,.17,steel))
   updates.push(q=>weight.position.z=-.32*((q.elevator??.49)-.49))
   attach(root,(put,bar)=>{
    for(const l of two)bar(.337,k*.194,.242+l*.024,.076,k*.048,.313-l*.024,.022,black)
    truss(put,.288,k*.268,.22,.025,.386,.094,.008,white,5)
    hub(put,.041,k*.273,.365,.041,k,0xedab2b)
   })
   rod(wrist,.048,.117*k,-.086,.047,.035,'gripBottom',0xdaac54)
  }
 }else if(id==='bread25'){
  for(const k of two){
   stars(root,k>0?.251:.208,.157*k,.327,.065,.14,3,0xf4923d,'z')
   attach(rail,put=>hub(put,-.041,.242*k,.614,.051,k,steel))
   const spring=attach(rail,put=>put(-.042,k*.244,.5,.002,.026,1,steel))
   updates.push(q=>{const z=(q.elevator??.49)-.181;spring.position.z=Math.min(.614,z);spring.scale.z=Math.max(.01,Math.abs(.614-z))})
  }
 }else if(id==='undertow'){
  attach(root,(put,bar)=>{
   for(const k of two){
    const y=k*.287
    truss(put,-.295,y,.916,.003,.561,.051,.01,steel,9)
    for(let j=0;j<6;j++){
     const u=j/6
     bar(-.295+.298*u,y*(1-.66*u),.916-.355*u,-.266+.298*u,y*(1-.66*u),.942-.355*u,.033,steel)
    }
   }
   put(-.294,0,.928,.023,.594,.018,black)
  })
 }else if(id==='daisy25'){
  rod(root,-.244,0,.251,.046,.23,'feed',0xc1c6ce)
  for(let i=0;i<16;i++){
   const link=attach(root,put=>put(0,.255,0,.029,.023,.036,i%2?black:0x45494a))
   updates.push(q=>{
    const h=(q.elevator??.49)-.2,arc=i*pi/15
    link.position.set(-.14-.073*Math.sin(arc),0,.2+h*(1-Math.cos(arc))*.5)
    link.rotation.y=arc-pi*.5
   })
  }
 }else if(id==='vortex25'){
  for(const s of two){
   stars(root,.21,s*.128,.287,.064,.14,3,0x92d53f,'z')
   attach(root,(put,bar)=>bar(-.312,.31*s,.166,-.177,.234*s,.53,.028,0xec7826))
  }
  attach(wrist,(put,bar)=>{
   for(let i=0;i<8;i++){
    const a=i*pi/7
    put(.041,.094*Math.cos(a),-.094*Math.sin(a),.15,.039,.009,steel,[a,0,0])
   }
  })
 }
}
export function fuelDetails(t,root,body,front,side,deck,hood,updates,kit,tools){
 const {id,assembly:a}=t,{attach,truss,hub,group,stars}=tools,{shaft,shapes}=kit
 const rod=(p,...args)=>shaft(p,updates,...args)
 if(id==='windup26'){
  for(let j=0;j<3;j++)stars(body,-.104+.205*j,0,.185+.021*j,.035,.57,9,a.accent)
  for(let j=0;j<9;j++)rod(body,-.157,(j-4)*.064,.351,.038,.051,'feed',j%2?a.accent:black)
  for(const s of two)attach(front,put=>{
   for(let i=0;i<24;i++)put(-.011*i,s*.337,.231,.006,.008,.012,steel)
  })
 }else if(id==='ripcurrent'||id==='cyclone'){
  const hook=group(body,t.x+.068,0,.284)
  hook.name=id==='ripcurrent'?'Dolphin tail':'Hook feeder'
  attach(hook,(put,bar)=>{
   for(const s of two){
    truss(put,0,s*.068,0,.073,.036,.041,.01,a.accent,4)
    bar(.063,s*.068,.033,.091,s*.068,.021,.018,a.accent)
    hub(put,0,s*.067,0,.029,s,steel)
   }
  })
  updates.push(q=>hook.rotation.y=-q.belt*.37)
  if(id==='ripcurrent')attach(body,(put,bar)=>{
   for(const s of two){
    bar(-.366,s*.163,.16,-.239,s*.308,.16,.041,a.accent)
    bar(-.366,s*.163,.16,-.239,s*.308,.36,.021,a.accent)
    bar(-.239,s*.308,.36,-.239,s*.308,.16,.029,black)
   }
  })
 }else if(id==='reblitz'){
  attach(side,(put,bar)=>{
   for(let k of two){
    put(.50,k*.335,.421,.98,.005,.236,black)
    for(let i=0;i<3;i++)bar(.13+i*.22,k*.34,.344,.32+i*.22,k*.34,.477,.009,white)
   }
  })
  attach(body,(put,bar)=>{
   for(let i=-1;i<=1;i++){
    put(-.237,i*.239,.562,.047,.048,.096,black)
    put(-.262,i*.239,.577,.006,.028,.028,0x556f90,0,shapes.wheel)
   }
  })
 }else if(id==='omega26'){
  for(const x of [-.042,.065,.185])stars(body,x,0,.216+x*.142,.036,.55,8,0xb996f2)
 }else if(id==='op26'){
  attach(side,(put,bar)=>{
   for(let k of two){
    for(let j=0;j<9;j++)put(.055+j*.11,k*.338,.397,.053,.008,.19,white,[0,.076,0])
   }
  })
 }else if(id==='bear26'){
  for(const x of [-.1,.067,.23])stars(body,x,0,.216+x*.096,.036,.56,9,0x3eab65)
  attach(side,(put,bar)=>{
   for(let k of two)for(let i=0;i<4;i++)bar(.073+.205*i,k*.344,.341,.21+.205*i,k*.344,.48,.015,0xebbf36)
  })
 }else if(id==='downpour'){
  for(const s of two){
   attach(side,(put,bar)=>{
    for(let i=0;i<3;i++){
     const x=.26+i*.052,y=.334*s
     bar(x,y,.501,.51,y,.321+i*.024,.012,a.accent)
     bar(.51,y,.321+i*.024,1-x,y,.501,.012,a.accent)
    }
   })
  }
 }else if(id==='poofs26'){
  attach(front,(put,bar)=>{
   truss(put,0,0,.267,.001,.313,.019,.61,blue,3)
   for(const s of two)for(let i=0;i<5;i++)bar(0,.061*i*s,.261,0,(.061*i+.031)*s,.319,.008,blue)
  })
 }
}
