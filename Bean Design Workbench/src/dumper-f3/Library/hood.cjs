// Keep the F3 shooter axes and drive ratios. All positions are in inches.
'use strict'
const lib=require('./hood.json')
const round=x=>+x.toFixed(7)
module.exports=function hood(M){
 const ids=new Map(M.parts.map(p=>[p.id,p])),byKey=new Map()
 function fit(id,key,sku,label,y,flip=false){
   const p=ids.get(id),entry=lib[key],name=key+(flip?'R':'')
   const [v,t]=entry.mesh
   if(!byKey.has(name))byKey.set(name,M.mesh.push([flip?v.map((x,i)=>i%3===0?x:-x):v,t])-1)
   Object.assign(p,{mesh:byKey.get(name),label,size:entry.size.slice(),material:'Aluminum',source:'Hood · WCP-'+sku})
   if(y!=null)p.pos[1]=round(y)
   return p
 }
 for(const [prefix,k] of [['Lower_20T',1],['Upper_20T',2]]){
   const h='hood_'+k
   const tube=fit(h,'tube','round','Live roller · 25.39 in WCP core')
   tube.source='Hood · Round26'
   fit(prefix+'_axle','shaft','0914','Live roller · 1/2 in rounded hex through shaft')
   for(const s of [-1,1]){
     fit(h+'.core'+s,'hub','1238','Live roller · 1-1/8 in flanged hub',s*12.57,s<0)
     const r=fit(prefix+s+'_bush','pickupBearing','2058','Live roller · 13.75 mm flanged bearing',s*13.0269,s<0)
     r.material='Steel'
     delete r.spin
   }
   const p=ids.get(prefix),model=ids.get('r_primer_20T')
   Object.assign(p,{mesh:model.mesh,size:model.size.slice(),source:model.source,label:'Live roller · WCP 20T · 9 mm'})
 }
 for(const side of ['l','r'])fit(side+'_sector','sector','1317','Hood sector · WCP 1/4 in plate')
 // The two live wheels have a larger tip radius. Keep the existing
 // double-sided belt envelope tangent to the supplier tooth tips.
 const belt=ids.get('Double_sided_5M')
 const [v,t]=M.mesh[belt.mesh],points=v.slice()
 for(let i=0;i<v.length;i+=3)for(const key of ['Lower_20T','Upper_20T']){
   const c=ids.get(key).pos,x=v[i]/1000+belt.pos[0]-c[0],z=v[i+2]/1000+belt.pos[2]-c[2],r=Math.hypot(x,z)
   const lift=(Math.abs(r-.5716)<.001||Math.abs(r-.6816)<.001)?.050/r:0
   points[i]=round(points[i]+1000*x*lift)
   points[i+2]=round(points[i+2]+1000*z*lift)
 }
 // Pair the inner and outer profile samples directly. A triangulation
 // crossing a curved run would cut through the larger 20T wheel.
 const n=points.length/12,faces=[]
 const quad=(a,b,c,d)=>faces.push(a,b,c,a,c,d)
 for(let i=0;i<n;i++){
   const j=(i+1)%n,a=2*n-1-i,b=2*n-1-j,h=2*n
   quad(i,j,b,a);quad(i+h,a+h,b+h,j+h)
   quad(i,i+h,j+h,j);quad(a,b,b+h,a+h)
 }
 belt.mesh=M.mesh.push([points,faces])-1
 belt.material='Double-sided timing belt'
 // The former clamp extension was smaller than the cross shaft.
 // Carry each shaft through both flanges of the bored WCP-1802.
 M.parts=M.parts.filter(p=>p.id!=='trimsleeve')
 fit('sync','sync','0913','Hood synchronizer · 27.13 in D shaft',.295).spin='trim'
 fit('trimshaft','input','0910','Trim motor · 3/8 in D shaft',12.9775).spin='trim'
 for(const end of ['input','output']){
   const key='trim.'+end
   const p=fit(key,end==='input'?'trimIn':'trimOut','1802','Trim · 16T · D-bored WCP')
   p.spin='trim'
   for(const face of [0,2]){
     const id=key+'.flange'+face,q={...p,id,pos:p.pos.slice()}
     M.parts.push(q);ids.set(id,q)
     fit(id,'trimFace'+face,'1802','Trim · 16T flange',p.pos[1]+(face-1)*.229607)
   }
 }
 return M
}
