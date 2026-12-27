'use strict'
// The Epsilon E-0800 uses full-width cylindrical tread. Keep its tube and
// sleeve construction. F sizes the working diameter and width to its own
// ball path and frame. Custom parts use inch callouts, placements use mm.
module.exports=function rollers(m){
 const U=25.4, mm=x=>+(x*U).toFixed(7)
 const shafts=['nose','bend','crest','kick','bridge']
 // Remove every obsolete wheel, spacer and clamp stack before installing
 // a continuous tube on each live hex. Keep the opposed launch wheels.
 m.parts=m.parts.filter(b=>!/^(nose|bend|crest|kick|bridge)-(W\d+|D\d+|C-?1)$/.test(b.id))
 const part=id=>m.parts.find(b=>b.id===id)
 const plan={}
 for(const id of shafts){
  const p=part(id),key=id==='kick'?'kicker':id
  const half=10.60, face=2*half, treadOD=2*m.transport[key][2]
  const tubeOD=treadOD-.125, tubeID=tubeOD-.070, hub=.36, af=.502
  if(!(tubeID>.90&&p.vendor==='hex'))throw Error(id+' requires rebuilt hubs')
  const spinRatio=id==='kick'?-1:1
  p.spin='grip';p.spinRatio=spinRatio
  const add=(suffix,desc,y,length,od,material,density,color,holes)=>{
   const a=holes.hexBore?Math.sqrt(3)*holes.hexBore**2/2:Math.PI*holes.bore**2/4
   const kg=(Math.PI*od**2/4-a)*length*(U/1000)**3*density
   const b={id:id+'-'+suffix,role:p.role,label:id+' · '+desc,material,color,shape:'roller',kg,
    size:[mm(od),mm(length),mm(od)],center:[p.center[0],mm(y),p.center[2]],angles:[0,0,0],
    spin:p.spin,spinRatio,...holes}
   if(p.pivot)b.pivot=p.pivot
   if(p.outerPivot)b.outerPivot=p.outerPivot
   if(p.work_center){
    b.work_center=[p.work_center[0],mm(y),p.work_center[2]]
    b.work_angles=[0,(p.pivot?.[2]||0)+(p.outerPivot?.[2]||0),0]
   }
   m.parts.push(b)
  }
  add('tube','aluminum roller core · .035 wall',0,face,tubeOD,'6061-T6',2700,'#b4bec8',{bore:tubeID})
  add('tread','continuous bonded polyurethane sleeve · 1/16 wall',0,face,treadOD,
      'Polyurethane tread estimate',1100,'#27313a',{bore:tubeOD})
  // Hex hubs are bonded into both tube ends, flush with the tread.
  // Spacers seat on the inner races. Reserve .005 inch axial float per end.
  for(const s of [-1,1]){
   const side=s>0?'L':'R',bearing=part(id+'-B'+s)
   const clear=s*bearing.center[1]/U-bearing.size[1]/(2*U)-.005
   if(!(clear>half&&s*p.center[1]+p.size[1]/2>clear*U))throw Error(id+' fails '+side+' end stack')
   add('hub'+side,'bonded roller plug · 1/2 hex',s*(half-hub/2),hub,tubeID,
        '6061-T6',2700,'#aab4c3',{hexBore:af})
   let spacer=half
   if(id==='nose'&&s>0){
    add('seat'+side,'reversing gear seat',s*(half+10.75)/2,10.75-half,.625,
        'Acetal',1420,'#374350',{hexBore:af})
    spacer=10.96
   }
   add('spacer'+side,'inner race spacer',s*(clear+spacer)/2,clear-spacer,.625,
        'Acetal',1420,'#374350',{hexBore:af})
  }
  plan[key]={shaft:id,faceIn:face,odIn:treadOD,hubAFIn:af,ratio:spinRatio}
 }
 for(const d of m.drives)if(d.bodies.includes('nose'))d.function='Continuous intake rollers'
 m.rollers={plan,notes:'Five common-drive rollers. Keyed plugs and bonded tread use nominal contact surfaces. Validate bond strength, runout, axial float, grip and sleeve density on hardware.'}
}
