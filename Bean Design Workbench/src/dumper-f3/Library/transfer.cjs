'use strict'
// All locations are in inches. The station pitch, outside diameters and
// roller spin axes match the fuel solver. The catalogs use local shaft +Y.
const shapes=require('./transfer.json')
const assert=require('node:assert/strict')
const n=x=>+x.toFixed(7)
module.exports=function installTransfer(M) {
 const defs=new Map(),byId=new Map(M.parts.map(p=>[p.id,p])),drop=new Set()
 const at=id=>{const p=byId.get(id);assert(p,id);return p}
 const discard=id=>drop.add(at(id))
 function fit(p,key,sku,label,material='Aluminum',flip=false){
   const name=key+(flip?'-':'')
   const {mesh:[v,t],size}=shapes[key]
   if(!defs.has(name)){
     // Clock the off-side part about X so the hub shoulder faces outward.
     const vertices=flip?v.map((a,k)=>k%3===0?a:-a):v
     defs.set(name,M.mesh.push([vertices,t])-1)
   }
   Object.assign(p,{mesh:defs.get(name),size:size.slice(),label,source:'Transfer · WCP-'+sku,material})
   return p
 }
 function child(p,id){
   assert(!byId.has(id),id)
   const q={...p,pos:p.pos.slice(),angle:p.angle.slice(),id}
   M.parts.push(q);byId.set(id,q)
   return q
 }
 function locate(p,y){p.pos[1]=n(y);return p}
 function adjust(p,key,fn,size=p.size){
   if(!defs.has(key)){
     const [v,t]=M.mesh[p.mesh]
     defs.set(key,M.mesh.push([v.map((x,i)=>n(fn(x,i%3,v,Math.floor(i/3)*3))),t])-1)
   }
   p.mesh=defs.get(key);p.size=size
 }
 function sleeve(id,key,count,length,sku) {
   const first=at(id),liner=child(first,id+'.liner')
   locate(fit(liner,key+'Liner',sku,'Slit silicone underlay · 45A','Silicone'),0)
   liner.color='#3e4953'
   for(let i=0;i<count;i++){
     const p=at(id+(i?'.'+i:''))
     locate(fit(p,key+'Tread',sku,'45A silicone sleeve · '+(i+1),'Silicone'),length*((i+.5)/count-.5))
     if(i<count-1)discard(id+'.spacer'+i)
   }
 }
 for(const h of [1,2])sleeve('hood_'+h+'.skin','hood',8,25.62,'1264')
 const banks=Array.from({length:8},(_,i)=>'floor_'+(i+1))
 for(const [i,id] of [...banks,'riser','throat','feed_idler','Tower_0'].entries()){
   const bank=i<8,key=bank?'bank':'feed',length=bank?23.32:24.12
   const tube=at(id+'.tube')
   Object.assign(tube, {mesh:defs.get(key+'Tube')??M.mesh.push(shapes[key+'Tube'].mesh)-1,
     label:'WCP 1 × 0.875 in tube · '+length+' in',size:[1,length,1]})
   defs.set(key+'Tube',tube.mesh)
   sleeve(id,key,bank?6:3,length,'1263')
   for(const s of [-1,1]){
     const k=id+'.'+s,side=s>0?'l.':'r.',flip=s<0
     const axle=at(k+'.axle'),end=bank?12.65625:12.485
     locate(fit(at(k+'.plug'),'hub','1239','7/8 in roller hub · 1/2 in hex','Aluminum',flip),s*(length/2-.125))
     locate(fit(axle,key+'Stub','0914','Rounded hex drive stub · #10-32 tap','Aluminum',flip),s*(end-(bank?.685:.4)))
     const race=fit(at(k+'.race0'),'bearing','2057','13.75 mm flanged bearing · 7/8 in OD','Steel',flip)
     locate(race,s*((bank?12.02:12.4175)+.0625-.1406))
     discard(k+'.race1');discard(k+'.race2')
     const ret=bank?at(side+'collar'+i):child(axle,k+'.washer')
     locate(fit(ret,'retainer','0523','5/8 in OD shaft washer','Steel'),s*(end+.015625))
     const screw=child(axle,k+'.screw')
     locate(fit(screw,'button','0034','Low profile #10-32 × 3/8 in','Steel',flip),s*(end+.03125-.15625))
     screw.color='#4f5c68'
     if(bank){
       const p=at(side+'roller'+i),y=12.375
       locate(fit(p,'teeth','1420','15T HTD 5 mm · 1/2 in hex'),s*y)
       for(const [dir,name] of [[-1,'inside'],[1,'outside']]){
         const rim=child(p,p.id+'.'+name)
         locate(fit(rim,name,'1420','15T guide flange · '+name,'Steel'),s*y+dir*.229137)
         rim.color='#b2bbc4'
       }
       const belt=byId.get(side+'short'+i)
       if(belt){
         locate(belt,s*y)
         const [v,t]=M.mesh[belt.mesh],w=9/25.4
         if(!defs.has('loop'))defs.set('loop',M.mesh.push([v.map((x,k)=>k%3===1?n(x*w/belt.size[1]):x),t])-1)
         belt.mesh=defs.get('loop');belt.size=[belt.size[0],w,belt.size[2]]
         belt.label='Conveyor · HTD 5 mm backing × 9 mm'
       }
     }
   }
 }
 for(const side of ['r','l']){
   const s=side==='l'?1:-1
   for(const id of ['inlet','outlet'])discard(side+'.'+id)
   const rail=fit(at(side+'_rail'),'rail','1316','Eight-station rail · 6061-T6')
   rail.pos=[4.735,s*11.92625,8.171]
   rail.angle=[0,-Math.atan2(.254,1.51),0]
   locate(fit(at(side+'_feed_support'),'support','1316','Feed plate · 6061-T6'),s*12.32375)
   const p=fit(at(side+'_primer_bearing'),'primer','0783','1/2 in hex flanged bearing · 1.125 in OD','Steel',s<0)
   locate(p,s*12.32375)
   for(const id of ['.inner','.seal'])discard(p.id+id)
   const stop=at(side+'_primer_stop')
   locate(stop,s*11.949)
   locate(fit(at(side+'_tower'),'tower','1317','Front tower · faced to 0.240 in'),s*12.78)
   fit(at(side+'.gearShield'),'guard','0856','1/16 in tinted gear guard','Polycarbonate')
   const cheek=fit(at(side+'_cheek'),'cheek','1317','1/4 in relieved cheek · 6061-T6')
   if(s<0){
     const [v,t]=M.mesh[cheek.mesh]
     cheek.mesh=M.mesh.push([v.map((x,i)=>i%3===1?-x:x),t.map((x,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:x)])-1
   }
   const reducer=at(side+'_reducer')
   adjust(reducer,'reducer',(x,k,v,i)=>k!==1&&Math.hypot(v[i],v[i+2])<254?x*.274/.253:x)
   for(const pod of [side+'.nose',side+'.root']){
     const race=at(pod+'.race0')
     locate(fit(race,'pickupBearing','2058','13.75 mm pickup bearing · 1 in OD','Steel',s<0),s*12.9069)
     discard(pod+'.race1');discard(pod+'.race2')
     fit(at(pod+'.stub'),'pickupStub','0914','Rounded hex pickup shaft · tapped #10-32','Aluminum',s<0)
   }
   locate(fit(at(side+'.pickup.plug'),'noseHub','1238','1-1/8 in roller hub · 1/2 in hex','Aluminum',s<0),s*12.50)
 }
 const tube=at('pickup_tube')
 Object.assign(tube,{mesh:M.mesh.push(shapes.pickupTube.mesh)-1,size:[1.25,25.25,1.25],label:'WCP 1.25 in pickup tube · 25.25 in'})
 locate(fit(at('lt.mount.race0'),'trimBearing','0780','3/8 in trim bearing · 1.125 in OD','Steel'),12.90075)
 discard('lt.mount.race1');discard('lt.mount.race2')
 // Display chords on a 72-sided bore fall inside the circular opening.
 // Allow 0.001 in at the necks so the mesh also clears the hub OD.
 adjust(tube,'tubeID',(x,k,v,i)=>k!==1&&Math.hypot(v[i],v[i+2])<563?x*563.1/562.5:x)
 for(const id of ['pickup','pickup.11']){
   adjust(at(id),'endSleeve',(x,k,v,i)=>k!==1&&Math.hypot(v[i],v[i+2])<626?x*626/625:x)
 }
 for(const [id,lo,hi] of [['lt.pivot1',12.225,12.742],['lt.pivot0',13.060,13.144]]){
   const p=at(id),width=hi-lo
   adjust(p,id,(x,k)=>k===1?x*width/p.size[1]:x,[1.28,n(width),1.28])
   locate(p,n((lo+hi)/2))
 }
 fit(at('hopper_panel'),'panel','0856','1/16 in tinted pressure wall','Polycarbonate')
 fit(at('feed_divider'),'divider','0294','1/8 in clear polycarbonate divider','Polycarbonate')
 fit(at('pivot_sleeve'),'tieTube','1269','3/4 in pivot tie tube')
 M.parts=M.parts.filter(p=>!drop.has(p))
}
