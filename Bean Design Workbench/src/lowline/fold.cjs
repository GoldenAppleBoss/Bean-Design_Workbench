// Summit G, inches. Carry the same two-cartridge, half-inch-socket
// PlanetaryX stack as the winch. All three parallel shafts are inside the
// stationary left tower. The only rotating output crosses the root journal.
'use strict'
const inv=require('./bridge.cjs').involute
const U=25.4,mm=a=>a.map(x=>x*U)
module.exports=function fold(m){
 const old=new Map(m.parts.map(p=>[p.id,p])),get=id=>old.get(id)
 const [x,,z]=get('i188').center.map(n=>n/U),a=z-3.5,b=z-1.5
 const motorFace=6.08,inside=motorFace+3,outer=11.22
 const drop=/^(?:fold|pivot-screw-L-?1|Lmotor-pillar-?1|Hinge-L-(?:stud|head|nut)-?1|s184|i185|pivot-adapter-L|i199)$/
 m.parts=m.parts.filter(p=>!drop.test(p.id))
 const built=[]
 function add(id,label,center,size,opts={}){
  const p={id,label,role:'intake',tasks:['acquire'],center:mm(center),size:mm(size),shape:'box',
   angles:[0,0,0],color:'#9eafbc',material:'6061-T6',kg:.014,...opts}
  built.push(id);m.parts.push(p);return p
 }
 // Duplicate only the physical stack and fastening hardware, with factory
 // phase intact. The output's four face screws attach to our own rear cover.
 for(const id of ['Z174','Z175',...m.parts.filter(p=>/^PX-(?!bracket)/.test(p.id)).map(p=>p.id)]){
  const p=structuredClone(get(id))
  p.id=id==='Z174'?'fold':id==='Z175'?'fold-PX-in':'fold-'+id
  p.role='intake';p.tasks=['acquire'];delete p.cg
  p.center=p.center.map((v,i)=>v-get('Z174').center[i]+mm([x,motorFace,a])[i])
  if(id==='Z174')p.label='Fold · Kraken X60'
  if(id==='Z175')p.label='Fold · PlanetaryX SplineXS input'
  if(p.vendor==='px4')p.stageSKU='WCP-1474'
  m.parts.push(p);built.push(p.id)
 }
 const ring=(id,label,h,start,end,d,opts={})=>add(id,label,[x,(start+end)/2,h],[d,end-start,d],
  {shape:'roller',bore:0,material:'4140 alloy steel',color:'#5b6973',...opts})
 // .875 OD journal cartridges. Separate steel hex inner and bronze outer
 // lands expose the running fit; press and lubricant are bench decisions.
 function bearing(key,h,start,end,clock){
  ring('fold-seat-'+key,'Sleeve · SAE 660 bronze',h,start,end,.875,{bore:.689,material:'SAE 660 bronze',color:'#bd9253'})
  ring('fold-race-'+key,'Hardened journal · broached',h,start,end,.6875,{hexBore:.502,angles:[0,clock,0]})
 }
 const face=9.205
 const rear=add('fold-back','Gearbox · removable motor backplate',[x,(inside+face)/2,a],[3.72,face-inside,6.16],{
  web:[[-1.91,-1.38],[1.81,-1.38],[1.81,4.78],[-1.91,4.78]],
  holesY:[...get('PX-bracket').holesY,[0,2,.875],[0,3.46,1.03]]})
 // A separate stationary saddle spans both standoffs behind the last
 // gear. It carries the drive-side stop pin as well as the output journal.
 add('i199','L stop ear and inner output carrier',[x,10.095,z],[3.72,.25,2.08],{
   web:[[-1.91,-.89],[.36,-.89],[.69,-1.14],[1.3,-1.14],[1.81,-.77],[1.81,.94],[-1.91,.94]],
   holesY:[[0,0,.875],[.946,-.81,.322]]})
 const pin=get('i198')
 pin.center[1]=(9.97+11.66)*U/2;pin.size[1]=(11.66-9.97)*U
 const cover=get('i188')
 cover.web=[[-2.1,-1.28],[-1.91,-1.55],[-1.91,-4.88],[1.81,-4.88],[1.81,.98],[1.42,1.34],...cover.web.slice(5)]
 cover.size=mm([3.91,.25,8.475])
 cover.holesY=[[0,0,.875],[0,-1.5,.875],[0,-3.5,.875],...cover.holesY.slice(5)]
 cover.label='L stop plate and gearbox front bearing carrier'
 const rib=get('Hinge-L-return')
 // Return welded to the original upper frame rail and the output cover.
 rib.center=mm([x-1.785,(8.43+outer)/2,9.45]);rib.size=mm([.25,outer-8.43,2.16])
 // Butt plates to the web of the return. Retain the upper stop ear.
 rear.web.splice(3,1,[-1.66,4.78],[-1.66,2.22],[-1.91,2.22])
 const stop=m.parts.find(p=>p.id==='i199')
 for(const v of stop.web)if(v[0]===-1.91)v[0]=-1.66
 // Welded box rails close the tooth volumes and connect the bearing
 // carriers. The backplate and front carrier bolt to the tapped ends.
 function rail(key,lo,hi,u,v,s,t){
  add('fold-'+key,'Fold gearbox · '+key,[x+(lo+hi)/2,(s+t)/2,(u+v)/2],[hi-lo,t-s,v-u])
 }
 rail('return',-1.91,-1.66,4.77,8.37,face,outer)
 rail('forward',1.56,1.81,4.77,10.93,face,outer)
 rail('floor',-1.66,1.56,4.77,4.94,face,outer)
 rail('cap',-1.66,1.56,10.8,10.93,face,outer)
 // The sector carrier and rear wall meet the inside of the forward rail.
 for(const v of stop.web)if(v[0]===1.81)v[0]=1.56
 // Through-ties clamp the stationary cartridge; heads against the outside
 // plate, threaded roots in the upper return and the two lower box rails.
 for(const [j,[u,h]] of [[-1.785,6.43],[1.685,6.43],[1.685,9.36]].entries()){
  rear.holesY.push([u,h-a,.158]);cover.holesY.push([u,h-z,.158])
  const wall=m.parts.find(p=>p.id===(u<0?'fold-return':'fold-forward'))
  ;(wall.holesY??=[]).push([0,h-wall.center[2]/U,.158])
  const opts={material:'Steel',shape:'roller',color:'#48515b',bore:0}
  add('fold-tie'+j,'#8 through bolt · thread root',[x+u,(8.91+11.47)/2,h],[.135,2.56,.135],opts)
  add('fold-head'+j,'#8 low head',[x+u,11.515,h],[.27,.09,.27],{...opts,hexBore:.094})
  add('fold-nut'+j,'#8 threaded barrel',[x+u,9.005,h],[.254,.15,.254],{...opts,bore:.135})
 }
 bearing('A',a,11.22,11.47,97.2)
 bearing('Bi',b,inside,face,0);bearing('Bo',b,11.22,11.47,0)
 bearing('Ci',z,9.97,10.22,6);bearing('Co',z,11.22,11.47,6)
 const hex=(id,label,h,start,end,clock)=>ring(id,label,h,start,end,.50,{hex:.5,angles:[0,clock,0]})
 hex('fold-input','16:1 socket extension · 1/2 AF',a,inside-.49,11.48,97.2)
 hex('fold-jack','Compound layshaft · 1/2 AF',b,9.015,11.485,0)
 const axle=hex('pivot-adapter-L','Fold through axle · 1/2 AF',z,9.92,12.52,6)
 axle.pivot=get('nose').pivot;axle.work_center=axle.center.slice();axle.work_angles=[0,6+axle.pivot[2],0]
 // Involute tooth zero is independent of the shaft's installed flats.
 function gear(id,h,start,end,N,phase,clock,pin,rate){
  const dia=(N+2)/20,alpha=phase+clock*Math.PI/180
  return ring(id,N+'T 20 DP · '+id.slice(5),h,start,end,dia,{teeth:N,dp:20,
   angles:[0,clock,0],hexBore:.502,web:inv(N,pin,20,alpha),foldRate:rate,
   color:pin?'#7f8c93':'#627583'})
 }
 gear('fold-pinion',a,9.46,9.84,20,Math.PI/2,97.2,false,6)
 gear('fold-wheel',b,9.46,9.84,60,-Math.PI/2,0,true,-2)
 gear('fold-counter',b,10.38,11.10,20,Math.PI/2,0,false,-2)
 gear('fold-sector',z,10.38,11.10,40,-Math.PI/2,6,true,1)
 // Retaining spacers, no gear is free to walk out of a mesh.
 for(const [k,h,clock,spans] of [['A',a,97.2,[[9.205,9.46],[9.84,11.218]]],
  ['B',b,0,[[9.207,9.46],[9.84,10.38],[11.10,11.218]]],
  ['C',z,6,[[10.222,10.38],[11.10,11.218]]]]){
   for(const [j,[lo,hi]] of spans.entries())
    ring('fold-spacer-'+k+j,'Hex spacer · bonded',h,lo,hi,.66,{hexBore:.502,angles:[0,clock,0],material:'7075-T6'})
 }
 // Gear animation uses the same signed speeds as the two meshes.
 for(const p of m.parts){
   if(/^fold-(?:input|race-A|spacer-A)/.test(p.id))p.foldRate=6
   if(/^fold-(?:jack|race-B|spacer-B)/.test(p.id))p.foldRate=-2
   if(/^fold-(?:race-C|spacer-C)/.test(p.id))p.foldRate=1
 }
 const d=m.drives.find(d=>d.bodies.includes('fold'))
 d.bodies=[...built,'i095','i096','tie','apron','Hinge-L-drive']
 d.motor='Kraken X60';d.packaging='Two WCP-1474 cartridges, 20:60 and 20:40 spur pairs, 32:25 apron timing drive.'
 m.intakeInterfaces.adapter='X60 and PlanetaryX on left, WCP-1118 SplineXS adapter on right.'
 m.intakeInterfaces.release='Check loaded torque, key fit, bushings, lubrication, tie preload, guarding and thermal limits on hardware.'
 m.intakeInterfaces.connection='Welded tower return, dual-journal output, twin dowels to left root, through-ties to each cheek.'
}

module.exports.ratio=function ratio(m){
 const p=new Map(m.parts.map(a=>[a.id,a]))
 function get(id){
  if(!p.has(id))throw Error('Missing fold component '+id)
  return p.get(id)
 }
 function coax(a,b){
  if(Math.hypot(...[0,2].map(i=>a.center[i]-b.center[i]))>.02)throw Error('Off-axis '+b.id)
 }
 const start=o=>o.center[1]-o.size[1]/2,end=o=>o.center[1]+o.size[1]/2
 const hit=(a,b)=>Math.min(end(a),end(b))-Math.max(start(a),start(b))
 const motor=get('fold')
 if(motor.vendor!=='X60winch')throw Error('Fold motor mismatch')
 let ratio=1
 for(const [i,key] of ['in','first','second','output'].entries()){
  const a=get('fold-PX-'+key)
  if(a.vendor!==['pxIn','px4','px4','pxOut'][i])throw Error('PlanetaryX part mismatch')
  coax(motor,a)
  if(Math.abs((a.center[1]-motor.center[1])/U-.375-i*.75)>.0001)throw Error('Cartridge stack gap')
  if(a.vendor==='px4'){
   if(a.stageSKU!=='WCP-1474')throw Error('Unverified stage')
   ratio*=4
  }
 }
 const A=get('fold-input'),B=get('fold-jack'),C=get('pivot-adapter-L')
 coax(motor,A)
 if(motor.center[1]+3*U-start(A)<.45*U||motor.center[1]+3*U-start(A)>.5*U)throw Error('Socket insertion')
 function keyfit(shaft,driven){
  coax(shaft,driven)
  if(hit(shaft,driven)<driven.size[1]-.01||shaft.hex!==.5||driven.hexBore!==.502||
    Math.abs(shaft.angles[1]-driven.angles[1])>.01)throw Error('No keyed engagement '+driven.id)
 }
 for(const [u,v,S,T] of [['pinion','wheel',A,B],['counter','sector',B,C]]){
  const a=get('fold-'+u),b=get('fold-'+v)
  keyfit(S,a);keyfit(T,b)
  for(const o of [a,b]){
   const r=o.web.map(([x,z])=>Math.hypot(x,z)),high=Math.max(...r)-1e-6
   const tips=r.filter((v,i)=>v>high&&r[(i+1)%r.length]<=high).length
   if(tips!==o.teeth||Math.abs(high-(tips+2)/(2*o.dp))>.0001)throw Error('Tooth geometry '+o.id)
  }
  const pitch=(a.teeth+b.teeth)*U/(2*a.dp)
  if(a.dp!==b.dp||Math.abs(Math.hypot(...[0,2].map(i=>b.center[i]-a.center[i]))-pitch)>.02||hit(a,b)<9)throw Error('Lost mesh '+u)
  ratio*=b.teeth/a.teeth
 }
 keyfit(C,get('Hinge-L-drive'));keyfit(C,get('i095'))
 for(const [shaft,names] of [[A,['A']],[B,['Bi','Bo']],[C,['Ci','Co']]]){
  for(const name of names){
   keyfit(shaft,get('fold-race-'+name))
   coax(shaft,get('fold-seat-'+name))
  }
 }
 return ratio
}
