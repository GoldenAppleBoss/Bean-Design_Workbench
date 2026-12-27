// Summit D. Make one swept backing per physical loop, using installed axes.
// The pitch path is a length reference. The solid seats at the tooth land.
'use strict'
const assert=require('node:assert/strict')
module.exports=function loops(m){
 const get=id=>{const p=m.parts.find(b=>b.id===id);assert.ok(p,id);return p}
 const inch=25.4, pitchR=(n,t)=>n*t/(2*Math.PI)
 for(const [id,axis] of [['i113','pickup'],['i114','nose'],['i131','nose'],['i132','bend'],['i149','bend'],['i150','crest'],['B-P0','crest'],['K-P0','K-stub'],['B-P1','bridge'],['K-P1','kick']]){
  const p=get(id), shaft=get(axis)
  const [x,,z]=shaft.center
  assert(Math.hypot(x-p.center[0],z-p.center[2])<.2, id+' shaft alignment changed')
  p.center=[x,p.center[1],z]
  p.axle=axis
 }
 function work(p){
  let [x,y,z]=p.center,t=p.angles[1]
  for(const pivot of [p.pivot,p.outerPivot])if(pivot){
   const [a,b,r]=pivot, c=Math.cos(r*Math.PI/180),s=Math.sin(r*Math.PI/180)
   const u=x-a*inch,v=z-b*inch
   x=a*inch+c*u+s*v;z=b*inch-s*u+c*v;t+=r
  }
  p.work_center=[x,y,z];p.work_angles=[0,t,0]
 }
 for(const p of m.parts.filter(p=>p.vendor==='pulley18')){
  p.size=[32,14.2875,32]; work(p)
 }
 const remove=new Set()
 m.beltRegister=[]
 function add(id,other,first,last,title,r0,r1,thickness,width,options={}){
  const p=get(id),second=get(other),a=get(first),b=get(last)
  const {pitch=[r0+thickness/2,r1+thickness/2],axis='Y',track=false,kind='belt',pitchMM}=options
  const n=axis==='X'?0:1,u=1-n,delta=b.center[u]-a.center[u],rise=b.center[2]-a.center[2]
  const centers=Math.hypot(delta,rise),r=Math.max(r0,r1)+thickness
  const lane=track?p.center[n]:a.center[n]
  assert.ok(track||Math.abs(a.center[n]-b.center[n])<.001)
  if(!n)assert.ok(delta>0&&Math.abs(rise)<1e-5)
  for(const roller of [a,b])assert(Math.abs(roller.center[n]-lane)+width/2<=roller.size[n]/2+.001,roller.id+' unsupported belt')
  const center=a.center.map((v,k)=>k===n?lane:(v+b.center[k])/2)
  const alpha=Math.asin((pitch[0]-pitch[1])/centers)
  const contact=[Math.PI+2*alpha,Math.PI-2*alpha]
  const length=2*centers*Math.cos(alpha)+pitch[0]*contact[0]+pitch[1]*contact[1]
  const loop={axis,first,last,centers,inside:[r0,r1],backing:thickness,width,pitch,kind,length,pitchMM,
    wrapDeg:contact.map(x=>x*180/Math.PI)}
  if(pitchMM){
    loop.teeth=Math.round(length/pitchMM)
    loop.deltaMM=length-loop.teeth*pitchMM
  }
  const size=n?[centers+2*r,width,2*r]:[width,centers+2*r,2*r]
  Object.assign(p,{shape:'endless',center,size,angles:[0,n?-Math.atan2(rise,delta)*180/Math.PI:0,0],
   label:title,loop,color:'#1a2531',kg:p.kg+second.kg})
  if(p.pivot)work(p)
  m.beltRegister.push({id,title,...loop})
  remove.add(other)
 }
 const htd=pitchR(18,5)
 for(const [k,l,a,b,name] of [
    ['i115','i116','i113','i114','Nose'],['i133','i134','i131','i132','Corner'],
    ['i151','i152','i149','i150','Crest'],['B-belt-1','B-belt1','B-P0','B-P1','Bridge'],
    ['K-belt-1','K-belt1','K-P0','K-P1','Counter roller']]){
  add(k,l,a,b,name+' · endless 9 mm HTD 5M',13.752,13.752,1.75,9,{pitch:[htd,htd],pitchMM:5})
 }
 const ap=[pitchR(32,2),pitchR(25,2)]
 add('i097','i098','i095','i096','Apron · 6 mm GT2 32:25',ap[0]-.254,ap[1]-.254,.63,6,{pitch:ap,pitchMM:2})
 for(let [tag,name,k] of [['L','left',279],['R','right',233]]){
  for(let j=0;j<2;j++){
   const key='slope'+name+(j?1:-1)
   const roller=get(tag+'drive'),rad=roller.size[0]/2
   add('t'+(k+2*j),'t'+(k+2*j+1),tag+'drive',tag+'idler',tag+' conveyor · '+(j+1),rad,rad,.0705*inch,1.8*inch,{track:true})
   add(key+'-1',key+'1',tag+'drive',tag+'tip',tag+' pitch transfer · '+(j+1),rad,rad,.0705*inch,.78*inch,{track:true})
  }
 }
 for(const [tag,k] of [['R',75],['L',161]]){
  const id=i=>'Z'+(k+i), pr=pitchR(22,2),land=get(id(0)).size[1]/2
  add(id(2),id(3),id(tag==='R'?1:0),id(tag==='R'?0:1),tag+' screw · 6 mm GT2',land,land,.63,6,{axis:'X',pitch:[pr,pr],pitchMM:2})
 }
 add('Z179','Z180','Z177','Z178','Winch · chain clearance envelope',.60*inch,.60*inch,.06*inch,.36*inch,{kind:'chain envelope'})
 m.parts=m.parts.filter(p=>!remove.has(p.id))
 assert.equal(m.beltRegister.length,17)
}
