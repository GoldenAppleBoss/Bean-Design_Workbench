'use strict'
// Break each continuous elastic cross cord into three spans so the flanks
// can follow the sidewalls while the center rises. No additional purchases.
module.exports=function fitRim(m){
 const first=m.parts.find(p=>p.id==='weft0'),[v,t]=m.mesh[first.mesh]
 const cut=11.06,side=first.size[1]/2-cut
 const center=m.mesh.push([v.map((x,i)=>i%3===1?Math.sign(x)*cut*1000:x),t])-1
 // Orient the short spans along local X like the fore/aft elastic segments.
 const end=m.mesh.push([v.map((x,i)=>i%3===0?Math.sign(v[i+1])*side*500:i%3===1?-v[i-1]:x),t])-1
 for(const p of m.parts.slice()){
  if(p.motion==='warp'){
   const [i,j]=p.id.slice(4).split('.').map(Number)
   p.rimDrops=[i,i+1].map(x=>j===0||j===8?1.9:x===0||x===8?1.12:0)
  }else if(p.motion==='net'&&p.id.startsWith('weft')){
   p.mesh=center;p.size=[p.size[0],2*cut,p.size[2]]
   p.rimDrop=p.slide===0||p.slide===1?1.12:0
   for(const s of [-1,1])m.parts.push({...p,id:p.id+'.rim.'+s,mesh:end,label:'50152 · cross cord return · '+p.id,
     pos:[p.pos[0],s*(cut+side/2),p.pos[2]],size:[side,p.size[0],p.size[0]],angle:[0,0,Math.PI/2],rim:s,
     rimDrop:(p.rimDrop+1.9)/2,slope:1.9-p.rimDrop})
  }
 }
}
