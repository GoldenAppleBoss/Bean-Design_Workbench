// Epsilon E-0800 (PD-212338) mirrored support and moving-cheek stack.
// Extracted solids 115/124: 6.35 mm x 254.00 x 139.58 rear plates.
// 111/128: 6 mm x 302.34 moving side plates; 121/139: 1.5875 skins.
// Register the two cheeks on Summit's existing pivot, preserve both stops,
// and turn the fixed webs inwards so the covers remain inside 25.75 inches.
'use strict'
module.exports=function linkage(m) {
 const unit=25.4,mm=a=>a.map(x=>x*unit)
 const part=id=>{const b=m.parts.find(b=>b.id===id);if(!b)throw Error(id);return b}
 const x=10.999,z=9.65,seat=11.22,back=seat+6.35/unit
 const near=11.6275,far=near+6/unit
 for(const side of [-1,1]){
  const L=side===1,s=L?'L':'R',p=part(L?'i188':'i163'),cheek=part('cheek'+s)
  const pin=part(L?'i198':'i173'),stop=part(L?'i201':'i176')
  const add=(id,label,pos,size,opts={})=>{
   const b={id:'Hinge-'+s+'-'+id,label:s+' '+label,center:mm(pos),size:mm(size),
    angles:[0,0,0],role:'intake',shape:'box',kg:0,color:'#aabac6',material:'6061-T6',...opts}
   m.parts.push(b)
   return b
  }
  const shaft=(id,label,X,Z,d,a,b,opts={})=>add(id,label,[X,side*(a+b)/2,Z],[d,b-a,d],{shape:'roller',...opts})
  const relative=([u,v,...t])=>[u-x,v-z,...t]
  // The previous motor seat reached neither stop. The fixed web now carries
  // both stop spindles in double shear and drops onto a transverse frame rib.
  const X=7.86
  p.web=[[7.5,8.37],[12.03,8.37],[12.22,8.62],[12.22,10.48],[12.04,10.83],
    [10.02,10.83],[7.58,13.37],[7.14,13.47],[6.85,13.15],[7.28,9.12]].map(relative)
  p.holesY.push(...[pin,stop].map(b=>relative([b.center[0]/unit,b.center[2]/unit,.322])),
    ...[[7.72,11.86,.77],[8.56,10.99,.74],[9.19,9.55,1.09]].map(relative))
  p.size=mm([5.44,back-seat,5.10])
  p.center[1]=unit*side*(seat+back)/2
  p.label=s+' fixed slapdown side plate · stop to stop · 1/4 in'
  // Upright return welded to upper beam top and the fixed plate.
  add('return','chassis return · 1/4 in',[X,side*(8.26+seat)/2,9.45],[.25,seat-8.26,2.16])
  for(const dir of [-1,1]){
   const pillar=part(s+'motor-pillar'+dir)
   part('pivot-screw-'+s+dir).center[1]=side*back*unit
   const [u,,v]=pillar.center.map(q=>q/unit)
   shaft('stud'+dir,'tie stud · 6-32 root',u,v,.112,7.956,back,{material:'Steel'})
   shaft('head'+dir,'tie stud head',u,v,.212,back,back+.075,{material:'Steel',color:'#454e57'})
   shaft('nut'+dir,'tie stud barrel nut',u,v,.226,7.956,8.065,{bore:.112,material:'Steel',color:'#454e57'})
  }
  const guide=part('pivot-guide-'+s)
  const end=L?far-.002:11.902
  guide.center[1]=side*(back+end)/2*unit
  guide.size=mm([.848,end-back,.848])
  guide.label=s+' welded stationary pivot sleeve · Ø.848'
  shaft('thrust','inboard thrust seat',x,z,1.018,back,near-.004,{bore:.848,material:'Acetal'})
  if(!L){
   shaft('retainer','outboard journal keeper · bonded',x,z,1.044,far+.004,11.901,{bore:.848,material:'Steel'})
   continue
  }
  // The folding side transmits torque from the spline adapter through a
  // keyed flange and two dowels into the moving cheek. The opposite side
  // journals independently, so the pickup shaft can run at roller speed.
  const a=6*Math.PI/180,f=far+.001,t=.067
  const r=.519,steel={material:'Steel',color:'#768898'}
  const rim=Array.from({length:48},(_,k)=>[.616*Math.cos(k*Math.PI/24),.616*Math.sin(k*Math.PI/24)])
  const moving=b=>{
   b.pivot=cheek.pivot
   const [X,Y,Z]=b.center.map(v=>v/unit),theta=b.pivot[2]*Math.PI/180
   b.work_center=mm([x+(X-x)*Math.cos(theta)+(Z-z)*Math.sin(theta),Y,z+(Z-z)*Math.cos(theta)-(X-x)*Math.sin(theta)])
   b.work_angles=[0,b.angles[1]+b.pivot[2],0]
   return b
  }
  const drive=moving(add('drive','fold flange · 1/2 AF',[x,(2*f+t)/2,z],[1.232,t,1.232],
    {...steel,web:rim,angles:[0,6,0],hexBore:.502,holesY:[]}))
  for(const j of [-1,1]){
   const angle=cheek.angles[1]*Math.PI/180,dx=j*r*Math.cos(angle),dz=-j*r*Math.sin(angle)
   cheek.holesY.push([j*r,0,.125])
   drive.holesY.push([dx*Math.cos(a)-dz*Math.sin(a),dx*Math.sin(a)+dz*Math.cos(a),.125])
   moving(shaft('dog'+j,'fold flange dowel · 1/8 in',x+dx,z+dz,.125,near+.005,f+t,steel))
  }
  const collar=part('pivot-collar-L-1')
  collar.size[1]=(12.06-f-t)*unit
  collar.center[1]=(12.06+f+t)*unit/2
  collar.work_center[1]=collar.center[1]
 }
 m.intakeInterfaces.connection='6.35 mm fixed stop-to-stop plates on welded chassis returns. The 6 mm cheeks turn on .848 in stationary sleeves. The folding-side drive flange engages two dowels. Confirm welds, fit, thrust retention and the final reduced drive under load.'
}
