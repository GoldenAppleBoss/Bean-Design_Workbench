import {assembly} from '../../dist/step/biobean.mjs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
globalThis.fetch=async url=>new Response(await readFile(url))
for(const revision of process.argv.length>2?process.argv.slice(2).map(Number):[3,4,5,5.1,5.2,5.3,5.4,5.5,5.6,5.7,5.8,5.9,6,6.1,6.2,6.3,6.4]){
 const file=new URL('../../dist/play/BioBean-v'+revision+'.step.json',import.meta.url)
 const index=JSON.parse(await readFile(file))
 assert(index.files.length>0&&index.files.every(([path,size])=>path.startsWith('biobean'+revision+'-step/')&&size>0))
 const result=await assembly(file)
 assert.equal(result.size,index.length)
 const hash=createHash('sha256')
 for await(const chunk of result.stream())hash.update(chunk)
 assert.equal(hash.digest('hex'),index.sha256)
 console.log('BioBean v'+revision,result.size,'bytes, assembly digest verified')
}
