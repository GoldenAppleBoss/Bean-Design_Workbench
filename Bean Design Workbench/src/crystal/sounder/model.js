// Sounder • inches, +X toward the Cave, +Z up. Common linkage for CAD and match.
(function(root){
const PI=Math.PI,half=PI/2,gun='#233448',rubber='#141e27',silver='#b4c6d5',ice='#e0eff4',
 gold='#ffbd4c',jade='#0fada8',dark='#09656d',tan='#d68538',white='#cffff2',ink='#111d2a';
const rows=[[-27.7,3.35],[-22.35,7.238],[-17.6,10.69],[-12.7,14.25]]
const slope=.86, L=22.75, offset=14.75, drop=3.5, D=PI/180, rail=h=>12.4+slope*(h-30)
// x,z measure the common nip. Positive pitch tips the top of the cone toward +X.
function pose(h,a,pitch=0){
 const sx=rail(h),wx=sx+L*Math.cos(a),wz=h+L*Math.sin(a)
 return {h,a,pitch,sx,wx,wz,x:wx+offset*Math.cos(pitch)-drop*Math.sin(pitch),z:wz-offset*Math.sin(pitch)-drop*Math.cos(pitch)}
}
function solve(x,z,front=false,pitch=0){
 const wx=x-offset*Math.cos(pitch)+drop*Math.sin(pitch),wz=z+offset*Math.sin(pitch)+drop*Math.cos(pitch)
 const k=(wx-rail(wz))/(L*Math.hypot(1,slope))
 if(Math.abs(k)>1.000001)throw RangeError('Unreachable hand pose '+[x,z,pitch])
 const a=(front?1:-1)*Math.acos(Math.max(-1,Math.min(1,k)))-Math.atan(slope)-(front?2*PI:0)
 return {...pose(wz-L*Math.sin(a),a,pitch),x,z}
}
const base=()=>({...solve(8,11),gap:5.4,lift:0,hook:40.55,deploy:0,spin:0,dx:0,angle:0});
function make(){
 const parts=[];let group='Chassis',joint='base';
 function box(label,x,y,z,l,w,h,color,angle=[0,0,0]){
  const p={id:'S'+String(parts.length+1).padStart(4,'0'),group,joint,label,type:'box',pos:[x,y,z],size:[l,w,h],angle,color}
  parts.push(p);return p
 }
 function pin(n,x,y,z,d,h,c,a='z'){
  const p=box(n,x,y,z,d,d,h,c,a==='z'?[0,0,0]:a==='y'?[half,0,0]:[0,half,0]);p.type='round';return p
 }
 function brace(n,x1,z1,x2,z2,y,w,t,c){
  box(n,(x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),w,t,c,[0,-Math.atan2(z2-z1,x2-x1),0])
 }
 function hub(x,y,z,d,c,a='z'){
  pin('Bearing flange',x,y,z,d,.18,c,a)
  pin('Shield',x,y,z,d*.76,.215,gun,a);pin('Hex axle',x,y,z,d*.38,.26,silver,a)
 }
 const sides=[-1,1];
 for(const s of sides){
  box('Longeron',0,13.75*s,3.45,29,1.5,2.5,gun)
  box('End rail',13.75*s,0,3.45,1.5,26,2.5,gun)
  for(const a of [0,1]){
   const xy=(u,v)=>a?[v*s,u]:[u,v*s],yaw=a?half:0
   box('Bumper plywood',...xy(0,14.87),4.07,a?26:29,.74,5.1,silver,[0,0,yaw])
   box('Alliance cover',...xy(0,16.48),4.07,a?30.5:35.5,2.54,5.05,'#d72d49',[0,0,yaw])
   for(const z of [1.65,6.49])box('Cover hem',...xy(0,16.45),z,a?30.5:35.5,2.54,.12,'#b32038',[0,0,yaw])
   for(const u of [-11,-7,7,11]){
    box('Quick latch',...xy(u,14.02),5.04,1.02,.82,.71,ice,[0,0,yaw])
    pin('Latch pin',...xy(u,14.02),5.53,.31,.35,gold)
   }
   for(let j=-12;j<=12;j+=2)pin('Rail rivet',...xy(j,13.69),4.75,.21,.11,silver)
  }
  box('Deck channel',0,s*5.8,2.14,26,.72,1.2,jade)
 }
 box('Torsion deck',0,0,2.85,25.6,11.16,.12,gun)
 // Three independently steered corner pods. The rear pod sits at the tail center.
 group='Tripod swerve'
 for(const [x,y] of [[10.35,9.5],[10.35,-9.5],[-10,0]]){
  for(const s of sides){
   box('Fork cheek',x,y+s*1.12,2.92,3.9,.19,2.52,dark)
   hub(x,y+s*1.29,2,1.1,silver,'y')
   pin('Wheel rim',x,y+s*.69,2,3.45,.26,jade,'y')
   for(let i=0;i<8;i++){
    const a=i*PI/4
    pin('Rim bolt',x+1.16*Math.cos(a),y+s*.87,2+1.16*Math.sin(a),.19,.15,silver,'y')
   }
  }
  pin('Tread',x,y,2,4,1.34,rubber,'y')
  pin('Axle',x,y,2,.41,3.2,silver,'y')
  pin('Azimuth bearing',x,y,4.36,5.14,.32,silver)
  pin('Steer gear',x,y,4.72,4.9,.39,dark)
  for(let i=0;i<40;i++){
   const a=i*PI/20;box('Ring tooth',x+2.47*Math.cos(a),y+2.47*Math.sin(a),4.73,.19,.24,.36,jade,[0,0,a])
  }
  box('Module plate',x,y,5.09,5.48,5.4,.26,gun)
  for(const s of sides){
   const X=x+1.23*s
   pin(s>0?'Drive motor':'Steer motor',X,y,6.87,s>0?2.33:1.8,3.25,ink)
   for(const z of [5.45,8.27])pin('Motor collar',X,y,z,s>0?2.4:1.87,.19,silver)
   pin('Rotor cap',X,y,8.55,1.54,.15,jade)
   for(const t of sides)pin('Socket screw',X+t*.49,y,8.65,.14,.08,ice)
  }
  for(const s of sides)for(const t of sides)pin('Pod bolt',x+2.3*s,y+2.32*t,5.3,.29,.16,silver)
 }
 group='Power and sensing'
 box('Battery',-2.8,0,6.13,7.3,7.1,6.4,ink)
 for(const s of sides){
  box('Battery clamp',-2.8,3*s,9.44,7.56,.52,.21,dark)
  pin('Terminal',-.26,2.3*s,9.59,.5,.43,s>0?'#d72d49':silver)
  box('Power lead',2.1,2.3*s,8.81,4.45,.31,.38,s>0?'#d72d49':rubber)
  box('Controller tray',6.6,s*2.52,3.32,9.7,4.55,.26,silver)
  box(s<0?'Controller':'Power distribution',6.6,s*2.52,4.06,7.7,4.01,1.19,ink)
  for(let j=0;j<12;j++)for(const t of sides){
   box('Fused channel',3.41+j*.57,s*2.52+t*1.47,4.81,.39,.56,.32,j%3?gold:jade)
   pin('Terminal screw',3.41+j*.57,s*2.52+t*1.47,5,.18,.08,silver)
  }
  box('Status light',6.6,s*2.52,4.7,3.7,.34,.1,white)
 }
 group='Belt elevator'
 // The fixed tubes, intermediate and inner stages run in separate lateral planes.
 // Support the shoulder on stub axles to leave the full center bay open.
 for(const s of sides){
  joint='base'
  const y=13*s
  box('Shoe',-7.7,y,5.21,6.7,1.8,.93,dark)
  for(const x of [-10.3,-5.2])pin('Foot stud',x,y,5.82,.46,.34,silver)
  brace('Front compression stay',12.8,4.9,11.8,29.3,y,.94,1.06,jade)
  brace('Triangulation',12.37,6.1,-.8,14.65,y,.81,.93,gun)
  for(const z of [8.6,14,19.4,24.8,29.1])hub(12.85-.035*z,13.55*s,z,.76,silver,'y')
  pin('Hoist motor',-4.35,9.37*s,6.48,2.19,3.35,ink,'y')
  pin('Planetary',-4.35,11.31*s,6.48,2.32,.69,silver,'y')
  pin('Drive pulley',-4.35,12.24*s,6.48,1.83,1.12,gold,'y')
  for(const n of [-.9,.9])brace('Primary belt',-4.35,6.48+n,-7.45,6.48+n,12.16*s,.64,.1,ink)
  for(let i=0;i<3;i++){
   joint=['base','inter','inner'][i]
   const r=(12.87-i*1.075)*s,lo=6.45+i*1.86,hi=30.2-i*.27
   const line=(n,b,w,c,y=r)=>brace(n,rail(lo)+b,lo,rail(hi)+b,hi,y,i?.79:.95,w,c)
   line(['Outer tube','Transfer tube','Inner tube'][i],0,1.69,[gun,jade,silver][i])
   line('Wear edge',1.05,.12,silver);line('Wear edge',-1.05,.12,dark)
   for(const d of [-1.34,1.34])brace('HTD belt',rail(lo)+d,lo,rail(hi)+d,hi,r,.56,.09,ink)
   for(let t=0;t<=11;t++){
    const z=lo+.95+(hi-lo-1.9)*t/11
    pin('Tube insert',rail(z),r+s*.46,z,.25,.09,i===1?gun:jade,'y')
   }
   for(const z of [lo,hi]){
    pin('Belt redirect',rail(z),r,z,1.91,.79,gold,'y')
    hub(rail(z),r+s*.49,z,1.15,ice,'y')
    for(const f of [-1,1])pin('Flange',rail(z),r+s*f*.4,z,2.02,.076,gun,'y')
    for(const d of [-1,1]){
     const zz=z+(z===lo?1:-1)*1.49
     pin('Guide bearing',rail(zz)+d*1.43,r,zz,.81,.83,gun,'y')
     pin('Guide shoulder screw',rail(zz)+d*1.43,r,zz,.33,1,silver,'y')
    }
   }
  }
  joint='shoulder'
  const v=9.76*s
  brace('Carriage plate',-3.7,-4.3,.13,.15,v,.38,2.74,dark)
  for(const t of [-.6,-3.9])for(const d of [-1,1]){
   pin('Eccentric',slope*t+1.43*d,v,t,.76,.54,silver,'y')
   hub(slope*t+1.43*d,v+.32*s,t,.47,gold,'y')
  }
  pin('Shoulder bearing',0,v,0,2.72,.59,silver,'y')
  pin('Shoulder output',0,9.21*s,0,1.18,1.7,gold,'y')
  pin('Shoulder reducer',-2.7,v,-3,2.38,.86,gun,'y')
  pin('Flat motor',-2.7,v,-3,2.1,1.01,jade,'y')
  for(const t of [-.96,.96])brace('Shoulder drive',-2.7+t,-3-t*.82,t,-t*.82,9.49*s,.28,.09,ink)
  // Coaxial reference drives the wrist belt. Leave the center clear for turnover.
  pin('Wrist trim motor',.1,9.83*s,-2.22,1.53,.83,ink,'y')
  pin('Trim pinion',.1,9.4*s,-2.22,1.28,.2,gold,'y')
  hub(.1,10.24*s,-2.22,.89,silver,'y')
  joint='link';group='Paired swing arms'
  const u=8.98*s
  box('Closed section',L/2,u,0,L,.85,1.72,gun)
  for(const t of [-1,1]){
   box('Reinforcing flange',L/2,u,t*.88,L,.91,.094,jade)
   box('Wrist belt',L/2,u-.52*s,t*1.08,L,.38,.1,ink)
   for(let i=0;i<9;i++)pin('Panel rivet',i*2.33+2,u+.45*s,t*.59,.19,.1,silver,'y')
  }
  for(const x of [0,L]){
   pin('Hub plate',x,u,0,2.88,.77,dark,'y')
   pin('Leveling pulley',x,u-.52*s,0,2.16,.41,gold,'y')
   hub(x,u+.45*s,0,1.72,silver,'y')
   for(let i=0;i<8;i++)pin('Bolt circle',x+1.145*Math.cos(i*PI/4),u+.438*s,1.145*Math.sin(i*PI/4),.21,.13,ice,'y')
  }
  group='Belt elevator'
 }
 joint='base';pin('Synchronized hoist tube',-7.65,0,6.68,.84,25.94,silver,'y')
 group='Pitch wrist'
 joint='tool'
 pin('Hollow wrist axle',0,0,0,1.23,17.8,silver,'y')
 box('Wrist spine',.57,0,0,.75,15.83,1.62,dark)
 for(const s of sides){
  pin('Wrist flange',0,s*7.85,0,2.31,.35,jade,'y')
  pin('Absolute encoder',0,s*7.56,0,1.07,.36,ink,'y')
  if(s===1)for(const z of [-.53,.53])pin('Linear guide',1.02,0,z,.3,15.4,silver,'y')
  joint=s>0?'plus':'minus'
  box('Sliding root',1.32,-s*1.98,0,1.07,.87,1.8,jade)
  // Bent channel with paired open webs, sharing the rotating shaft.
  for(const f of [-1,1]){
   const y=f*.34-s*1.98
   for(const n of [-1,1])brace('Return flange',1.7,n*.92,8.26,n*.78-1.26,y,.12,.25,silver)
   for(let i=0;i<4;i++){
    const x=1.7+1.64*i,t=i%2?-.82:.82
    brace('Lattice web',x,-.192*(x-1.7)+t,x+1.64,-.192*(x-.06)-t,y,.13,.24,i%2?ice:silver)
    pin('Web clinch',x,y,-.192*(x-1.7)+t,.25,.18,gun,'y')
   }
  }
  // The narrow throat passes on the inside of the near upper pole.
  for(const z of [-1.85,-1.01]){
   box('Flared throat',10.195,-1.18*s,z,4.41,.54,.33,silver,[0,0,s*.395])
   pin('Throat bolt',8.26,-1.98*s,z,.29,.43,jade)
  }
  pin('Roller drive',5.07,-1.98*s,-.67,1.17,1.69,gun)
  pin('Belt sprocket',5.07,-1.98*s,.19,.84,.27,gold)
  for(const f of [-1,1]){
   brace('Drive line',5.07,.19,8.24,-.68,f*.425-1.98*s,.085,.18,ink)
   box('Drive return',10.605,f*.425-1.13*s,-1.17,5.13,.087,.18,ink,[0,.192,s*.345])
  }
  group='C roller hand'
  // In plan view the open tips wrap the ring. Compliant lips flex to the taper.
  for(const z of [-2.56,-4.44]){
   for(let i=0;i<6;i++){
    const a=(i-3)*.86,b=a+.86,dy=t=>-s*.083*t*t
    box('Curved keeper',offset+(a+b)/2,(dy(a)+dy(b))/2,z,Math.hypot(b-a,dy(b)-dy(a))+.09,.52,.16,jade,[0,0,Math.atan2(dy(b)-dy(a),b-a)])
   }
  }
  // Rolled return wraps around the outside of each roller cluster.
  for(let i=-3;i<3;i++){
   const a=i*.247,b=a+.247,r=3.62
   const x=offset+r*(Math.sin(a)+Math.sin(b))/2,y=s*(r*(Math.cos(a)+Math.cos(b))/2-2.75)
   box('C return',x,y,-3.5,.93,.145,1.96,dark,[0,0,-s*(a+b)/2])
   for(const z of [-4.44,-2.56])box('Formed lip',x,y-s*.37,z,.94,.82,.16,ice,[0,0,-s*(a+b)/2])
   pin('Keeper rivet',x,y-s*.17,-2.42,.195,.14,gold)
  }
  brace('Heel',12.07,-1.64,12.45,-4.44,-s*.39,.49,.57,dark)
  for(const x of [-1.81,0,1.81]){
   const y=-s*.083*x*x||0
   pin('Compliant feed',offset+x,y,-3.5,1.36,1.45,rubber)
   for(const z of [-4.06,-3.5,-2.94])pin('Grip rib',offset+x,y,z,1.41,.17,jade)
   pin('Spindle',offset+x,y,-3.36,.26,2.52,ice)
   pin('Timing pulley',offset+x,y,-2.24,.99,.34,gold)
   pin('Shoulder bolt',offset+x,y,-1.99,.38,.15,gun)
  }
  for(const t of sides)box('Roller belt',offset,-s*.19+t*.48,-2.24,3.66,.09,.25,ink)
  joint='tool';group='Pitch wrist'
 }
 pin('Opposed screw',1.02,0,0,.36,15.85,gold,'y')
 pin('Grip drive',1.02,0,0,1.11,2.18,gun,'y')
 group='Exit winch'
 for(const s of sides){
  const y=13.98*s
  joint='base'
  box('Hook track',1.54,y,23.31,.91,.72,33.8,dark)
  for(const z of [12,18,25,32])hub(1.55,y+.39*s,z,.78,silver,'y')
  pin('Winch drum',3,y,7.51,2.2,.81,gun,'y')
  for(let i=-4;i<=4;i++)pin('Rope turn',3,y+i*.082,7.51,2.29,.07,gold,'y')
  hub(3,y+.37*s,7.51,1.46,ice,'y')
  box('Winch line',2.18,y,20.27,.12,.12,24.92,gold)
  joint='hook'
  box('Hook shank',1.58,y,-9.81,.76,.7,20.5,silver)
  box('Hook crown',0,y,.39,3.83,.7,.78,jade)
  box('Retaining toe',-1.56,y,-.46,.72,.7,1.04,jade)
  for(const x of [-1.53,1.54])pin('Clevis',x,y,.37,.41,.91,gold,'y')
 }
 group='Rear slapdown'
 joint='base'
 for(const s of sides){
  const y=13.73*s
  box('Pivot tower',-12.7,y,9.34,1.04,.33,9.52,jade)
  brace('Pivot truss',-12.7,14,-6.21,4.95,y,.28,.83,gun)
  hub(-12.7,14*s,14.25,1.55,ice,'y')
  pin('Collector motor',-8,11.5*s,8.1,2.2,3.36,gun,'x')
  pin('Motor reducer',-10,11.5*s,8.1,2.34,.74,jade,'x')
  for(const n of [-.28,.28])brace('Pivot drive belt',-12.7+n,14.25,-9.4+n,8.1,13.91*s,.32,.095,rubber)
  joint='arm'
  for(const [x,z] of rows.slice(0,3)){
   for(const t of [-1,1])box('Float track',x+t*.62,13.39*s,z+.94,.18,.19,2.72,silver)
   box('Spring cap',x,13.39*s,z+2.3,1.49,.22,.23,jade)
   for(let i=0;i<7;i++)pin('Return spring',x,13.45*s,z+.67+.225*i,.42,.063,gold)
  }
  brace('Collector cheek',-12.7,14.25,-27.7,3.35,13.44*s,.2,1.17,jade)
  for(const h of [-.81,.81])brace('Timing belt',-12.7,14.25+h,-27.7,3.35+h,13.02*s,.34,.1,rubber)
  for(let i=0;i<=10;i++)pin('Cheek rivet',-13.1-i*1.39,s*13.56,13.95-i*1.01,.19,.13,ice,'y')
  joint='base'
 }
 const row=rows
 for(let i=0;i<4;i++){
  const [x,z]=row[i];joint='roller'+i
  pin('Hex shaft',x,0,z,.47,27.67,silver,'y')
  for(const s of sides){
   hub(x,s*13.62,z,.94,ice,'y')
   pin('Drive pulley',x,s*12.95,z,1.32,.42,gold,'y')
  }
  for(let j=-6;j<=6;j++){
   const y=j*1.99,r=i===3?1.48:1.55
   pin('Compliant wheel',x,y,z,2*r,1.03,j%2===0?jade:dark,'y')
   pin('Grip tread',x,y,z,2*r+.032,.71,rubber,'y')
   pin('Hub insert',x,y,z,.89,1.16,gold,'y')
   for(let h=0;h<6;h++){
    const a=h*Math.PI/3
    box('Traction bar',x+r*Math.cos(a),y,z+r*Math.sin(a),.075,.96,.17,h===0?ice:jade,[0,-a||0,0])
   }
  }
 }
 // Thin sprung skids nest in wheel gaps. One mechanically linked deployment.
 joint='base'
 pin('Ramp pivot',-14.23,0,9.2,.36,27.4,silver,'y')
 for(const s of sides)brace('Ramp bracket',-14.23,9.2,-12.7,7.5,s*13.61,.29,.54,dark)
 joint='skids'
 for(const s of sides)for(const offset of [1,3,5,7,9,11]){
  const y=s*offset*.995
  brace('Spring ramp',-24,.10,-17.78,6.71,y,.52,.106,ice)
  brace('Spring lip',-17.78,6.71,-14.23,9.2,y,.52,.106,silver)
 }
 joint='base';group='Index belts'
 for(const s of sides){
  const y=3.87*s
  box('Wide receiver bearing',-8.82,8.6*s,11.94,.64,.43,3.71,gun)
  hub(-8.82,8.92*s,13.22,.96,silver,'y')
  for(const x of [-12.85,8.7]){
   pin('Conveyor roller',x,y,9.45,1,1.65,gun,'y')
   hub(x,y+s*.91,9.45,.73,gold,'y')
  }
  for(const z of [9.95,8.95])box('Grip belt',-2.08,y,z,21.55,1.49,.1,ink)
  joint='cleat'
  for(let i=0;i<30;i++)box('Belt cleat',-12.65+i*.71,y,10,.086,1.47,.055,jade)
  joint='base'
  // Tapered guides close a 26-inch mouth to the roller spacing.
  box('Funnel guide',-8.48,7.88*s,10.92,12.42,.28,1.41,jade,[0,0,-s*.339])
  box('Receiver fence',-.22,5.83*s,10.97,6.18,.24,1.36,dark)
  for(const x of [-2.6,2.51])box('Index eye',x,6.03*s,11,.49,.41,.72,gold)
  for(const x of [-6.5,5.74])box('Belt support',x,y,6.96,.46,1.69,3.83,gun)
 }
 pin('Receiver shaft',-8.82,0,13.22,.48,17.5,silver,'y')
 for(let i=-4;i<=4;i++)pin('Soft receiver wheel',-8.82,i*1.79,13.22,2.78,1.25,dark,'y')
 return parts

}
function transform(p,q){
 let [x,y,z]=p.pos
 const j=p.joint,h=q.z+3.85
 if(j==='arm'||j.startsWith('roller')){
  const a=(1-q.deploy)*2.199248
  if(j.startsWith('roller')){
   const [cx,cz]=rows[+j[6]]
   const X=x-cx,Z=z-cz
   x=cx+X*Math.cos(q.spin)+Z*Math.sin(q.spin);z=cz-X*Math.sin(q.spin)+Z*Math.cos(q.spin)
  }
  const X=x+12.7,Z=z-14.25
  x=-12.7+X*Math.cos(a)+Z*Math.sin(a);z=14.25-X*Math.sin(a)+Z*Math.cos(a)
  if(j.startsWith('roller')&&q.float)z+=q.float[+j[6]]||0
 }else if(j==='skids'){
  const a=(1-q.deploy)*(Math.PI/2+Math.atan2(9.1,9.77)),X=x+14.23,Z=z-9.2
  x=-14.23+X*Math.cos(a)+Z*Math.sin(a);z=9.2-X*Math.sin(a)+Z*Math.cos(a)
 }else if(j==='cleat'){x+=((q.belt||0)%.71)}
 else if(j==='hook')z+=q.hook
 else if(j==='inner'||j==='inter'){
  const dz=Math.max(0,q.h-29.65)*(j==='inner'?1:.5)
  x+=slope*dz;z+=dz
 }else if(j==='shoulder'||j==='link'){
  const a=j==='link'?q.a:0
  ;[x,z]=[q.sx+x*Math.cos(a)-z*Math.sin(a),q.h+x*Math.sin(a)+z*Math.cos(a)]
 }else if(j!=='base'){
  if(j!=='tool')y+=(j==='plus'?1:-1)*(q.gap+.7)
  ;[x,z]=[q.wx+x*Math.cos(q.pitch)+z*Math.sin(q.pitch),q.wz-x*Math.sin(q.pitch)+z*Math.cos(q.pitch)]
 }
 return [x,y,z+q.lift]
}
function orient(p,q){
 if(p.joint==='skids')return [0,p.angle[1]+(1-q.deploy)*(Math.PI/2+Math.atan2(9.1,9.77)),0]
 if(p.joint==='arm'||p.joint.startsWith('roller')){
  const a=(1-q.deploy)*2.199248+(p.joint==='arm'?0:q.spin)
  return [p.angle[0],p.angle[1]+a,p.angle[2]]
 }
 if(p.joint==='link')return [p.angle[0],p.angle[1]-q.a,0]
 if(['tool','plus','minus'].includes(p.joint)){
  if(!p.angle[2])return [p.angle[0],p.angle[1]+q.pitch,0]
  const t=p.angle[2],c=Math.cos(q.pitch),d=Math.sin(q.pitch)
  return [Math.atan2(d*Math.sin(t),c),Math.asin(d*Math.cos(t)),Math.atan2(Math.sin(t),c*Math.cos(t))]
 }
 return p.angle
}
const api={pose,solve,D,L,rail,slope,rows,base,make,transform,orient,size:p=>p.size}
if(typeof module!=='undefined')module.exports=api;else root.Strata=api
})(this)
