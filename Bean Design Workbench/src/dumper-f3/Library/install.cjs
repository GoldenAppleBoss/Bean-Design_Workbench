'use strict'
const assert=require('node:assert/strict')
module.exports=function fitCatalog(M){
 for(const key of ['motors','frame','pulleys','rollers','belts','primer']) require('./'+key+'.cjs')(M)
 require('./swerve.cjs')(M,'Y')
 const before=M.parts.filter(p=>!p.source).map(({id,label,group,pos})=>({id,label,group,pos:pos.slice()}))
 const lib={...require('./sources.json')}
 for(const group of ['transfer','chain','electronics','hardware','mounts','hood','coupling','retain','drivefit','armor','towerfeed','kicker','sidewall']){
   if(group==='coupling')require('./bankdrive.cjs')(M)
   require('./'+group+'.cjs')(M)
   for(const [id,record] of Object.entries(require('./'+group+'_sources.json'))){
     assert(!lib[id],'Duplicate supplier record '+id)
     lib[id]=record
   }
 }
 require('./rim.cjs')(M)
 const indices=new Map(),mesh=[]
 for(const p of M.parts){
   if(!indices.has(p.mesh))indices.set(p.mesh,mesh.push(M.mesh[p.mesh])-1)
   p.mesh=indices.get(p.mesh)
 }
 M.mesh=mesh
 const motion=Object.fromEntries(M.drives.map(d=>[d.function,d]))
 motion.Fold.packaging='Kraken X60, 20:1 PlanetaryX, twin 15T belt drives and two 12T to 18T chains. Nine fasteners drive each folding cheek. Total motor to arm ratio 30:1.'
 motion.Shoot.packaging='Four Kraken X60s with 48T motor gears driving paired 80T gears. Hex pilots with four dogs at each end transmit torque to the drum.'
 motion.Hood.packaging='D-flat trim drive with equal pulleys, a through shaft and 10T pinions driving 175T equivalent sectors. Verify backlash, retention and tooth contact.'
 M.name='1833 Dumper F3'
 M.catalog=lib
 const defaults={net:'Dimension model',belt:'Fitted belt',box:'Machined stock',
   round:'Cut stock',shaft:'Cut stock',x60:'Machined hardware',x44:'Machined hardware'}
 for(const [k,r] of Object.entries(lib)){
   if(k.startsWith('hardware')){
     if(/131[3-7]|0856|1142|2053/.test(k))r.kind='Machined stock'
     if(/0202|0217|0230|0308|0523|0728/.test(k))r.kind='Machined hardware'
   }
   if(r.match.startsWith('Panel cut'))r.kind='Machined stock'
   if(k==='transfer0914'||/^drivefit131[67]$/.test(k))r.kind='Machined stock'
   if(/^drivefit(0202|0308|0523)$/.test(k))r.kind='Machined hardware'
   if(!r.url&&r.stepUrl)r.url=r.stepUrl
   r.kind??=defaults[k]||'Supplier CAD'
 }
 const sources=Object.entries(lib).sort((a,b)=>b[1].match.length-a[1].match.length)
 for(const p of M.parts){
   if(!p.source){
     p.review??=require('./exceptions.cjs')(p)
     continue
   }
   const match=sources.find(([key,s])=>p.source.includes(s.match))
   assert(match,'Unlisted CAD source '+p.source)
   p.catalog=match[0]
   p.sourcing=p.sourcing||match[1].kind
 }
 for(const [key,item] of Object.entries(lib)){
   const ids=M.parts.filter(p=>p.catalog===key)
   if(!ids.length)delete lib[key] // Superseded during the drive and retention retrofit.
 }
 assert.equal(new Set(M.parts.map(p=>p.id)).size,M.parts.length)
 require('./stock-finish.cjs')(M)
 require('./audit.cjs')(before,M)
 console.log('F3 CAD:',M.parts.length,'occurrences,',mesh.length,'mesh definitions,',M.parts.filter(p=>p.catalog).length,'source-linked occurrences')
 return M
}
