// Generate Summit revision E without changing the original study or match model.
// Source CAD is mm. Shop dimensions and linkage pivots below are inches.
const fs=require('node:fs'),path=require('node:path')
require('./transport.js')
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'dist/assets/lowline')
const old=JSON.parse(fs.readFileSync(path.join(root,'dist/assets/robots/summit-master.json')))
const A=LowFeed.arch, parts=[], unit=25.4, rad=Math.PI/180, mm=x=>+(x*unit).toFixed(6), asIn=x=>x/unit
const I=[[1,0,0],[0,1,0],[0,0,1]], alongY=(s=1)=>[[1,0,0],[0,0,s],[0,-s,0]]
const arm=[10.999,9.65,103.5],apron=[12.39,8.94,115],rocker=[10.6,11.95,120]
const metal='#b2bec8',black='#273342',clear='#adcada'
const mat=b=>b.role==='bumper'?(/foam/.test(b.label)?'Fabric and foam':'Plywood'):
 /web|hem|Woven|Bow link/.test(b.label)?'Woven restraint':
 /belt carrying|belt return|belt span|span |Winch chain/.test(b.label)?'Transmission':
 /fence|guide shield|window|throat leaf|canopy/.test(b.label)?'Polycarbonate':
 /line|rope run/.test(b.label)?'Cord':
 /rubber|friction|sleeve|shoe/.test(b.label)?'Elastomer':
 /drive|reducer|rotary actuator|motor|cassette|camera|cartridge/.test(b.label)?'Actuator envelope':
 /pinion|axle|pin |screw|bearing|shaft|retainer|spindle|bolt/.test(b.label)?'Steel':
 b.role==='control'||b.role==='power'?'Electrical allocation':'6061-T6'
const pick=k=>parts.find(b=>b.id===k)
const stock=(b,key,rotation=I,kg=b.kg)=>Object.assign(b,{vendor:key,rotation,kg})
const paint=b=>{
 b.material=b.vendor?'Supplier model':mat(b)
 if(b.role==='bumper'&&b.material==='Fabric and foam')b.color='#1856bf'
 else if(b.material==='Polycarbonate')b.color=clear
 else if(b.material==='6061-T6')b.color=metal
 else if(['Steel','Cord'].includes(b.material))b.color='#68798a'
 else if(b.role!=='bumper')b.color=black
}
function part(id,role,label,c,size,kg,shape='box',ex={}){
 const b={id,role,label,center:c.map(mm),size:size.map(mm),angles:[0,0,0],kg,shape,...ex}
 parts.push(b);return b
}
function placement(b,x,y,z){
 b.center=[x,y,z].map(mm);return b
}
function axis(id,role,name,x,y,z,d,width,kg,opts={},key){
 let b=part(id,role,name,[x,y,z],[d,width,d],kg,'roller',opts)
 return key?stock(b,key,alongY()):b
}
function span(id,role,name,P,Q,y,width,thickness,kg,opts={},offset=0){
 const dx=Q[0]-P[0],dz=Q[1]-P[1],L=Math.hypot(dx,dz)
 return part(id,role,name,[(P[0]+Q[0])/2-offset*dz/L,y,(P[1]+Q[1])/2+offset*dx/L],
   [L,width,thickness],kg,'box',{angles:[0,-Math.atan2(dz,dx)/rad,0],...opts})
}
const steer=[[0,-1,0],[1,0,0],[0,0,1]]
const motors={
 fold:[10.999,11.03,9.65,'X44',1],pickup:[10.999,-11.03,9.65,'X44',-1],
 Lowermotor:[-11.26,-10.24,11.5,'X60',1],Uppermotor:[-6.57,10.24,19.6234,'X60',-1],
 Lbelt:[-6.89,9.155,9.64,'X44',-1],Rbelt:[-6.89,-9.155,9.64,'X44',1],
 Z174:[-6.48,3.32,5.6,'X60',1],Q19:[10.84,-8.55,17.6,'X44',1]}
for(let b of structuredClone(old.parts)){
 let {role,id,label}=b,[x,y,z]=b.center.map(asIn),s=Math.sign(y)||1
 if(role==='drive'||/^(i1(0[0-9]|1[012]|1[89]|2[0-9]|30|3[6-9]|4[0-8]))$/.test(id)||['nose','bend','crest','i099','i117','i135'].includes(id))continue
 if(role==='score'&&!/motor|spacer/i.test(label))continue
 if(role==='structure'&&/bearing race/.test(label))continue
 if(/belt cap|pitch ramp|launch lip|belt coupler|belt reducer|drive tracking|keyed plug|tread marker|R output axle|L output axle/.test(label))continue
 if(b.work_center)b.pivot=id==='apron'?apron:arm
 if(b.role==='structure'&&Math.abs(x+6.44)<1.1&&z>18.5){x-=.08;z-=.14;placement(b,x,y,z)}
 if(/bearing round/.test(label))b.bore=.875
 if(role==='frame'&&label.includes('perimeter')){
   const side=b.size[0]>b.size[1]
   stock(b,'rail',side?[[0,0,1],[1,0,0],[0,1,0]]:[[1,0,0],[0,0,1],[0,-1,0]],.46)
   if(!side)b.rotation=[[-1,0,0],[0,0,1],[0,1,0]]
   b.center[2]=mm(2.75);b.size[side?0:1]=mm(17.25)
   b.holes=[-8.375,-7.375,-6.375,6.375,7.375,8.375]
 }
 if(role==='intake'&&/mm · drive/.test(label)){
   stock(b,'pulley18',alongY(s),.018);b.spin='grip'
 }
 if(role==='intake'&&/mm span/.test(label))b.size[1]=9
 if(/throat leaf/.test(label)){b.size[0]=mm(3.92);placement(b,-3.66,y,17.23)}
 if(/leaf pedestal/.test(label)){b.size[2]-=mm(.19);b.center[2]-=mm(.095)}
 if(role==='transfer'&&Math.abs(x+6.10)<.01)placement(b,-6.89,y,z)
 if(/belt carrying|belt return/.test(label)){b.size[0]=mm(16.41);b.center[0]=mm(1.315)}
 if(/ drive drum| idler drum/.test(label)){b.spin=s===1?'left':'right';b.bore=.375}
 if(id==='Q13'||id==='Q14'){b.spin='meter';if(id==='Q13')b.bore=.375}
 if(id==='Z175')b.label='16:1 reducer and one-way backstop · envelope'
 if(/motor flange/.test(label)){
   placement(b,id==='s336'?-11.26:-6.57,10.175*s,id==='s336'?11.5:19.6234);b.bore=1.28
 }
 if(/^(s337|s338|s356|s357)$/.test(id)){b.size[1]+=mm(.815);b.center[1]+=mm(s*.4075)}
 if(id==='battery')stock(placement(b,0,0,5.28),'battery',I,5.9)
 if(id==='c086')stock(placement(b,0,6.05,2.78),'pdh',I,.44)
 if(id==='c087')stock(placement(b,.9,-6.40,2.69),'rio',I,.335)
 if(id==='c088')stock(placement(b,-5.37,-6.48,2.65),'radio',steer,.16)
 if(id==='c089')stock(placement(b,5.86,6.62,2.99),'breaker',steer,.14)
 if(/Battery rail/.test(label)){b.size[1]=mm(3.4)}
 if(/Battery hold down/.test(label)){b.size[1]=mm(3.7);b.center[2]=mm(8.62)}
 if(motors[id]){
   let [cx,cy,cz,k,d]=motors[id];stock(placement(b,cx,cy,cz),k,alongY(d),k==='X44'?.335:.485)
   b.label=label+' · Kraken '+k
 }
 if(['Q22','J4','Q79','J17','Q40','Q97'].includes(id))b.gate=['Q40','Q97'].includes(id)?'out':'in'
 if(['Q29','Q86','Q47','Q104'].includes(id))b.rack=['Q47','Q104'].includes(id)?'out':'in'
 if(b.gate||b.rack)b.lane=s===1?1:0
 delete b.work_center;delete b.work_angles;delete b.analysis_note
 parts.push(b)
}
for(const x of [-1,1])for(const y of [-1,1]){
 let id=(y===1?'L':'R')+(x===1?'F':'R'),z=x*y===1?-x:0,r=x*y===1?0:x
 const rot=[[z,-r,0],[r,z,0],[0,0,1]]
 stock(part(id+'mod','drive',id+' X2i corner',[x*10.375,y*10.375,0],[7.1875,7.1875,6.589],2.45),'swerve',rot)
 for(const p of [6.375,7.375,8.375])for(let a of [0,1]){
  let pos=[x*(a?12.375:p),y*(a?p:12.375),1.75],key=id+'-'+a+'-'+p
  stock(part(key,'drive',id+' rail attachment',pos,[.19,.19,2.25],.009),'moduleBolt',[[1,0,0],[0,-1,0],[0,0,-1]])
 }
}
// These are assembly transforms, not a series of sampled poses.
function rotate(x,z,p,t){
 const angle=p[2]*rad*t,C=Math.cos(angle),S=Math.sin(angle)
 return [p[0]+C*(x-p[0])+S*(z-p[1]),p[1]-S*(x-p[0])+C*(z-p[1])]
}
function shaft(id,role,label,center,pivot,n,step,width,spin,d){
 let [x,z]=pivot?rotate(center[0],center[1],pivot,-1):center
 const opts={pivot,spin}
 const hex=axis(id,role,label+' · live hex',x,0,z,.5,width,.115,opts,'hex')
 for(let i=0;i<n;i++){
   let y=(i-(n-1)/2)*step
   if(d===3)y=Math.sign(y)*(4.25+(Math.abs(i-(n-1)/2)-3)*step)
   axis(id+'-W'+i,role,label+' · flex '+(i+1),x,y,z,d,1,d===3?.053:.022,opts,d===3?'flex3':'flex2')
   if(i&&!(d===3&&i===n/2))axis(id+'-D'+i,role,label+' · hex spacer',x,y-step/2,z,.741,step-1,.002,{...opts,hexBore:.502})
 }
 const edge=d===3?8.54:id==='bridge'?8.24:id==='kick'?10.61:11.68
 for(const s of [-1,1]){
  stock(axis(id+'-B'+s,role,label+' · flanged bearing',x,edge*s,z,.965,.281,.014,{pivot}),'bearing',alongY(s))
  const side=d===3?(id==='Upperdrum'?1:-1):0
  if(side===s)axis(id+'-couple',role,label+' · interface sleeve',x,s*9.38,z,1.1,1.33,.047,{spin,bore:.59})
  else if(d===3||edge<11)stock(axis(id+'-C'+s,role,label+' · clamp collar',x,s*(edge+.39),z,.96,.35,.018,{pivot,spin}),'collar',alongY(s))
 }
 return [x,z]
}
for(const id of ['nose','bend','crest'])shaft(id,'intake',id,A[id],arm,13,1.60,25.48,'grip',2)
const key=shaft('kick','intake','Counter roller',A.kicker,rocker,13,1.5,23.15,'kick',2)
const bridge=shaft('bridge','capture','Bridge',A.bridge,null,11,1.40,18.15,'meter',2)
shaft('Lowerdrum','score','Lower bank',A.lower,null,12,1.16,17.5,'lower',3)
shaft('Upperdrum','score','Upper bank',A.upper,null,12,1.16,17.5,'upper',3)
stock(axis('K-drive','intake','Counter roller drive',rocker[0],11.0,rocker[1],1.9,2.94,.335),'X44',alongY(1))
for(const s of [-1,1]){
 const u=[rocker[0],rocker[1]]
 span('K-rocker'+s,'intake','Counter roller rocker',u,key,s*10.61,.17,.85,.09,{pivot:rocker})
 span('K-post'+s,'intake','Rocker journal support',[10.6,9.65],u,s*8.29,.17,.95,.026)
 span('B-post'+s,'capture','Bridge truss',A.meter,bridge,s*8.24,.14,.97,.058)
 span('B-foot'+s,'capture','Bridge diagonal',[11.83,13.16],bridge,s*8.24,.14,.62,.033)
 for(let [k,c,p,y,spin] of [['K',key,u,11.24,'kick'],['B',bridge,A.meter,8.93,'meter']]){
  let role=k==='K'?'intake':'capture',pivot=k==='K'?rocker:null
  if((k==='K'&&s>0)||(k==='B'&&s>0)){
   for(let [i,P] of [p,c].entries())axis(k+'-P'+i,role,k+' input pulley',P[0],y,P[1],1.128,.5625,.02,{pivot,spin},'pulley18')
   for(let side of [-1,1])span(k+'-belt'+side,role,k+' belt span',p,c,y,9/25.4,.068,.007,{pivot},side*.6)
  }
 }
 const j=s===1?'left':'right',role='transfer'
 // The last powered nip uses the lane shaft and a short inclined belt.
 const a=[-6.89,9.64],b=[-8.49,10.564],y=4.25*s
 axis('Ramp'+j,role,j+' pitch shaft',b[0],y,b[1],.375,7.91,.04,{spin:j})
 for(let side of [-1,1]){
   let name=j+side,yy=y+side*1.85
   axis('tip'+name,role,j+' takeoff roller',b[0],yy,b[1],1.27,2.8,.026,{spin:j,bore:.375})
   for(let sign of [-1,1])span('slope'+name+sign,role,j+' pitch belt span',a,b,yy,2.8,.09,.009,{},sign*.68)
   span('cheek'+name,role,j+' nose plate',a,b,y+side*3.78,.125,1.16,.014)
 }
}
for(let b of parts){
 paint(b)
 if(b.pivot){
   const [x,z]=rotate(b.center[0]/unit,b.center[2]/unit,b.pivot,1)
   b.work_center=[mm(x),b.center[1],mm(z)]
   b.work_angles=[0,b.angles[1]+b.pivot[2],0]
 }
}
const drives=old.drives.map(a=>({...a}))
Object.assign(drives[0],{bodies:parts.filter(b=>b.vendor==='swerve').map(b=>b.id),packaging:'WCP-1702 X2i, integrated in corner'})
Object.assign(drives[1],{bodies:drives[0].bodies,motor:'Kraken X60',packaging:'In X2i'})
Object.assign(drives[5],{packaging:'Opposed six-wheel banks, recessed motors and internal spline sockets'})
Object.assign(drives[6],{motor:'Kraken X44',packaging:'Meter and bridge linked by 18T pulleys'})
drives.find(x=>x.function.includes('synchronized')).motor='Kraken X60, 16:1 plus one-way backstop target'
drives.push({function:'Counter roller',bodies:['K-drive','kick'],count:1,motor:'Kraken X44',packaging:'3:1 target, auxiliary rocker coupled to folding arm'})
const model={title:'1833 Lowline Summit E',revision:'summit-e',datum:old.datum,dimension_basis:'Engineering study. See the attached subsystem audit before fabrication.',parts,drives,climb:old.climb,transport:A,retention:old.retention}
for(const mod of ['plates','fits','bridge','rocker','restraint','gates','weight','stock'])require('./'+mod+'.cjs')(model)
for(const mod of ['shooter','interface','loops','durable'])require('./'+mod+'.cjs')(model)
// Resolve metadata after the subsystem builders have added hardware.
for(const b of model.parts){
 if(b.vendor)b.material='Supplier model'
 else if(b.material==='Actuator envelope'&&!/reducer|rotary actuator|fold drive|screw drive|spring cassette/.test(b.label)){
  b.material=/camera/.test(b.label)?'Camera envelope':/Apron 10T|stub/.test(b.label)?'Steel':'6061-T6'
 }
}
if(model.parts.length!==new Set(model.parts.map(b=>b.id)).size)throw Error('Duplicate part ID')
if(model.parts.some(b=>![...b.center,...b.size,...b.angles,b.kg].every(Number.isFinite)))throw Error('Invalid part dimensions or mass')
if(!process.argv.includes('--new-volumes')){
 const volume=require('./mass-e.json')
 for(const [id,[mm3,density,centroid]] of Object.entries(volume)){
  const p=model.parts.find(b=>b.id===id)
  if(!p||p.vendor)throw Error('Regenerate the material ledger for '+id)
  p.kg=mm3*density*1e-9
  p.cg=centroid
 }
}
model.retention={testMassKg:.142,diameterIn:7,assumptions:'Passive spring checks at entry. Opposing discharge racks have independent drives. Position feedback and pivot friction require measurement.'}
model.massBudget={unit:'kg',installed:model.parts.reduce((s,b)=>s+b.kg,0),reserve:1.4,notes:'Includes bumpers and battery. Add the 1.4 kg allowance for wiring, fasteners and mounting details. Six balls add 0.852 kg.'}
if(model.drives.reduce((s,d)=>s+d.count,0)!==20)throw Error('Unexpected motor count')
{
 const sum=filter=>model.parts.filter(filter).reduce((a,p)=>a+p.kg,0)
 const b=model.massBudget
 b.battery=sum(p=>p.id==='battery')
 b.bumpers=sum(p=>p.role==='bumper')
 b.dryKg=b.installed+b.reserve-b.battery-b.bumpers
 b.dryLb=b.dryKg/.45359237
 b.limitLb=100
 model.deployment=require('./drive-load.cjs')(model)
 for(const p of model.parts)p.shield=/^Shield-|^launch-.*-(rail\d|tie\d|cap\d|guard)$/.test(p.id)
 b.notes='Budget before bumpers and battery. Includes mounts, retention, robot wiring and a 1.4 kg reserve. Dynamics use operating mass.'
 if(!process.argv.includes('--new-volumes')&&!(b.battery>0&&b.bumpers>0&&b.dryLb<100)) throw Error(JSON.stringify(b))
}
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(path.join(dir,model.revision+'.json'),JSON.stringify(model))
console.log(model.parts.length,'occurrences',model.parts.filter(b=>b.vendor).length,'vendor',model.parts.reduce((s,b)=>s+b.kg,0),'kg estimated')
