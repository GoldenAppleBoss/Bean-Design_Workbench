import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtemp,readFile,readdir,writeFile,rm} from 'node:fs/promises'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {ingest} from './geometry-ingest.mjs'
import {importAssembly,mergeAssemblyChecks} from './import-assembly.mjs'
import {extract} from './geometry-files.mjs'

const assets=JSON.parse(await readFile(new URL('src/assets.json',import.meta.url),'utf8'))
const {zipSync}=createRequire(import.meta.url)('./dist/'+assets.fflate)
const dir=await mkdtemp(join(tmpdir(),'bean-ingest-test-'))
const meta={robot:'2024-1678',name:'Feed',subsystem:'Pickup',revision:'test only'}
async function run(name,b,m=meta){
 const file=join(dir,name)
 await writeFile(file,b)
 return ingest(dir,file,m)
}
// Syntax fixture for the declaration scanner, deliberately not a CAD kernel test.
const fixture=Buffer.from("ISO-10303-21;\nHEADER;\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));ENDSEC;\nDATA;\n"+
 ' '.repeat(130976)+"#1=PRODUCT('A','Team''s roller', '',());\n#2=MANIFOLD_SOLID_BREP('',#5);#5=CLOSED_SHELL('',(#6));#6=ADVANCED_FACE('',(),#7,.F.);\nENDSEC;END-ISO-10303-21;\n")
try{
 const [a]=await run('test.STP',fixture)
 assert.equal(a.solids,1)
 assert.deepEqual(a.products,["Team's roller"])
 assert.deepEqual(gunzipSync(await readFile(join(dir,a.path))),fixture)
 const [duplicate]=await run('test.step.gz',gzipSync(fixture))
 assert.equal(duplicate.id,a.id)
 const files=await run('test.zip',zipSync({'one.step':fixture,'n/two.stp':fixture,'skip.txt':Buffer.from('not STEP')}),{robot:meta.robot})
 assert.deepEqual(files.map(a=>a.subsystem),['one','two'])
 assert.equal((await readdir(join(dir,'objects'))).length,1)
 const corrupt=Buffer.from(zipSync({'wrong.step':[fixture,{level:0}]}))
 corrupt[2000]++
 await assert.rejects(run('corrupt.zip',corrupt),/CRC/)
 await assert.rejects(run('bad.step',Buffer.from('<html>error</html>')),/incomplete/)
 await assert.rejects(run('truncated.step',fixture.subarray(0,-32)),/incomplete/)
 await assert.rejects(run('empty.stp',Buffer.alloc(0)),/Empty/)
 await assert.rejects(run('bad.zip',Buffer.from('bad')),/ZIP/)
 await assert.rejects(run('bad.stp',fixture,{robot:'missing'}),/team/)
 await assert.rejects(run('bad.stp',fixture,{...meta,url:'javascript:void(0)'}),/URL/)
 const m=JSON.parse(await readFile(join(dir,'manifest.json'),'utf8'))
 assert.equal(m.assets.length,3)
 assert.equal((await readdir(join(dir,'objects'))).length,1)
 const file=fileURLToPath(new URL('dist/play/BioBean-wide-liners.step',import.meta.url))
 const [stock]=await ingest(dir,file,{robot:'2026-1833',provenance:'Temporary repository round-trip fixture'})
 assert.deepEqual(gunzipSync(await readFile(join(dir,stock.path))),await readFile(file))
 const output=join(dir,'extract','robot.step')
 const info=await extract(dir,stock,output)
 assert.equal(info.bytes,stock.bytes)
 assert.equal(info.sha256,stock.sha256)
 assert.deepEqual(await readFile(output),await readFile(file))
 await assert.rejects(extract(dir,stock,output),/already exists/)
 const target=join(dir,'extract','bad.step')
 await assert.rejects(extract(dir,{...stock,path:'../asset.step.gz'},target),/path/)
 await assert.rejects(extract(dir,{...stock,bytes:stock.bytes-1},target),/exceeds/)
 await assert.rejects(extract(dir,{...stock,compressedBytes:stock.compressedBytes+1},target),/gzip size/)
 const wrong='f'.repeat(64),wrongPath='objects/'+wrong+'.step.gz'
 await writeFile(join(dir,wrongPath),await readFile(join(dir,stock.path)))
 await assert.rejects(extract(dir,{...stock,sha256:wrong,path:wrongPath},target),/SHA-256/)
 assert.deepEqual(await readdir(join(dir,'extract')),['robot.step'])
 // Exercise the staging contract using two references to the same fixture.
 const stage=await mkdtemp(join(dir,'stage-'))
 await writeFile(join(stage,'child.step'),await readFile(file))
 const source={sha256:stock.sha256,bytes:stock.bytes}
 const child={...source,id:5,name:'1678-2024-E-0800 Intake',file:'child.step',paths:[[2,5]],
  parent_ids:[2],children:[],occurrences:[{id:7,parent:2,child:5,name:'Intake <1>'}]}
 const save=()=>writeFile(join(stage,'manifest.json'),JSON.stringify({source,roots:[2],assemblies:[child]}))
 const load=()=>importAssembly(file,stage,meta,dir)
 await save()
 const [parent,part]=await load()
 assert.equal(parent.path,part.path)
 assert.notEqual(parent.id,part.id)
 assert.deepEqual(parent.assembly.children,[5])
 assert.deepEqual(part.assembly.occurrences,child.occurrences)
 assert.equal(part.subsystem,'Intake')
 child.validation={ok:true,solids:2,bounds_mm:[0,0,0,1,1,1]}
 await save()
 const merge=()=>mergeAssemblyChecks(join(stage,'manifest.json'),meta.robot,dir)
 assert.equal(await merge(),1)
 const catalog=JSON.parse(await readFile(join(dir,'manifest.json'),'utf8'))
 assert.deepEqual(catalog.assets.find(a=>a.id===part.id).kernel,child.validation)
 child.bytes++
 await save()
 await assert.rejects(merge(),/does not match/)
 await assert.rejects(load(),/digest/)
 child.file='../child.step'
 await save()
 await assert.rejects(load(),/filename/)
 console.log('Verified individual STEP, gzip, nested ZIP paths, exact deduplication, title extraction, CRC and rejected files. Real STEP round trip:',stock.solids,'solid declarations.')
}finally{await rm(dir,{recursive:true,force:true})}
