// Same-origin part files keep the full native assembly under repository file limits.
const button=document.getElementById('stepFile')
const status=document.getElementById('downloadStatus')
async function fetchOK(url){
 const response=await fetch(url)
 if(!response.ok)throw Error('Missing STEP data. Check the Workbench installation.')
 return response
}
async function digest(bytes){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')
}
export async function assembly(progress){
 const manifest=await (await fetchOK('./step/manifest.json')).json()
 if(!crypto.subtle)throw Error('Open the viewer on localhost or HTTPS to verify the CAD files.')
 const parts=[]
 for(const file of manifest.files){
  progress('Checking part '+(parts.length+1)+' of '+manifest.files.length+'…')
  const bytes=await (await fetchOK('./step/'+file.name)).arrayBuffer()
  if(bytes.byteLength!==file.bytes||await digest(bytes)!==file.sha256)throw Error('STEP part '+(parts.length+1)+' did not match its checksum.')
  parts.push(bytes)
 }
 const blob=new Blob(parts,{type:'application/gzip'})
 if(blob.size!==manifest.bytes)throw Error('Incomplete STEP assembly.')
 return {blob,name:manifest.name}
}
button.addEventListener('click',async()=>{
 button.disabled=true
 try{
  const {blob,name}=await assembly(s=>status.textContent=s)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  status.textContent='All parts verified. Decompress the .gz file before importing the STEP.'
 }catch(err){status.textContent=err.message}
 finally{button.disabled=false}
})
