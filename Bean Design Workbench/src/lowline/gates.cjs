// Paired spring checks and two independent rack slides. All layout values in inches.
module.exports=m=>{
 const parts=m.parts, mm=x=>x*25.4,find=id=>parts.find(p=>p.id===id)
 const del=new Set(['J4','J17'])
 for(const i of [0,57])for(let j of [...Array.from({length:18},(_,k)=>22+k),47,48,49,50,51,53,54,56,57])del.add('Q'+(i+j))
 for(let i=parts.length-1;i>=0;i--)if(del.has(parts[i].id))parts.splice(i,1)
 m.drives=m.drives.filter(d=>!d.function.includes('inlet gate'))
 const add=(id,label,center,size,kg,extra={})=>{
  const p={id,label,role:'capture',shape:'box',center:center.map(mm),size:size.map(mm),kg,color:'#aabac7',angles:[0,0,0],material:'6061-T6',tasks:['meter'],...extra}
  parts.push(p);return p
 }
 const teeth=60,pr=teeth/64,pt=Math.PI/32,cx=-9.20+pr,cz=7.84
 m.transport.check={x:12.12,z:9.36,length:1.56,stop:58,preload:.012,rate:.026,inertia:.000016}
 m.transport.index={radius:pr,stroke:4.2,speed:29.92,stall:.608,volt:7.4}
 for(let lane=0;lane<2;lane++){
  const s=lane?1:-1,prefix=lane?'L':'R',y=4.25*s,off=lane*57,q=n=>find('Q'+(off+n)),id=n=>prefix+'Check-'+n
  const {x,z,length}=m.transport.check
  // Flat spring folds over the fixed ramp, then returns to an upright hard stop.
  add(id('leaf'),prefix+' one-way lip',[x,y,z+length/2+.06625],[.045,2.38,length-.1325],.004,{check:lane,material:'Polycarbonate',color:'#b2cfdf'})
  add(id('eye'),prefix+' sleeve hinge',[x,y,z],[.265,2.38,.265],.005,{check:lane,shape:'roller',bore:.127,material:'Acetal'})
  add(id('pin'),prefix+' retained hinge pin',[x,y,z],[.125,3.32,.125],.0052,{shape:'roller',bore:0,material:'Steel'})
  add(id('return'),prefix+' torsion return',[x,y+.0+1.30*s,z],[.255,.195,.255],.0012,{shape:'roller',bore:.14,material:'Spring steel · coil allowance'})
  for(let j of [-1,1]){
   const v=y+1.508*j
   add(id('ear'+j),prefix+' check pivot saddle',[x,v,z],[.34,.18,.365],.0012,{web:[[-.45,.131],[-.12,-.059],[.032,-.146],[.135,-.084],[.135,.13],[-.125,.13],[-.41,.27]],holesY:[[0,0,.128]]})
   add(id('stop'+j),prefix+' anti-return shoulder',[x+.061,y+j*1.235,z+.385],[.077,.43,.176],.0007,{material:'Acetal'})
   add(id('tab'+j),prefix+' spring stop support',[x+.061,v,z+.213],[.077,.18,.166],.00035)
  }
  // Replace steel bulk in the paddle with two flat wear lands on a sheet.
  const blade=q(40);blade.size[0]=mm(.09375);blade.material='Polycarbonate';blade.kg=.0394
  for(let j of [-1,1])for(let h of [-1,1])add(prefix+'wear'+j+':'+h,prefix+' wear land',[-9.36+h*.078125,y+1.19*j,11.25],[.0625,.22,8.2],.0029,{gate:'out',lane,material:'UHMW-PE'})
  // 32 DP, 20 degree rack. Pinion face sits inside the two guide strips.
  const web=[[-.113125,-.52],[-.039,-.52]],n=46
  for(let k=0;k<n;k++){
    let h=(k-5)*pt
    web.push([-.039,h-.0387],[.03125,h-.0132],[.03125,h+.0132],[-.039,h+.0387])
  }
  web.push([-.039,4.1],[-.113125,4.1])
  add(prefix+'rack',prefix+' 32 DP rack',[-9.20,y,cz],[.145,.25,4.62],.017,{web,gate:'out',lane,material:'Acetal'})
  const rim=[],Rbase=pr*Math.cos(20*Math.PI/180),param=r=>Math.acos(Rbase/r),inv=a=>Math.tan(a)-a,da=r=>Math.PI/(2*teeth)+inv(param(pr))-inv(param(r))-.0014
  for(let n=0;n<teeth;n++){
   let ang=2*Math.PI*(n+.5)/teeth
   for(let sign of [-1,1])for(let i of sign<0?[0,1,2,3,4]:[4,3,2,1,0]){
    let d=pr-.0390625+.0703125*i/4,t=ang+sign*da(d)
    rim.push([d*Math.cos(t),d*Math.sin(t)])
   }
  }
  const motor='Q'+(off+49),pinion='Q'+(off+47)
  add(pinion,prefix+' 60T gate pinion · 32 DP',[cx,y,cz],[1.938,.25,1.938],.0125,{web:rim,bore:.237,material:'Acetal',rack:'out',lane,holesY:Array.from({length:6},(_,k)=>[.565*Math.cos(Math.PI*k/3),.565*Math.sin(Math.PI*k/3),.416])})
  // Servo-local Y points down and Z points toward the pinion.
  add(motor,prefix+' discharge · REV SRS V2 UltraSpeed',[cx,y+.014*s,cz],[.794,1.715,2.126],.060,{vendor:'gateServo',color:'#292c36',material:'Supplier model',rotation:[[-s,0,0],[0,0,-s],[0,-1,0]]})
  const padY=y+s*(.014+14.30/25.4-.0625)
  // Saddle below the shaft with a central window for the servo, connected to both guide legs.
  for(let i of [-1,1]){
   const xx=cx+i*.60
   add(prefix+'stand'+i,prefix+' servo saddle upright',[xx,padY,6.655],[.14,.125,5.28],.0057)
  }
  add(prefix+'join','Gate carrier lower tie',[cx,y,3.9525],[1.34,2.25,.125],.0166)
  for(let n of [0,1]){
   let dz=-[-34.8026,14.6974][n]/25.4
   add(prefix+'pad'+n,prefix+' servo ear pad',[cx,padY,cz+dz],[1.06,.125,.18],.0009,{holesY:[[-5/25.4,0,.134],[5/25.4,0,.134]]})
   for(let a of [-1,1])add(prefix+'screw'+n+':'+a,prefix+' M3 ear fastener',[cx+a*5/25.4,padY+.055*s,cz+dz],[.118,.39,.118],.0006,{shape:'roller',material:'Steel'})
  }
  for(let j of [-1,1]){
   add(prefix+'post'+j,prefix+' guide post',[-8.995,y+1.73*j,6.21],[.1875,.19,4.64],.0067)
   add(prefix+'stay'+j,prefix+' linear guide stay',[-9.18,y+1.7475*j,8.70],[.56,.365,.34],.0031)
   const foot=q(j<0?52:55)
   foot.size[1]=mm(.75);foot.center[1]=mm(y+j*1.5);foot.size[0]=mm(5.02);foot.center[0]=mm(-9.93);foot.kg=.016
  }
  const drive=m.drives.find(d=>d.function===prefix+' discharge gate')
  Object.assign(drive,{bodies:[blade.id,motor,pinion,prefix+'rack'],motor:'REV-41-3336',packaging:'60T 32 DP rack, 256.7 deg stroke, 7.4 V. Verify hub/spline interface.'})
 }
 m.passive=[{function:'Inlet gates',count:2,drive:'torsion return and one-way shoulders',bodies:['LCheck-leaf','RCheck-leaf']},{function:'Pad fingers',count:4,drive:'spring-loaded hinge on positive stop'}]
}
