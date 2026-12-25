// Keystone 1, inches, X forward. All installed poses use the same slide coordinates.
(function(root){
const PI=Math.PI,half=PI/2,gun='#233448',rubber='#141e27',silver='#b4c6d5',ice='#e0eff4',
 gold='#ffbd4c',jade='#0fada8',dark='#09656d',tan='#d68538',white='#cffff2',ink='#111d2a';
const rows=[[-27.7,3.35],[-22.35,7.238],[-17.6,10.69],[-12.7,14.25]]
const base=()=>({x:8,z:11,gap:5.4,lift:0,hook:37.92,deploy:0,spin:0,dx:0,angle:0});
function make(){
 const parts=[];let group='Chassis',joint='base';
 function box(label,x,y,z,l,w,h,color,angle=[0,0,0]){
  const p={id:'K'+String(parts.length+1).padStart(4,'0'),group,joint,label,type:'box',pos:[x,y,z],size:[l,w,h],angle,color}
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
 group='Portal'
 for(const s of sides){
  const y=12.53*s
  box('Foot',-2.4,y,5.07,6.8,3.19,.6,dark)
  for(const x of [-4.8,.14])for(const v of sides)pin('Anchor',x,y+v*1.12,5.48,.44,.24,silver)
  for(const x of [-4.6,-.2]){
   box('Fixed upright',x,y,19.86,1.24,1.33,29,gun)
   box('Bearing track',x,y-.706*s,19.86,1.14,.085,29,silver)
   box('Edge strip',x,y+.70*s,19.86,.6,.09,28.78,jade)
   for(let i=0;i<11;i++)pin('Rail fixing',x,y+.79*s,6.3+i*2.81,.22,.11,ice,'y')
  }
  for(let i=0;i<8;i++){
   const z=6+i*3.46
   brace('Shear web',-4.61,z+.1,-.22,z+3.39,y+.46*s,.21,.49,jade)
   brace('Shear web',-.22,z+.1,-4.61,z+3.39,y+.46*s,.21,.49,jade)
   box('Mast tie',-2.4,y,z,4.4,1.1,.33,dark)
  }
  brace('Rear stay',-12.8,5,-4.65,30.5,13.52*s,.71,.98,jade)
  brace('Front stay',10.4,5,-.2,30.5,13.55*s,.62,.92,dark)
  for(const z of [7.7,32.85]){
   for(const x of [-2.94,-1.86])pin('Lift idler',x,y,z,1.07,.88,gold,'y')
   hub(-2.4,y+.84*s,z,1.16,silver,'y')
  }
  for(const x of [-3.51,-1.29])box('Lift timing belt',x,y,20.28,.09,.72,25.2,ink)
  pin('Elevator motor',-9.05,10.15*s,5.08,2.25,4.38,ink,'x')
  pin('Reducer',-6.54,10.15*s,5.08,2.41,.66,jade,'x')
  box('Fiducial camera',1.29,s*12.41,15,1.5,1.73,1.67,gun)
  pin('Camera lens',2.1,s*12.41,15,1.05,.34,ink,'x')
  pin('Optical window',2.3,s*12.41,15,.71,.08,'#4399a6','x')
 }
 // The stowed roller occupies the rear plane. Keep the rear portal open.
 box('Portal spine',-12.68,0,35.46,.78,26.72,1.05,jade)
 for(const s of sides)box('Spine tie',-8.65,12.9*s,35.1,9.02,1.02,1.35,jade)
 for(const s of sides){
  joint='mast'
  const y=11.16*s
  for(const x of [-4.6,-.2]){
   box('Elevator slide',x,y,20.22,1.16,1.1,28.39,silver)
   box('Wear strip',x,y-.56*s,20.22,.72,.09,28.25,dark)
   for(const z of [8,12,25,30])hub(x,y+.11*s,z,1.06,gun,'y')
  }
  for(const z of [6.45,33.93])box('Stage tie',-2.4,y,z,4.37,1,.84,jade)
  joint='car'
  box('Crosshead side',-2.39,s*10.43,-1.32,7.18,.28,4.72,dark)
  for(const x of [-4.6,-.2])for(const z of [-3.02,.38]){
   hub(x,10.21*s,z,1.21,ice,'y')
   pin('Cam follower',x,10.57*s,z,.94,.26,rubber,'y')
  }
  box('Extend motor',-8.72,s*10.13,0,3.30,1.2,1.69,gun)
 }
 box('Synchronized torque shaft',-7,0,0,.72,20.8,.72,silver)
 group='Twin reach'
 for(let stage=0;stage<=3;stage++){
  joint='r'+stage
  for(const s of sides){
   const y=(9.63-.91*stage)*s
   box('Box section '+stage,0,y,0,21.2,.79,1.47,[gun,dark,silver,jade][stage])
   for(const z of [-.745,.745])box('Carbon cap',0,y,z,21.2,.8,.066,stage===3?ice:gun)
   for(const x of [-10.05,10.05]){
    box('End block',x,y,0,1.05,.84,1.53,stage%2?dark:jade)
    hub(x,y+s*.41,0,.83,gold,'y')
   }
   for(const z of [-.47,.47])box('Cascade line',0,y-.42*s,z,20.1,.066,.06,gold)
   for(const x of [-10.17,-7.56,7.56,10.17]){
    for(const z of [-.49,.49])pin('Guide bearing',x,y+.39*s,z,.4,.16,silver,'y')
    pin('Slide stud',x,y+.48*s,0,.22,.11,ice,'y')
   }
  }
 }
 joint='tool';group='Scoring rollers'
 box('Tip bridge',-3.58,0,0,1.25,14.51,1.45,dark)
 for(const x of [-4.25,-2.85])pin('Finger guide',x,0,0,.32,14.62,silver,'y')
 pin('Opposed screw',-3.58,0,-.89,.29,14.4,silver,'y')
 pin('Grip servo',-3.58,0,.01,1.15,3.31,gun,'y')
 for(const s of sides){
  joint=s>0?'plus':'minus'
  box('Jaw truck',-1.48,0,-.66,5.97,.73,1.48,jade)
  for(const x of [-1.21,1.21]){
   box('Pendant',x,0,-1.95,.41,.44,1.96,gun)
   box('Reflector',x,.24*s,-1.94,.15,.05,1.92,gold)
  }
  brace('Roller brace',-1.21,-1.18,1.21,-2.78,0,.26,.28,jade)
  box('Roller plate',0,0,-2.81,4.77,.78,.33,silver)
  for(const x of [-1.67,0,1.67]){
   pin('Urethane feed',x,0,-3.85,1.38,1.24,rubber)
   for(const z of [-4.37,-3.33])pin('Grip band',x,0,z,1.4,.2,jade)
   pin('Spindle',x,0,-3.72,.26,1.9,ice)
   pin('Feed pulley',x,0,-2.44,.93,.34,gold)
  }
  for(const t of sides)box('Feeder belt',0,t*.47,-2.43,3.38,.09,.26,ink)
  pin('Roller motor',0,0,-1.33,1.11,1.69,gun)
  box('Beam break',1.56,.38*s,-2.40,.5,.46,.44,gold)
 }
 group='Exit winch'
 for(const s of sides){
  const y=12.39*s
  joint='base'
  box('Hook track',1.54,y,20.56,.99,.96,28.6,dark)
  for(const z of [12,18,25,32])hub(1.55,y+.63*s,z,.78,silver,'y')
  pin('Winch drum',3,y,7.51,2.2,1.9,gun,'y')
  for(let i=-4;i<=4;i++)pin('Rope turn',3,y+i*.16,7.51,2.29,.135,gold,'y')
  hub(3,y+1.07*s,7.51,1.46,ice,'y')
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
 else if(j==='mast')z+=Math.max(0,q.z-29.5)
 else if(j==='hook')z+=q.hook
 else if(j!=='base'){
  z+=h
  if(/^r[0-3]$/.test(j))x+=(q.x-8)*Number(j[1])/3
  else if(j!=='car'){
   x+=q.x
   if(j.endsWith('Guide'))y+=(j==='leftGuide'?1:-1)*(4.23+Math.max(0,q.gap-5.4)*.69)
   else if(j!=='tool')y+=(j==='plus'?1:-1)*(q.gap+.7)
  }
 }
 return [x,y,z+q.lift]
}
function orient(p,q){
 if(p.joint==='skids')return [0,p.angle[1]+(1-q.deploy)*(Math.PI/2+Math.atan2(9.1,9.77)),0]
 if(p.joint==='arm'||p.joint.startsWith('roller')){
  const a=(1-q.deploy)*2.199248+(p.joint==='arm'?0:q.spin)
  return [p.angle[0],p.angle[1]+a,p.angle[2]]
 }
 return p.angle
}
const api={rows,base,make,transform,orient,size:p=>p.size}
if(typeof module!=='undefined')module.exports=api;else root.Strata=api
})(this)
