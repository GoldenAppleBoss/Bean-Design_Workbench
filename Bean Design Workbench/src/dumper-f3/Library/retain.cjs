// Install after bankdrive, before drivefit (which extends these feed plates).
'use strict'
const assert=require('node:assert/strict')
module.exports=function retain(M){
  if(process.env.BEAN_RETAIN_INPUT){
    const fs=require('node:fs'),z=require('node:zlib')
    fs.writeFileSync(process.env.BEAN_RETAIN_INPUT,z.gzipSync(JSON.stringify(M)))
  }
  const {base,parts,mesh}=require('./retain.json'),offset=M.mesh.length
  const ids=new Map(M.parts.map(p=>[p.id,p]))
  M.mesh.push(...mesh)
  for(const patch of parts){
    const {id}=patch
    let p=ids.get(id)
    if(base[id]){
      assert(p&&p.pos.every((x,i)=>Math.abs(x-base[id][i])<.00001),'Recheck retention datum '+id)
    }else{
      assert(!p&&patch.group,'Unexpected retention ID '+id)
      M.parts.push(p={})
    }
    Object.assign(p,patch,{mesh:offset+patch.mesh})
    if(p.source)delete p.review
  }
  return M
}
