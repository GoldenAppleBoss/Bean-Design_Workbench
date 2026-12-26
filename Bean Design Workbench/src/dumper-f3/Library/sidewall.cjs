'use strict'
// All dimensions in inches. Slider coordinates are at the 24.94 in deployed lip.
module.exports=function fitSides(M){
 const K=require('../kernel.cjs'),data=require('./sidewall_armor.json')
 const byId=new Map(M.parts.map(p=>[p.id,p])),defs=new Map(),local=new Map()
 const poly={material:'Polycarbonate',color:'#b3c0c6',alpha:.42},al={material:'6061-T6 aluminum',color:'#adb6be'}
 function update(id,changes){
   let old=byId.get(id)
   if(!old){old={id,group:'Hopper',angle:[0,0,0]};M.parts.push(old);byId.set(id,old)}
   Object.assign(old,changes)
   if(old.source){delete old.catalog;delete old.review}
   return old
 }
 function sheet(id,label,y,h,outline,holes,source,attrs={}){
   const p=K.plate('sidewall.fixture.'+K.parts.length,label,'Hopper','y',y,h,outline,holes,al.color)
   if(!local.has(p.mesh))local.set(p.mesh,M.mesh.push(K.mesh[p.mesh])-1)
   return update(id,{...p,id,mesh:local.get(p.mesh),source,...al,...attrs,sourcing:'Machined stock'})
 }
 function copy(id,origin,label,pos,angle,attrs={}){
   const t=byId.get(origin)
   return update(id,{label,pos,angle,material:t.material,source:t.source,mesh:t.mesh,color:t.color,size:t.size.slice(),sourcing:t.sourcing||'Supplier CAD',...attrs})
 }
 function guard(p,key,s,y,label,part){
   const name=key+s
   if(!defs.has(name)){
     const [v,t]=data[key].mesh
     const m=s>0?[v,t]:[v.map((n,j)=>j%3===1?-n:n),t.map((n,j)=>j%3===0?t[j+1]:j%3===1?t[j-1]:n)]
     defs.set(name,M.mesh.push(m)-1)
   }
   update(p.id,{label,mesh:defs.get(name),pos:[p.pos[0],s*y,p.pos[2]],size:data[key].size,color:al.color,source:'Wall · WCP-'+part,sourcing:key==='post'?'Machined hardware':'Machined stock'})
 }
 const moving={motion:'slide',slide:1},slot=(x1,x2,z,r)=>{
   const arc=(x,start)=>Array.from({length:17},(_,i)=>[x+r*Math.cos(start+Math.PI*i/16),z+r*Math.sin(start+Math.PI*i/16)])
   return [...arc(x2,-Math.PI/2),...arc(x1,Math.PI/2)]
 }
 for(const s of [1,-1]){
   const k=s===1?'l':'r',key=k+'.wall.',arm=k+'.armor.',get=id=>byId.get(k+'_'+id)
   // Move the guard in .030 in, retain its cutter outline and full-height webs.
   guard(byId.get(arm+'cover'),'cover',s,13.871875,'Belt guard · flat web · 3/32 in','1314')
   for(let i=0;i<3;i++)guard(byId.get(arm+'shoe'+i),'shoe',s,13.2625+.225*i,'Impact shoe · .225 in','1317')
   for(let i=0;i<4;i++){
     guard(byId.get(arm+'post'+i),'post',s,13.4875,'Guard pillar · .675 in · #10-32','0230')
     byId.get(arm+'outside'+i).pos[1]=s*(13.85175-.15625)
   }
   // Close the rear side and attach it to the lower structural rail, with
   // the original eight blind rivets now clamping a transverse aluminum rib.
   const ribs=Array.from({length:8},(_,i)=>[-2.5+1.5*i,16.45,.0815])
   const ties=[2.37,3.71,5.44,7.43].map(x=>[x,17.88,.0815])
   const flank=[[-3.30,8.40],[-3,8.10],[5.92,8.10],[9.20,10.64],[9.20,20.93],[8.93,21.20],[1.97,21.20],[1.65,20.88],[1.65,17.15],[1.4,16.9],[-3.04,16.9],[-3.30,16.64]]
   sheet(k+'_flank','Stationary fuel fence · 1/16 in',s*13.82875,.0625,flank,[...ribs,...ties,[1.028588,14.798216,.645,48]],'WCP hardware · WCP-0856',poly)
   sheet(k+'_flank.backer','Lower shear rib · 1/16 in',s*13.76625,.0625,K.rect(2.75,16.45,11.50,.48),ribs,'WCP hardware · WCP-1313')
   for(let i=0;i<8;i++)get('riv'+i).pos[1]=s*(13.860001-.071378)
   const hd=[2.98,4.43,6.45,8.20].map(x=>[x,17.88,.0985])
   sheet(k+'_track_0_base','Lower tie · riveted wall support',s*13.69,.080,K.rect(5.225,17.88,6.75,.61),[...ties,...hd],'WCP hardware · WCP-1314')
   for(const [i,[x,z]] of ties.entries()){
     const a=K.ring('sidewall.fixture.'+K.parts.length,'Wall spacer','Hopper',[x,s*13.76375,z],.374,.196,.0675,'y',al.color)
     if(!local.has(a.mesh))local.set(a.mesh,M.mesh.push(K.mesh[a.mesh])-1)
     update(key+'stand'+i,{...a,id:key+'stand'+i,mesh:local.get(a.mesh),material:al.material,source:'WCP hardware · WCP-0308',sourcing:'Machined hardware'})
     copy(key+'rivet'+i,'panNutR0','Rail mount · WCP-0447 · .210 in grip',[x,s*(13.86-.128878),z],[-s*Math.PI/2,0,0])
   }
   // Retain both guide slots. A wider, integral return provides a structural
   // bonding land below the slot, with a continuous upright on the leading edge.
   // With the collector down the cover rises to Z 9.97 at X 14.
   // Relieve only the inward aluminum return and its tape, leaving the
   // outboard clear leaf at full depth to keep fuel off the intake belt.
   const toe=10.20
   const carrier=[[13.45,21.865],[25.03,21.865],[25.03,toe],[24.76,toe],[24.76,21.325],[9.00,21.325],[9.00,21.59],[13.45,21.59]]
   sheet(k+'_track_1_tip','Moving runner · pressure-wall return',s*13.91,.0625,carrier,[slot(13.873,24.427,21.715,.073)],'Mounts · WCP-1313',moving)
   const lip=byId.get('glide'+s+'_21.04_2_-1')
   sheet(lip.id,'Return lip · lower guide',s*13.91,.105,K.rect(19.10,21.301,11.24,.048),[],'WCP hardware · WCP-1313',moving)
   const outer=[[8.62,8.65],[8.97,8.30],[24.55,8.30],[25.03,8.78],[25.03,21.59],[8.97,21.59],[8.62,21.24]]
   sheet(key+'leaf','Sliding fuel fence · clear .030 in',s*13.98125,.030,outer,[],'Wall · JIP-8010-0030',{...poly,...moving,color:"#dce6ec",alpha:.34})
   const tape=(id,x,z,w,h)=>sheet(key+id,'Acrylic foam attachment · 3M 5925',s*13.95375,.025,K.rect(x,z,w,h),[],'Wall · 3M-5925',{...moving,color:'#252728',material:'Acrylic foam'})
   tape('horizontal',16.97,21.455,15.68,.220)
   const low=toe+.05,high=21.28
   tape('vertical',24.895,(low+high)/2,.210,high-low)
 }
 // A faced thrust washer retains the trim spindle clear of the sliding sheet.
 const bolt=byId.get('sync.pos.bolt')
 const seat=byId.get('sync.pos.seat')
 const [v,t]=M.mesh[seat.mesh]
 seat.mesh=M.mesh.push([v.map((n,i)=>i%3===1?n*.012/.03125:n),t])-1; seat.size=[.625,.012,.625];seat.pos[1]=13.881;seat.label='Ground washer · .012 in · WCP-0523'
 bolt.pos[1]=13.887
 return M
}
