'use strict'
const assert=require('node:assert/strict')
module.exports=function fitCatalog(M){
 for(const key of ['motors','frame','pulleys','rollers','belts','primer']) require('./'+key+'.cjs')(M)
 require('./swerve.cjs')(M,'Y')
 const indices=new Map(),mesh=[]
 for(const p of M.parts){
   if(!indices.has(p.mesh))indices.set(p.mesh,mesh.push(M.mesh[p.mesh])-1)
   p.mesh=indices.get(p.mesh)
 }
 M.mesh=mesh
 M.name='1833 Dumper F3'
 const lib=require('./sources.json')
 M.catalog=lib
 for(const p of M.parts){
   if(!p.source)continue
   const match=Object.entries(lib).find(([key,s])=>p.source.includes(s.match))
   assert(match,'Unlisted CAD source '+p.source)
   p.catalog=match[0]
 }
 for(const [key,item] of Object.entries(lib)){
   const ids=M.parts.filter(p=>p.catalog===key)
   assert(ids.length,'No installation for '+item.name)
 }
 assert.equal(new Set(M.parts.map(p=>p.id)).size,M.parts.length)
 console.log('F3 CAD:',M.parts.length,'occurrences,',mesh.length,'mesh definitions,',M.parts.filter(p=>p.catalog).length,'source-linked occurrences')
 return M
}
