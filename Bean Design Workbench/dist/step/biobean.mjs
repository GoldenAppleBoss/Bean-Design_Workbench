// Stream the compressed AP214 volumes into a browser-backed Blob.
// The full-size assembly never needs to reside in a single JavaScript array.
export async function assembly(url,button){
 const manifest=await fetch(url,{cache:'no-cache'})
 if(!manifest.ok)throw Error('Missing assembly index')
 const {files,length,shells=[]}=await manifest.json()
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
 // The two X2i motor definitions share the supplier's invalid voids.
 // Reassemble from the verified exterior shells while preserving AP214 entity IDs.
 for(const [at,prior,valid] of shells){
  if(prior.length!==valid.length||await output.slice(at,at+prior.length).text()!==prior)throw Error('Unexpected X2i solid record')
  output=new Blob([output.slice(0,at),valid,output.slice(at+prior.length)],{type:'application/step'})
 }
 if(output.size!==length||!(await output.slice(-128).text()).includes('END-ISO-10303-21;')||!(await output.slice(0,32).text()).startsWith('ISO-10303-21;'))throw Error('Incomplete BioBean assembly')
 return output
}
export async function download(button,revision=6.4){
 if(![3,4,5,5.1,5.2,5.3,5.4,5.5,5.6,5.7,5.8,5.9,6,6.1,6.2,6.3,6.4].includes(revision))throw Error('Unknown BioBean STEP revision')
 const name='BioBean-v'+revision+'.step'
 const url=new URL('../play/'+name+'.json',import.meta.url)
 const output=await assembly(url,button)
 const a=document.createElement('a')
 a.download=revision===3?'BioBean-v3.1.step':name
 a.href=URL.createObjectURL(output)
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
