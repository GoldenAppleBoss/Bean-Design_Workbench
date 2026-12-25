// BEAN Onyx V2 • Team 1833 • inches, X scoring direction, Z up
(function(root){
const PI=Math.PI,half=PI/2,D=PI/180,gun='#21272d',rubber='#13171d',silver='#acbac2',ice='#ecf3f5',
 gold='#b99756',jade='#1988ed',dark='#174e96',ink='#101419',white='#cffff2'
const rows=[[-24.7,3.37],[-18.8,8.6],[-11.35,13.74]]
const pivot=[-11.35,9.22],alpha=Math.atan(.65),slope=1/.65,L=8.4,offset=6.65,drop=3.35
const rail=h=>(h-18.4)*slope
// 21T fixed / 22T output assumption. One arm joint. No independent pitch command.
const ref=9.17*D
function pose(h,a){
 const pitch=-(a-ref)/22
 const sx=rail(h),wx=sx+L*Math.cos(a),wz=h+L*Math.sin(a)
 return {h,a,pitch,sx,wx,wz,x:wx+offset*Math.cos(pitch)-drop*Math.sin(pitch),z:wz-offset*Math.sin(pitch)-drop*Math.cos(pitch)}
}
function solve(x,z){
 let lo=-45*D,hi=91*D
 for(let i=0;i<38;i++){
  const a=(lo+hi)/2,k=pose(18.4,a)
  if(k.x+(z-k.z)*slope>x)lo=a;else hi=a
 }
 const a=(lo+hi)/2,p=pose(18.4+z-pose(18.4,a).z,a)
 if(Math.abs(p.x-x)>.0001)throw Error('Outside transfer envelope '+[x,z])
 return {...p,x,z}
}
const pivotZ=16.35
const home=solve(6.65,11)
const base=()=>({...home,gap:5.4,hook:39.45,gate:0,lean:0,reach:33.8,tilt:25*D,latch:0,lift:0,deploy:0,spin:0,dx:0,angle:home.pitch})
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
  box(n,(x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),w,t,c,[0,-Math.atan2(z2-z1,x2-x1)||0,0])
 }
 function hub(x,y,z,d,c,a='z'){
  pin('Bearing flange',x,y,z,d,.18,c,a)
  pin('Shield',x,y,z,d*.76,.215,gun,a);pin('Hex axle',x,y,z,d*.38,.26,silver,a)
 }
 const sides=[-1,1];
 for(const s of sides){
  box('Side tube',0,12*s,3.42,26,2,2,gun)
  box('End tube',12*s,0,3.42,2,22,2,gun)
  for(const a of [0,1]){
   const xy=(u,v)=>a?[v*s,u]:[u,v*s],yaw=a?half:0
   box('Backer',...xy(0,13.375),4.07,a?26:27.5,.75,5.05,gun,[0,0,yaw])
   box('Bumper',...xy(0,14.99),4.07,a?27.52:32.48,2.5,5.04,'#d72d49',[0,0,yaw])
   for(const z of [1.63,6.5])box('Hem',...xy(0,15.01),z,a?27.52:32.48,2.47,.12,'#b32038',[0,0,yaw])
   for(const u of [-10,-5,5,10]){
    box('Captive latch',...xy(u,12.43),4.82,.99,.79,.67,silver,[0,0,yaw])
    pin('Latch pin',...xy(u,12.43),5.22,.29,.26,gun)
   }
   for(let i=-10;i<=10;i+=2)if(a||i!==0)pin('Frame rivet',...xy(i,12.66),4.47,.22,.1,silver)
  }
 }
 box('Belly pan',0,0,2.57,21.7,12.6,.16,gun)
 group='Dual-drive swerve'
 for(const x of [-9.69,9.69])for(const y of [-9.69,9.69]){
  for(const s of sides){
   box('Fork plate',x,y+s*1.12,2.91,3.9,.18,2.52,gun)
   hub(x,y+s*1.29,2,1.1,silver,'y')
   pin('Wheel rim',x,y+s*.7,2,3.6,.23,jade,'y')
   for(let i=0;i<8;i++){
    const a=i*PI/4
    pin('Rim bolt',x+1.16*Math.cos(a),y+s*.87,2+1.16*Math.sin(a),.19,.15,silver,'y')
   }
  }
  pin('Tread',x,y,2,4,1.34,rubber,'y')
  pin('Through axle',x,y,2,.42,3.01,silver,'y')
  pin('Azimuth bearing',x,y,4.35,5.18,.31,silver)
  pin('Steer hub',x,y,4.64,4.97,.36,gun)
  for(let i=0;i<42;i++){
   const a=2*PI*i/42
   box('Ring tooth',x+2.5*Math.cos(a),y+2.5*Math.sin(a),4.64,.21,.22,.31,gold,[0,0,a])
  }
  box('Pod bridge',x,y,4.96,5.85,5.85,.26,gun)
  for(let i=0;i<3;i++){
   const X=x+(i===2?1.65:-1.18)*Math.sign(x),Y=y+[-1.47,1.47,0][i]
   const dia=i===2?1.92:2.31
   pin(i===2?'Steer motor':'Drive motor',X,Y,6.66,dia,3.05,ink)
   for(const z of [5.31,7.93])pin('Motor bell',X,Y,z,dia+.03,.18,silver)
   pin('Cap',X,Y,8.19,dia*.81,.13,gun)
   for(const t of sides)pin('Cap bolt',X+t*.51,Y,8.26,.17,.08,ice)
  }
 }
 group='Electrical and crawler'
 for(const s of sides){
  box('Service tray',0,5.47*s,3.17,14,2.98,.24,silver)
  box(s>0?'Controller':'Distribution',0,5.47*s,4.23,9.1,2.83,1.7,ink)
  for(let i=0;i<12;i++){
   box('Breaker',-3.9+.7*i,5.93*s,5.21,.4,.82,.33,i%2?jade:gold)
   pin('Terminal',-3.9+.7*i,4.9*s,5.24,.22,.26,silver)
  }
  box('Battery strap',3.8*s,0,9.18,.47,6.75,.13,dark)
  for(const x of [-4.35,4.35]){
   pin('Crawler drive',x,8.56*s,2.07,2.94,1.05,gun,'y')
   hub(x,9.12*s,2.07,1.41,silver,'y')
  }
  for(const z of [.56,3.58])box('Crawler run',0,8.56*s,z,8.71,1.12,.16,rubber)
  for(let j=-7;j<8;j++)box('Crawler lug',j*.59,8.56*s,.42,.24,1.13,.16,gun)
 }
 box('Battery',0,0,5.87,10.63,6.72,6.38,ink)
 pin('Track motor',-1.4,-8.62,5.13,2.05,3.13,gun,'x')
 group='Onyx side plates'
 for(const s of sides){
  // One cut sheet per side. Outline runs from the short rear foot to the front post.
  const cover=box('Wedge panel',-.775,s*12.91,11.61,22.45,.095,12.08,ink)
  cover.outline=[[-12,5.57],[10.45,5.57],[10.45,17.65],[6.85,17.65],[-11.3,6.9]].map(([x,z])=>[x+.775,z-11.61])
  brace('Upper seam',-11.5,6.9,6.85,17.65,12.9*s,.07,.21,gun)
  for(let i=0;i<10;i++){
   pin('Panel button',-10.89+i*1.93,12.92*s,6.86+i*1.141,.21,.13,silver,'y')
   pin('Panel button',-10.89+i*2.23,12.92*s,6.09,.21,.13,silver,'y')
  }
 }
 group='Continuous elevator'
 for(const s of sides){
  joint='base'
  const y=11.73*s
  brace('Forward brace',9.6,7.15,9.6,19.24,y,1.06,1.12,gun)
  brace('Aft stay',-8.96,6.1,-1.45,10.76,y,1,.68,gun)
  brace('Forward stay',.45,11.94,9.4,17.5,y,1,.68,gun)
  pin('Hoist motor',-10.61,3.7*s,6.5,2.29,3.63,ink,'y')
  pin('Inline 5.6 to 1',-10.61,5.85*s,6.5,2.42,.67,silver,'y')
  for(let i=0;i<3;i++){
   joint=['base','mid','inner'][i]
   const yy=(11.25-1.08*i)*s
   function line(n,x1,x2,z,y,w,t,c){brace(n,x1,13.56+.65*x1+z,x2,13.56+.65*x2+z,y,w,t,c)}
   line('Box guide',-10.8,10.77,0,yy,.94,1.77,i===1?gun:ink)
   for(const t of sides){
    line('Guide flange',-10.65,10.64,t*.99,yy,.99,.099,i===2?jade:gun)
    line('18 mm timing belt',-10.58,10.58,t*1.34,yy,.71,.1,rubber)
    for(let j=0;j<22;j++)pin('Index window',-10+j*.95,yy+s*.477,13.56+.65*(-10+j*.95)+t*.54,.18,.06,i===2?dark:'#39414a','y')
   }
   for(const e of sides){
    const x=e*10.55,z=13.56+.65*x
    pin('36T redirect',x,yy,z,2.26,.73,gun,'y')
    for(const t of sides){
     pin('Redirect flange',x,yy+.397*t,z,2.39,.074,ink,'y')
     pin('0.75 follower',x-e*1.7,yy,z-e*1.105+t*1.42,.75,.86,silver,'y')
     pin('Shoulder stud',x-e*1.7,yy,z-e*1.105+t*1.42,.28,1.06,gun,'y')
    }
    hub(x,yy+.43*s,z,1.04,silver,'y')
   }
   if(i<2){
    pin('Return spring drum',-5,yy,11.95,1.41,.7,silver,'y')
    line('Constant force strip',-5,8,1.69,yy,.53,.034,silver)
   }
  }
  joint='car'
  const v=8.41*s
  brace('Carrier',-1.29,-5.69,2.77,-3.04,v,.47,2.14,gun)
  for(const x of [-1.22,2.6])for(const t of sides)hub(x,v,-4.84+.65*x+t*.92,.8,silver,'y')
  for(const x of [-1.21,2.58])brace('Pivot gusset',x,-4.84+.65*x,0,0,v,.37,.92,gun)
  pin('Fixed 21T sprocket',0,7.92*s,0,1.67,.24,gold,'y')
  hub(0,8.57*s,0,1.84,silver,'y')
  if(s===1)pin('Arm motor',-.52,6.52,-2.3,2.18,3.34,ink,'y')
 }
 joint='base'
 box('Low drive tube',-10.6,0,6.53,2,13.6,2,gun)
 pin('Hoist through shaft',-10.58,0,6.69,.59,23.57,silver,'y')
 group='Unequal-sprocket V4B'
 joint='link'
 for(const s of sides){
  const v=s*7.46
  box('Arm spar',L/2,v,0,L,.53,1.91,gun)
  for(const t of sides){
   box('Flange',L/2,v,t*.91,L,.58,.13,ink)
   brace('Chain run',0,t*.84,L,t*.876,7.93*s,.23,.105,rubber)
   for(let j=0;j<17;j++)pin('Chain pin',.3+j*.485,7.93*s,t*(.84+.002*j),.091,.28,silver,'y')
  }
  for(let i=0;i<5;i++){
   const x=1.82+i*1.21
   pin('Lightening pocket',x,v,0,.96,.55,ink,'y')
   for(const z of [-.7,.7])pin('Spar insert',x,v,z,.18,.605,silver,'y')
  }
  for(const x of [0,L]){
   pin('Pivot boss',x,v,0,2.23,.62,gun,'y')
   hub(x,v-.37*s,0,1.38,silver,'y')
  }
  pin('Output 22T',L,7.94*s,0,1.75,.25,gold,'y')
 }
 joint='head';group='Backlash disc tool'
 pin('Linked output axle',0,0,0,.81,15.77,silver,'y')
 box('Back plate',.16,0,-.35,.63,12.27,1.08,gun)
 pin('Equalizer shaft',.39,0,-.41,.45,11.21,silver,'y')
 pin('Transfer roller',.54,0,-1.48,1.65,8.6,gun,'y')
 for(let i=-4;i<=4;i++)pin('Foam band',.54,i*.92,-1.48,1.78,.76,rubber,'y')
 for(const s of sides){
  joint='head'
  box('Jaw pivot block',0,s*5.32,-1.44,1.13,1.14,2.07,gun)
  pin('Jaw input',0,s*5.32,-1.26,1.13,2.97,ink)
  pin('Sector pulley',0,s*5.32,.32,1.49,.28,gold)
  joint=s>0?'plus':'minus'
  // Swing the wheels outward about vertical pins, leaving the entire bore open.
  for(const z of [.17,-2.14]){
   brace('Clear jaw cheek',0,z,6.65,z-1.12,0,.53,.29,silver)
   brace('Outer jaw flange',0,z,6.65,z-1.12,.42*s,.16,.29,gun)
  }
  for(let i=0;i<4;i++)brace('Polycarbonate web',.27+i*1.52,-.05-i*.26,1.62+i*1.52,-2.4-i*.26,0,.2,.23,gun)
  for(const x of [0,6.65]){
   pin('Bearing post',x,0,-1.14-x*.17,.61,2.62,silver)
   pin('HTD pulley',x,0,-1.09,1.34,.41,gold)
   pin('Cap bolt',x,0,.44-x*.17,.34,.21,silver)
  }
  for(const f of sides)box('Jaw belt',3.33,f*.67,-1.09,6.65,.11,.35,rubber)
  pin('Splined sleeve',6.65,0,.04,.79,4.46,gun)
  pin('Return collar',6.65,0,2.14,.89,.24,jade)
  for(let stage=1;stage<=4;stage++){
   joint='slide'+(s>0?'+':'-')+stage
   pin('Splined stage '+stage,6.65,0,stage===4?-1.17:-.12,.77-stage*.11,stage===4?6.76:4.68,silver)
   pin('Retaining ring',6.65,0,1.97,.86-stage*.11,.11,gun)
  }
  for(const z of [-3.86,-2.85]){
   pin('Flex wheel',6.65,0,z,2.05,.71,'#dde1dc')
   pin('Tread',6.65,0,z,2.12,.48,'#a6b6a2')
   pin('Hub',6.65,0,z-.37,1.17,.08,gun)
  }
  pin('Axle nut',6.65,0,-4.27,.53,.22,silver)
 }
 group='Cave Exit'
 joint='base'
 // One low motor drives both cable drums. Positive traction is downward on
 // each moving tube. A normally engaged brake holds without motor current.
 pin('Brushless winch motor',3.70,5.12,6.75,2.22,2.96,ink,'y')
 pin('12 to 1 planetary',3.70,7.07,6.75,2.02,.94,silver,'y')
 pin('Drive stub',3.70,7.86,6.75,.45,.64,gun,'y')
 pin('Spring applied shaft brake',5.70,-7.9,6.75,2.36,1.1,gun,'y')
 for(const y of [-8.38,-7.42])pin('Brake cap',5.70,y,6.75,2.39,.1,gold,'y')
 for(const y of [-8.56,7.65,8.34]){
  box('Winch bearing plate',5.70,y,5.99,1.76,.14,3.14,gun)
  pin('Through bearing',5.70,y,6.75,.97,.18,silver,'y')
  for(const x of [5.08,6.32])pin('Plate bolt',x,y,4.78,.21,.22,silver,'y')
 }
 joint='drum'
 pin('Common hex shaft',5.7,0,6.75,.5,25.71,silver,'y')
 for(const n of [12,36]){
  joint=n===12?'pinion':'drum'
  const x=n===12?3.7:5.7,r=n/24
  pin(n+'T reduction gear',x,8,6.75,2*r-.14,.32,gun,'y')
  for(let k=0;k<n;k++){
   const a=(k+(n===12?.5:0))*2*PI/n
   box('Gear tooth',x+r*Math.cos(a),8,6.75+r*Math.sin(a),.152,.3,.113,silver,[0,-a||0,0])
  }
 }
 for(const s of sides){
  const y=s*12.35
  joint='drum'
  pin('Grooved spool',5.7,y,6.75,1.4,.68,gun,'y')
  for(const t of sides)pin('Spool cheek',5.7,y+.35*t,6.75,1.86,.08,dark,'y')
  for(let k=-2;k<=2;k++)pin('Cable wrap',5.7,y+.114*k,6.75,1.54,.092,gold,'y')
  box('Shaft index',6.15,y+.404*s,6.75,.53,.035,.11,ice)
  joint='base'
  pin('Line to turning block',2.925,y,7.5,.095,5.55,gold,'x')
  pin('Foot sheave',.15,y,8.15,1.20,.32,silver,'y')
  for(const t of sides)pin('Sheave flange',.15,y+.186*t,8.15,1.45,.051,gun,'y')
  pin('Sheave shoulder screw',.15,y,8.15,.28,.97,ice,'y')
  for(let k=0;k<10;k++){
   const a=PI*k/20,b=a+PI/20
   brace('Sheave wrap',.15-.65*Math.sin(a),8.15-.65*Math.cos(a),.15-.65*Math.sin(b),8.15-.65*Math.cos(b),y,.095,.095,gold)
  }
  pin('Line to pivot',-.5,y,12.25,.095,8.20,gold)
  box('Guide shoe',-.5,y,4.84,3.38,.97,.84,gun)
  for(const t of sides){
   pin('Frame bolt',-.5+t*1.38,y,5.35,.28,.18,silver)
   box('Pivot tower',-.5,y+t*.414,10.805,1.8,.072,11.09,gun)
   for(const [a,b] of [[5.26,7.18],[7.82,15.9]])
    box('Tower return',-.5+t*.86,y,(a+b)/2,.08,.756,b-a,dark)
   for(const z of [5.82,9.15,12.64,15.54])
    pin('Flush rivet',-.5+t*.73,y+s*.46,z,.146,.075,silver,'y')
  }
  // The inner and outer arms rotate independently on a shared trunnion.
  pin('Trunnion',-.5,11.84*s,pivotZ,.55,2.09,silver,'y')
  pin('Pivot bearing',-.5,11.85*s,pivotZ,1.45,.16,dark,'y')
  box('Transfer winch saddle',-3.36,12.23*s,14.67,4.15,.65,.36,jade)
  pin('Transfer gearmotor',-5.57,11.84*s,13.18,1.32,3.47,gun)
  pin('Holding brake',-5.57,11.84*s,15.19,1.32,.49,silver)
  pin('Right angle output',-5.57,11.78*s,16.12,1.46,.68,gun,'y')
  pin('Transfer spool',-5.57,11.18*s,16.12,1.23,.48,gold,'y')
  brace('Cord to fairlead',-5.57,16.74,-.5,16.95,11.18*s,.085,.085,ice)
  // Geared indexing sets each unloaded pair's approach angle. Let the
  // joints follow the cable geometry when carrying weight.
  for(const high of [false,true]){
   const y=high?11.21*s:12.35*s
   pin('Pivot drive',-.5,y,15.04,.97,.72,ink,'y')
   pin('Index pinion',-.5,y+.32*s,15.04,.7,.16,gold,'y')
   pin('Concentric sector',-.5,y+.32*s,pivotZ,1.92,.13,dark,'y')
   for(let t=-4;t<=4;t++){
    const a=t*.19
    box('Sector tooth',-.5+Math.sin(a)*.979,y+.32*s,pivotZ-Math.cos(a)*.979,.088,.124,.094,silver,[0,-a||0,0])
   }
  }
  for(const high of [false,true]){
   const y=high?11.21*s:12.35*s,start=parts.length,n=high?3:2
   const trim=high?'#13bca9':jade
   joint='reach'
   pin('Direction sheave',-.5,y,pivotZ,1.2,.68,gun,'y')
   pin('Spring cassette',-.5,y+s*.365,pivotZ,1.09,.09,silver,'y')
   pin('Pivot encoder',-.5,y+s*.44,pivotZ,.51,.06,trim,'y')
   for(let i=0;i<=n;i++){
    const a=parts.length,w=.86-.145*i,l=1.7-.325*i,bottom=pivotZ+.48+i*.28,top=(high?27.85:33.5)+i*1.3/n
    for(const side of sides){
     box('Telescope web',-.5,y+side*(w-.052)/2,(bottom+top)/2,l,.052,top-bottom,i===0?gun:i===n?silver:dark)
     box('Telescope flange',-.5+side*(l-.064)/2,y,(bottom+top)/2,.064,w-.104,top-bottom,i===0?trim:gun)
     box('Wear pad',-.5,y+side*(w+.045)/2,top-.28,l,.045,.45,trim)
    }
    for(let v=a;v<parts.length;v++)parts[v].ratio=i/n
   }
   joint='tendon'
   pin('Tension line',-.5,y,(pivotZ+34.8)/2,.09,34.8-pivotZ,gold)
   joint='hook'
  box('Fork bridge',-.5,y,35,3.44,.66,.4,dark)
  for(const t of sides){
   const X=-.5+1.41*t
   joint='hook'
   for(const v of sides){
    const yy=y+v*.252
    box('Fork cheek',-.5+1.54*t,yy,37.875,.45,.143,5.35,trim)
    brace('Flared lead',-.5+t*1.54,40.50,-.5+t*2.24,41.76,yy,.143,.37,trim)
    brace('Heel gusset',-.5+t*.45,35.15,-.5+t*1.55,36.55,yy,.143,.37,dark)
   }
   for(const z of [35.48,36.56,40.37])pin('Fork spacer',-.5+t*1.55,y,z,.24,.68,silver,'y')
   pin('Latch axle',X,y,39.64,.225,.85,ice,'y')
   pin('Load stop',X+t*.42,y,39.325,.25,.75,gold,'y')
   box('Capture switch',X+t*.39,y,38.83,.32,.34,.51,ink)
   pin('Return spring',X,y+s*.36,39.64,.39,.073,gold,'y')
   joint=t>0?'dogR':'dogL'
   box('Retention dog',X-t*.45,y,39.64,1.84,.337,.38,gold)
  }
   for(let v=start;v<parts.length;v++)parts[v].high=high
  }
 }
 group='Onyx rear intake'
 joint='base'
 for(const s of sides){
  const y=12.22*s
  hub(-11.35,12.59*s,9.22,1.54,silver,'y')
  box('Mount',-11.35,y,7.29,.87,.37,4.98,gun)
  pin('Deploy pulley',-11.35,y,9.22,1.71,.39,jade,'y')
  pin('Roller motor',-8.65,5.26*s,5.11,1.92,2.34,ink,'y')
  for(const z of [-.46,.46])brace('Timing belt',-8.65,5.11+z,-11.35,9.22+z,11.9*s,.23,.079,gun)
  // Each pair of side plates shares its hinge with the timing pulley.
  // Spring return at the elbow keeps the front shaft pressed to the rim.
  for(const i of [1,0]){
   const [ax,az]=i?pivot:rows[1],[bx,bz]=rows[i]
   joint=i?'arm':'elbow'
   for(const dy of [-.18,.18]){
    brace('Spring link',ax,az,bx,bz,(12.32+dy)*s,.115,.91,gun)
    for(const [x,z] of [[ax,az],[bx,bz]])pin('Bearing boss',x,s*(12.32+dy),z,1.31,.135,jade,'y')
   }
   for(const t of [-1,1]){
    const a=Math.atan2(bz-az,bx-ax),x=.565*t*Math.sin(a),z=-.565*t*Math.cos(a)
    brace('Roller belt',ax+x,az+z,bx+x,bz+z,12.01*s,.25,.075,rubber)
   }
   pin('Spring barrel',ax,12.73*s,az,1.13,.24,gold,'y')
   pin('Travel stop',ax+(bx-ax)*.24,12.65*s,az+(bz-az)*.24,.31,.21,silver,'y')
  }
  joint='skids'
  brace('Lower tray rail',-12.73,9.2,-16.28,6.71,11.97*s,.17,.42,gun)
  brace('Lip rail',-16.28,6.71,-22.5,.23,11.97*s,.17,.41,gun)
  pin('Tray hinge',-12.73,12.16*s,9.2,.49,.84,jade,'y')
  joint='base'
 }
 for(let i=0;i<3;i++){
  const [x,z]=rows[i],r=i===0?1.55:i===1?1.22:1.37
  joint='roller'+i
  pin('Hex tube',x,0,z,.45,25.3,silver,'y')
  for(const s of sides){
   hub(x,12.65*s,z,.91,silver,'y')
   pin('Pulley',x,12.01*s,z,1.13,.39,gun,'y')
  }
  for(let j=-5;j<=5;j++){
   const y=j*2.12
   pin('Grippy wheel',x,y,z,2*r,1.09,i===0?'#425641':rubber,'y')
   pin('Tread',x,y,z,2*r+.03,.86,i===0?'#8fae4d':'#282e32','y')
   pin('Grip insert',x,y,z,.91,1.14,gun,'y')
   for(let t=0;t<7;t++){
    const a=2*PI*t/7
    pin('Compliance cell',x+r*.66*Math.cos(a),y,z+r*.66*Math.sin(a),r*.38,1.108,ink,'y')
    box('Tread bar',x+r*Math.cos(a),y,z+r*Math.sin(a),.074,.92,.114,i===0?'#bed968':silver,[0,-a||0,0])
   }
  }
 }
 joint='skids'
 for(const [x,z] of [[-16.28,6.64],[-12.73,9.16],[-21.85,.67]])pin('Tray cross tube',x,0,z,.27,24.05,silver,'y')
 for(const s of sides)for(let i=0;i<6;i++){
  const y=s*(1.06+2.12*i)
  brace('Spring lip',-22.5,.1,-16.28,6.71,y,.39,.095,gun)
  brace('Ramp',-16.28,6.71,-12.73,9.2,y,.39,.095,silver)
 }
 joint='base';group='Through-mast transfer'
 for(const s of sides)brace('Transfer bridge',-12.73,9.2,-11.54,9.96,3.87*s,1.4,.07,silver)
 for(const s of sides){
  const y=3.87*s
  for(const x of [-11.54,7.2]){
   pin('Roller',x,y,9.45,1,1.59,gun,'y')
   hub(x,y+s*.9,9.45,.73,gold,'y')
  }
  for(const z of [9.95,8.95])box('Index belt',-2.17,y,z,18.74,1.45,.1,rubber)
  joint='cleat'
  for(let i=0;i<25;i++)box('Cleat',-11.33+i*.71,y,10,.08,1.45,.049,dark)
  joint='base'
  box('Centering guide',-7.66,7.82*s,10.87,10.69,.21,1.29,gun,[0,0,-s*.373])
  box('Throat fence',-.96,5.74*s,10.89,3.8,.15,1.24,gun)
  for(const x of [-2.26,.56])box('Index eye',x,5.95*s,10.84,.39,.33,.5,gold)
 }
 return parts
}
const fold=Math.atan2(13.35,-5.85)
function rot(x,z,a){return [x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]}
const jaw=(s,q)=>s*Math.asin((q.gap+1.06-5.32)/6.65)
function transform(p,q){
 let [x,y,z]=p.pos
 const j=p.joint
 if(j==='mid'||j==='inner'){
  // Continuous reeving. Carriage takes up travel first, then the two nested tubes.
  const run=Math.max(0,(q.sx-home.sx)/Math.cos(alpha)-18.45)
  const shift=j==='inner'?run:Math.max(0,run-19.1)
  x+=shift*Math.cos(alpha);z+=shift*Math.sin(alpha)
 }else if(j==='car'||j==='link'){
  if(j==='link')[x,z]=rot(x,z,-q.a)
  x+=q.sx;z+=q.h
 }else if(['head','plus','minus'].includes(j)||j.startsWith('slide')){
  if(j!=='head'){
   if(j.startsWith('slide'))z-=(q.drop||0)*(+j[6])/4
   const s=j==='plus'||j.startsWith('slide+')?1:-1
   ;[x,y]=rot(x,y,-jaw(s,q));y+=5.32*s;x+=.1
  }
  ;[x,z]=rot(x,z,q.pitch);x+=q.wx;z+=q.wz
 }else if(p.high!=null){
  if(j.startsWith('dog')){
   const sign=j==='dogR'?1:-1,X=-.5+sign*1.41
   ;[x,z]=rot(x-X,z-39.64,-sign*(p.high?q.latch:q.gate));x+=X;z+=39.64
  }
  z+=j==='reach'?(p.high?q.reach-33.8:q.hook-39.45)*(p.ratio||0):((p.high?q.reach:q.hook)-39.45)*(j==='tendon'?.5:1)
  ;[x,z]=rot(x+.5,z-pivotZ,p.high?q.tilt:q.lean)
  x-=.5;z+=pivotZ
 }
 else if(j==='drum'||j==='pinion'){
  const X=j==='drum'?5.7:3.7
  ;[x,z]=rot(x-X,z-6.75,(q.hook-39.45)*(j==='drum'?-1:3)/.75)
  x+=X;z+=6.75
 }
 else if(j==='cleat')x+=(q.belt||0)%.71
 else if(j==='skids'){
  ;[x,z]=rot(x+12.73,z-9.2,(1-q.deploy)*(half+Math.atan2(9.1,9.77)))
  x-=12.73;z+=9.2
 }else if(j==='arm'||j==='elbow'||j.startsWith('roller')){
  const tip=j==='roller0'||j==='elbow'
  if(j.startsWith('roller')){
   const [rx,rz]=rows[+j[6]]
   ;[x,z]=rot(x-rx,z-rz,q.spin)
   x+=rx;z+=rz
  }
  if(tip){
   const [X,Z]=rows[1]
   ;[x,z]=rot(x-X,z-Z,q.elbow||0);x+=X;z+=Z
  }
  if(j!=='roller2'){
   ;[x,z]=rot(x-pivot[0],z-pivot[1],(1-q.deploy)*fold+(q.shoulder||0))
   x+=pivot[0];z+=pivot[1]
  }
 }
 return [x,y,z+q.lift]
}
function orient(p,q){
 const j=p.joint,[a,b,c]=p.angle
 if(p.high!=null)return [a,b+(p.high?q.tilt:q.lean)+(j==='dogR'?-1:j==='dogL'?1:0)*(p.high?q.latch:q.gate),c]
 if(j==='drum'||j==='pinion')return [a,b+(q.hook-39.45)*(j==='drum'?-1:3)/.75,c]
 if(j==='link')return [a,b-q.a,c]
 if(j==='head')return [a,b+q.pitch,c]
 if(j==='plus'||j==='minus'||j.startsWith('slide')){
  const g=jaw(j==='plus'||j.startsWith('slide+')?1:-1,q),s=Math.sin(q.pitch),t=Math.cos(q.pitch),m=Math.sin(b),n=Math.cos(b)
  return [Math.atan2(s*Math.sin(g),t*n-s*Math.cos(g)*m),Math.asin(t*m+s*n*Math.cos(g)),Math.atan2(Math.sin(g)*n,t*Math.cos(g)*n-s*m)]
 }
 if(j==='skids')return [a,b+(1-q.deploy)*(half+Math.atan2(9.1,9.77)),c]
 if(j==='arm'||j==='elbow'||j.startsWith('roller'))return [a,b+(j==='roller2'?0:(1-q.deploy)*fold+(q.shoulder||0))+((j==='elbow'||j==='roller0')?(q.elbow||0):0)+(j.startsWith('roller')?q.spin:0),c]
 return p.angle
}
// Lettering follows the dark wedge and the outboard corner of the bumper.
// These are flat display graphics and are omitted from the STEP.
function decorate(T,root,color='#1645a1'){
 const make=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.12,depthWrite:false})
 }
 const number=make(512,160,c=>{
  c.fillStyle='white';c.font='italic 900 150px Arial';c.textAlign='center';c.fillText('1833',253,136)
 })
 const badge=sign=>make(1024,544,c=>{
  c.fillStyle='#edf3fa';c.textAlign='center'
  const x=sign>0?264:760
  c.fillStyle='#168eff';c.fillRect(x-135,130,270,12)
  c.font='italic 900 93px Arial';c.fillStyle='#ffffff';c.fillText('BEAN',x,232)
  c.font='bold 38px Arial';c.fillStyle='#9fcaff';c.fillText('TEAM 1833',x,290)
  c.font='italic 900 75px Arial';c.fillStyle='#ffffff';c.fillText('ONYX V2',sign>0?442:582,415)
  c.fillStyle='#168eff';c.fillRect(sign>0?132:336,458,556,12)
 })
 for(const s of [-1,1]){
  const face=new T.Mesh(new T.PlaneGeometry(22.45,12.08),badge(s))
  face.rotation.set(half,0,s<0?0:PI,'ZYX');face.position.set(-.775,12.98*s,11.61)

  root.add(face)
 }
 for(let i=0;i<4;i++){
  const a=i*half
  const m=new T.Mesh(new T.PlaneGeometry(11.2,3.91),number)
  m.rotation.set(half,0,a,'ZYX');m.position.set(16.27*Math.sin(a)+6*Math.cos(a),-16.27*Math.cos(a)+6*Math.sin(a),4.1)
  root.add(m)
 }
}
function wedge(T,p){
 const s=new T.Shape()
 p.outline.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath()
 return new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:p.size[1]}).translate(0,0,-p.size[1]/2).rotateX(half)
}
const api={pivotZ,decorate,wedge,pose,solve,D,L,rail,slope,rows,base,make,transform,orient,size:(p,q)=>p.joint==='tendon'?[p.size[0],p.size[1],p.size[2]+((p.high?q?.reach:q?.hook)??39.45)-39.45]:p.size}
if(typeof module!=='undefined')module.exports=api;else root.Strata=api
})(this)
