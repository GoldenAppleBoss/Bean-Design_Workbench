// Roller centers are in the same deployed frame as the pickup gate.
export function collector(b,root,updates,kit,tools){
 const {group,attach,truss,belt,hub,motor,stars}=tools
 const {shaft,shapes,steel,dark}=kit,t=b.m.teamModel,{id,width,style}=t
 const a=t.assembly||{nose:.614,radius:.044,kind:'pivot',shell:steel,accent:t.tint}
 const {nose,radius,shell,accent}=a,half=width/2,slide=a.kind==='slide',fork=a.kind==='float'
 const pivot=slide?.317:.292,h=slide?.21:.194,d=nose-pivot,z=.124-h
 const sides=[-1,1],arm=group(root,pivot,0,h),front=group(arm,d,0,z)
 arm.name=slide?'Intake extension':'Intake pivot'
 front.name='Floating nose'
 const rod=(p,...args)=>shaft(p,updates,...args)
 const cheap=id==='spectre'||id==='firefly'
 const direct=id==='poofs26'||id==='op26'||id==='undertow'
 const steelblue=0x2568ac,rubber=0x151b22
 attach(root,(put,bar)=>{
  for(const k of sides){
   const y=k*(half+.012)
   if(slide){
    put(.168,y,.209,.338,.026,.039,shell)
    put(.17,y+k*.015,.222,.31,.008,.009,steel)
    for(let j=0;j<4;j++)put(.08+.073*j,y+.019*k,.209,.018,.009,.018,dark,0,shapes.roller)
   }else{
    truss(put,.136,y,.165,.294,.208,.082,.015,shell)
    hub(put,pivot,y+k*.012,h,.038,k,accent)
    motor(put,pivot-.083,y-k*.039,h+.011,k)
   }
  }
 })
 attach(arm,(put,bar)=>{
  for(const k of sides){
   const y=k*(half+.014)
   truss(put,-.019,y,0,d,z,.066,.009,id==='poofs26'?steelblue:shell,7)
   truss(put,.018,y-k*.024,.032,d-.073,z+.083,.032,.007,accent,6)
   bar(d-.073,y,z+.083,d,y,z,.017,shell)
   belt(bar,0,y+.011*k,0,d,z,.023)
   belt(bar,d-.073,y-.011*k,z+.083,d,z,.019)
   for(const [x,v] of [[0,0],[d-.073,z+.083],[d,z]])hub(put,x,y+.01*k,v,.025,k)
   if(slide){
    put(.016,y,.005,.386,.018,.023,steel)
    bar(-.157,y,.036,d-.092,y,z+.097,.012,shell)
   }
   if(cheap)truss(put,0,y-.025*k,0,d,z,.093,.006,accent)
  }
  put(d-.057,0,z+.119,.023,width+.042,.016,shell)
 })
 if(id==='undertow'){
  const link=group(root,pivot-.083,0,h+.061)
  link.name='Parallel intake link'
  attach(link,(put,bar)=>{
   for(const k of sides){
    truss(put,0,k*(half+.022),0,d,z,.045,.008,steel,7)
    hub(put,d,k*(half+.022),z,.023,k,steel)
   }
  })
  updates.push(q=>{link.rotation.y=-1.67*(1-q.deploy);front.rotation.y=1.67*(1-q.deploy)})
 }
 if(fork||id==='bread25'){
  stars(front,0,0,0,radius*1.12,width,9,fork?steelblue:accent,'y','pickup')
  stars(arm,d-.073,0,z+.083,.049,width-.014,8,fork?steelblue:rubber,'y','pickup')
 }else{
  const n=direct?3:id==='daisy25'?12:8
  const tint=({ripcurrent:0xe34c1a,reblitz:0xa26bd9,omega26:0xc5a2e9,daisy25:0x4abb68,bear26:0x4ebb61,firefly:0xffffff,undertow:0x222429})[id]
  for(let j=0;j<n;j++)rod(front,0,width*((j+.5)/n-.5),0,radius,width/n*(direct?.964:.78),'pickup',tint??(direct?rubber:j%2?rubber:accent))
  if(id==='windup26')rod(arm,d-.148,0,z+.106,.009525,width-.018,'feed',steel)
  rod(arm,d-.073,0,z+.083,id==='windup26'?.01905:.034,width-.018,'pickup',id==='op26'?0xe2cd4c:rubber)
 }
 rod(arm,.068,0,.049,.027,width-.022,'feed',id==='undertow'?0x54b9ed:rubber)
 attach(front,(put,bar)=>{
  put(0,0,0,.014,width+.057,.014,steel,0,shapes.roller)
  if(id==='poofs26'||id==='op26'){
   put(.016,0,.066,.026,width+.045,.025,id==='poofs26'?0x12182a:steel)
   for(let k of sides)bar(.012,k*half,.066,0,k*half,0,.017,steel)
  }
 })
 updates.push(q=>{
  const folded=1-q.deploy
  if(slide)arm.position.set(pivot-(nose-.33)*folded,0,h+.124*folded)
  else arm.rotation.y=-(id==='spectre'?1.22:fork?1.43:id==='reblitz'?1.93:1.67)*folded
  front.position.z=z+((fork||id==='undertow')&&q.acquire?.point[2]<.23?.035*Math.sin(Math.PI*Math.min(1,q.acquire.age/.27)):0)
 })
}
