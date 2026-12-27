// Node 22.12+. Import an authorized STEP download into the local CAD library.
// Geometry is kept byte-for-byte. Scanning STEP declarations is a structural
// check only. Use a CAD kernel to verify shape validity, fit and dimensions.
import fs from 'node:fs'
import f from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {createGzip,createGunzip,createInflateRaw,crc32} from 'node:zlib'
import {Transform} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {setTimeout as wait} from 'node:timers/promises'

const MiB=1024*1024, maxPart=4096*MiB, maxRun=32768*MiB, maxIndex=64*MiB
const requireOK=(ok,msg)=>{if(!ok)throw new Error(msg)}
const step=/\.(?:step|stp)(?:\.gz)?$/i
const leaf=s=>path.posix.basename(s.replaceAll('\\','/'))
const hash=()=>createHash('sha256')
const monitor=fn=>new Transform({transform(b,_,cb){try{fn(b);cb(null,b)}catch(e){cb(e)}}})
// Antivirus and cloud sync filters may briefly retain a just-closed file on
// Windows. Retry only transient access errors. Never unlink a destination.
async function retryBusy(action){
 for(let attempt=0;;attempt++){
  try{return await action()}
  catch(e){
   if(attempt>=8||!['EPERM','EBUSY','EACCES'].includes(e.code))throw e
   await wait(Math.min(1000,50*2**attempt))
  }
 }
}

// Read only the central directory. Never extract member paths to disk.
async function entries(file){
 const {size}=await f.stat(file)
 const filename=path.basename(file)
 if(step.test(filename))return [{name:filename,start:0,end:size-1}]
 requireOK(/\.zip$/i.test(file),'Expected STEP, STP, STEP.GZ, STP.GZ or a ZIP of STEP files.')
 const handle=await f.open(file,'r')
 const read=async(pos,len)=>{
  requireOK(pos>=0&&pos+len<=size,'Invalid ZIP bounds.')
  const buffer=Buffer.alloc(len)
  const r=await handle.read(buffer,0,len,pos)
  requireOK(r.bytesRead===len,'Truncated ZIP entry.')
  return buffer
 }
 try{
  const n=Math.min(size,65557),tail=await read(size-n,n)
  let end=tail.lastIndexOf(Buffer.from([80,75,5,6]))
  while(end>=0&&(end+22>n||end+22+tail.readUInt16LE(end+20)!==n))
   end=end===0?-1:tail.lastIndexOf(Buffer.from([80,75,5,6]),end-1)
  requireOK(end>=0&&tail.readUInt32LE(end+4)===0,'Invalid or split ZIP.')
  const count=tail.readUInt16LE(end+10),length=tail.readUInt32LE(end+12),offset=tail.readUInt32LE(end+16)
  requireOK(length<=16*MiB&&count<=20000&&offset!==0xffffffff,'Oversized or ZIP64 archive. Split into smaller assembly exports.')
  const index=await read(offset,length),files=[]
  let pos=0,total=0
  for(let i=0;i<count;i++){
   const h=index.subarray(pos)
   requireOK(h.length>=46&&h.readUInt32LE(0)===0x02014b50,'Invalid ZIP directory.')
   const flags=h.readUInt16LE(8),method=h.readUInt16LE(10),crc=h.readUInt32LE(16)
   const packed=h.readUInt32LE(20),raw=h.readUInt32LE(24),len=h.readUInt16LE(28)
   const name=h.toString('utf8',46,46+len),head=h.readUInt32LE(42)
   pos+=46+len+h.readUInt16LE(30)+h.readUInt16LE(32)
   requireOK(pos<=length,'Invalid ZIP name or extras.')
   if(!step.test(name)||/^(__MACOSX\/|.*\/\._)/.test(name))continue
   requireOK(!(flags&1)&&[0,8].includes(method)&&packed>0&&packed<0xffffffff&&raw<0xffffffff,'Unsupported encrypted, ZIP64 or empty member.')
   requireOK(!name.includes('\0')&&len<=4096&&(total+=raw)<=maxRun,'ZIP member name or total size exceeds limit.')
   const local=await read(head,30)
   requireOK(local.readUInt32LE(0)===0x04034b50&&local.readUInt16LE(8)===method&&local.readUInt16LE(26)===len&&
    (await read(head+30,len)).equals(h.subarray(46,46+len)),'Inconsistent ZIP entry.')
   const start=head+30+len+local.readUInt16LE(28)
   requireOK(start+packed<=offset,'ZIP member outside data bounds.')
   files.push({name,start,end:start+packed-1,method,raw,crc})
  }
  requireOK(files.length,'No STEP members in ZIP.')
  return files
 }finally{await handle.close()}
}

function stepScan(){
 let bytes=0,header='',tail='',overlap='',solids=0,shells=0,faces=0,faceted=0
 const digest=hash(),products=new Set()
 function feed(b){
  bytes+=b.length
  requireOK(bytes<=maxPart,'STEP exceeds 4 GiB per assembly.')
  digest.update(b)
  const chunk=b.toString('latin1')
  if(header.length<65536)header+=chunk.slice(0,65536-header.length)
  const text=overlap+chunk
  // Process names with chunk overlap, count entity declarations just once.
  const decl=/#\s*\d+\s*=\s*(MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS|FACETED_BREP|CLOSED_SHELL|ADVANCED_FACE|FACE_SURFACE|PRODUCT|NEXT_ASSEMBLY_USAGE_OCCURRENCE)\s*\(/gi
  for(const match of text.matchAll(decl)){
   const type=match[1].toUpperCase(),after=match.index+match[0].length
   if(type==='PRODUCT'||type==='NEXT_ASSEMBLY_USAGE_OCCURRENCE'){
    if(products.size>=20000)continue
    const args=/^\s*'((?:[^']|'')*)'\s*,\s*'((?:[^']|'')*)'\s*,/.exec(text.slice(after,after+4096))
    if(args){
     const title=(args[2].trim()||args[1].trim()).replaceAll("''","'").replace(/\s*<\d+>$/,'').slice(0,256)
     if(title&&title!=='0')products.add(title)
    }
   }else if(after>overlap.length){
    if(type==='CLOSED_SHELL')shells++
    else if(type==='ADVANCED_FACE'||type==='FACE_SURFACE')faces++
    else{solids++;if(type==='FACETED_BREP')faceted++}
   }
  }
  overlap=text.slice(-8192)
  tail=text.slice(-1024)
 }
 function finish(){
  requireOK(/^(?:\xef\xbb\xbf)?\s*ISO-10303-21\s*;\s*HEADER\s*;/i.test(header)&&
   /FILE_SCHEMA\s*\(/i.test(header)&&/ENDSEC\s*;\s*DATA\s*(?:\([^;]*\))?\s*;/i.test(header)&&
   /ENDSEC\s*;\s*END-ISO-10303-21\s*;\s*$/i.test(tail),'Invalid or incomplete ISO 10303-21 STEP file.')
  requireOK(solids&&shells&&faces,'No STEP solid with shell and face declarations. Inspect the export.')
  const schema=/FILE_SCHEMA\s*\(\s*\(\s*'([^']+)/i.exec(header)?.[1]?.slice(0,160)||null
  return {sha256:digest.digest('hex'),bytes,schema,solids,shells,faces,faceted,
   products:[...products],productLimitReached:products.size===20000,validation:'STEP structural scan'}
 }
 return {feed,finish}
}

async function editIndex(root,mutate){
 const index=path.join(root,'manifest.json'),temp=index+'.'+randomUUID()+'.tmp',lock=index+'.lock'
 let guard
 for(let i=0;!guard;i++){
  try{guard=await f.open(lock,'wx')}
  catch(e){if(e.code!=='EEXIST'||i>=100)throw e;await wait(50)}
 }
 try{
  let manifest={version:1,assets:[]}
  try{
   requireOK((await f.stat(index)).size<=maxIndex,'Geometry manifest exceeds 64 MiB.')
   manifest=JSON.parse(await f.readFile(index,'utf8'))
  }catch(e){if(e.code!=='ENOENT')throw e}
  requireOK(manifest.version===1&&Array.isArray(manifest.assets),'Unsupported geometry manifest.')
  mutate(manifest.assets)
  const data=JSON.stringify(manifest)+'\n'
  requireOK(Buffer.byteLength(data)<=maxIndex,'Geometry manifest exceeds 64 MiB.')
  await f.writeFile(temp,data,{flag:'wx',flush:true})
  await retryBusy(()=>f.rename(temp,index))
 }finally{
  await guard.close()
  await retryBusy(()=>f.unlink(lock))
  await retryBusy(()=>f.rm(temp,{force:true}))
 }
}

// Merge deferred CAD-kernel results without recompressing the STEP library or
// losing unrelated exports. Match both the source digest and individual STEP.
export async function attachKernelChecks(root,robot,source,checks){
 let count=0
 await editIndex(root,assets=>{
  for(const asset of assets){
   if(asset.robot!==robot||asset.assembly?.source_sha256!==source)continue
   const check=checks.get(asset.assembly.id)
   if(!check)continue
   requireOK(asset.sha256===check.sha256&&asset.bytes===check.bytes,'Kernel input does not match imported STEP.')
   asset.kernel=check.kernel
   count++
  }
  requireOK(count>0,'No matching imported geometry for these kernel checks.')
 })
 return count
}

function metadataFor(meta,entry){
 const data={...meta,...(meta.members&&Object.hasOwn(meta.members,entry.name)?meta.members[entry.name]:{})}
 const basename=leaf(entry.name).replace(step,'')
 const {robot,document=null,url=null,element=null,revision=null,workspace=null,version=null,configuration=null,provenance='Local STEP file'}=data
 const name=data.name||basename,subsystem=data.subsystem||name
 requireOK(typeof robot==='string'&&/^\d{4}-\d+$/.test(robot),'Specify a season and team in robot, e.g. 2024-1678.')
 requireOK([document,url,element,revision,workspace,version,configuration,name,subsystem,provenance].every(v=>v==null||typeof v==='string'&&v.length<=4096),'Invalid STEP metadata.')
 if(url){
  const u=new URL(url)
  requireOK(u.protocol==='https:'&&!u.username&&!u.password,'Invalid source URL.')
 }
 return {robot,document,url,element,revision,workspace,version,configuration,name,subsystem,provenance}
}

export async function ingest(root,file,metadata,{assembly,kernel,expected}={}){
 const dir=path.join(root,'objects')
 const members=await entries(file),assets=[]
 await f.mkdir(dir,{recursive:true})
 let total=0
 for(const entry of members){
  const data=metadataFor(metadata,entry),scan=stepScan(),temp=path.join(dir,randomUUID()+'.tmp')
  const stages=[]
  let crc=0,count=0
  if(entry.method===8)stages.push(createInflateRaw({chunkSize:128*1024}))
  if(entry.raw!==undefined)stages.push(monitor(b=>{
   count+=b.length
   requireOK(count<=entry.raw,'ZIP member exceeds declared size.')
   crc=crc32(b,crc)
  }))
  if(/\.gz$/i.test(entry.name))stages.push(createGunzip({chunkSize:128*1024}))
  const space=await f.statfs(dir)
  const budget=space.bavail*space.bsize-32*MiB
  let compressedBytes=0
  try{
   requireOK(entry.end>=entry.start,'Empty STEP file.')
   await pipeline(fs.createReadStream(file,{start:entry.start,end:entry.end,highWaterMark:128*1024}),...stages,
    monitor(b=>{total+=b.length;requireOK(total<=maxRun,'STEP archive exceeds 32 GiB.');scan.feed(b)}),
    createGzip({level:6}),
    monitor(b=>{compressedBytes+=b.length;requireOK(compressedBytes<=budget,'Insufficient disk space for compressed STEP.')}),fs.createWriteStream(temp,{flags:'wx',flush:true}))
   if(entry.raw!==undefined)requireOK(count===entry.raw&&crc===entry.crc,'ZIP member CRC or length mismatch.')
   const scanData=scan.finish(),rel='objects/'+scanData.sha256+'.step.gz',dest=path.join(root,rel)
   if(expected)requireOK(scanData.sha256===expected.sha256&&scanData.bytes===expected.bytes,'STEP digest or length does not match assembly index.')
   // Atomic publication, including recovery from a damaged local object.
   await retryBusy(()=>f.rename(temp,dest))
   const member=entry.raw===undefined?null:entry.name
   const id='step-'+hash().update(JSON.stringify([data.robot,data.document,data.url,data.element,data.revision,data.workspace,data.version,data.configuration,data.subsystem,data.name,member,scanData.sha256])).digest('hex')
   const asset={id,...data,...scanData,path:rel,compressedBytes,member,assembly,kernel}
   await editIndex(root,assets=>{
    const i=assets.findIndex(a=>a.id===asset.id)
    if(i<0)assets.push(asset)
    else{
     asset.assembly??=assets[i].assembly
     asset.kernel??=assets[i].kernel
     assets[i]=asset
    }
   })
   assets.push(asset)
  }catch(e){
   throw new Error(leaf(entry.name)+': '+e.message,{cause:e})
  }finally{await retryBusy(()=>f.rm(temp,{force:true}))}
 }
 return assets
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [root,file,meta]=process.argv.slice(2)
  requireOK(root&&file&&meta,'Usage: node geometry-ingest.mjs ROOT FILE METADATA.json')
  requireOK((await f.stat(meta)).size<=4*MiB,'Metadata file exceeds 4 MiB.')
  const metadata=JSON.parse((await f.readFile(meta,'utf8')).replace(/^\uFEFF/,''))
  console.log(JSON.stringify(await ingest(root,file,metadata)))
 }catch(e){console.error(e.message);process.exitCode=1}
}
