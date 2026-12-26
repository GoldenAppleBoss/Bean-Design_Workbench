'use strict'
// Axial stations are absolute Y in inches. Left and right share each cut.
const shapes=require('./coupling.json')
const hardware=require('./transfer.json')
const {chainAxis}=require('../motion.js')
const assert=require('node:assert/strict')
module.exports=function connect(M){
 const ids=new Map(M.parts.map(p=>[p.id,p])),defs=new Map()
 const get=id=>{const p=ids.get(id);assert(p,id);return p}
 function create(base,id){
  const p={...base,id}
  delete p.spin;delete p.catalog;delete p.sourcing
  assert(!ids.has(id));ids.set(id,p);M.parts.push(p)
  return p
 }
 function fit(p,key,pos,flip,label,src,angle=0){
  const data=shapes[key]||hardware[key],ref=key+(flip?'R':'L')
  if(!defs.has(ref)){
   const [v,t]=data.mesh
   defs.set(ref,M.mesh.push(flip?[v.map((q,i)=>i%3===1?-q:q),t.map((q,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:q)]:[v,t])-1)
  }
  Object.assign(p,{mesh:defs.get(ref),angle:[0,angle,0],pos,size:data.size.slice(),label})
  if(src){p.source=src;delete p.sourcing}
  return p
 }
 const at=(p,y)=>{p.pos=[p.pos[0],Math.sign(p.pos[1])*y,p.pos[2]]}
 const phase=chainAxis+Math.PI/18
 const jack=get('fold_jack')
 fit(jack,'jack',jack.pos,false,'Fold jackshaft · 26.762 in rounded hex',null,-chainAxis)
 for(const p of M.parts)if(p.motion==='chain')at(p,13.306+Math.abs(p.pos[1])-13.81)
 for(const s of [-1,1]){
  const h=s>0?'l':'r',k=h+'.',flip=s<0
  const point=(x,y,z)=>[x,s*y,z],root=y=>point(12,y,9)
  const arm=get(h+'_cheek'),tower=get(h+'_tower')
  fit(arm,'cheek',arm.pos,flip,'Drive cheek · piloted bearing and nine bolt circle')
  fit(tower,'tower',tower.pos,flip,'Grounded pivot tower · inboard counterbores')
  const bearing=fit(create(tower,k+'pivot.ground'),'pickupBearing',root(12.8156),!flip,'Grounded 13.75 mm bearing · 1 in OD','Transfer · WCP-2058')
  bearing.material='Steel';bearing.color='#95a0a9'
  const axis=y=>point(jack.pos[0],y,jack.pos[2])
  fit(create(bearing,k+'input.ground'),'bearing',axis(12.8219),flip,'Grounded jackshaft bearing · 7/8 in OD','Transfer · WCP-2057')
  fit(create(jack,k+'input.sleeve'),'jackSeat',axis(13.09675),flip,'Jackshaft spacer · 0.2685 in','WCP hardware · WCP-1142',Math.PI/6-chainAxis).spin='fold'
  fit(get(k+'root.race0'),'bearing',root(13.1073),!flip,'Rotating 13.75 mm cheek bearing · 7/8 in OD','Transfer · WCP-2057')
  fit(get(k+'root.cap'),'flange',root(13.203),flip,'Driven 6061 shoulder ring · 0.106 in','WCP hardware · WCP-1315')
  fit(get(k+'output.sprocket'),'gear',root(13.306),false,'18T driven web · nine holes',null,-phase)
  for(let i=0;i<9;i++){
   const a=phase+i*2*Math.PI/9
   const bolt=fit(create(arm,k+'fold.bolt'+i),'socket',point(12+.516*Math.cos(a),13.229,9+.516*Math.sin(a)),flip,
    'Low-head #4-40 × 0.313 in · pickup flange','Coupling · WCP-2355')
   bolt.material='Steel';bolt.color='#798b9e'
  }
  at(get(k+'input.sprocket'),13.306)
  at(get(k+'input.washer'),13.396625)
  at(get(k+'input.nut'),13.256)
  for(const end of ['root','nose']){
   const p=get(k+end+'.pulley'),x=p.pos[0],z=p.pos[2]
   fit(p,'pulley',point(x,13.629,z),flip,'24T HTD 5M · reseated flanges for 6 mm')
   const nose=end==='nose'
   fit(create(p,k+end+'.sleeve'),end+'Seat',point(x,nose?13.25775:13.35795,z),flip,
    'Bearing to pulley spacer · '+(nose?'0.4205':'0.2201')+' in','WCP hardware · WCP-1142').spin='pickup'
   if(nose)fit(get(k+'nose.stub'),'noseAxle',point(x,12.9975,z),flip,'Nose shaft · WCP 1/2 in rounded hex')
   at(get(k+(nose?'nose.ret':'output.washer')),13.690625)
   at(get(k+(nose?'nose.cap':'output.nut')),13.55)
  }
  const belt=get(k+'pickup.loop')
  at(belt,13.629)
  belt.size=[belt.size[0],6/25.4,belt.size[2]]
  require('./belts.cjs').fitter(M,ids)(belt.id,'PickupFinal',10.5,-2.95,.756,.070,6/25.4,'Pickup · 135T × 6 mm fitted backing')
 }
 const [jx,,jz]=jack.pos,x=8.97,z=jz-Math.sqrt((37.5/25.4)**2-(x-jx)**2),y=5.245
 const top=z-1-.1875
 const deck=get('r_fold_base'),web=get('l_fold_base')
 fit(get('belly'),'belly',[0,0,1.1],false,'Belly pan · truss mounting holes')
 fit(web,'web',[7.535,0,(top+1.16)/2],false,'Motor support web · 1/4 in 6061-T6','Transfer · WCP-1317')
 fit(deck,'deck',[8.76,2.75,top+.09375],false,'Reduction saddle · 3/16 in 6061-T6','Transfer · WCP-1316')
 const make=(id,key,pos,label,sku,angle=0,flip=false)=>{
  const source=(sku==='1142'?'WCP hardware':sku==='0799'?'Coupling':'Transfer')+' · WCP-'+sku
  const p=fit(create(jack,'fold_'+id),key,pos,flip,label,source,angle)
  if(['0034','0523','2057','0799'].includes(sku)||key==='inside'||key==='outside'){
   p.material='Steel';p.color='#a4b2bb'
  }
  return p
 }
 make('face','face',[x,4.34375,z+.535],'Bearing support · 3/16 in 6061-T6','1316')
 make('center','bearing',[jx,4.3594,jz],'Jackshaft midspan bearing · 7/8 in OD','2057')
 for(const s of [-1,1])make('face.bolt'+s,'button',[x+s,4.28125,z],'Bearing support screw · #10-32 × 3/8 in','0034')
 function vertical(id,x,y,seat,under){
  const bolt=make(id,'button',[x,y,seat+(under?1:-1)*.15625],'Bracket screw · #10-32 × 3/8 in','0034',0,under)
  bolt.angle=[Math.PI/2,0,0]
 }
 for(const y of [-5.6,-4.6,4.6,5.6])vertical('web.bolt'+y,7.535,y,1.04,true)
 for(const y of [1.47,2.75,4.03])vertical('deck.bolt'+y,7.535,y,z-1,false)
 for(const u of [8.47,9.47])for(const v of [1.75,3.75])vertical('planet.bolt'+u+'.'+v,u,v,top,true)
 function rotor(...args){
  const p=make(...args);p.spin='fold';return p
 }
 // Two matched 30T belts. Index the PlanetaryX socket exactly one tooth
 // ahead of the jack, giving equal tooth phase on both open spans.
 const clock=2*Math.PI/15-chainAxis,end=6.00625
 rotor('driver','driver',[x,(3.752+end)/2,z],'Planetary output · tapped rounded hex','0914',clock)
 const planes=[['',y-.28125],['2',y+.28125]]
 for(const [label,u,v,angle] of [['driver',x,z,clock],['idler',jx,jz,-chainAxis]]){
  for(const [suffix,w] of planes)for(const [key,offset] of [['inside',-.229137],['teeth',0],['outside',.229137]]){
   const part=rotor(label+suffix+'.'+key,key,[u,w+offset,v],'15T reduction pulley · '+key,'1420',angle)
   if(key==='teeth')part.color='#15988e'
  }
  const start=label==='driver'?4.24:4.5
  rotor(label+'.seat',label+'Seat',[u,(start+y-.5625)/2,v],'15T shoulder spacer','1142',angle+Math.PI/6)
 }
 rotor('driver.outer','driverEnd',[x,end-.099375,z],'15T end spacer','1142',clock+Math.PI/6)
 rotor('driver.washer','retainer',[x,end+.015625,z],'5/8 in OD shaft washer','0523')
 rotor('driver.screw','button',[x,end-.125,z],'Ultra-low #10-32 × 3/8 in','0034')
 for(const key of ['clamp','clampScrew'])rotor('idler.'+key,key,[jx,y+.6875,jz],
   key==='clamp'?'Jackshaft clamping collar':'Jackshaft collar screw','0799',Math.PI/6-chainAxis)
 const fitBelt=require('./belts.cjs').fitter(M,ids)
 for(const [suffix,w] of planes){
  const belt=create(jack,'fold_belt'+suffix)
  belt.pos=[(x+jx)/2,w,(z+jz)/2];belt.size=[0,9/25.4,0];belt.angle=[0,0,0]
  fitBelt(belt.id,'PrimerFinal',jx-x,jz-z,.464,.062,9/25.4,'Reduction · 30T × 9 mm HTD 5M backing')
 }
 M.parts=M.parts.filter(p=>!/^(?:[lr]\.root\.ret|bat-?1(?:post|foot|sill))$/.test(p.id))
 return M
}
