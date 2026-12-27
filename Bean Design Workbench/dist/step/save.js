;(()=>{
 const root=new URL('.',document.currentScript.src)
 async function run(kind,path,button,model){
  const full=kind==='full',name=kind==='onyx27'?'1833-26o-0000 Onyx v27.step':model?model.name+'-faceted.step':full?'1833-26o-0000 Onyx R14.step':'1833-26o-0000-Onyx-v27-faceted.step'
  let output
  const initial=button?.textContent
  if(button){button.disabled=true;button.textContent='Preparing…'}
  try{
   if(kind!=='legacy'&&window.showSaveFilePicker&&window.top===window.self){
    try{const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'STEP model',accept:{'application/octet-stream':['.step']}}]})
     output=await handle.createWritable()
    }catch(e){if(e.name==='AbortError')return;if(e.name!=='SecurityError'&&e.name!=='NotAllowedError')throw e}
   }
   if(!output&&!model&&kind!=='legacy'&&kind!=='onyx27'&&location.hostname==='127.0.0.1'){
    const service=await fetch('/offline/status').then(r=>r.ok?r.json():null).catch(()=>null)
    if(service?.offline){
     const a=document.createElement('a')
     a.download=name;a.href='/offline/'+kind+'.step';document.body.append(a);a.click();a.remove();return
    }
   }
   const w=new Worker(new URL('worker.mjs?v=27',root),{type:'module'})
   const chunks=[]
   try{
    await new Promise((resolve,reject)=>{
     w.onerror=e=>reject(Error(e.message||'STEP worker unavailable'))
     w.onmessage=async({data:d})=>{
      try{
       if(d.error)throw Error(d.error)
       if(d.done){resolve();return}
       if(button)button.textContent='Exporting '+d.percent+'%'
       if(output)await output.write(d.bytes)
       else chunks.push(kind==='legacy'?d.bytes:new Blob([d.bytes]))
       w.postMessage('next')
      }catch(e){reject(e)}
     }
     w.postMessage({kind,path,model})
    })
   }finally{w.terminate()}
   if(kind==='legacy')return chunks[0]
   if(output){await output.close();output=null;return}
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(chunks,{type:'application/step'}));a.download=name
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000)
  }catch(e){
   if(output)await output.abort().catch(()=>{})
   if(kind==='legacy')throw e
   alert('STEP export failed. '+e.message)
  }finally{if(button){button.textContent=initial;button.disabled=false}}
 }

 async function project(id,button){
  if(id==='strata'||id==='onyx')return run('onyx27','',button)
  const label=button.textContent
  button.disabled=true;button.textContent='Preparing...'
  try{
   // The generated project index lists only current models.
   if(id==='biobean5.7')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,5.7)
   if(id==='biobean5.6')return await (await import(new URL('biobean.mjs?v=57',root).href)).download(button,5.6)
   if(id==='biobean5.5')return await (await import(new URL('biobean.mjs?v=56',root).href)).download(button,5.5)
   if(id==='biobean5.4')return await (await import(new URL('biobean.mjs?v=55',root).href)).download(button,5.4)
   if(id==='biobean5.3')return await (await import(new URL('biobean.mjs',root).href)).download(button,5.3)
   if(id==='biobean5.2')return await (await import(new URL('biobean.mjs',root).href)).download(button,5.2)
   if(id==='biobean5.1')return await (await import(new URL('biobean.mjs',root).href)).download(button,5.1)
   if(id==='biobean5')return await (await import(new URL('biobean.mjs',root).href)).download(button,5)
   if(id==='biobean4')return await (await import(new URL('biobean.mjs',root).href)).download(button,4)
   if(id==='biobean3')return await (await import(new URL('biobean.mjs',root).href)).download(button,3)
   const archive=id==='summit-legacy'?['Lowline Summit Archive','assets/robots/summit-Stowed.step.gz']:
    id==='biobean2'?['BioBean v2','play/BioBean-v2.step.gz']:
    id==='biobean'&&location.pathname.endsWith('/cad-biobean.html')?['BioBean v1 Rev G','play/BioBean-v1.step.gz']:null
   const [name,path]=archive||(await (await fetch(new URL('projects.json',root),{cache:'no-cache'})).json())[id]
   if(id==='biobean5.8')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,5.8)
   if(id==='biobean5.9')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,5.9)
   if(id==='biobean6')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,6)
   if(id==='biobean6.1')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,6.1)
   if(id==='biobean6.2')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,6.2)
   if(id==='biobean6.3')return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,6.3)
   if(id==='biobean'&&!archive)return await (await import(new URL('biobean.mjs?v=64',root).href)).download(button,6.4)
   // Summit E is a full, standalone gzip archive, outside the legacy
   // delta catalog. Stream it into a blob without building a second 491 MB array.
   if(id==='summit'){
    const url=new URL('../'+path,root)
    const a=document.createElement('a')
    if(!globalThis.DecompressionStream){a.href=url.href;a.download=name+'.step.gz'}
    else{
     const r=await fetch(url)
     if(!r.ok)throw Error('Cannot load the Summit E assembly ('+r.status+')')
     const file=await new Response(r.body.pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':'application/step'}}).blob()
     if(!(await file.slice(0,64).text()).includes('ISO-10303-21;')||!(await file.slice(-128).text()).includes('END-ISO-10303-21;'))throw Error('Incomplete Summit E STEP file')
     a.download=name+'.step';a.href=URL.createObjectURL(file)
     setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    }
    document.body.append(a);a.click();a.remove();return
   }
   const bio=id==='biobean'||id==='biobean2'
   let bytes
   if(id==='reference'||bio){
    const r=await fetch(new URL('../'+path,root))
    if(!r.ok)throw Error('Missing model')
    bytes=new Uint8Array(await r.arrayBuffer())
    if(bio&&bytes[0]===31)bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    if(id==='reference'){
     const w=new Worker(new URL('dumper.js',root))
     try{bytes=await new Promise((resolve,reject)=>{
      w.onerror=e=>reject(Error(e.message))
      w.onmessage=e=>resolve(e.data)
      w.postMessage(bytes,[bytes.buffer])
     })}finally{w.terminate()}
    }
   }else bytes=await run('legacy',path)
   if(!new TextDecoder().decode(bytes.subarray(0,64)).includes('ISO-10303-21;'))throw Error('Invalid STEP')
   const a=document.createElement('a')
   a.download=name+'.step';a.href=URL.createObjectURL(new Blob([bytes],{type:'application/step'}))
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(e){alert('STEP export failed. '+e.message)}
  finally{button.textContent=label;button.disabled=false}
 }
 window.BeanStep={project,mesh:(model,b)=>run('facet','',b,model),full:b=>run('full','',b),solid:b=>run('onyx27','',b),facet:b=>run('facet','',b),read:path=>run('legacy',path)}
})()
