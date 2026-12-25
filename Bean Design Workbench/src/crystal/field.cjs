// Regenerate via node field.cjs <path to the supplied STEP>. Uses the Playground CAD kernel.
const fs=require('fs'),path=require('path'),{gunzipSync,gzipSync}=require('zlib');
process.chdir(__dirname);
(async()=>{
let meshes;
if(process.argv[2]==='--from-cache')meshes=JSON.parse(fs.readFileSync('../../../../Crystal/field.json'));
else{
 const oc=await require('../../dist/play/occt.js')({wasmBinary:gunzipSync(fs.readFileSync('../../dist/play/kernel.bin'))});
 const model=oc.ReadStepFile(fs.readFileSync(path.resolve(process.env.INIT_CWD||__dirname,process.argv[2])),{linearUnit:'millimeter',linearDeflectionType:'bounding_box_ratio',linearDeflection:.001,angularDeflection:.24});
 if(!model.success||model.meshes.length!==1036)throw Error('Check STEP revision and element IDs');
 meshes=model.meshes.map(m=>[m.attributes.position.array,m.index.array,m.color])
}
const seq=(start,end)=>Array.from({length:end-start+1},(_,i)=>start+i);
function element(ids,center){
 return ids.map(i=>{
  const [pos,ix,color]=meshes[i],points=[],seen=new Map(),tri=[];
  for(const n of ix){
   const v=[0,1,2].map(k=>Math.round((pos[3*n+k]/25.4-center[k])*100));
   const key=v.join();
   if(!seen.has(key)){seen.set(key,points.length/3);points.push(...v)}
   tri.push(seen.get(key))
  }
  return [i,(color||[.4,.4,.4]).map(n=>Math.round(n*255)),points,tri]
 })
}
const m={jewel:element([1025,1026],[0,0,.188]),gemstone:element([1033],[162.524,0,32.313]),cave:element(seq(644,696),[162.524,0,.188]),exit:element(seq(322,345),[185.014,141.902,.188]),slot:element([147,22,642,643],[324.799,56.777,.188])};
const out=gzipSync(JSON.stringify(m),{level:9});fs.writeFileSync('elements.gz',out);console.log('Field bytes',out.length)
})();
