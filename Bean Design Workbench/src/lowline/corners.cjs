// SDS MK5n. Frame axes in inches, installed part register in millimetres.
// A proper quarter-turn exchanges motor bays without reflecting a housing.
'use strict'
module.exports=function corners(m){
 const U=25.4,mm=q=>q.map(v=>v*U)
 m.parts=m.parts.filter(p=>p.vendor!=='moduleBolt')
 const get=id=>{const p=m.parts.find(b=>b.id===id);if(!p)throw Error(id);return p}
 const assemblies=[]
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const id=(sy>0?'L':'R')+(sx>0?'F':'R'),o=get(id+'mod')
  const hand=sx===sy?'B':'A'
  const R=[[0,-sy,0],[sy,0,0],[0,0,1]]
  Object.assign(o,{label:id+' · SDS MK5n '+hand+' · X60 drive and X44 azimuth',
    vendor:'mk5n'+hand,center:mm([sx*10.25,sy*10.25,0]),size:mm([6.25,7.527,6.1635]),
    kg:5.90*.45359237+.00332257,rotation:R})
  delete o.cg
  assemblies.push(o.id)
 }
 for(const id of ['f000','f001','f034','f035']){
  const p=get(id)
  p.holes=p.holes.filter(x=>Math.abs(x)<6).concat([-8.375,-6.875,6.875,8.375]).sort((a,b)=>a-b)
  p.cornerTrim=.200
  p.innerEdge=-Math.sign(p.center.reduce((s,c,i)=>s+c*p.rotation[i][0],0))
 }
 for(const [j,motor] of ['Kraken X60','Kraken X44'].entries())
  Object.assign(m.drives[j],{bodies:assemblies.slice(),motor,packaging:'SDS MK5n A/B · inverted, long axis across chassis'})
 m.stockNotes.module='Supplier MK5n A/B solids with 4 through-rail screws, corner spacer and corner screw. X60 drive, X44 steering. 5.90 lb estimated per corner plus 3.323 g for two .005 in stainless motor shims.'
 m.sds={corners:assemblies,wheelbaseIn:20.50,trackIn:20.50,railBoreIn:.205,
  holeStationsIn:[-8.375,-6.875,6.875,8.375],wheelDiameterIn:4}

 const working=[]
 for(const [hand,s,id] of [['L',1,'Q112'],['R',-1,'Q52']]){
  // Leave the gate rack, slider and pinion in place. Step each outside
  // support inward below the slide to clear the rear motor and plate.
  const foot=get(id),post=get(hand+'post'+s),stay=get(hand+'stay'+s)
  foot.center[1]=s*4.875*U
  post.center=mm([-9.045,s*5.05,6.21])
  const end=Math.abs(stay.center[1])/U-stay.size[1]/(2*U)
  const start=4.955
  const link={id:hand+'-guide-offset',label:hand+' gate support return · welded',
   role:post.role,shape:'box',material:'6061-T6',angles:[0,0,0],color:post.color,
   center:mm([-9.045,s*(start+end)/2,8.70]),size:mm([.15,end-start,.34]),kg:.002,
   tasks:post.tasks||['meter']}
  m.parts.push(link)
  working.push([id,post.id,link.id,stay.id])
 }
 m.sds.gateSupports=working
}
