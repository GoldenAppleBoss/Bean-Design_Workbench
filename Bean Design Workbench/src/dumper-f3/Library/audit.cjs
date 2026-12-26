'use strict'
// Preserve the 1,480-row comparison even when a real assembly introduces
// separate bodies for every terminal, screw, cone or pulley flange.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')

function superseded(p){
 const k=p.id
 if(/^feed_idler(?:\.|$)/.test(k))return 'primer'
 if(/^[lr]_bow$/.test(k))return k[0]+'_track_1_tip'
 if(/^bat-?1(post|sill|foot)$/.test(k))return 'l_fold_base'
 if(/\.adapter$/.test(k))return k.replace('.adapter','.spline')
 if(/^[lr]_reducer$/.test(k))return k[0]+'.root.stub'
 if(/^[lr]_floor_(gearbox|stub)$/.test(k))return k[0]+'_floor_motor.spline'
 if(/^[lr]_feed_gearbox$/.test(k))return k[0]+'.primerInput'
 if(/^[lr]_primer_stub$/.test(k))return k[0]+'_primer_ret.bolt'
 if(/^[lr]_track_0_(?:mid|tip|(?:fixed_)?pin\d)/.test(k))return k.replace('_0_','_1_')
 if(/^glide-?1_17\.88_[12]_/.test(k))return k.replace('17.88','21.04')
 if(/\.root\.ret$/.test(k))return k.replace('root.ret','output.washer')
 if(/^bat(face|label|id)/.test(k))return 'battery'
 if(/^pd-?1rating/.test(k))return k.replace('rating','fuse')
 if(/^pd/.test(k))return 'pdhcase'
 if(/^br(stud|lug|nut|button|reset)/.test(k))return 'brk'
 if(/^(rio|header|signal|ethernet|usb)/.test(k))return 'rio'
 if(/^(radio|rjack)/.test(k))return 'radio'
 if(/^imu/.test(k))return 'imu'
 if(/\.spacer\d+$/.test(k))return k.replace(/\.spacer\d+$/,'.liner')
 if(/\.race[12]$/.test(k))return k.slice(0,-1)+'0'
 if(/_primer_bearing\./.test(k))return k.split('.')[0]
 if(/\.ram$/.test(k))return 'fold_jack'
 if(/\.(inlet|outlet)$/.test(k))return (k.includes('inlet')?'throat':'riser')+'.'+(k[0]==='r'?-1:1)+'.screw'
 if(/\.fastener/.test(k))return k.replace(/\.(shank|socket)$/,'.head')
 if(/\.(face|boss)/.test(k)){
   const i=+k.match(/\d/)[0]
   return k[0].toUpperCase()+(i?(i-1)+'36T':'60T')
 }
 if(/^fix\.|\.netTab/.test(k)){
   // The original decorative heads were replaced by through clamps
   // at new stations. Report the rail, without inventing more screws.
   return (p.pos[1]<0?'r':'l')+'_track_'+(p.pos[2]>19?1:0)+'_base'
 }
 if(k==='trimsleeve')return 'sync'
 throw Error('Map the removed CAD occurrence '+k)
}
module.exports=function audit(before,M){
 const now=new Map(M.parts.map(p=>[p.id,p]))
 const counts={},rows=[['Original ID','Original part','Subsystem','Disposition','Current ID or parent','Current part','Geometry','Source key','Source or review note']]
 for(const p of before){
   const current=now.get(p.id)
   const part=current||now.get(superseded(p))
   assert(part,'Missing successor for '+p.id)
   const ref=M.catalog[part.catalog]
   const status=!current?'Consolidated or retired':ref?'Replaced':'Retained'
   counts[status]=(counts[status]||0)+1
   rows.push([p.id,p.label,p.group,status,part.id,part.label,part.sourcing||'BEAN geometry',part.catalog||'',ref?.url||part.review])
 }
 assert.equal(before.length,1480,'Check whether the comparison assembly changed')
 assert.equal(new Set(before.map(p=>p.id)).size,before.length)
 for(const p of M.parts){
   const ref=M.catalog[p.catalog]
   assert(p.source ? ref?.url.startsWith('https://')&&ref.config&&p.sourcing : p.review,p.id)
 }
 const csv=rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
 fs.writeFileSync(path.join(__dirname,'../supplier-audit.csv'),csv)
 console.log('Original unlinked parts',counts)
}
