import delta from './continuous-delta.json' with {type:'json'}

// v5.8 retains every v5.6 part and appends the continuous drum assembly.
// Parse a private copy so loading the archive still shows the original model.
export async function loadBio(file,bin){
 async function read(id){
  const model=JSON.parse(new TextDecoder().decode(await bin(id)))
  if(!model.parts?.length||!model.mesh?.length)throw Error('Incomplete model '+id)
  return model
 }
 try{
  const model=await read(file)
  if(file==='biobean5.8'&&(model.source!==delta.source||model.parts.length!==1890||model.mesh.length!==340))throw Error('Unexpected BioBean v5.8 model')
  return model
 }catch(primary){
  if(file!=='biobean5.8')throw primary
  try{
   const model=await read('biobean5.6')
   if(model.source!==delta.base||model.parts.length!==1876||model.mesh.length!==326)throw Error('Unexpected BioBean v5.6 base')
   model.parts.push(...delta.parts)
   model.mesh.push(...delta.mesh)
   model.axes.Drum=delta.axis
   Object.assign(model.review,delta.review)
   model.solids=delta.solids
   model.source=delta.source
   return model
  }catch(secondary){
   throw Error('BioBean v5.8 download failed ('+String(primary)+'). Recovery failed ('+String(secondary)+'). Refresh to retry.')
  }
 }
}
