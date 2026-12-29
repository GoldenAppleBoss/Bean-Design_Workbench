// Split the exact compressed CAD bytes. A proxy can serve or retry each part
// without HTTP Range support, decompression or another CAD conversion.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'

export function packOnyx(root){
 const bytes=readFileSync(join(root,'onyx-r9.bin'))
 const dir=join(root,'onyx-r9-parts')
 mkdirSync(dir,{recursive:true})
 const parts=[],count=Math.ceil(bytes.length/(2*1024*1024))
 for(let i=0;i<count;i++){
  const data=bytes.subarray(Math.floor(i*bytes.length/count),Math.floor((i+1)*bytes.length/count))
  const sha256=createHash('sha256').update(data).digest('hex')
  writeFileSync(join(dir,String(i).padStart(3,'0')+'.bin'),data)
  parts.push({size:data.length,sha256})
 }
 writeFileSync(join(dir,'index.json'),JSON.stringify({size:bytes.length,parts})+'\n')
}
