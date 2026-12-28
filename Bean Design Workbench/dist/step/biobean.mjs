// Stream the compressed AP214 volumes into a browser-backed Blob.
// The full-size assembly never needs to reside in a single JavaScript array.
export async function assembly(url,button,expected){
 const manifest=await fetch(url,{cache:'no-cache'})
 if(!manifest.ok)throw Error('Missing assembly index')
 const {files,length,shells=[],parent,baseSha256,splices,sha256}=await manifest.json()
 if(expected&&sha256!==expected)throw Error('Wrong STEP base revision')
 const blocks=new Array(files.length)
 let next=0,ready=0
 async function worker(){
  while(next<files.length){
   const j=next++,[path,size]=files[j]
   const r=await fetch(new URL(path,url))
   if(!r.ok)throw Error('Missing STEP block '+(j+1))
   const blob=await r.blob()
   if(blob.size!==size)throw Error('Incomplete STEP block '+(j+1))
   blocks[j]=blob
   if(button)button.textContent='Preparing '+(++ready)+' / '+files.length
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()])
 if(button)button.textContent='Unpacking STEP…'
 const stream=new Blob(blocks).stream().pipeThrough(new DecompressionStream('gzip'))
 let output=await new Response(stream,{headers:{'Content-Type':'application/step'}}).blob()
 // Reuse the unchanged 6.4 supplier solids. All ranges refer to the
 // uncompressed original. A fresh release never mutates an older STEP.
 if(parent){
  if(parent!=='BioBean-v6.4.step.json'||!['6.5','6.6','6.7'].some(v=>url.pathname.endsWith('/BioBean-v'+v+'.step.json')))throw Error('Unknown BioBean STEP base')
  const original=await assembly(new URL(parent,url),button,baseSha256)
  const parts=[]
  let pos=0,used=0
  for(const [a,b,n,hash] of splices){
   if(![a,b,n].every(Number.isSafeInteger)||a<pos||b<=a||b>original.size||n<0||used+n>output.size)throw Error('Invalid STEP splice')
   if(globalThis.crypto?.subtle){
    const bytes=await original.slice(a,b).arrayBuffer()
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    if(Array.from(digest,k=>k.toString(16).padStart(2,'0')).join('')!==hash)throw Error('Unexpected STEP source region')
   }
   parts.push(original.slice(pos,a),output.slice(used,used+n))
   pos=b;used+=n
  }
  if(used!==output.size)throw Error('Unused STEP replacement bytes')
  parts.push(original.slice(pos))
  output=new Blob(parts,{type:'application/step'})
 }
 // The two X2i motor definitions share the supplier's invalid voids.
 // Reassemble from the verified exterior shells while preserving AP214 entity IDs.
 for(const [at,prior,valid] of shells){
  if(prior.length!==valid.length||await output.slice(at,at+prior.length).text()!==prior)throw Error('Unexpected X2i solid record')
  output=new Blob([output.slice(0,at),valid,output.slice(at+prior.length)],{type:'application/step'})
 }
 if(output.size!==length||!(await output.slice(-128).text()).includes('END-ISO-10303-21;')||!(await output.slice(0,32).text()).startsWith('ISO-10303-21;'))throw Error('Incomplete BioBean assembly')
 return output
}
export async function download(button,revision=6.7){
 if(![3,4,5,5.1,5.2,5.3,5.4,5.5,5.6,5.7,5.8,5.9,6,6.1,6.2,6.3,6.4,6.5,6.6,6.7].includes(revision))throw Error('Unknown BioBean STEP revision')
 const name='BioBean-v'+revision+'.step'
 const url=new URL('../play/'+name+'.json',import.meta.url)
 const output=await assembly(url,button)
 const a=document.createElement('a')
 a.download=revision===3?'BioBean-v3.1.step':name
 a.href=URL.createObjectURL(output)
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
