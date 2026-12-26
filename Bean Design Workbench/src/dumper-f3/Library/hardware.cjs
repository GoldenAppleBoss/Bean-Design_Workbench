'use strict'
// Optional regeneration: set BEAN_HARDWARE_INPUT to an output .json.gz
// before assembly to capture the occurrence list coming into this adapter.
// See hardware_fit.py for the shaft phases, seat depths and hole locations.
const assert=require('node:assert/strict')
module.exports=function fitHardware(M){
  if(process.env.BEAN_HARDWARE_INPUT){
    const fs=require('node:fs'),z=require('node:zlib')
    fs.writeFileSync(process.env.BEAN_HARDWARE_INPUT,z.gzipSync(JSON.stringify(M)))
  }
  const {base,parts,mesh,remove}=require('./hardware.json')
  const byId=new Map(M.parts.map(p=>[p.id,p]))
  const removals=new Set(remove),offset=M.mesh.length
  for(const id of removals)assert(byId.has(id),'Missing old hardware '+id)
  M.parts=M.parts.filter(p=>!removals.has(p.id))
  M.mesh.push(...mesh)
  for(const patch of parts){
    const {id}=patch
    let p=byId.get(id)
    if(base[id]){
      assert(p&&!removals.has(id),'Hardware not present '+id)
      assert(p.pos.every((x,k)=>Math.abs(x-base[id][k])<.00001),'Recheck '+id+' seat against changed frame')
    }else{
      assert(!p&&patch.group,'Unexpected new hardware '+id)
      M.parts.push(p={})
    }
    Object.assign(p,patch,{mesh:offset+patch.mesh})
  }
}
