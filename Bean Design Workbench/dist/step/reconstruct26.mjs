// Reuse the repository's existing compressed stock solids and their exact byte ranges.
export async function* solidAssembly26(get,restore){
 const meta=JSON.parse(new TextDecoder().decode(await get('Onyx-26.json')))
 const archive=JSON.parse(new TextDecoder().decode(await get('onyx14.json')))
 const delta=await get('Onyx-26.delta.bin')
 if(meta.version!==26||meta.mesh!==0||meta.parts!==meta.analytic||!meta.prefix)throw Error('Unexpected Onyx CAD index')
 const raw=new Uint8Array(await new Response(new Blob([delta]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 let total=meta.prefix,idx=0,base=0
 yield raw.slice(0,meta.prefix)
 for(const part of archive){
   const end=base+part.size
   let v
   while(idx<meta.ranges.length&&meta.ranges[idx][0]<end){
     const [a,b]=meta.ranges[idx]
     if(!v)v=await restore(await get(part.name),part)
     if(b<=base||a>=b)throw Error('Invalid source span')
     let start=Math.max(base,a),stop=Math.min(end,b)
     total+=stop-start
     yield v.slice(start-base,stop-base)
     if(b>end)break
     idx++
   }
   base=end
 }
 if(idx!==meta.ranges.length||total+raw.length-meta.prefix!==meta.length)throw Error('Incomplete solid STEP assembly')
 for(let i=meta.prefix;i<raw.length;i+=1048576)yield raw.slice(i,i+1048576)
}
