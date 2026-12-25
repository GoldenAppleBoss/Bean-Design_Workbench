// Shared, versioned asset locations. User data stays in this browser.
async function hostRead(url){
 if(/^assets\/.*\.step(?:\.gz)?$/i.test(url))return BeanStep.read(url)
 const r=await fetch(url);
 if(!r.ok||r.headers.get('content-type')?.includes('text/html'))throw Error('Could not load '+url.split('/').pop()+'. Refresh the page and retry.');
 return new Uint8Array(await r.arrayBuffer())
}
const drawingCache=new Map();
async function drawing(url){
 if(!drawingCache.has(url))drawingCache.set(url,hostRead(url).then(bytes=>new Blob([fflate.gunzipSync(bytes)],{type:'image/svg+xml'})).catch(e=>{drawingCache.delete(url);throw e}));
 return drawingCache.get(url)
}
async function loadDrawing(img,url){
 if(!img||img.src||img.dataset.loading)return;
 img.dataset.loading='true';
 try{
  const file=await drawing(url);
  if(img.isConnected){const src=URL.createObjectURL(file);img.onload=img.onerror=()=>URL.revokeObjectURL(src);img.src=src}
 }catch(e){toast(e.message)}finally{delete img.dataset.loading}
}
async function saveDrawing(k){
 try{downloadBlob(await drawing(DB.designExample.sheets[k]),k+'.svg','image/svg+xml')}catch(e){toast(e.message)}
}
async function packetPhotos(files,ids){
 const queue=[...new Set(ids)].filter(id=>IMAGE_ASSETS[id]);
 const n=queue.length;
 let count=0;
 await Promise.all(Array.from({length:Math.min(n,10)},async()=>{
  while(queue.length){
   const id=queue.shift();
   try{files['images/'+id+'.webp']=[await hostRead(IMAGE_ASSETS[id].url),{level:0}]}catch(e){queue.length=0;throw e}
   if(++count%75===0)toast('Collecting figures · '+count+' / '+n);
  }
 }))
}
