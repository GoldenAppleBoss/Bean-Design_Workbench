const fs=require('node:fs'),T=require(require.resolve('three',{paths:[__dirname+'/../../play']}))
const src=__dirname+'/../../',dist=__dirname+'/../../../dist/assets/lowline/'
require(dist+'low-fabricated-h.js')
require(dist+'low-vendor-h.js')
const spec=process.argv[2]||__dirname+'/../../../dist/play/2910/lowline.bin'
global.Option=class{};global.document={getElementById:()=>({textContent:fs.readFileSync(spec).toString('base64')})}
require(src+'intake-2910.js')
const model=require(dist+'summit-h.json')
const view=fs.readFileSync(src+'lowline/view.js','utf8')
const section=(a,b)=>view.slice(view.indexOf(a),view.indexOf(b,view.indexOf(a)+a.length))
const build=section('const unit=v','const pad=')+section('const entries=[]','// Replace removed mass')+';return {mountRoot,drivePose,group}'
const fn=new (async()=>{}).constructor('T','model','scene','V','r','$',build)
;(async()=>{
 const {mountRoot:root,drivePose:set,group}=await fn(T,model,new T.Scene(),T.Vector3,Math.PI/180,()=>({add(){}}))
 const items=[],meshes=[]
 set(1);group.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh||!o.userData.records?.length)return
  const rec=o.userData.records[0],g=o.geometry,ix=g.index
  const mat=inv.clone().multiply(o.matrixWorld),v=g.attributes.position.clone().applyMatrix4(mat)
  const p=Float32Array.from(v.array,n=>n*1000)
  const box=new T.Box3().setFromBufferAttribute(new T.BufferAttribute(p,3))
  const id=rec.studyId
  items.push({id,label:rec.label,group:rec.link||'fixed',min:box.min.toArray(),max:box.max.toArray(),n:v.count,tri:(ix?.count||v.count)/3})
  meshes.push({o,mat,p,ix:ix?Uint32Array.from(ix.array):Uint32Array.from({length:v.count},(_,i)=>i)})
 })
 const out=fs.openSync('sweep.bin','w')
 fs.writeSync(out,Buffer.from(new Uint32Array([items.length]).buffer))
 for(const {p,ix} of meshes)for(const vals of [new Uint32Array([0,p.length/3,ix.length/3]),p,ix])fs.writeSync(out,Buffer.from(vals.buffer))
 for(let k=0;k<=200;k++){
  if(process.argv[3]==='drive'){
   const g=k*.28*Math.PI/180
   set(1,k*Math.PI/100,k*Math.PI/100,[g,g])
  }else set(1-k/200)
  group.updateMatrixWorld(true)
  const vals=[]
  for(const {o,mat} of meshes){
   const a=inv.clone().multiply(o.matrixWorld).multiply(mat.clone().invert()).elements
   vals.push(a[0],a[4],a[8],a[12]*1000,a[1],a[5],a[9],a[13]*1000,a[2],a[6],a[10],a[14]*1000)
  }
  fs.writeSync(out,Buffer.from(new Float64Array(vals).buffer))
 }
 fs.closeSync(out)
 fs.writeFileSync('meshlist.json',JSON.stringify(items))
 console.log(items.length,items.reduce((n,p)=>n+p.tri,0))
})()
