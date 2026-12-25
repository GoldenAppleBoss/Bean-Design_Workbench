// Strata D • inches • X forward, Y left, Z up. Shared by the STEP, viewer and Playground.
(function(root){
const slope=1.25,tilt=Math.atan(slope),length=15.5,offset=6,depth=4.85,low=21;
function make(){
 const parts=[],pi=Math.PI,al='#b4c6d5',edge='#dbe7e7',black='#121c29',carbon='#233449',slate='#455d71',gold='#ffbc38',mint='#42e0c1',teal='#048b85',orange='#f06b32',red='#d72d49';
 let group='Chassis',joint='base';
 const add=(type,label,pos,size,color,angle=[0,0,0])=>parts.push({id:parts.length+1,group,joint,label,type,pos,size,color,angle});
 const box=(n,x,y,z,l,w,h,c,a)=>add('box',n,[x,y,z],[l,w,h],c,a);
 const cyl=(n,x,y,z,d,h,c,a=[0,0,0])=>add('round',n,[x,y,z],[d,d,h],c,a);
 const ax=[0,pi/2,0],ay=[pi/2,0,0];
 function link(n,A,B,w,d,c){
  const [x,y,z]=B.map((v,i)=>v-A[i]);
  add('box',n,A.map((v,i)=>(v+B[i])/2),[w,d,Math.hypot(x,y,z)],c,[0,Math.atan2(Math.hypot(x,y),z),Math.atan2(y,x)])
 }
 function can(n,x,y,z,diam,h,axis){
  const a=axis==='x'?ax:axis==='y'?ay:[0,0,0];
  for(const [off,len,d,c,sub] of [[0,.72,1,carbon,'housing'],[-.43,.14,.98,slate,'end bell'],[.43,.14,.98,al,'gear face'],[-.26,.06,1.02,mint,'ID band']]){
   cyl(n+' '+sub,x+(axis==='x'?h*off:0),y+(axis==='y'?h*off:0),z+(!axis?h*off:0),diam*d,h*len,c,a)
  }
 }
 const sides=[-1,1];
 for(const s of sides){
  box('Side rail',0,s*13.75,3.55,29,1.5,2.3,slate);
  box('End rail',14*s,0,3.55,1,26,2.3,slate);
  box('Wrap bumper',0,16.125*s,4.1,35.5,3.25,5.35,red);
  box('End bumper',16.125*s,0,4.1,3.25,29,5.35,red);
  for(const h of [1.5,6.7]){
   box('Bumper seam',0,17.76*s,h,35.5,.06,.13,'#8d1735');
   box('Bumper seam',17.76*s,0,h,.06,29,.13,'#8d1735')
  }
  for(const t of sides){
   box('Corner gusset',12*s,11.25*t,4.82,4.5,5.5,.22,teal);
   for(let j=0;j<3;j++)cyl('Flanged screw',s*(10.5+1.5*j),t*13.2,5,.32,.15,edge)
  }
  cyl('Anti-tip roller',-11,s*11.6,1.32,2.1,1.18,black,ay);
  for(const y of [10.85,12.35])box('Skid tab',-11,s*y,2.45,1.8,.25,3.35,slate);
  cyl('Skid pin',-11,s*11.6,1.32,.44,2.05,al,ay)
 }
 box('Electronics belly pan',-.8,0,1.35,13.4,21,.2,carbon);
 group='Kiwi drive';
 for(const [index,[x,y,a]] of [[10.5,10.5,pi/3],[10.5,-10.5,-pi/3],[-11,0,pi]].entries()){
  const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
  const rod=(n,u,d,w,col)=>cyl(n,...at(u,0),2.5,d,w,col,[0,pi/2,a]);
  for(const t of sides){
   box('Drive cheek',...at(t*1.35,0),2.84,.22,4.25,3.6,slate,[0,0,a]);
   rod('Bearing flange',t*1.5,1.45,.12,al);
  }
  rod('Reduction',-2.05,2.18,.95,teal);
  rod('Drive motor',-3.95,2.33,2.85,black);
  rod('Encoder cap',-5.42,2.18,.12,mint);
  joint='wheel'+index;
  rod('Drive shaft',-.55,.47,4.8,edge);
  rod('Wheel hub',0,3.55,1.35,carbon);
  for(const t of sides){
   rod('Omni plate',t*.78,3.3,.13,al);
   for(let i=0;i<12;i++){
    const q=(i+(t>0?.5:0))*pi/6;
    cyl('Omni roller',...at(t*.49,Math.sin(q)*2.1),2.5+Math.cos(q)*2.1,.80,.63,black,[q+pi/2,0,a]);
    cyl('Retainer',...at(t*.87,Math.sin(q)*1.38),2.5+Math.cos(q)*1.38,.19,.11,gold,[0,pi/2,a])
   }
  }
  joint='base'
 }
 group='Power & controls';
 box('Battery tray',.75,0,1.63,7.95,8.3,.36,al);
 box('Battery',.75,0,5.12,7.28,7.15,6.6,black);
 for(const s of sides){
  box('Battery strap',.75,2.42*s,8.53,7.55,.77,.22,orange);
  cyl('Terminal',3.1,1.52*s,8.63,.6,.4,s>0?red:slate);
  box('Controls tray',.5,s*7.35,4.28,7.25,5.68,.18,slate);
  box(s>0?'Power distribution':'Robot controller',.42,s*7.35,5,6.55,4.5,1.25,black);
  box('Service cover',.42,s*7.35,5.67,4.95,2.6,.14,s>0?teal:al);
  for(let j=0;j<10;j++)for(const t of sides)box('Port',j*.59-2.25,7.35*s+1.82*t,5.72,.4,.56,.24,j%2?slate:orange)
 }
 box('Breaker mount',9,0,4.95,6.1,7,.25,slate);
 box('Main breaker',9,-1.6,5.7,3.4,1.6,1.25,black);
 box('Disconnect',9,-1.6,6.55,1.25,1.08,.46,red);
 box('Radio',9,1.25,5.63,4.6,2.36,1.08,carbon);
 for(let i=0;i<5;i++)box('Status LED',8+i*.48,2.05,6.21,.22,.13,.09,mint);
 group='Cascade elevator';
 // Three rails nested outboard of each swing spar. Belt take-up and drives stay in the frame.
 const rail=(n,u,y,z,l,w,h,c)=>box(n,axis(z)+u,y,z,l,w,h/Math.cos(tilt),c,[0,tilt,0]);
 for(const s of sides){
  const y=11.39*s;
  box('Rear mast shoe',-8.63,y,5.24,4.65,1.86,.69,teal);
  box('Forward foot',11.92,y,5.15,3.76,2.14,.54,teal);
  link('Compression stay',[12.6,y,5.42],[10.75,y,21.94],1.23,1.29,carbon);
  link('Stay reveal',[12.6,y+s*.68,5.42],[10.75,y+s*.68,21.94],.38,.081,mint);
  link('Diagonal gusset',[12.3,y,5.49],[3.8,y,15.72],.71,.77,slate);
  rail('Fixed guide',0,y,14,1.56,1.09,16.92,carbon);
  for(const u of [-1.26,1.26])rail('Race',u,y,14,.116,1.12,16.95,edge);
  for(let i=0;i<9;i++){
   const h=6.1+1.94*i;
   cyl('Frame insert',axis(h),12.01*s,h,.32,.19,teal,ay)
  }
  can('Lift motor',-6.3,9.04*s,6.56,1.96,3.32,'x');
  cyl('Belt gearbox',axis(6.48),10.6*s,6.48,2.18,3.25,teal,ay);
  for(const z of [6.48,21.42]){
   const x=axis(z);
   cyl('Belt turn',x,s*12.32,z,1.85,.57,gold,ay);
   for(const t of sides)cyl('Pulley flange',x,s*12.32+t*.311,z,2.04,.052,slate,ay);
   cyl('Bearing',x,s*12.77,z,.77,.23,al,ay);
   cyl('Eccentric',x,s*12.93,z,.39,.14,black,ay)
  }
  for(const t of sides)rail('Continuous lift belt',t*1.51,12.31*s,13.95,.093,.55,14.94,black);
  for(let k=0;k<19;k++)rail('Belt mark',1.61,12.31*s,7+k*.77,.058,.55,.075,k%5?slate:gold);
  for(let i=0;i<2;i++){
   joint=i?'inner':'mast';
   const u=i?8.77:10.09;
   rail(i?'Inner rail':'Intermediate rail',0,u*s,13.29,1.4,1.08,15.22,i?teal:al);
   for(const t of sides){
    rail('Wear strip',1.13*t,u*s,13.29,.12,1.09,15.23,slate);
    rail('Cascade cord',1.51*t,u*s,13.29,.1,.48,13.64,black)
   }
   for(const z of [6.47,20.11]){
    cyl('Redirect',axis(z),u*s,z,1.76,1.16,teal,ay);
    cyl('Sheave keeper',axis(z),s*(u+.605),z,.71,.092,edge,ay)
   }
   for(let j=0;j<5;j++){
    const h=7.9+2.64*j;
    cyl('Insert',axis(h),s*(u+.53),h,.21,.15,carbon,ay)
   }
   for(const t of sides){
    const h=t>0?18.91:7.45;
    rail('Bearing plate',0,s*(u+.62),h,2.34,.18,1.26,teal);
    for(const f of sides)cyl('Follower',axis(h)+f*1.53,s*(u+.57),h,.75,.29,gold,ay)
   }
  }
  joint='lift';
  box('Tip block',0,8.85*s,0,2.46,1.23,2.64,teal,[0,tilt,0]);
  can('Arm gearbox',0,10.78*s,0,2.25,2.65,'y');
  cyl('Pivot spindle',0,s*8.26,0,.64,4.15,edge,ay);
  cyl('Absolute encoder',0,12.3*s,0,1.1,.32,black,ay);
  joint='base';
  for(const z of [9.1,10.44]){
   cyl('Return spring',axis(z)+2.32,11.32*s,z,1.43,1.19,al,ay);
   cyl('Spring arbor',axis(z)+2.32,11.99*s,z,.56,.32,gold,ay)
  }
  box('Node camera',12.05,10.55*s,13.16,1.7,2.6,1.49,black);
  cyl('Lens',13.05,10.55*s,13.16,.92,.38,mint,ax)
 }
 // Short, parallel chain link. Equal sprockets give zero net pitch change.
 group='Parallel arm';
 for(const s of sides){
  joint='swing';
  const y=7.62*s;
  box('Swing spar',7.75,y,0,15.5,.93,1.42,carbon);
  for(const t of sides)box('Spar flange',7.75,y,t*.74,14.17,1.05,.14,teal);
  for(const x of [0,15.5]){
   const count=18,r=count*.375/(2*pi),chainY=6.84*s;
   cyl('Boss',x,y,0,2.64,1.06,teal,ay);
   cyl('18T pitch plate',x,chainY,0,r*1.94,.26,gold,ay);
   for(let i=0;i<count;i++){
    const a=2*pi*i/count;
    box('Chain tooth',x+r*Math.cos(a),chainY,r*Math.sin(a),.18,.22,.16,gold,[0,-a||0,0])
   }
   for(let i=0;i<6;i++){
    const a=pi*i/3;
    cyl('Web relief',x+r*.69*Math.cos(a),chainY-s*.141,r*.69*Math.sin(a),.35,.063,black,ay)
   }
   cyl('Arm stub',x,7.09*s,0,.68,2.01,al,ay);
   cyl('Bearing cover',x,8.08*s,0,1.33,.08,slate,ay);
   cyl('Axle bolt',x,8.124*s,0,.53,.072,gold,ay)
  }
  for(const t of sides){
   box('Leveling chain',7.75,6.84*s,t*1.105,15.5,.29,.15,black);
   for(let i=0;i<21;i++)cyl('Chain pin',.25+i*.75,6.84*s,t*1.105,.13,.37,al,ay)
  }
  for(let i=0;i<5;i++){
   const x=2.25+i*2.75;
   box('Spar pocket',x,8.09*s,0,2,.062,.65,slate);
   for(const t of sides)cyl('Rivet',x+t*1.11,8.13*s,0,.194,.121,edge,ay)
  }
 }
 group='Dual hand';joint='wrist';
 for(const s of sides){
  box('Fixed fork',3.02,6.29*s,0,6.13,.42,1.15,teal);
  box('Fork flange',3.06,6.29*s,.58,6.03,.49,.14,edge);
  box('Cross head',6,4*s,0,1.63,8,1.1,teal);
  cyl('Lateral guide',6,5.46*s,-.61,.38,5.04,edge,ay);
  box('Screw block',6,7.68*s,-.54,1.25,.63,.89,carbon);
  cyl('Lead screw',5.41,5.2*s,-.57,.29,5.56,gold,ay)
 }
 can('Jaw actuator',5.41,0,-.57,1.22,4.8,'y');
 for(const s of sides){
  joint=s<0?'right':'left';
  const y=6.25*s;
  box('Fixed depth jaw',7.5,y,13.86,1.17,.83,3.29,slate);
  box('Jaw stripe',7.5,y+s*.45,13.87,.72,.072,2.28,mint);
  box('Belt carrier',7.6,y,12.13,9.66,1.35,.25,teal);
  box('Return guard',7.6,y+s*1.04,11.18,9.3,.18,2.18,carbon);
  for(const x of [3.6,7.5,11.6]){
   cyl('Polyurethane wheel',x,y,11,1.81,1.58,black);
   cyl('Roller cap',x,y,11.91,1.56,.2,al);
   cyl('Spindle',x,y,11.32,.43,2.34,edge);
   cyl('Hub',x,y,12.4,.81,.24,gold)
  }
  for(const t of sides)box('Grip belt',7.6,y+t*.95,11,8,.09,1.42,black);
  for(let i=0;i<17;i++)box('Grip rib',3.65+.49*i,y-s*1.02,11,.125,.095,1.28,teal);
  can('Roller motor',3.6,y,13.49,1.68,2);
  box('Catch lip',7.5,5.24*s,10.24,3,.56,.16,gold);
  link('Flared guide',[11.6,y,11.86],[13.74,7.61*s,11.86],.33,.62,al);
  cyl('Guide wheel',13.65,7.61*s,11,.85,1.48,gold);
  box('Throat sensor',5.65,y,12.54,.63,.86,.51,orange);
  for(const k of sides){
   box('Cone pad',11.65+k*.67,5.14*s,11.04,1.22,.33,1.12,gold,[0,0,s*k*.22]);
   box('Cone shoe',11.65+k*.67,5.04*s,10.64,1.23,.28,.26,black,[0,0,s*k*.22])
  }
 }
 group='Cave Exit';joint='base';
 for(const s of sides){
  const y=s*13.08;
  box('Hook track',-4,y,16.5,1.45,1.12,22,slate);
  box('Track facing',-3.2,y,16.5,.15,1.14,22,al);
  can('Climb gearbox',-8,y+s*.24,11,2.03,3.55,'x');
  cyl('Ratchet winch',-5.56,y+s*.24,11,2.11,.99,teal,ax);
  for(let i=0;i<7;i++)cyl('Drum groove',-5.95+.13*i,y+s*.24,11,2.13,.051,gold,ax);
  for(const h of [21,26]){
   box('Hook slide bearing',-3,y,h,2.55,1.2,1.25,black);
   cyl('Cam follower',-2.48,y+s*.76,h,1.02,.37,al,ay)
  }
  joint='hooks';
  cyl('Winch eye',-2.56,y,9.2,1.18,1.04,al,ay);
  box('Retracting rack',-2.52,y,23.42,1.08,.87,29.36,teal);
  for(let j=0;j<36;j++)box('Rack tooth',-1.91,y,9.6+.51*j,.14,.78,.21,al);
  box('Hook crown',-.67,y,38.15,4.83,.85,.7,gold);
  box('Hook tip',1.38,y,37.425,.71,.85,.75,gold);
  box('Hook back',-1.55,y,37.01,.86,.85,1.58,gold);
  for(const x of [-2.46,-1.48])cyl('Hook fastener',x,y,38.15,.36,1.08,edge,ay);
  joint='base'
 }
 group='Transfer bridge';joint='base';
 for(const s of sides){
  const y=6.11*s;
  box('Bridge bearer',-6.57,y,8.86,10.86,1.01,1.13,slate);
  for(const x of [-9.25,-2.6]){
   box('Bridge leg',x,y,6.3,1,1.1,4.02,teal);
   cyl('Guide pulley',x,y,10.98,1.58,1.49,carbon);
   cyl('Guide spindle',x,y,10.87,.393,2.92,edge);
   cyl('Bearing cap',x,y,11.82,1.25,.22,gold)
  }
  for(const t of sides)box('Bridge belt',-5.925,y+.79*t,11,6.66,.138,1.45,black);
  for(let i=0;i<15;i++)box('Transfer lug',-9.24+.456*i,y-.876*s,11,.134,.085,1.29,teal);
  // Live bridge is coupled to the collector drive at the pivot, no independent feed motors.
  for(const t of sides)link('Feed belt',[-12.2+t*.54,s*10,10.1],[-9.25+t*.54,y,10.2],.12,.28,black);
  cyl('Bevel coupling',-9.25,y,9.71,1.5,.7,teal);
  cyl('Feed takeoff',-12.2,9.79*s,10.1,1.61,.63,gold,ay);
  for(const u of [2.65,4.19]){
   box('Ring runner',-6.17,s*u,9.77,12.1,.67,.34,al);
   box('Wear pad',-6.17,s*u,9.96,12.1,.69,.08,mint)
  }
  box('Bridge tie',-5.4,4.35*s,9.426,1.08,4.46,.33,teal);
  box('Entry beam',-10.65,y,10.46,.53,.76,1.99,orange);
  box('Exit beam',-1.72,y,10.46,.53,.76,1.99,orange)
 }
 group='Slapdown';joint='base';
 for(const s of sides){
  const y=s*11.81;
  box('Pivot pedestal',12.2,y,7.56,2.45,.68,5.36,teal);
  cyl('Pivot bearing',12.2,y,10.1,2.46,1.48,slate,ay);
  cyl('Pivot stub',12.2,y,10.1,.63,3.95,edge,ay);
  for(let j=0;j<6;j++)cyl('Flange screw',12.2+Math.sin(j*pi/3)*.9,y+s*.8,10.1+Math.cos(j*pi/3)*.9,.21,.2,al,ay);
  box('Urethane end stop',13.41,y,8.25,.5,1.04,.42,black);
  cyl('Slip hub',12.2,y+s*.96,10.1,1.87,.42,gold,ay);
  cyl('Clutch nut',12.2,y+s*1.32,10.1,.88,.27,black,ay);
  box('Deployed stop',13.67,y,8.78,.53,1.28,.64,orange);
  joint='collector';
  const v=10.47*s;
  link('Leading arm',[12.2,v,10.1],[20.7,v,8.49],1.47,.43,teal);
  link('Toe arm',[20.7,v,8.49],[25.8,v,3.35],1.54,.43,teal);
  link('Skid brace',[16.25,v,12.10],[25.8,v,3.35],.65,.4,slate);
  link('Center bearing tab',[16.25,4.93*s,12.10],[20.7,4.93*s,8.49],.42,.18,teal);
  for(const [x,z,d] of [[25.8,3.35,2],[20.7,8.49,1.6],[16.25,12.10,1.32]]){
   const pathY=x===16.25?5.13:10.99,track=x===16.25?4.98:10.52;
   const index=x===25.8?0:x===20.7?1:2,travel=[3.15,1.95,.38][index];
   for(const t of sides)box('Slide cheek',x+.71*t,s*track,z+travel/2,.19,.38,travel+1.46,slate);
   box('Return stop',x,s*track,z+travel+.67,1.27,.44,.18,teal);
   for(const t of sides)cyl('Return spring core',x+.46*t,s*track,z+.31+travel/2,.15,travel+.42,al);
   joint='roller'+index;
   box('Floating bearing block',x,s*track,z,1.25,.44,1.12,orange);
   cyl('Drive pulley',x,s*pathY,z,d,.4,gold,ay);
   cyl('Bearing shield',x,s*(pathY+.23),z,.82,.2,carbon,ay);
   cyl('Outer locknut',x,s*(pathY+.34),z,.43,.18,al,ay);
   joint='collector'
  }
  for(const t of sides){
   link('Toothed belt',[16.25+.45*t,5.14*s,12.10+.48*t],[20.7+.45*t,5.14*s,8.49+.48*t],.1,.18,black);
   parts.at(-1).ends=[2,1];
   link('Toothed belt',[20.7+.56*t,11*s,8.49+.56*t],[25.8+.71*t,11*s,3.35+.71*t],.1,.37,black);parts.at(-1).ends=[1,0]
  }
  for(const y of [2.7*s,4.19*s]){
   link('Transfer ramp',[12.35,y,9.82],[17.85,y,7.52],.14,.69,al);
   link('Pickup skid',[17.85,y,7.52],[26.55,y,.22],.16,.72,edge);
   link('Replaceable shoe',[25.6,y,.92],[26.7,y,.16],.14,.83,gold)
  }
  link('Ramp tie',[17.85,2.55*s,7.35],[17.85,v,7.35],.44,.38,carbon);
  link('Side guide',[17.85,6.6*s,8],[25.8,9.2*s,1.69],.42,.36,teal);
  link('Side web',[25.8,9.2*s,1.69],[25.8,v,3.35],.54,.32,al);
  joint='base'
 }
 can('Collector pivot',12.87,9.48,7.64,1.94,2.66,'y');
 can('Collector drive',12.87,-9.48,7.64,1.94,2.66,'y');
 joint='collector';
 for(const [i,[x,z,d,w]] of [[25.8,3.35,2.95,19.9],[20.7,8.49,2.61,17.6],[16.25,12.10,1.50,9.48]].entries()){
  joint='roller'+i;
  cyl('Collector hex axle',x,0,z,.48,i===2?10.54:22.9,slate,ay);
  cyl('Live shaft',x,0,z,.91,i===2?9.73:20.5,carbon,ay);
  const n=i===2?6:10;
  for(let j=0;j<n;j++){
   const y=w*((j+.5)/n-.5);
   cyl(i===0?'Pickup tread':i===1?'Transfer tire':'Exit tire',x,y,z,d,w/n*.68,j%3===1?mint:black,ay);
   for(const t of sides)cyl('Wheel shoulder',x,y+t*w/n*.367,z,d*.72,.085,teal,ay);
   for(const t of sides)cyl('Hex spacer',x,y+t*w/n*.429,z,1.01,w/n*.095,slate,ay)
  }
 }
 return parts
}
function axis(h){return -10+(h-6)*slope}
function pose(h,a){
 const c=Math.cos(a),s=Math.sin(a),sx=axis(h),wx=sx+length*c,wz=h+length*s;
 return {h,a,c,s,sx,wx,wz,x:wx+offset,z:wz-depth}
}
function solve(x,z,fold=true){
 // The line of shoulder travel intersects the circle about the wrist at up to two points.
 const v=(x-offset-axis(z+depth))/(length*Math.hypot(1,slope));
 if(Math.abs(v)>1+1e-8)throw Error('Outside fixed-link reach');
 const a=(fold?-1:1)*Math.acos(Math.min(1,Math.max(-1,v)))-tilt;
 return pose(z+depth-length*Math.sin(a),a)
}
function transform(p,q){
 let [x,y,z]=p.pos;const j=p.joint;
 if(j==='collector'||j.startsWith('roller')){
  if(j.startsWith('roller'))z+=q.float?.[Number(j[6])]||0;
  if(p.ends&&q.float)z+=(q.float[p.ends[0]]+q.float[p.ends[1]])/2;
  const a=q.pivot*Math.PI/180,dx=x-12.2,dz=z-10.1;
  x=-(12.2+dx*Math.cos(a)-dz*Math.sin(a));y=-y;z=10.1+dx*Math.sin(a)+dz*Math.cos(a)
 }
 if(j==='base'&&p.group==='Slapdown'){x=-x;y=-y}
 if(j==='mast'||j==='inner'){const dz=(q.h-low)*(j==='mast'?.5:1);z+=dz;x+=dz*slope}
 if(j==='hooks')z+=q.hook-37.8;
 if(j==='lift'){x+=q.sx;z+=q.h}
 if(j==='swing'){const u=x;x=q.sx+u*q.c-z*q.s;z=q.h+u*q.s+z*q.c}
 if(j==='wrist'){x+=q.wx;z+=q.wz}
 if(j==='left'||j==='right'){x+=q.x-7.5;z+=q.z-11;y+=(j==='left'?1:-1)*q.open}
 return [x,y,z+q.lift]
}
function orient(p,q){
 const j=p.joint,flip=p.group==='Slapdown'?Math.PI:0;
 const da=j==='swing'?-q.a:
  j==='collector'||j.startsWith('roller')?-q.pivot*Math.PI/180:0;
 if(p.ends&&q.float)return [0,belt(p,q).angle,flip];
 if(!da&&!flip)return p.angle;
 const [a,b,c]=p.angle;
 if(!c)return [a,b+da,flip]
 const ca=Math.cos(da),sa=Math.sin(da),cc=Math.cos(c),sc=Math.sin(c),cb=Math.cos(b),sb=Math.sin(b);
 const y=Math.asin(Math.max(-1,Math.min(1,sa*cc*cb+ca*sb)));
 return [a+Math.atan2(sa*sc,ca*cb-sa*cc*sb),y,flip+Math.atan2(sc*cb,ca*cc*cb-sa*sb)]
}
function belt(p,q){
 const x=p.size[2]*Math.sin(p.angle[1]),z=p.size[2]*Math.cos(p.angle[1])+q.float[p.ends[1]]-q.float[p.ends[0]];
 return {angle:Math.atan2(x,z)-q.pivot*Math.PI/180,length:Math.hypot(x,z)}
}
function size(p,q){return p.ends&&q.float?[p.size[0],p.size[1],belt(p,q).length]:p.size}
const base=()=>({...solve(4,11),open:0,hook:37.8,lift:0,pivot:118});
const api={make,transform,orient,base,slope,belt,pose,solve,axis,size,length,offset,depth,low};if(typeof module!=='undefined')module.exports=api;else root.Strata=api
})(this);
