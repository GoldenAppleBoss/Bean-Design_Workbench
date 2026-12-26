import init,{decompress} from './brotli_wasm.js'
let ready
export async function restore(packed,part){
 const node=typeof process!=="undefined"&&process.versions?.node
 if(!node)await (ready??=init())
 const src=node?(await import("node:zlib")).brotliDecompressSync(packed):decompress(packed),out=new Uint8Array(part.size)
 let at=0,id=part.seed
 for(let i=0;i<src.length;i++){
  const c=src[i];out[at++]=c
  if(c!==35)continue
  let value
  if(src[i+1]===64){value=++id;i++}
  else{
   let j=i+1,n=0,sign=1
   if(src[j]===45){sign=-1;j++}
   const first=j
   while(src[j]>=48&&src[j]<=57)n=10*n+src[j++]-48
   if(first===j||src[j]!==95)continue
   value=id+sign*n;i=j
  }
  const start=at
  do{out[at++]=48+value%10;value=Math.floor(value/10)}while(value>0)
  for(let a=start,b=at-1;a<b;a++,b--){const tmp=out[a];out[a]=out[b];out[b]=tmp}
 }
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',out)),n=>n.toString(16).padStart(2,'0')).join('')
 if(at!==part.size||digest!==part.sha)throw Error('STEP integrity check failed. Please retry.')
 return out
}
