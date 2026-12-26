// Mount the three pairs of X60s on their driven axes. Run after coupling and retain.
'use strict'
const assert=require('node:assert/strict')
module.exports=function drivefit(M){
 const {base,parts,mesh,remove}=require('./drivefit.json')
 const byId=new Map(M.parts.map(p=>[p.id,p])),removed=new Set(remove)
 for(const id of removed)assert(byId.has(id),'Missing legacy interface '+id)
 M.parts=M.parts.filter(p=>!removed.has(p.id))
 const offset=M.mesh.length
 M.mesh.push(...mesh)
 for(const patch of parts){
   const {id}=patch
   let p=byId.get(id)
   if(base[id]){
     assert(p&&!removed.has(id)&&p.pos.every((n,k)=>Math.abs(n-base[id][k])<1e-5),'Recheck '+id+' datum')
     delete p.review
     delete p.catalog
   }else{
     assert(!p,'Duplicate fit component '+id)
     M.parts.push(p={})
   }
   Object.assign(p,patch,{mesh:offset+patch.mesh})
 }
 const info=Object.fromEntries(M.drives.map(d=>[d.function,d]))
 info.Pickup.packaging='Two Kraken X60s with WCP-1118 adapters and 24T to 24T belts. Synchronize the motors and compensate for arm motion.'
 info.Feed.packaging='One Kraken X60 per floor bank on a direct 15T SplineXS pulley. The primer shaft uses paired 20T to 20T belts and synchronized X60s.'
 return M
}
