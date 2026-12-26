// BEAN Onyx v25 • Team 1833 • inches, X scoring direction, Z up
(function(root){
const PI=Math.PI,half=PI/2,D=PI/180,gun='#21272d',rubber='#13171d',silver='#acbac2',ice='#ecf3f5',
 gold='#b99756',jade='#1988ed',dark='#174e96',ink='#101419',white='#cffff2'
const rows=[[-24.7,3.37],[-18.8,8.6],[-11.35,13.74]]
const pivot=[-11.35,9.22],alpha=Math.atan(.65),slope=1/.65,L=8.4,offset=6.65,drop=3.35
const rail=h=>(h-21.080082929262407)*slope
// 21T fixed / 22T output assumption. One arm joint. No independent pitch command.
const ref=-0.16021326679624617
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
const base=()=>({...home,gap:5.9,hook:40.35,lean:0,reach:33.05,tilt:0,lift:0,deploy:0,spin:0,dx:0,angle:home.pitch})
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
   for(let i=-10;i<=10;i+=2)if(a||i!==0)pin('Frame rivet',...xy(i===-2&&!a?-2.62:i,12.66),4.47,.22,.1,silver)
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
  brace('Aft stay',-8.96,6.75,-1.45,10.76,11.34*s,1,.68,gun)
  brace('Forward stay',.45,11.94,9.4,17.5,11.34*s,1,.68,gun)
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
 // Each pair has its own common drum shaft and two opposite-wound lines
 // per side. Cable runs are centerline envelopes, not a rigging drawing.
 for(const high of [false,true]){
  const dir=high?-1:1,x=high?-5.7:5.7,c=high?'#13bca9':jade
  joint='base'
  pin('Winch motor',x-2*dir,5.12*dir,6.75,2.22,2.96,ink,'y')
  pin('Winch gearbox',x-2*dir,7.07*dir,6.75,2.02,.94,silver,'y')
  pin('Drive stub',x-2*dir,7.86*dir,6.75,.45,.64,gun,'y')
  pin('Normally engaged brake',x,-(high?6.91:7.9)*dir,6.75,2.36,1.1,gun,'y')
  for(const y of [-8.38,-7.42])pin('Brake cap',x,(y+(high?.99:0))*dir,6.75,2.39,.1,c,'y')
  for(const y of [-8.56,7.65,8.34]){
   box('Winch bearing plate',x,y*dir,5.99,1.76,.14,3.14,gun)
   pin('Through bearing',x,y*dir,6.75,.97,.18,silver,'y')
   for(const a of [-.62,.62])pin('Plate bolt',x+a,y*dir,4.78,.21,.22,silver,'y')
  }
  joint=high?'drumB':'drumA'
  pin('Common hex shaft',x,0,6.75,.5,high?23.55:25.71,silver,'y')
  for(const n of [12,36]){
   joint=(n===12?'pinion':'drum')+(high?'B':'A')
   const X=x-(n===12?2*dir:0),r=n/24
   pin(n+'T gear',X,8*dir,6.75,2*r-.14,.32,gun,'y')
   for(let k=0;k<n;k++){
    const a=(k+(n===12?.5:0))*2*PI/n
    box('Gear tooth',X+r*Math.cos(a),8*dir,6.75+r*Math.sin(a),.152,.3,.113,silver,[0,-a||0,0])
   }
  }
  for(const side of sides){
   const y=side*(high?11.21:12.35)
   joint=high?'drumB':'drumA'
   for(const a of [-.42,0,.42])pin('Drum cheek',x,y+side*a,6.75,1.32,.05,gun,'y')
   for(const a of sides){
    const v=y+a*.21*side
    pin(a>0?'Return drum':'Extension drum',x,v,6.75,.91,.365,c,'y')
    for(let k=-1;k<=1;k++)pin('Line wrap',x,v+.105*k,6.75,1.08,.092,a>0?gold:ice,'y')
   }
   box('Shaft index',x,y+.46*side,7.16,.28,.044,.13,ice)
   joint='base'
   for(const a of sides){
    const v=y+a*.21*side,Z=6.75+.50*a,xx=-.5+dir*(.65+a*.12)
    pin('Feed to fairlead',(x+xx)/2,v,Z,.075,Math.abs(x-xx),a>0?gold:ice,'x')
    pin('Turning sheave',xx,v,Z+.65,1.23,.16,silver,'y')
    pin('Load pin',xx,v,Z+.65,.27,.31,ink,'y')
    const X=xx-dir*.65,tone=a>0?gold:ice
    if(!high)pin('Cable to pivot',X,v,(Z+.65+pivotZ)/2,.075,pivotZ-Z-.65,tone)
    else{
     // Bypass the diagonal mast on its outboard face.
     const out=(11.97+(a+1)*.15)*side
     pin('Lower lead',X,v,(Z+.65+9.85)/2,.075,9.85-Z-.65,tone)
     pin('Lower idler',X,v,9.85,.49,.26,silver,'x')
     pin('Mast bypass',X,(v+out)/2,9.85,.075,Math.abs(v-out),tone,'y')
     pin('Outer idler',X,out,9.85,.48,.26,silver,'x')
     pin('Outer lead',X,out,13.1,.075,6.5,tone)
     pin('Pivot entry',X,(v+out)/2,pivotZ,.075,Math.abs(v-out),tone,'y')
    }
   }
  }
 }
 for(const s of sides){
  const y=s*12.35
  joint='base'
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
  for(const high of [false,true]){
   const y=high?11.21*s:12.35*s,n=high?3:2
   const trim=high?'#13bca9':jade,seat=high?33.05:40.35
   const dir=high?-1:1,plane=y+dir*.38*s
   joint='base'
   pin('Pivot bearing cap',-.5,plane,pivotZ,1.48,.13,silver,'y')
   pin('Absolute encoder',-.5,plane+.095*dir*s,pivotZ,.52,.055,trim,'y')
   pin('Pivot gearbox',-1.85,y,15.42,1.18,.61,gun,'y')
   pin('Drive pinion',-1.85,plane,15.42,.88,.14,gold,'y')
   const start=parts.length
   joint='reach'
   pin('Driven sector',-.5,plane,pivotZ,2.26,.12,dark,'y')
   for(let k=-9;k<=9;k++){
    const a=k*PI/20-.968
    box('Sector tooth',-.5+Math.sin(a)*1.193,plane,pivotZ-Math.cos(a)*1.193,.089,.124,.14,silver,[0,-a||0,0])
   }
   pin('Cable fairlead',-.5,y,pivotZ,1.2,.63,gun,'y')
   for(let i=0;i<=n;i++){
    const a=parts.length,w=.86-.145*i,l=1.7-.325*i
    const bottom=pivotZ+.48+i*(high?.28:1.105),top=seat-4-(1-i/n)*(high?1.2:2.45)
    for(const side of sides){
     box('Telescope web',-.5,y+side*(w-.052)/2,(bottom+top)/2,l,.052,top-bottom,i===0?gun:i===n?silver:dark)
     box('Telescope flange',-.5+side*(l-.064)/2,y,(bottom+top)/2,.064,w-.104,top-bottom,i===0?trim:gun)
     box('Wear pad',-.5,y+side*(w+.045)/2,top-.28,l,.045,.45,trim)
    }
    if(i<n){
     pin('Cascade sheave',-.5,y,top-.39,.68,.15,silver,'y')
     pin('Sheave pin',-.5,y,top-.39,.18,w+.06,gold,'y')
    }
    for(let v=a;v<parts.length;v++)parts[v].ratio=i/n
   }
   // Linear segments shorten or lengthen between adjacent moving stages.
   joint='tendon'
   for(let i=0;i<n;i++){
    const top=seat-4-(1-i/n)*(high?1.2:2.45)-.39,bottom=pivotZ+.48+(i+1)*(high?.28:1.105)
    const add=(x,z1,z2,r1,r2,name,c)=>{
     const line=pin(name,x,y+(i-(n-1)/2)*.12,(z1+z2)/2,.071,z2-z1,c)
     line.ratio=(r1+r2)/2;line.stretch=r2-r1
    }
    add(-.84,pivotZ+.13,top,0,i/n,'Pull up',ice)
    add(-.16,bottom,top,(i+1)/n,i/n,'Lift return',ice)
    add(-.5,pivotZ+.06,bottom,0,(i+1)/n,'Haul down',gold)
   }
   joint='hook'
   // Twin rigid plates per head. Local bar center is the seat datum.
   // The opening faces +X. No animated keeper or passive gate.
   box('Hook foot',-.975,y,seat-3.65,2.65,.74,.7,gun)
   for(const side of sides){
    const Y=y+side*.263
    // The load faces are tangent to a 2.40 x 0.50 semi-ellipse.
    // Paired inner/outer stations also partition the concave STEP end caps.
    function crown(label,v,thickness,inner,outer,mat){
     const p=box(label,-.5,v,seat+.875,2*outer[0],thickness,1.25,mat)
     const arc=([rx,rz])=>{
      const pts=[[rx,-.625]],step=Math.PI/48
      for(let i=0;i<48;i++){
       const a=(i+.5)*step
       pts.push([rx*Math.cos(a)/Math.cos(step/2),rz*Math.sin(a)/Math.cos(step/2)-.625])
      }
      pts.push([-rx,-.625])
      return pts
     }
     p.outline=arc(outer).concat(arc(inner).reverse())
     p.strip=true
    }
    box('J spine',-2,Y,seat-1.625,.60,.158,3.75,trim)
    crown('Bearing seat',Y,.158,[1.2,.5],[1.8,1.25],trim)
    box('J lip',1,Y,seat+.10,.6,.158,.30,trim)
    crown('Seat doubler',Y+.093*side,.028,[1.32,.63],[1.69,1.135],gun)
   }
   for(const X of [-2,1]){
    pin('Crown spacer',X,y,seat+.44,.325,.368,gun,'y')
    pin('Crown bolt',X,y,seat+.44,.17,.82,ice,'y')
   }
   for(const z of [-3.08,-1.47,-.22]){
    pin('Web standoff',-2,y,seat+z,.33,.368,gun,'y')
    pin('Web fastener',-2,y,seat+z,.16,.81,ice,'y')
   }
   box('Seat sensor',-.5,y,seat+1.07,.66,.335,.442,ink)
   box('Sensor window',-.5,y,seat+.84,.17,.17,.018,gold)
   for(const X of [-1.93,-.91,-.09])pin('Foot bolt',X,y,seat-3.64,.205,.84,ice,'y')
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
  z+=travel(p,q)*(j==='hook'?1:(p.ratio||0))
  ;[x,z]=rot(x+.5,z-pivotZ,p.high?q.tilt:q.lean)
  x-=.5;z+=pivotZ
 }else if(isSpool(j)){
  const X=(j.startsWith('drum')?5.7:3.7)*(j.endsWith('B')?-1:1)
  ;[x,z]=rot(x-X,z-6.75,drumAngle(j,q))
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
const travel=(p,q)=>p.high?(q?.reach??33.05)-33.05:(q?.hook??40.35)-40.35
const isSpool=j=>j==='drumA'||j==='drumB'||j==='pinionA'||j==='pinionB'
function drumAngle(j,q){
 const green=j.endsWith('B')
 return (green?(q.reach-33.05)/3:-(q.hook-40.35)/2)*(j.startsWith('drum')?1:-3)/.5
}
function orient(p,q){
 const j=p.joint,[a,b,c]=p.angle
 if(p.high!=null)return [a,b+(p.high?q.tilt:q.lean),c]
 if(isSpool(j))return [a,b+drumAngle(j,q),c]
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
  c.textAlign='left'
  c.save();c.translate(25,0);c.transform(1,0,-.16,1,0,0)
  c.fillStyle='#45beff';c.fillRect(91,136,330,13)
  c.font='900 116px Arial';c.fillStyle='#ffffff';c.fillText('BEAN',80,265)
  c.font='bold 42px Arial';c.fillStyle='#9fd7ff';c.fillText('1833    /    ONYX',83,324);c.restore()
  c.fillStyle='#4a8fc4';c.fillRect(455,130,3,201)
  c.fillStyle='#cee7ff';c.font='bold 34px Arial';c.fillText('DESIGN WORKBENCH',505,252)
  c.fillStyle='#45beff';c.fillRect(51,392,912,7)
 })
 for(const s of [-1,1]){
  const face=new T.Mesh(new T.PlaneGeometry(21,8.4),badge(s))
  face.rotation.set(half,0,s<0?0:PI,'ZYX');face.position.set(2.35,14.029*s,11.35)

  root.add(face)
 }

}
function wedge(T,p){
 const s=new T.Shape()
 p.outline.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath()
 return new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:p.size[1]}).translate(0,0,-p.size[1]/2).rotateX(half)
}
const api={pivotZ,decorate,wedge,pose,solve,D,L,rail,slope,rows,base,make,transform,orient,size:(p,q)=>p.joint==='tendon'?[p.size[0],p.size[1],p.size[2]+travel(p,q)*p.stretch]:p.size}
if(typeof module!=='undefined')module.exports=api;else root.Strata=api
})(this)
