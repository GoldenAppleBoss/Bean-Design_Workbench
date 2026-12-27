// Recover individual complete legacy definitions used by the Onyx STEP assembly.
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const [repo,out,...numbers]=process.argv.slice(2)
const file=f=>path.resolve(repo,'dist/step',f)
const {restore}=await import(pathToFileURL(file('decode.mjs')).href)
const index=JSON.parse(fs.readFileSync(file('onyx14.json')))
const meta=JSON.parse(fs.readFileSync(path.resolve(out,'base','Onyx-27.json')))
let base=0
const read=async part=>Buffer.from((await restore(fs.readFileSync(file(part.name)),part)).buffer)
for(let j=0;j<index.length;j++){
  const part=index[j], ids=numbers.map(Number).filter(id=>id>part.seed&&id<=(index[j+1]?.seed??2e7))
  if(ids.length){
    const data=await read(part)
    for(const id of ids){
      const a=data.indexOf('#'+id+' = ')+base
      const span=meta.ranges.find(r=>r[0]===a)
      if(!span)throw Error('Missing complete imported definition '+id)
      let segment=data.subarray(a-base,span[1]-base)
      for(let h=j+1;segment.length<span[1]-a;h++){
        segment=Buffer.concat([segment,await read(index[h])]).subarray(0,span[1]-a)
      }
      fs.writeFileSync(path.resolve(out,'base',id+'.data'),segment)
      fs.writeFileSync(path.resolve(out,'base',id+'.span'),JSON.stringify(span))
    }
  }
  base+=part.size
}
