'use strict'
process.chdir(__dirname)
const {gzipSync,gunzipSync}=require('node:zlib')
const fs=require('fs'),M=JSON.parse(gunzipSync(fs.readFileSync('baseline.json.gz'))), K=require('./kernel.cjs')
const {plate,cyl,ring,box,bolt,rod,parts,mesh,circle,rect}=K
if(fs.existsSync('./drive.cjs')) require('./drive.cjs')(K)
const black='#202a34',ink='#101923',teal='#008c88',mint='#22cbae',al='#afbdc7',steel='#6a8092',gold='#f9af37',red='#d62942',rubber='#29323b',blue='#486f92'
const A='Collector',P='Pivot',H='Hopper',F='Floor',B='Primer',S='Shooter',W='Hood',N='Sensors'
const d=Math.PI/180, sides=[-1,1], arm={motion:'arm'},hood={motion:'hood'}
const byid=Object.fromEntries(M.parts.map(p=>[p.id,p])),pt=id=>byid[id].work_center.map(x=>x/25.4)
const no=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,2*Math.PI*i/n))
const nose=22.50, nz=6.05, X=-8.24,Z=14.96
const jx=12-Math.sqrt(((29+Math.sqrt(29**2-8*(6/(2*Math.PI))**2))/16)**2-1.63**2)
const tooth=(x,z,r,n,depth=.046)=>no(n,(_,a)=>[-.46,-.23,.23,.46].map((f,k)=>[x+(k===0||k===3?r-depth:r)*Math.cos(a+f*Math.PI*2/n),z+(k===0||k===3?r-depth:r)*Math.sin(a+f*Math.PI*2/n)])).flat()
function gear(id,g,x,y,z,n,r,w,bore,o={},c=gold){
 return plate(id,n+'T drive',g,'y',y,w,tooth(x,z,r,n),[[x,z,bore/2]],c,{...o,origin:[x,z]})
}
function motor(id,g,x,y,z,len,sgn,label){
 const base=y+sgn*len/2,at=t=>base-t*sgn
 cyl(id,'Kraken X60 · '+label,g,[x,y,z],2.29,len-.26,'y',black,{n:40,motor:true})
 for(const [i,t,r,w,c] of [[0,.065,2.35,.13,al],[1,.23,2.357,.083,steel],[2,len-.315,2.348,.098,gold],[3,len-.068,2.31,.136,ink],[4,len-.012,1.68,.046,steel],[5,len,.86,.079,black],[6,len+.03,.52,.05,al]])cyl(id+'.cap'+i,'Motor endbell',g,[x,at(t),z],r,w,'y',c,{n:32})
 no(12,(i,a)=>{
  box(id+'.rib'+i,'Housing rib',g,[x+1.155*Math.cos(a),at(len*.49),z+1.155*Math.sin(a)],[.052,len-.92,.09],steel,{angle:[0,-a,0]})
  if(i%2===0)cyl(id+'.tie'+i,'Endbell tie screw',g,[x+.96*Math.cos(a),at(len+.014),z+.96*Math.sin(a)],.133,.059,'y',al,{n:6})
 })
}
function race(id,g,x,y,z,od,bore,w,o={}){
 for(let [i,D,h,col] of [[0,od,od*.88,al],[1,od*.88,bore+.12,black],[2,bore+.12,bore,steel]])ring(id+'.race'+i,['Bearing cup','Rubber seal','Inner race'][i],g,[x,y,z],D,h,w-(i===1?.02:0),'y',col,o)
}
function sleeve(id,g,x,y,z,r,w,bore,col,o={},count=1){
 const width=w/count
 for(let i=0;i<count;i++){
  const v=y-w/2+width*(i+.5)
  ring(id+(i?'.'+i:''),'Replaceable tread · '+(i+1),g,[x,v,z],r*2,bore,width-.024,'y',col,{...o,n:bore===1.002?72:32,material:'Urethane'})
  if(i!==count-1)ring(id+'.spacer'+i,'Tread separator',g,[x,v+width/2,z],r*1.9,bore,.024,'y',steel,bore===1.002?{...o,n:72}:o)
 }
}
function openLoop(id,g,u,v,x,z,y,r,t,w,o={}){
 let a=Math.atan2(z-v,x-u)
 const path=R=>[[x,z,a-Math.PI/2],[u,v,a+Math.PI/2]].flatMap(([p,q,ang])=>no(17,(i)=>[p+R*Math.cos(ang+i*Math.PI/16),q+R*Math.sin(ang+i*Math.PI/16)]))
 plate(id,'Synchronous belt',g,'y',y,w,path(r+t),[path(r)],black,{material:'Reinforced belt',...o})
}
function roll(id,g,x,z,w,od,col,spin,count){
 const o={spin}
 if(w!==24.3||od!==1.25)throw Error('Reconfigure WCP bank stock')
 const def=require('./Library/bank.json')
 if(roll.core===undefined)roll.core=mesh.push(def)-1
 parts.push({id:id+'.tube',label:'WCP 1 × 0.875 in conveyor tube',group:g,pos:[x,0,z],angle:[0,0,0],size:[1,w,1],mesh:roll.core,color:al,material:'Aluminum',source:'FRCDesignLib · Aluminum Round Tube (WCP)',spin})
 sleeve(id,g,x,0,z,od/2,w,1.002,col,o,count)
 for(let s of sides){
  let k=id+'.'+s,y=w*.5*s
  ring(k+'.plug','Roller plug',g,[x,y-.122*s,z],.873,.376,.244,'y',teal,o)
  cyl(k+'.axle','Live stub',g,[x,y+.12*s,z],.374,.82,'y',steel,o)
  race(k,g,x,s*12.26,z,.69,.376,.19)
 }
}
function original(p,g,color,opts={}){
 const [x,y,z]=pt(p.id),[l,w,h]=p.size.map(x=>x/25.4),{id,label}=p
 const motion=p.motion||'',slide=p.slide||0,dx=-.4*slide,o={motion,angle:p.work_angles.map(v=>v*d),...opts}
 if(slide)o.slide=slide
 if(p.profile){
  let [outer,...holes]=(id==='Double_sided_5M'?[...p.profile].reverse():p.profile).map(loop=>loop.map(([u,v])=>[x+dx+u/25.4,z+v/25.4]))
  if(id.endsWith('_tower'))outer.splice(5,0,[10.25,9.4])
  if(id.endsWith('_cheek')){
   outer.splice(9,6,[24.02,9.39],[24.08,8.18],[23.93,5.37],[23.23,4.83],[22.21,4.83],[21.32,5.7])
   holes[3]=[nose,nz,.48,24]
  }
  return plate(id,label,g,'y',y,w,outer,holes,color||p.color,o)
 }
 let pos=[x+dx,y,z]
 if(p.shape==='roller')return cyl(id,label,g,pos,l,w,'y',color||p.color,o)
 if(p.shape==='wheel')return cyl(id,label,g,pos,w,l,'x',color||p.color,o)
 return box(id,label,g,pos,[l,w,h],color||p.color,o)
}
// Retain the engineered sector, pitch profiles, primer spoke layout, slide slots and packaging datums.
for(let p of M.parts){
 const id=p.id,[x,y,z]=pt(id),s=Math.sign(y),size=p.size.map(q=>q/25.4)
 if(['frame','bumper','drive','control','power'].includes(p.role))continue
 if(/^(pickup|crash_beam|drum|hood_1|hood_2|fold_jack|hood_motor|floor_[1-8]|Tower_0|riser|throat|feed_idler|hopper_panel|front_rail|front_hem|feed_divider)$/.test(id)||/_(root|nose|slack|tight|fold_out|fold_shaft_cap|pull\d|return\d|drive_|end_|bank_loop|primer_input)/.test(id)||/^net_\d/.test(id))continue
 if(/(X60|_motor|_x60)$/.test(id)){
  let g=id==='fold_motor'?P:id.includes('floor')?F:id.includes('backer')?B:id.includes('x60')?A:S
  motor(id,g,x,y,z,size[1],s||1,g);continue
 }
 if(p.role==='intake'){
  original(p,/fold_|_tower/.test(id)?P:A,id.includes('cheek')?teal:undefined);continue
 }
 if(p.role==='score'){
  let isH=p.motion||/^(sync|Idler_|Input_|Lower_|Upper_)/.test(id)
  let spin=/60T|Main_live|endcap|Input_40/.test(id)?'drum':/36T|spindle/.test(id)?'motor':/20T/.test(id)?'live':undefined
  original(p,isH?W:S,id.includes('sector')?teal:/60T|10T/.test(id)?gold:/36T/.test(id)?al:/carrier/.test(id)?black:undefined,{spin});continue
 }
 if(/flex_|primer|backer|feed_gearbox/.test(id)){
  original(p,B,/flex_-?\d+$|^primer$/.test(id)?mint:undefined,{spin:/flex_|primer_(hex|20T|input|stop|tail)|^primer$/.test(id)?'primer':undefined});continue
 }
 if(/track|anchor|bow|lip_tab|panel|guide\d|stay|soft_mount|post|brace|tie|feed_lip|flank|riv/.test(id)){
  original(p,H,id.endsWith('flank')?'#82b7bf':undefined,id.endsWith('flank')?{alpha:.34,material:'Polycarbonate'}:{});continue
 }
 original(p,F)
}
// Cartridge pickup. The compliant sleeve touches before the bumper traps the ball.
const intake={...arm,spin:'pickup'}
ring('pickup_tube','1.5 in cross tube',A,[nose,0,nz],1.5,1.375,25.4,'y',al,intake)
sleeve('pickup',A,nose,0,nz,1.375,25.4,1.5,ink,intake,12)
plate('crash_beam','2 × 1 impact tube',A,'y',0,25.8,rect(23.52,8.46,1,2),[rect(23.52,8.46,.875,1.875)],teal,arm)
for(let i=0;i<8;i++)roll('floor_'+(i+1),F,10.02-i*1.51,9.06-i*.254,24.3,1.25,i<4?black:teal,i<4?'bank1':'bank2',6)
for(const [i,x,z] of [['Tower_0',-.21,14.04],['riser',-3.35,7.48],['throat',-1.95,7.22],['feed_idler',-4.83,7.7]])roll(i,F,x,z,24.3,1.25,steel,i==='Tower_0'?'tower':'idler',3)
cyl('fold_jack','Common fold output',P,[jx,0,7.37],.48,27.78,'y',steel,{spin:'fold'})
// Live rear drum and twin driven exit rollers.
ring('drum','4 in barrel core',S,[X,0,Z],3.79,3.665,23.57,'y',al,{spin:'drum',n:56})
sleeve('drum_band',S,X,0,Z,2,23.57,3.79,black,{spin:'drum'},12)
for(let id of ['hood_1','hood_2']){
 const [x,,z]=pt(id),o={...hood,spin:'live'}
 ring(id,'Live hood tube',W,[x,0,z],1.34,1.216,25.64,'y',al,o)
 sleeve(id+'.skin',W,x,0,z,.75,25.62,1.34,teal,o,8)
 for(let s of sides)ring(id+'.core'+s,'Drive insert',W,[x,12.48*s,z],1.215,.444,.66,'y',steel,o)
}
const [sx,,sz]=pt('sync'),hy=13.59,hx=-10.65
// Secondary hood drive uses a 735 mm loop. The input sits behind the primer.
const hz2=sz-Math.sqrt(((735-16*5)/50.8)**2-(hx-sx)**2)
motor('hood_motor',W,hx,10.4,hz2,3.43,1,'hood trim')
cyl('trimshaft','Reducer output shaft',W,[hx,12.93,hz2],.375,1.75,'y',steel)
cyl('trimsleeve','Clamp extension',W,[sx,13.56,sz],.44,.57,'y',steel)
for(let [name,x,z] of [['input',hx,hz2],['output',sx,sz]])gear('trim.'+name,W,x,hy,z,16,.49,.286,.445)
openLoop('trim.belt',W,hx,hz2,sx,sz,hy,.495,.059,.278)
for(let s of sides){
 let k=s>0?'l.':'r.'
 const point=(x,y,z)=>[x,s*y,z]
 for(const [key,x,z] of [['nose',nose,nz],['root',12,9]]){
  race(k+key,A,x,13.025*s,z,.959,.5,.245,arm)
  cyl(k+key+'.stub','Pickup live spindle',A,point(x,12.98,z),.499,1.32,'y',al,intake)
  gear(k+key+'.pulley',A,x,13.34*s,z,24,.742,.32,.5,intake,teal)
  for(let a of sides)ring(k+key+'.rim'+a,'Pulley flange',A,point(x,13.34+a*.18,z),1.64,.51,.035,'y',gold,intake)
  cyl(k+key+'.ret','Flanged retainer',A,point(x,13.572,z),.608,.068,'y',al,intake)
  cyl(k+key+'.cap','Shaft screw',A,point(x,13.63,z),.36,.045,'y',black,{...intake,n:6})
 }
 openLoop(k+'pickup.loop',A,12,9,nose,nz,s*13.34,.744,.079,.32,arm)
 ring(k+'pickup.plug','Removable tube plug',A,point(nose,12.6,nz),1.372,.5,.596,'y',gold,intake)
 // Narrow outboard chain. Both sides share the jackshaft. #25 pitch, 44 links.
 const C=Math.hypot(12-jx,1.63),alpha=Math.atan2(1.63,12-jx)
 for(let [tag,x,z,n,o] of [['input',jx,7.37,12,{spin:'fold'}],['output',12,9,18,arm]]){
  const r=.125/Math.sin(Math.PI/n)
  gear(k+tag+'.sprocket',P,x,13.814*s,z,n,r+.026,.127,.48,o,steel)
  ring(k+tag+'.washer','Flush clamp ring',P,point(x,13.92,z),.73,.486,.066,'y',gold,o)
  cyl(k+tag+'.nut','Low profile locknut',P,point(x,13.966,z),.425,.026,'y',black,{...o,n:6})
 }
 const r=.125/Math.sin(Math.PI/12),R=.125/Math.sin(Math.PI/18),edge=Math.acos((r-R)/C)
 const route=[]
 for(let [x,z,rad,t,total,count] of [[12,9,R,-edge,2*edge,10],[jx,7.37,r,edge,2*Math.PI-2*edge,6]]){
  for(let i=0;i<=count;i++)route.push([x+rad*Math.cos(alpha+t+total*i/count),z+rad*Math.sin(alpha+t+total*i/count)])
  const end=route.at(-1),next=x===12?[jx+r*Math.cos(alpha+edge),7.37+r*Math.sin(alpha+edge)]:route[0]
  for(let i=1;i<14;i++)route.push(end.map((v,j)=>v+(next[j]-v)*i/14))
 }
 route.forEach(([x,z],i)=>{
  const [u,v]=route[(i+1)%route.length]
  cyl(k+'pin'+i,'#25 roller pin',P,point(x,13.81,z),.117,.287,'y',steel,{n:10})
  for(let b of sides)box(k+'link'+i+'.'+b,'Chain plate',P,point((x+u)/2,13.81+b*(.086+i%2*.034),(z+v)/2),[Math.hypot(u-x,v-z)+.088,.031,.139],i%2?black:al,{angle:[0,-Math.atan2(v-z,u-x),0]})
 })
 for(let [i,x,z] of [[0,9.41,4.03],[1,11.88,4.03],[2,12.68,6.50]])bolt(k+'base'+i,P,point(x,12.9,z),'y',s)
 for(let [i,x,z] of [[0,12.640,7.64988],[1,10.63552,9.14631]])cyl(k+'stop'+i,'Pivot stop · urethane',P,point(x,13.022,z),.43,.244,'y',gold)
 for(let [i,z] of [[1,7.79],[2,8.89]])ring(k+'sleeve'+i,'Beam crush sleeve',A,point(23.65,12.57,z),.408,.255,.66,'y',al,arm)
 // Shared drive flange, servable from the side. The screen is translucent polycarbonate.
 for(let [i,x,z] of [[0,X,Z],[1,-10.076,17.58],[2,-11.438,14.848]]){
  ring(k+'face'+i,'Gear boss',S,point(x,12.806,z),i?.91:1.14,i?.477:.637,.032,'y',steel)
  no(6,(j,a)=>cyl(k+'boss'+i+'v'+j,'Flange screw',S,point(x+.393*Math.cos(a),12.834,z+.393*Math.sin(a)),.103,.048,'y',gold,{n:6}))
 }
 const guard=[[-13.405,12.96],[-12.75,12.36],[-7,12.36],[-5.75,13.84],[-5.75,16.53],[-9.04,19.42],[-11.43,19.42],[-13.405,16.28]]
 plate(k+'gearShield','Removable gear guard',S,'y',s*13.865,.067,guard,[[-12.92,14.86,.095],[-10.17,19.09,.095],[-7.75,12.67,.095]],'#6092ae',{alpha:.3,material:'Polycarbonate'})
 for(let [i,x,z] of [[1,-12.92,14.86],[2,-10.17,19.09],[3,-7.75,12.67]]){
  cyl(k+'guardStud'+i,'Guard pillar',S,point(x,13.05,z),.16,1.61,'y',al)
  cyl(k+'guardCap'+i,'Guard button screw',S,point(x,13.933,z),.294,.064,'y',gold,{n:12})
 }
 for(let i=0;i<8;i++){
  const x=10.02-i*1.51,z=9.06-i*.254,spin=i<4?'bank1':'bank2',y=12.49
  gear(k+'roller'+i,F,x,s*y,z,15,.458,.265,.377,{spin},i<4?steel:gold)
  cyl(k+'collar'+i,'Roller snap collar',F,point(x,12.697,z),.5,.115,'y',al,{spin})
  if(i%4!==3&&(i%2===0)===(s===1))openLoop(k+'short'+i,F,x,z,x-1.51,z-.254,s*y,.464,.062,.254)
 }
 const j=s>0?4:3
 // Synchronous primer pulleys on both shaft ends.
 for(let a of [-1,1])ring(k+'idler_flange'+a,'Primer belt flange',B,point(-4.65,12.78+a*.28,4.48),1.47,.51,.044,'y',al)
 gear(k+'primerInput',B,-4.65,12.78*s,4.48,20,.62,.49,.5,{spin:'primer'})
 for(let [name,x,z] of [['ram',jt(),7.37],['inlet',-1.95,7.22],['outlet',-3.35,7.48]])cyl(k+name,'Retained spindle',F,point(x,12.78,z),.326,.125,'y',gold,{n:6})
 function jt(){return jx}
 for(let [i,x,z] of [[0,10.74,10.86],[1,2.81,10.02],[2,-3.05,9.04]]){
  box(k+'eye'+i,'Through-beam sensor '+(s===1?'receiver':'emitter'),N,point(x,i?12.75:12.58,z),[.58,.41,.68],black)
  cyl(k+'lens'+i,'Optical aperture',N,point(x,i?12.512:12.342,z),.25,.072,'y',red)
  box(k+'bracket'+i,'Sensor L bracket',N,point(x,i?12.83:12.60,z-.466),[.59,i?.72:.38,.254],teal)
 }
}
// Polycarbonate ram, rear bulkhead, tensioned cords. Leave side runners visible for service.
const glass={alpha:.27,material:'Polycarbonate'},face={motion:'slide',slide:1}
plate('hopper_panel','Clear pressure wall',H,'x',24.881,.0625,rect(0,16.885,27.74,8.95),sides.flatMap(s=>[12.92,16.885,20.85].map(v=>[s*13.65,v,.081,16])),'#65a7bb',{...face,...glass})
box('feed_divider','Rear bulkhead',H,[1.52,0,17.845],[.12,25.59,7.15],'#87abbc',glass)
cyl('front_hem','Floating hem',H,[24.94,0,12.33],.14,27.4,'y',teal,face)
cyl('front_rail','Net attachment spar',H,[24.94,0,21.5],.28,27.74,'y',teal,face)
for(let s of sides){
 for(let [i,h] of [12.92,16.885,20.85].entries())ring('clamp'+s+i,'Panel load washer',H,[25.038,s*13.65,h],.393,.161,.02,'x',gold,face)
 for(let level of [17.88,21.04]){
  for(let n=0;n<3;n++)for(let edge of sides){
   const f=n/2,y=13.69+n*.11,x=7.55+11.6*f
   box('glide'+[s,level,n,edge].join('_'),'Captured slide flange',H,[x,s*y,level+edge*(n?.295:.332)],[11.37,.105,.048],n===2?teal:steel,{motion:'slide',slide:f})
  }
 }
 for(let i=0;i<10;i++){
  const x=2.8+.98*i
  cyl('fix.'+s+'.'+i,'Track flush fastener',H,[x,s*13.624,21.04],.158,.043,'y',al,{n:12})
 }
}
// One PowerTye 50152 net, approximated from the published external
// dimensions. Eight cells per direction approximate its nominal 2 in pitch.
// As the ram closes, alternate rows gather so no length falls below 15 in.
const net={catalog:'net',source:'PowerTye 50152 · dimensional model',material:'Nylon-sheathed bungee',n:12}
const cord=4.4/25.4,span=26.32,netZ=21.65
for(let i=0;i<=8;i++){
 const f=i/8,x=1.86+f*22.88,zig=i%2?-1:1
 cyl('weft'+i,'50152 · cross cord',H,[x,0,netZ],cord,span+cord,'y',black,{...net,motion:'net',slide:f,zig})
 if(i<8)for(let j=0;j<=8;j++){
  const slide=(i+.5)/8
  cyl('warp'+i+'.'+j,'50152 · elastic return',H,[1.86+22.88*slide,(j-4)*span/8,netZ+cord],cord,22.88/8,'x',black,{...net,motion:'warp',slide,zig})
 }
 if([1,4,7].includes(i))for(const s of sides){
  // 2 x 1.25 x 0.25 in ABS hook envelope, open upper throat. Retention
  // tails between the eye and the slide are left to the physical fit test.
  const profile=[[-.58,-.42],[-.32,-.15],[-.3,.18],[-.18,.25],[.21,.25],[.38,.10],[.38,-.23],[.18,-.23],[.18,.02],[.12,.10],[-.10,.10],[-.16,.02],[-.16,-.14],[.54,-.72],[.67,-1.15],[.62,-1.48],[.40,-1.75],[-.20,-1.75],[-.45,-1.47],[-.45,-1.2],[-.23,-1.2],[-.23,-1.42],[-.1,-1.53],[.27,-1.53],[.42,-1.36],[.42,-1.15],[.25,-.93]]
  plate('cargoHook'+i+'.'+s,'50152 · adjustable hook',H,'z',netZ-cord/2-.125,.25,profile.map(([u,v])=>[x+u,s*(12.5+v)]),[],black,{...net,material:'ABS',motion:'net',slide:f})
 }
}
// Rear truss. Bridge the gap between the pod clearance and the shooter bearing plates.
for(let s of sides){
 const k=s<0?'rt.':'lt.',seat=(x,y,z)=>[x,y*s,z]
 const outline=[[-12.96,3.89],[-12.67,3.6],[-8.72,3.6],[-8.32,4.08],[-8.28,8.64],[-9.51,10.22],[-9.47,11.52],[-10.65,13.63],[-12.76,13.63],[-13.04,12.62]]
 const foot=[[-12.5,4.54],[-9.33,4.54],[-11.77,7.18],[-12.5,7.18]]
 const side=[[-11.09,7.36],[-8.85,4.98],[-8.85,8.21],[-9.52,8.8],[-10.37,7.93]]
 const top=[[-12.48,8.22],[-12.09,8.22],[-11.67,10.49],[-10.36,10.78],[-11.11,12.71],[-12.48,12.71]]
 const mounts=[[-12.09,4.09],[-9.2,4.09],[-11.82,7.74],[-11.33,13.42],[-12.05,13.42]]
 plate(k+'truss','Pocketed tower doubler',S,'y',s*12.906,.177,outline,[foot,side,top,[hx,hz2,.5625],...mounts.map(([x,z])=>[x,z,.128])],black)
 for(let [i,[x,z]] of mounts.entries()){
  const foot=i<2
  const b=foot?13.52:12.36
  ring(k+'bridge'+i,'Through-bolt standoff',S,seat(x,foot?13.247:12.59,z),.34,.253,foot?.50:.455,'y',al)
  bolt(k+'fastener'+i,S,seat(x,foot?12.8175:12.9945,z),'y',foot?-1:1)
 }
 box(k+'foot','Rear rail seat',S,seat(-10.75,13.627,4.078),[4.35,.26,.956],teal)
 for(let i=0;i<3;i++){
  const x=-12.39+1.6*i
  ring(k+'ferrule'+i,'Rail reinforcement',S,seat(x,13.62,3.085),.38,.255,.886,'z',steel)
  bolt(k+'hold'+i,S,seat(x,13.62,4.556),'z',1)
 }
 for(const [i,y,w] of [[0,13.076,.138],[1,12.51,.57]]){
  ring(k+'pivot'+i,i?'Reducer stand-off':'Outer bearing flange',W,seat(hx,y,hz2),1.28,.89,w,'y',i?teal:gold)
 }
 if(s>0)race(k+'mount',W,hx,12.9,hz2,1.124,.38,.17)
 else cyl(k+'cover','Blanking plate · service port',W,seat(hx,12.89,hz2),1.12,.18,'y',steel)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  cyl(k+'mountKey'+i,'Retainer screw',W,seat(hx+.518*Math.cos(a),13.18,hz2+.518*Math.sin(a)),.113,.072,'y',black,{n:6})
 }
 // Hood protection on the rear and roll-off lips along the shaft.
 for(let i=0;i<4;i++){
  const z=5.23+i*.55
  box(k+'id'+i,'Tower register',S,seat(-12.75,13.002,z),[.19,.012,.093],gold)
 }
 for(let i=0;i<4;i++){
  const x=4.43+i*1.01
  for(let a of [-1,1])cyl(k+'netTab'+i+'_'+a,'Net slider guide rivet',H,seat(x,13.32,19.46+a*1.58),.15,.076,'y',gold,{n:12})
 }
}
// Interlocked return, independent of payload. Net crown check uses a level upper bound.
const profile=M.wall_schedule_in.map(([a,x])=>[a,13.34+(x-13.34)*11.6/12])
const model={name:'1833 Dumper F · F3',parts,mesh,profile,route:M.paths[0].points.map(p=>p.map(v=>v/25.4)),drives:M.drives,jx}
for(let p of parts){
 p.material??=p.motor?'Motor assembly':/tire|tread|stop ·|hose|loom/i.test(p.label)?'Elastomer':/wire|lead|harness/i.test(p.label)?'Insulated wire':/bearing|socket|bolt|screw|chain|retainer|race|nut|washer|axle|shaft|pinion|spindle/i.test(p.label)?'Steel':/Bumpers/.test(p.group)?'Foam and fabric':'Aluminum'
}
require('./Library/install.cjs')(model)
require('./profile.cjs')(model)
fs.writeFileSync('model.json.gz',gzipSync(JSON.stringify(model),{level:9}))
