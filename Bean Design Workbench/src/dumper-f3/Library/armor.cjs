'use strict'
// 1/8 in WCP-1315. The outer pockets stop short of the inside face.
// Use the same cheek pattern on both sides. Dimensions are inches.
const lib={...require('./armor.json'),...require('./runners.json')}
module.exports=function protect(M){
 const defs=new Map()
 // Equal 24T pulleys. The straight sections each carry (135-24)/2 pitches.
 const dx=Math.sqrt((277.5/25.4)**2-2.95**2)
 const fit=require('./belts.cjs').fitter(M,new Map(M.parts.map(p=>[p.id,p])))
 for(const p of M.parts){
   if(p.motion==='arm'&&Math.abs(p.pos[0]-22.5)<.00001&&Math.abs(p.pos[2]-6.05)<.00001)
     p.pos=[12+dx,p.pos[1],6.05]
   if(p.id.endsWith('.pickup.loop')){
     fit(p.id,'PickupFinal',dx,-2.95,.756,.070,6/25.4,'Intake · HTD 675-5M-06 · 135T')
     p.pos=[12+dx/2,p.pos[1],7.525]
     p.source='Intake · Generic Belt · 675-5M-06'
     p.sourcing='Fitted belt'
   }
   if(/\.(nose|root)\.pulley$/.test(p.id))p.sourcing='Machined hardware'
 }
 function geometry(key,reverse){
   const name=key+(reverse?'-':'+')
   if(!defs.has(name)){
     const data=key==='screw'?require('./transfer.json').button:lib[key]
     const [v,t]=data.mesh
     const mesh=reverse?[v.map((x,i)=>i%3===1?-x:x),t.map((j,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:j)]:data.mesh
     defs.set(name,{mesh:M.mesh.push(mesh)-1,size:data.size})
   }
   return defs.get(name)
 }
 for(const s of [1,-1]){
   const k=s>0?'l':'r'
   function add(id,label,key,sku,x,y,z,flip=false){
     M.parts.push({id:k+'.armor.'+id,label,group:'Collector',pos:[x,s*y,z],angle:[0,0,0],motion:'arm',
       material:key==='screw'?'Steel':'Aluminum',source:'Armor · WCP-'+sku,
       color:key==='screw'?'#25303c':key==='cover'?'#8aa6ad':'#495a65',...geometry(key,(s<0)!==flip)})
   }
   add('cover','Removable belt guard · 1/8 in 6061-T6','cover','1315',17.25,13.9175,7.525)
   for(let n=0;n<3;n++)add('shoe'+n,'Impact shoe · .235 in lamination','shoe','1317',17.25,13.2675+.235*n,7.525)
   lib.holes.forEach(([x,z],j)=>{
     add('post'+j,'Threaded guard post · .705 in','post','0230',x,13.5025,z)
     add('inside'+j,'Guard anchor · #10-32 × 3/8 in','screw','0034',x,12.968+.15625,z,true)
     add('outside'+j,'Service screw · #10-32 × 3/8 in','screw','0034',x,13.912-.15625,z)
   })
 }
 // Keep the lower cross-bracing fixed. Carry the travelling stages above
 // the two intake drives so they can pass the full-width covers in stow.
 const rise=.555
 function stretch(p,axis,delta){
   const [v,t]=M.mesh[p.mesh],scale=1+delta/p.size[axis]
   p.mesh=M.mesh.push([v.map((x,i)=>i%3===axis?x*scale:x),t])-1
   p.size=p.size.slice();p.size[axis]+=delta
 }
 function shorten(p,xEnd){
   const [v,t]=M.mesh[p.mesh],x=(xEnd-p.pos[0])*1000
   p.mesh=M.mesh.push([v.map((a,i)=>!(i%3)&&a>x?x:a),t])-1
   p.size=p.size.slice();p.size[0]=xEnd-p.pos[0]-Math.min(...v.filter((a,i)=>!(i%3)))/1000
 }
 M.parts=M.parts.filter(p=>!/^[rl]_bow$|^[rl]_track_0_(?:mid|tip|(?:fixed_)?pin\d)|^glide-?1_17\.88_[12]_/.test(p.id))
 for(const p of M.parts){
   // Keep the slack crown inside the fixed guides even at maximum gather.
   if(p.motion==='warp')p.pos[1]*=12.48/13.16
   if(/^weft\d+$/.test(p.id))stretch(p,1,-1.36)
   if(/^[rl]_track_0_base$/.test(p.id)){
     shorten(p,8.6)
     p.label='Stationary lower tie · WCP-1314'
   }
   if(/^glide-?1_17\.88_0_/.test(p.id))shorten(p,8.585)
   if(/^[rl]_(?:guide1|track_1[_.])|^glide-?1_21\.04_/.test(p.id)){
     p.pos[2]+=rise
     const rail=/^[rl]_track_1_(base|mid|tip|(?:fixed_)?pin\d)$/.exec(p.id)
     if(rail){
       const key=rail[1],s=Math.sign(p.pos[1])
       if(key.includes('pin')){
         const fixed=key.startsWith('fixed')
         Object.assign(p,geometry(fixed?'fixed':'intermediate',s<0))
         p.pos[1]=s*(fixed?13.73:13.83125)
         p.label='Captive guide stud · #4-40 × .134 shoulder'
         p.material='7075-T6 aluminum';p.source='Armor · WCP-0912'
       }else{
         Object.assign(p,geometry(key,false))
         if(key==='tip')p.label='Wall upright and runner · one-piece 6061-T6'
       }
     }
     if(/21\.04_0_/.test(p.id))shorten(p,13.11)
     if(/21\.04_1_/.test(p.id))shorten(p,18.895)
   }
   if(/^[rl]_(?:soft_mount|stay)$/.test(p.id)){
     stretch(p,2,rise);p.pos[2]+=rise/2
   }
   if(/^[rl]_(?:brace|tension_stay)$/.test(p.id)){
     const a=-p.angle[1],dx=p.size[0]*Math.cos(a),dz=p.size[0]*Math.sin(a)+rise
     stretch(p,0,Math.hypot(dx,dz)-p.size[0]);p.pos[2]+=rise/2;p.angle=[0,-Math.atan2(dz,dx),0]
   }
 }
}
