import side from './side-delta.json' with {type:'json'}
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
  if(file==='biobean5.9'&&(model.source!==side.source||model.parts.length!==1892||model.mesh.length!==343))throw Error('Unexpected BioBean v5.9 model')
  return model
 }catch(primary){
  if(file!=='biobean5.8'&&file!=='biobean5.9')throw primary
  const revision=file==='biobean5.9'?side:delta
  try{
   const model=await read('biobean5.6')
   if(model.source!==revision.base||model.parts.length!==1876||model.mesh.length!==326)throw Error('Unexpected BioBean v5.6 base')
   if(revision===side){
    model.parts=model.parts.filter(p=>p[0]!=='4105').map(p=>side.changed.find(q=>q[0]===p[0])||p)
    delete model.review['4105']
    for(const [k,mesh] of Object.entries(side.plates)){
     model.mesh[k]=mesh
     delete model.play[k]
    }
   }
   model.parts.push(...revision.parts)
   model.mesh.push(...revision.mesh)
   model.axes.Drum=revision.axis
   Object.assign(model.review,revision.review)
   model.solids=revision.solids
   model.source=revision.source
   return model
  }catch(secondary){
   throw Error('BioBean v'+file.slice(7)+' download failed ('+String(primary)+'). Recovery failed ('+String(secondary)+'). Refresh to retry.')
  }
 }
}
