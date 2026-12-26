'use strict'
const shapes=require('./mounts.json')
module.exports=function mounts(M){
 const defs=new Map()
 function use(p,key,sku,label,material='Aluminum'){
   const part=shapes[key]
   if(!defs.has(key))defs.set(key,M.mesh.push(part.mesh)-1)
   Object.assign(p,{mesh:defs.get(key),size:part.size.slice(),material,label})
   if(sku)p.source='Mounts · WCP-'+sku
 }
 function reshape(p,axis,start,dim,s){
   const d=dim/p.size[axis]
   const [v,t]=M.mesh[p.mesh]
   p.mesh=M.mesh.push([v.map((x,i)=>i%3===axis?x*d:x),t])-1
   p.pos[axis]=s*(start+dim/2);p.size[axis]=dim
 }
 const faces=[]
 for(const p of M.parts){
   const mount=/^fr([RL])([FA])(clip|lock|pin|loop)(x|y)$/.exec(p.id)
   if(mount){
     const [,ySide,xSide,old,axis]=mount,front=axis==='x'
     const sx=xSide==='F'?1:-1,sy=ySide==='L'?1:-1
     const [key,label,mat]={
       clip:[front?'seat':'short',front?'angle':'trimmed angle','Aluminum'],lock:['insert','cone','Aluminum'],
       pin:['stud','stud','Steel'],loop:['knob','knob','Polymer']
     }[old]
     const [x,y,z]=shapes[key].offset
     const edge=(front?13.5:14)-.4375+y
     use(p,key,'1109','Cone bumper mount · '+label,mat)
     if(key==='short')p.sourcing='Machined hardware'
     p.angle=[0,0,front?-sx*Math.PI/2:sy<0?Math.PI:0]
     const height=3.75+z-(key==='stud'?.006:0)
     p.pos=front?[sx*edge,sy*4-sx*x,height]:[sx*1.5+sy*x,sy*edge,height]
     p.color=key==='knob'?'#212830':key==='seat'?'#74858c':'#a6b2c0'
     continue
   }
   const pad=/^pad([xy])([NP])(back|liner|core|corner-?1)$/.exec(p.id)
   if(pad){
     const front=pad[1]==='x',a=front?0:1,s=pad[2]==='P'?1:-1,base=front?13.5:14
     if(pad[3]==='back'){
       reshape(p,a,base+.125,.705,s)
       p.material='Plywood'
     }else if(pad[3]==='liner')reshape(p,a,base+.830,.010,s)
     else if(pad[3].startsWith('corner'))reshape(p,a,base,.840,s)
     else {
       const key=front?'front':'side'
       p.angle=[0,0,front?-s*Math.PI/2:s<0?Math.PI:0]
       p.pos[a]=s*(base+2.096)
       use(p,key+'Cover',null,'Fitted team cover','Fabric')
       const foam={...p,id:p.id+'.foam',pos:p.pos.slice(),color:'#414954'}
       foam.pos[a]=s*(base+2.09)
       use(foam,key,'2497','Sharp-corner bumper foam · '+(front?'34.70':'26.95')+' in','Crosslinked polyethylene')
       faces.push(foam)
     }
     continue
   }
   const slide=/^[lr]_(?:track_[01]_)?(mid|tip|soft_mount|stay|tension_stay|brace|post|lip_tab|bow)$/.exec(p.id)
   if(slide){
     const key=slide[1]
     const gauge=key==='lip_tab'?'1316':['mid','tip','bow'].includes(key)?'1313':'1314'
     use(p,key,gauge,p.label+' · 6061-T6')
   }
 }
 M.parts.push(...faces)
}
