// Continuous CNC profiles. All profile points are shop inches in the X-Z plane.
// The front cheek is drafted in its deployed pose and stored folded.
module.exports=function(model){
 const scale=v=>v*25.4,dim=a=>a.map(scale),parts=model.parts,rad=Math.PI/180
 const get=id=>parts.find(p=>p.id===id)
 const remove=(...ids)=>{for(let id of ids){let i=parts.findIndex(b=>b.id===id);if(i>=0)parts.splice(i,1)}}
 function add(id,label,role,p,size,web,holesY,kg,other={}){
  const a={id,label,role,shape:'box',center:dim(p),size:dim(size),angles:[0,0,0],material:'6061-T6',web,holesY,kg,color:'#b2bec8',...other}
  parts.push(a);return a
 }
 function bolt(id,role,x,y,z,s,depth){
  for(let [type,off,d,w,m] of [['bolt',.0315,.312,.69,.003],['washer',.01575,.375,.0315,.0006]]){
   add(id+type,'#10-32 motor '+type,role,[x,y-s*(depth+off),z],[d,w,d],null,null,m,
       {shape:'roller',vendor:type,rotation:[[1,0,0],[0,0,-s],[0,s,0]]})
  }
 }
 for(const side of [-1,1]){
  let tag=side>0?'L':'R',start=side>0?190:165
  remove(...Array.from({length:6},(_,j)=>'i'+(j+start)),side>0?'i203':'i178')
  const origin=[10.999,9.65],pivot=[...origin,103.5]
  const offset=([x,z,...a])=>[x-origin[0],z-origin[1],...a]
  // Tangent lands on the fixed .740 stop rollers. The packed stop is
  // transformed back into the deployed plate frame. A relief clears tie.
  const profile=[[10.45,8.93],[11.55,8.93],[11.78,9.14],[12.66,9.14],[13.15,8.80],[13.95,8.80],[23.40,6.56],[23.94,5.70],[26.20,5.70],[26.49,6.05],[26.49,8.76],[24.93,11.9],[20.39,14.94],[19.62,14.88],[15.69,12.1414243],[14.64,12.1414243],[10.18,10.32]]
  const drill=[[10.999,9.65,.85],[23.89,7.38,.875],[23.14,11.14,.875],[20.12,13.96,.875],[24.530386,11.594326,.201],
   [12.45,9.88,.61],[13.84,10.05,1.13],[15.77,10.03,1.98],[18.55,10.5,2.58],[21.47,9.9,1.98],[20.09,8.11,.37],[23.27,9.27,.51],[25.46,6.76,1.0],[25.43,8.23,.201],[26.13,8.23,.201],
   [21.3,12.4,2.375],[24.8,9.5,1.125],[18.7,12.9,1.625],[22.4,8,1.625],[16.7,11.7,1.25],
   [17.2,8.9,1],[19.1,8.4,1],[14.5,11.2,.875],[20,9.1,.625],[20.9,7.8,.625],[23.1,12.2,.625],[24.2,10.9,.625]]
  const cheekArea=profile.reduce((a,[u,v],i)=>{const [x,z]=profile[(i+1)%profile.length];return a+.5*(u*z-v*x)},0)
   -drill.reduce((a,[u,v,d])=>a+Math.PI*d*d/4,0)
  add('cheek'+tag,tag+' impact cheek · 1/8 plate','intake',[origin[0],side*11.69,origin[1]],[16.31,.125,9.24],profile.map(offset),drill.map(offset),cheekArea*.125*.04605,{material:"7075-T6",pivot,angles:[0,-103.5,0],work_center:dim([origin[0],side*11.69,origin[1]]),work_angles:[0,0,0]})
  // Bore the plate under the primary coaxial pivot. Bearings support the
  // cross shafts. The cartridge remains an allocation until ratio selection.
  const motorFace=11.285
  const pivotDrive=get(side>0?'fold':'pickup')
  pivotDrive.center[1]=scale(side*motorFace)
  // Rear of the 2.9375 in motor body must clear the inboard bearing.
  // Keep the boss register beyond the shoulder, separate from the cheek.
  const seat=get(side>0?'i188':'i163')
  seat.shape='box';seat.label=tag+' X44 motor registration plate';seat.material='6061-T6'
  seat.color='#b2bec8';seat.bore=undefined
  seat.center=dim([10.999,side*(motorFace+.109375),9.65]);seat.size=dim([2.22,.21875,2.05])
  seat.web=[[-1.11,1.07],[1.11,1.07],[.97,-.54],[.52,-.98],[-.52,-.98],[-.97,-.54]]
  seat.holesY=[[0,0,.80],[-.665,.925,.15],[.90,.845,.15]]
  seat.kg=.031
  const journal=get(side>0?'i185':'i160')
  journal.center[0]=scale(10.999);journal.bore=.625
  get('i095').bore=.34
  const front=side>0?197:172,stow=front+3
  for(const j of [front,stow]){
   const stop=get('i'+j),pin=get('i'+(j+1)),ear=get('i'+(j+2))
   stop.bore=.322
   if(j===front){
    stop.center[0]=pin.center[0]=scale(12.03)
    stop.center[2]=pin.center[2]=scale(8.84)
    stop.size[0]=stop.size[2]=scale(.60)
    const dx=12.03-11.62,dz=8.84-8.37
    ear.center=dim([11.95,8.40*side,8.74])
    ear.angles=[0,-Math.atan2(dz,dx)/rad,0]
    ear.size=dim([Math.hypot(dx,dz)+.56,.17,.67])
   }
   // The stop ears start from a flat on the tube roof. The backing
   // bracket clears the stowed ear and leaves room for its mounting land.
   const profile=j===front?[[11.62,8.37],[12.27,8.37],[12.27,9.10],[11.62,9.10]]:
    [[6.54,8.37],[7.14,8.37],[7.58,13.24],[7.42,13.39],[7.05,13.39],[6.89,13.24]]
   ear.angles=[0,0,0]
   ear.web=profile.map(([x,z])=>[x-ear.center[0]/25.4,z-ear.center[2]/25.4])
   const ang=ear.angles[1]*rad,C=Math.cos(ang),S=Math.sin(ang)
   const x=(pin.center[0]-ear.center[0])/25.4,z=(pin.center[2]-ear.center[2])/25.4
   ear.holesY=[[x*C-z*S,x*S+z*C,.322]]
  }
  const bracket=get(side>0?'s184':'s159')
  bracket.center=dim([10.85,8.16*side,9.42])
  bracket.size=dim([4.09,.19,2.4])
  bracket.web=[[10.22,10.71],[10.15,10.16],[10.15,8.37],[12.80,8.37],[12.80,9.48],[12.08,10.68]].map(([x,z])=>[x-10.85,z-9.42])
  bracket.holesY=[[10.999-10.85,9.65-9.42,1.54],[12.39-10.85,8.94-9.42,.61]]
  for(const j of [-1,1]){
   const x=10.999+(j===-1?-.665:.9),z=j===-1?10.575:10.495
   bracket.holesY.push([x-10.85,z-9.42,.15])
   add(tag+'motor-pillar'+j,'X44 mount post','structure',[x,(8.255+motorFace)/2*side,z],[.235,motorFace-8.255,.235],null,null,.005,{shape:'roller',bore:.113})
  }
  get(side>0?'i186':'i161').bore=.262
  let aft=side>0?308:296
  remove(...Array.from({length:12},(_,i)=>'s'+(i+aft)))
  const strut=[[-12.145,8.04],[-10.73,8.04],[-10.05,10.78],[-8.12,12.81],[-6.63,12.81],[-5.35,20.1],[-5.85,20.94],[-7.18,20.94],[-12.35,11.86]]
  const holes=[[-11.26,11.5,.875],[-6.57,19.6234,.875],[-9.32,13.46,.68],[-8.48,15.10,1.39],[-7.37,17.32,1.37],[-11.26,8.49,.196]]
  let motor=side>0?get('Uppermotor'):get('Lowermotor'),plate=get(side>0?'s355':'s336')
  const x=motor.center[0]/25.4,z=motor.center[2]/25.4
  plate.holesY=[]
  for(let sign of [-1,1]){
   // Mount to the 2 in X60 bolt circle, at opposite holes.
   let dx=sign
   plate.holesY.push([dx,0,.196])
   bolt('launch-'+side+'-'+sign,'score',x+dx,side*10.24,z,side,.13)
  }
  const base=[-9,14],relative=([x,z,...a])=>[x-base[0],z-base[1],...a]
  for(const j of [-1,1]){
   let p=get((side>0?'s35':'s33')+(side>0?(j===1?7:6):(j===1?8:7)))
   p.center=dim([x+.51*j,9.355*side,z-.83*j]);p.size=dim([.28,1.51,.28]);p.bore=.196
   holes.push([x+.51*j,z-.83*j,.196]);plate.holesY.push([.51*j,-.83*j,.196])
  }
  add('bank'+tag,tag+' launcher backbone · 3/16 plate','structure',[base[0],side*8.519,base[1]],[7,.1875,12.90],strut.map(relative),holes.map(relative),.188)
 }
 let t=get('tie');t.size[1]=scale(21.10);t.center[1]=scale(1.99)
 const apron=get('apron')
 apron.size[1]=scale(16)
 // Rolled edge envelope around the .260 tie. The .320 OD stays .015
 // clear of the two rising inlet blades at x=12.15 through the whole arc.
 const end=Math.asin(.05/.16)
 apron.web=[[1.61,-.05],[1.61,.05],...Array.from({length:31},(_,i)=>{
  const a=end+(2*Math.PI-2*end)*i/30
  return [-1.61+.16*Math.cos(a),.16*Math.sin(a)]
 })]
 apron.holesY=[[-1.61,0,.262]]
 get('i096').bore=.262
 get('brace').size[1]=scale(23.13)
 for(let b of parts){
  if(!b.web)delete b.web
  if(!b.holesY)delete b.holesY
 }
}
