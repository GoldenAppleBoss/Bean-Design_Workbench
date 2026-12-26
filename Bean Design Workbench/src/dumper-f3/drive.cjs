// Dumper F • lower chassis. Inch dimensions from the carpet and frame center.
// Modules are custom packaging studies, not vendor solids. Azimuth, bevel,
// tread and fastener interfaces use nominal fits. Black channels are looms.
module.exports=({box,cyl,ring,plate,rod,bolt})=>{
 const F='Chassis',D='Swerve',B='Bumpers',E='Electrical';
 const dark='#263542',rim='#455766',alu='#afbdc7',edge='#dce6eb',teal='#008c88',mint='#46d4bb',gold='#f9af37',tire='#161c21',black='#16232c',red='#d62942',crimson='#a61934',hot='#e63643',white='#fff9ec';
 const signs=[-1,1],tau=Math.PI*2;
 const circle=(n,cb)=>{for(let i=0;i<n;i++)cb(i,Math.cos(i*tau/n),Math.sin(i*tau/n))};
 const rr=(x,y,w,h,r,n=3)=>{
  const loop=[];
  for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
   const a=(i+j/n)*Math.PI/2;
   loop.push([x+(i===1||i===2?-1:1)*(w/2-r)+r*Math.cos(a),y+(i<2?1:-1)*(h/2-r)+r*Math.sin(a)])
  }
  return loop
 };
 const wire=(id,label,points,diam,col)=>points.slice(1).forEach((p,i)=>rod(id+'_'+i,label,E,points[i],p,diam,col));
 // 6061 rectangular hollow sections. Datum outer faces are also the bumper stops.
 for(const s of signs){
  const p=s>0?'L':'R';
  plate('fr'+p,'27 in side tube • 1/16 wall',F,'x',0,27,rr(13.5*s,2.6,1,2,.1),[rr(13.5*s,2.6,.875,1.875,.038)],dark);
  plate('frX'+p,'26 in cross tube • 1/16 wall',F,'y',0,26,rr(13*s,2.6,1,2,.1),[rr(13*s,2.6,.875,1.875,.038)],dark);
  // Suspended pan with exterior mounting flange. Wheel rims clear the pan even at full lock.
  plate('panAngle'+p,'Pan drop angle',F,'x',0,15.5,[[12.62,1.16],[13.66,1.16],[13.66,1.60],[13.54,1.60],[13.54,1.28],[12.62,1.28]].map(([u,v])=>[s*u,v]),[],alu);
  for(let i=0;i<7;i++){
   const x=(i-3)*2.42;
   cyl('panNut'+p+i,'Pan rivet',F,[x,12.82*s,1.302],.24,.044,'z',edge);
   cyl('railNut'+p+i,'Frame insert',F,[x,13.24*s,1.123],.31,.074,'z',rim,{n:6});
  }
  // Flush end plugs, shallow corner angles, positive bumper keepers.
  for(const d of signs){
   const k='fr'+p+(d>0?'F':'A');
   box(k+'plug','Tube end plug',F,[13.444*d,13.5*s,2.60],[.11,.845,1.84],rim);
   plate(k+'angle','Inside corner key',F,'z',2.6,1.58,[[12.5,13],[11.7,13],[11.7,12.88],[12.38,12.88],[12.38,12.2],[12.5,12.2]].map(([x,y])=>[x*d,y*s]),[],teal);
   for(const z of [2.15,3.05]){
    cyl(k+'keyA'+z,'Corner rivet',F,[11.88*d,12.85*s,z],.31,.06,'y',alu);
    cyl(k+'keyB'+z,'Corner rivet',F,[12.35*d,12.38*s,z],.31,.06,'x',alu)
   }
   for(const [axis,sgn,at] of [['x',d,8.8*s],['y',s,8.5*d]]){
    const a=axis==='x',pos=(u,v,w)=>a?[v*sgn,u,w]:[u,v*sgn,w],offset=a?13.5:14;
    box(k+'clip'+axis,'Bumper locating tab',B,pos(at,offset+.04,2.6),a?[.08,1.25,1.49]:[1.25,.08,1.49],alu);
    box(k+'lock'+axis,'Bumper return lip',B,pos(at,offset-.19,1.54),a?[.62,1.25,.12]:[1.25,.62,.12],teal);
    cyl(k+'pin'+axis,'Bumper latch pin',B,pos(at,offset-.30,1.53),.23,.51,'z',edge);
    ring(k+'loop'+axis,'Bumper pull ring',B,pos(at,offset-.30,1.289),.44,.33,.062,'z',gold)
   }
  }
 }
 // Side rails carry the plate. Drop the cradle from below on a stand after unplugging the battery.
 const panHoles=[rr(3.99,0,6.66,7.54,.24)];
 for(const s of signs){
  for(const x of [-6.68,-5.33,-3.98,-2.63,-1.28,.07,1.42,2.77,4.12,5.47,6.82]){
   panHoles.push(rr(x,11.62*s,.78,1.04,.23))
  }
  for(const x of [1.05,3.99,6.93])panHoles.push([x,4.07*s,.139])
  for(const x of [-6.85,-4.70,-2.55,-.4,1.75,3.9,6.05])panHoles.push(rr(x,10.31*s,1.42,.51,.2))
 }
 plate('belly','Suspended electronics pan • 0.120 in',F,'z',1.10,.12,rr(0,0,15.7,26,.13),panHoles,rim);
 // Red bumpers include rigid backer, padded core, covered edges and white 4 in graphics.
 // The numeral outlines are single continuous sheets. No font or decal dependencies.
 const glyph={
  '1':{w:1.65,o:[[.08,3.15],[.92,4],[1.4,4],[1.4,.50],[1.65,.50],[1.65,0],[.02,0],[.02,.50],[.79,.50],[.79,3.14],[.08,2.53]]},
  '8':{w:2.36,o:[[.34,0],[2.02,0],[2.36,.34],[2.36,1.73],[2.09,2],[2.36,2.27],[2.36,3.66],[2.02,4],[.34,4],[0,3.66],[0,2.27],[.27,2],[0,1.73],[0,.34]],h:[rr(1.18,1.14,1.15,1.19,.10),rr(1.18,2.86,1.15,1.19,.10)]},
  '3':{w:2.28,o:[[0,0],[1.95,0],[2.28,.33],[2.28,1.73],[2.01,2],[2.28,2.27],[2.28,3.67],[1.95,4],[0,4],[0,3.42],[1.61,3.42],[1.67,3.36],[1.67,2.39],[1.54,2.26],[.53,2.26],[.53,1.74],[1.54,1.74],[1.67,1.61],[1.67,.64],[1.61,.58],[0,.58]]}
 };
 for(const s of signs)for(const axis of ['x','y']){
  const a=axis==='x',face='pad'+axis+(s>0?'P':'N'),base=a?13.5:14,at=base+3.375,L=a?34.75:27;
  const sec=(id,label,d,w,h,col,u=0,len=L)=>box(face+id,label,B,a?[s*d,u,h[0]]:[u,s*d,h[0]],a?[w,len,h[1]]:[len,w,h[1]],col);
  sec('back','Plywood bumper backing',base+.455,.75,[3.8,5.14],'#b49168',0,a?26:26.95);
  sec('liner','Inside fabric return',base+.855,.05,[3.8,5.34],crimson,0,a?27:26.95);
  sec('core','Padded cover',base+2.116,2.472,[3.8,5.46],red);
  sec('cap','Upper hem',base+2.07,2.53,[6.54,.02],crimson);
  sec('sole','Lower hem',base+2.07,2.53,[1.06,.02],crimson);
  for(const h of [1.25,6.33])sec('welting'+h,'Edge welt',at-.016,.014,[h,.058],crimson);
  for(const d of signs)sec('join'+d,'Cover seam',at-.018,.01,[3.8,5.03],crimson,d*(L/2-1.35),.11);
  if(a)for(const d of signs)sec('corner'+d,'Padded corner return',base+.44,.88,[3.8,5.46],red,d*15.4375,3.875);
  let left=-4.81;
  for(const [i,n] of Array.from('1833').entries()){
   const g=glyph[n],map=poly=>poly.map(([u,v])=>[(left+u)*s*(a?1:-1),1.80+v]);
   plate(face+'num'+i,'1833 • heat transfer',B,axis,(at-.013)*s,.018,map(g.o),(g.h||[]).map(map),white);
   left+=g.w+.35
  }
 }

 // Steerable 4 in modules. Inboard wheel faces carry the final reduction.
 for(const a of signs)for(const s of signs){
  const k='sw'+(a>0?'F':'A')+(s>0?'L':'R')+'_',x=a*10.15,y=s*10;
  const pt=(u,v,z)=>[x+u*a,y+v*s,z],xy=loop=>loop.map(([u,v])=>[x+u*a,y+v*s]);
  // Vertical kingpin and wheel axle intersect in plan. All rolls share the same Y axis.
  ring(k+'tire','4 in tread',D,pt(0,0,2),4,3.42,1.42,'y',tire,{n:48});
  ring(k+'wheel','Billet wheel rim',D,pt(0,0,2),3.42,2.79,1.47,'y',rim,{n:40});
  const wp=[],holes=[[x,2,.253]];
  circle(32,(i,c,t)=>wp.push([x+1.395*c,2+1.395*t]));
  circle(6,(i,c,t)=>holes.push([x+.946*c,2+.946*t,.32]));
  plate(k+'web','Six-spoke wheel web',D,'y',y,.37,wp,holes,alu);
  cyl(k+'shaft','Wheel shaft',D,pt(0,0,2),.50,2.79,'y',alu);
  for(const d of signs){
   const h=k+(d>0?'outer':'inner');
   ring(h+'shoulder','Tread shoulder',D,pt(0,d*.739,2),3.92,3.43,.058,'y',black,{n:36});
   ring(h+'lock','Tread retainer',D,pt(0,d*.762,2),3.445,2.82,.054,'y',teal,{n:36});
   circle(6,(i,c,t)=>cyl(h+'rivet'+i,'Tread lock screw',D,pt(1.55*c,d*.81,2+1.55*t),.166,.042,'y',edge,{n:8}));
   ring(h+'hub','Drive hub',D,pt(0,d*.465,2),1.12,.505,.56,'y',gold,{n:12});
   ring(h+'bush','Axle spacer',D,pt(0,d*.934,2),.735,.505,.378,'y',alu);
   const fork=[[-.86,4.03],[-.86,2.45],[-.62,1.64],[-.38,1.39],[.38,1.39],[.62,1.64],[.86,2.45],[.86,4.03]].map(([u,z])=>[x+u,z]);
   plate(h+'fork','Double shear wheel fork',D,'y',y+s*d*1.256,.25,fork,[[x,2,.566],rr(x,3.25,1.06,.77,.23)],dark);
   ring(h+'ba','Axle bearing outer',D,pt(0,d*1.256,2),1.125,.764,.26,'y',alu);
   ring(h+'bb','Bearing seal',D,pt(0,d*1.256,2),.764,.621,.253,'y',black);
   ring(h+'bc','Axle bearing inner',D,pt(0,d*1.256,2),.621,.503,.26,'y',edge);
   cyl(h+'washer','Retaining washer',D,pt(0,d*1.428,2),.72,.066,'y',alu);
   cyl(h+'nut','Flanged axle nut',D,pt(0,d*1.541,2),.52,.16,'y',rim,{n:6});
   for(const i of signs)cyl(h+'screw'+i,'Fork retainer',D,pt(.61*i,d*1.42,3.80),.26,.078,'y',edge,{n:6})
  }
  ring(k+'bevel','Final drive gear',D,pt(0,-.965,2),2.35,.742,.264,'y',alu);
  ring(k+'face','Final drive shoulder',D,pt(0,-.965,2),2.48,2.35,.18,'y',rim);
  // Section through the azimuth crown, outboard pinion and lower bevel.
  // Pitch envelopes retain backlash checks for the detailed gearbox.
  ring(k+'bevelTooth','Bevel pitch band',D,pt(0,-.965,2),2.585,2.48,.134,'y',gold);
  cyl(k+'drop','Vertical input',D,pt(0,-.972,3.69),.239,.68,'z',alu);
  ring(k+'input','Bevel pinion',D,pt(0,-.972,3.381),.408,.244,.163,'z',gold);
  ring(k+'dropBearing','Drop bearing',D,pt(0,-.972,3.857),.318,.245,.243,'z',rim);
  ring(k+'driveCap','Pinion retainer',D,pt(0,-.972,3.694),.310,.244,.083,'z',edge);
  for(const d of signs){
   // Front/rear webs brace the fork below the swivel flange.
   plate(k+'fillet'+d,'Fork web',D,'y',y+d*s*1.462,.148,
    [[x-.70,4.03],[x-.42,3.755],[x+.42,3.755],[x+.70,4.03]],[],teal)
  }
  // Angle brackets tie the azimuth bearing to both rails with paint marks at fasteners.
  for(const d of signs){
   const b=k+'foot'+d;
   plate(b,'Module mounting ear',D,'z',3.695,.19,xy(rr(2.535,1.82*d,1.55,.72,.125)),[[x+2.85*a,y+1.82*d*s,.136]],teal);
   box(b+'post','Corner stand-off',D,pt(2.036,1.82*d,3.942),[.41,.61,.304],alu);
   const mount=pt(2.85,1.82*d,3.79);
   bolt(b+'bolt',D,mount,'z',1);
   box(b+'mark','Inspection paint',D,pt(2.85,1.82*d,4.027),[.28,.056,.014],gold)
  }
  box(k+'brace','Side support arm',D,pt(-1.97,2.59,3.695),[.54,2.12,.19],teal);
  box(k+'stand','Side stand-off',D,pt(-1.97,1.82,3.942),[.43,.58,.304],alu);
  bolt(k+'sideLock',D,pt(-1.97,3.39,3.79),'z',1);
  box(k+'sideMark','Inspection paint',D,pt(-1.97,3.39,4.027),[.27,.054,.014],gold);
  const deckHoles=[[x,y,1.866]];
  for(const u of signs)for(const v of signs)deckHoles.push([x+1.968*u,y+v*1.82,.136]);
  plate(k+'deck','Azimuth bearing housing',D,'z',4.236,.284,xy(rr(0,0,4.58,4.57,.24)),deckHoles,black);
  ring(k+'race','Azimuth bearing race',D,pt(0,0,4.236),3.722,3.513,.28,'z',alu,{n:36});
  ring(k+'seal','Azimuth seal',D,pt(0,0,4.236),3.513,3.345,.253,'z',black,{n:36});
  ring(k+'flange','Azimuth gear carrier',D,pt(0,0,4.19),3.345,.60,.32,'z',teal,{n:36});
  cyl(k+'crown','Concentric drive input',D,pt(0,0,4.22),.593,.345,'z',gold);
  plate(k+'lid','Removable drive cover',D,'z',4.474,.192,xy(rr(0,0,4.58,4.57,.24)),deckHoles.slice(1).concat(signs.map(d=>[x+.97*d*a,y+.815*d*s,.31])),rim);
  for(const u of signs)for(const v of signs){
   cyl(k+'fast'+u+v,'Module cap lock',D,pt(1.968*u,1.82*v,4.63),.327,.12,'z',alu,{n:6});
   box(k+'paint'+u+v,'Inspection paint',D,pt(1.968*u,1.82*v,4.698),[.26,.04,.016],gold)
  }
  // Two compact upright brushless motor housings. Recessed vent apertures lead into dark plenum.
  for(const d of signs){
   const h=k+(d>0?'steer':'drive'),u=.97*d,v=.815*d,[cx,cy]=pt(u,v,0);
   const c=(s,name,z,dia,t,col)=>cyl(h+s,name,D,[cx,cy,z],dia,t,'z',col,{n:24});
   c('_pin','Motor output',4.46,.365,.28,alu);
   c('_low','Motor mount flange',4.65,2.28,.16,alu);
   c('_can',d>0?'Azimuth motor':'Drive motor',5.532,2.225,1.604,black);
   c('_idx','Winding index',6.384,2.23,.1,d>0?gold:mint);
   c('_enc','Inverter cap',6.549,2.196,.23,dark);
   c('_recess','Fan chamber',6.694,2.05,.06,tire);
   const outer=[],cut=[];
   circle(32,(i,c,t)=>outer.push([cx+1.1*c,cy+1.1*t]));
   circle(8,(i,c,t)=>cut.push([cx+c*.78,cy+t*.78,.148]));
   plate(h+'_cap','Vented motor lid',D,'z',6.762,.076,outer,cut,rim);
   c('_band','Rotor cover',6.839,1.01,.078,black);
   c('_hub','Rotor index cap',6.895,.66,.034,d>0?gold:teal);
   for(const i of signs)cyl(h+'_bolt'+i,'Lid screw',D,[cx+i*.73,cy+i*.317,6.825],.14,.05,'z',edge,{n:6});
   const q=pt(u+.96*d,v-.69*d,6.405);
   box(h+'_plug','Motor locking plug',D,q,[.45,.57,.36],black);
   box(h+'_key','Plug latch',D,[q[0],q[1],6.605],[.28,.34,.04],d>0?gold:teal)
  }
  // One compact daisy chain between fixed terminals, with edge restraint behind the motors.
  const loom=[[ -1.93,-.125,6.405],[-2.205,-.34,6.26],[-2.205,-1.70,5.42],[-1.812,-2.12,5.16],[1.952,-2.12,5.16],[2.185,-1.81,5.41],[2.185,-.315,6.18],[1.93,.125,6.405]];
  loom.slice(1).forEach((v,i)=>rod(k+'tail'+i,'Protected motor harness',D,pt(...loom[i]),pt(...v),.148,black));
  for(const u of signs){
   box(k+'clip'+u,'Harness stand-off',D,pt(.648*u,-2.12,4.811),[.246,.267,.482],rim);
   ring(k+'ret'+u,'Loom clip',D,pt(.648*u,-2.12,5.16),.216,.153,.18,'x',teal)
  }
  const p=pt(-1.45,1.18,4.746);
  cyl(k+'mag','Absolute azimuth encoder',D,p,.795,.352,'z',teal);
  cyl(k+'magcap','Encoder face',D,[p[0],p[1],4.972],.58,.1,'z',black);
  box(k+'zero','Forward zero mark',D,[p[0]+.19,p[1],5.031],[.37,.072,.018],white)
 }

 // Low service cassette. The folded mechanism lands on a fixed sill, never on the battery.
 const trayHoles=[];
 for(const s of signs)for(const x of [1.05,3.99,6.93]){
  trayHoles.push([x,4.07*s,.139]);
  ring('traywasher'+s+x,'Countersunk seat',E,[x,4.07*s,.915],.286,.192,.016,'z',alu);
  cyl('traybolt'+s+x,'Flush cassette screw',E,[x,4.07*s,.987],.191,.146,'z',rim,{n:6});
  cyl('traynut'+s+x,'Tray nut plate',E,[x,4.07*s,1.234],.40,.148,'z',alu,{n:6});
 }
 plate('cassette','Service cassette • remove from below',E,'z',.9775,.125,rr(3.99,0,6.8,8.64,.18),trayHoles,teal);
 box('batpad','Battery cushion',E,[3.97,0,1.098],[6.04,7.18,.116],black);
 box('battery','Side-mounted battery • verify case',E,[3.97,0,2.705],[6.04,7.18,3.098],dark);
 box('batface','Battery lid',E,[.814,0,2.705],[.272,7.18,3.098],black);
 box('batlabel','Battery identification',E,[4.05,.14,4.266],[2.21,3.46,.024],edge);
 box('batid','Battery serial field',E,[4.05,.14,4.29],[1.91,1.22,.024],teal);
 for(const s of signs){
  const k='bat'+s;
  box(k+'stop','Positive side stop',E,[3.99,s*3.674,1.434],[6.02,.114,.788],alu);
  box(k+'web','Battery retention web',E,[3.98+s*2.14,0,4.324],[.72,7.41,.14],black);
  box(k+'pull','Retention buckle',E,[3.98+s*2.14,s*3,4.466],[.91,.68,.144],alu);
  for(const d of signs)box(k+'end'+d,'Retention strap',E,[3.98+s*2.14,d*3.662,3.037],[.72,.086,2.416],black);
  box(k+'post','Fold-drive support',F,[7.43,s*1.83,2.59],[.206,.44,2.86],alu);
  box(k+'sill','Fold-drive lug seat',F,[7.39,s*1.83,4.14],[.36,.55,.24],teal);
  box(k+'foot','Fold sill attachment',F,[7.64,s*1.83,1.241],[.212,.44,.162],rim);
  box(k+'wrap','Terminal boot',E,[.85,s*2.34,4.46],[.45,.56,.407],s>0?hot:tire)
 }
 // Main distribution. Broad strips represent paired wire exits at each breaker.
 const pdx=-1.76,pdy=1.82;
 plate('pdhbase','Distribution backplate',E,'z',1.235,.15,rr(pdx,pdy,4.34,7.03,.22),[],black);
 box('pdhcase','Power distribution',E,[pdx,pdy,1.825],[4.22,6.89,1.03],dark);
 box('pdhbus','Insulated bus cover',E,[pdx,pdy,2.45],[1.09,6.06,.22],black);
 box('pdhline','Power status',E,[pdx,pdy,2.583],[.44,2.18,.046],teal);
 for(const s of signs){
  const k='pd'+s;
  for(let i=0;i<10;i++){
   const y=-.83+i*.59;
   box(k+'fuse'+i,'Plug-in breaker',E,[pdx+1.013*s,y,2.523],[.78,.461,.366],i<8?rim:gold);
   box(k+'rating'+i,'Breaker rating stripe',E,[pdx+1.013*s,y,2.734],[.57,.12,.056],i<8?edge:black);
   for(const d of signs)box(k+'lever'+i+d,'Load terminal',E,[pdx+1.749*s,y+.128*d,2.41],[.419,.171,.14],d>0?hot:tire)
  }
  for(const d of signs)cyl(k+'screw'+d,'Distribution screw',E,[pdx+1.83*s,pdy+3.22*d,2.391],.20,.102,'z',edge,{n:6});
  box(k+'in','Input shield',E,[pdx+.31*s,4.43,2.806],[.49,.72,.49],s>0?hot:tire);
 }
 // Power disconnect faces the service bay outside the feed motors.
 box('brk','Main breaker',E,[2.17,6.53,1.976],[2.24,2.16,1.632],black);
 for(const s of signs){
  const y=6.53+s*.75;
  cyl('brstud'+s,'Breaker post',E,[2.17,y,2.959],.28,.337,'z',alu);
  ring('brlug'+s,'Breaker terminal',E,[2.17,y,2.837],.59,.3,.09,'z',gold);
  ring('brnut'+s,'Terminal locknut',E,[2.17,y,2.987],.445,.3,.21,'z',alu,{n:6})
 }
 box('brbutton','Manual trip',E,[1.73,6.53,2.96],[.42,.37,.34],red);
 box('brreset','Reset lever',E,[2.65,6.53,2.94],[.57,.55,.3],rim);
 box('sb','Quick disconnect',E,[.86,4.71,4.12],[1.16,1.46,.792],crimson);
 for(const s of signs){
  const x=.86+.267*s;
  box('sbclip'+s,'Connector key',E,[x,4.73,4.539],[.234,1.034,.046],red);
  wire('batlead'+s,'Battery lead',[[.85,2.34*s,4.45],[.86,2.34*s,4.83],[x,2.34*s+.24,5.03],[x,3.52,5.03],[x,4.12,4.12]],.27,s>0?hot:tire)
 }
 wire('brin','Breaker feed',[[1.127,5.32,4.12],[1.127,5.55,3.55],[1.58,5.78,2.84],[2.17,5.78,2.84]],.25,hot);
 wire('brout','Switched positive',[[2.17,7.28,2.84],[1.58,7.28,2.84],[-1.45,6.18,2.84],[-1.45,4.43,2.84]],.25,hot);
 wire('return','Battery return',[[.593,5.31,4.12],[.12,5.67,4.09],[-2.07,5.41,3.55],[-2.07,4.43,2.84]],.25,tire);
 // Controller, radio, link indicators and keyed sensor connections.
 plate('rioBase','Controller mounting plate',E,'z',1.2375,.155,rr(-1.90,-6.04,4.89,6.44,.3),[],black);
 box('rio','Robot controller',E,[-1.90,-6.04,2.061],[4.66,6.24,1.492],rim);
 box('rioLid','Controller heat spreader',E,[-1.98,-6.07,2.89],[2.565,4.91,.166],dark);
 for(let i=0;i<7;i++)box('rioFin'+i,'Controller fin',E,[-2.93+i*.294,-6.07,3.016],[.084,3.12,.086],rim);
 for(const s of signs){
  for(let i=0;i<10;i++){
   const y=-8.46+.533*i;
   box('header'+s+i,'Controller header',E,[-1.90+1.80*s,y,2.949],[.689,.393,.284],black);
   box('signal'+s+i,'Indexed sensor channel',E,[-1.90+1.80*s,y,3.122],[.284,.153,.062],s>0?gold:mint)
  }
  for(const d of signs)cyl('rioscrew'+s+d,'Controller screw',E,[-1.90+2.035*s,-6.04+2.879*d,2.868],.194,.122,'z',alu,{n:6})
 }
 box('ethernet','Network jack',E,[-2.61,-3.88,3.078],[.72,.68,.21],edge);
 box('usb','Service USB',E,[-1.43,-3.88,3.096],[.94,.63,.246],alu);
 box('radio','Radio • removable mount',E,[-5.82,-2.07,1.873],[2.428,5.831,1.426],dark);
 for(let i=0;i<6;i++)box('radioport'+i,'Link indicator',E,[-6.43+i*.24,-3.91,2.627],[.13,.413,.082],i<3?mint:rim);
 box('rjack','Radio network jack',E,[-4.94,-4.65,2.791],[.55,.669,.41],alu);
 wire('patch','Strain-relieved patch lead',[[-4.94,-4.65,2.75],[-4.74,-4.65,3.29],[-4.21,-4.54,3.55],[-2.54,-4.11,3.55],[-2.61,-3.88,3.16]],.154,mint);
 box('imu','Gyro carrier',E,[-5.75,3.58,1.361],[2.586,2.21,.402],rim);
 cyl('imucap','Gyro',E,[-5.75,3.58,1.866],1.718,.61,'z',black);
 box('imuindex','Gyro positive X',E,[-5.39,3.58,2.186],[.76,.122,.03],gold);
 // Abrasion-resistant branch sleeves and bolted cable clamps. Leave room for flex at the modules.
 for(const s of signs)for(const a of signs){
  const k='branch'+s+a,t=7.85*s;
  const trunk=a>0?5.86:-6.72;
  const via=[trunk,t,1.63];
  const first=a>0?[[.17,1.12,2.34],[.44,1.12,3.17],[.44,s*5.76,3.42],[.69,s*8.04,2.42]]:[[-3.56,2.18,2.4],[-4.21,2.18,2.93],[-4.24,s*6.48,2.959],[-4.61,s*7.6,2.544]];
  // Pair the two primary feeds at the hub and split at the restraint.
  if(s<0)first[0][1]-=1.66;
  wire(k,'Braided module loom',[...first,via,[a*7.31,t,1.63],[a*7.52,t,2.08],[a*7.52,9.42*s,3.45],[a*7.52,9.42*s,5.93],[a*8.22,9.875*s,6.405]],.226,black);
  box(k+'pad','Harness saddle',E,[a*7.12,t,1.299],[.44,.772,.278],rim);
  ring(k+'boot','Harness clamp',E,[a*7.12,t,1.63],.394,.236,.212,'x',gold);
  cyl(k+'rivet','P-clamp rivet',E,[a*7.12,t-.301*s,1.467],.127,.058,'z',alu)
 }
}
