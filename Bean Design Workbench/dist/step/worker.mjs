import {solidAssembly25} from './reconstruct25.mjs'
import {restore} from './decode.mjs'
import {facets} from './facets.mjs'
const base=new URL('.',import.meta.url)
async function fetchData(name,json=false){
 const r=await fetch(new URL(name,base))
 if(!r.ok)throw Error('Missing STEP data. Please retry.')
 return json?r.json():new Uint8Array(await r.arrayBuffer())
}
function send(bytes,percent){
 return new Promise(resolve=>{
  self.onmessage=resolve
  self.postMessage({bytes,percent},[bytes.buffer])
 })
}
self.onmessage=async({data})=>{
 try{
  if(data.model)await facets(data.model,send)
  else if(data.kind==='onyx25'){
   const meta=await fetchData('Onyx-25.json',true)
   let n=0
   for await(const bytes of solidAssembly25(fetchData,restore)){n+=bytes.length;await send(bytes,Math.floor(100*n/meta.length))}
  }else if(data.kind==='facet'){
   const buf=await fetchData('../assets/robots/onyx-r9.bin?v=25')
   const model=await new Response(buf[0]===31?new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')):buf).json()
   const placements=await fetchData('onyx-stowed.json?v=25',true)
   for(const [i,p,a] of placements){model.items[i][5]=p;model.items[i][6]=a}
   await facets(model,send)
  }else{
   const parts=data.kind==='full'?await fetchData('onyx14.json',true):[(await fetchData('catalog.json',true))[data.path]]
   for(const [i,p]of parts.entries()){
    if(!p)throw Error('No matching STEP model')
    const bytes=await restore(await fetchData(p.name),p)
    await send(bytes,Math.round(100*(i+1)/parts.length))
   }
  }
  postMessage({done:true})
 }catch(e){postMessage({error:e.message})}
}
