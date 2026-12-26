// Usage: node verify.cjs [model.json] [--occt] [--unique] [--stowed] [--fixture] [--batch=100]
// An explicit batch size compares smaller subassemblies for low-memory machines.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {gunzipSync}=require('node:zlib')
const step=require('./step.js')

function fixture(){
  const box=[
    [-500,-700,-300,500,-700,-300,500,700,-300,-500,700,-300,
     -500,-700,300,500,-700,300,500,700,300,-500,700,300],
    [0,2,1,0,3,2,4,5,6,4,6,7,0,1,4,4,1,5,1,2,5,5,2,6,2,3,6,6,3,7,3,0,7,7,0,4]
  ]
  const model={mesh:[box],parts:[0,1,2].map(n=>({
    id:'D'+n,label:"Tester's beam",group:'Tube',mesh:0,
    color:n<2?'#ff00ff':'#006688',pos:[n*2,3,4],angle:[n*.1,.2,.3]
  }))}
  assert.equal(step.inspect(box).shells[0].volume.toFixed(6),'0.840000')
  const open=step.inspect([box[0],box[1].slice(3)])
  assert.equal(open.boundary,3)
  assert(!open.shells[0].closed)
  const one=step(model,[null,{pos:[0,0,2],angle:[0,0,0]}],new Set(['D1']))
  assert(one.includes("CARTESIAN_POINT('',(0.,0.,50.8))"))
  assert(one.includes("D1 Tube - Tester''s beam")&&!one.includes('D2 Tube'))
  assert.equal(one.match(/FACE_SURFACE\(/g).length,6)
  return model
}
const empty=()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
function include(b,x,y,z){
  b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z)
  b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z)
}
// Independent transform to catch row/column and Euler-order mistakes.
function partBounds([v],part){
  const [a,b,c]=part.angle||[0,0,0],pos=part.pos
  const [u,w,q]=[a,b,c].map(Math.cos),[r,s,t]=[a,b,c].map(Math.sin)
  const bounds=empty()
  for(let i=0;i<v.length;i+=3){
    const x=v[i],y=v[i+1],z=v[i+2]
    const x1=q*x-t*y,y1=t*x+q*y,z2=w*z-s*x1
    include(bounds,pos[0]+(w*x1+s*z)*.001,pos[1]+(u*y1-r*z2)*.001,pos[2]+(r*y1+u*z2)*.001)
  }
  assert(bounds.every(Number.isFinite)&&bounds.slice(0,3).every((l,k)=>l<bounds[k+3]),'Bad extents for '+part.id)
  return bounds
}
function check(model){
  const ids=new Set(),used=new Set(),bounds=empty(),partBoxes=[],volumes=[]
  let faces=0,shells=0,misoriented=0,bad=0
  for(const p of model.parts){
    assert(p.id!=null&&!ids.has(p.id),'Missing or repeated id '+p.id)
    ids.add(p.id)
    assert(model.mesh[p.mesh],'Missing mesh for '+p.id)
    assert(/^#[a-f\d]{6}$/i.test(p.color),'Invalid color for '+p.id)
    const box=partBounds(model.mesh[p.mesh],p)
    include(bounds,...box.slice(0,3));include(bounds,...box.slice(3));partBoxes.push(box)
    used.add(p.mesh)
  }
  for(const i of used){
    const m=step.inspect(model.mesh[i])
    const {boundary,nonmanifold,duplicates,degenerate}=m
    volumes[i]=m.shells.reduce((v,s)=>v+s.volume,0)
    misoriented+=m.misoriented
    shells+=m.shells.length
    faces+=m.shells.reduce((n,s)=>n+s.faces.length,0)
    if(boundary||nonmanifold||duplicates||degenerate||m.shells.some(s=>!s.closed)){
      const p=model.parts.find(p=>p.mesh===i)
      if(++bad<=20)console.error('Mesh',i,p.id,p.label,{boundary,nonmanifold,duplicates,degenerate})
    }
  }
  console.log(ids.size,'unique part ids,',used.size,'used meshes,',shells,'definition shells,',faces,'definition triangles,',misoriented,'edge directions corrected on export')
  console.log('World bounds in inches [min x,y,z, max x,y,z]',bounds.map(x=>Number(x.toFixed(5))))
  assert(ids.size&&used.size)
  assert.equal(bad,0,'Unclean mesh definitions')
  const text=step(model)
  assert(!/NaN|undefined|Infinity|OPEN_SHELL\(/.test(text),'STEP has invalid data or open shells')
  assert(text.startsWith('ISO-10303-21;')&&text.endsWith('END-ISO-10303-21;\n'))
  assert.equal((text.match(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\(/g)||[]).length,ids.size)
  assert.equal((text.match(/CONTEXT_DEPENDENT_SHAPE_REPRESENTATION\(/g)||[]).length,ids.size)
  console.log('AP214 STEP',text.length,'bytes,',(text.match(/FACETED_BREP\(/g)||[]).length,'solid definitions')
  return {text,partBoxes,volumes}
}
function solidVolume(m){
  const v=m.attributes.position.array,t=m.index.array
  let sum=0
  // Shift to a vertex before summation to keep errors small for thin shims.
  for(let i=0;i<t.length;i+=3){
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
    const ax=v[a]-v[0],ay=v[a+1]-v[1],az=v[a+2]-v[2]
    const bx=v[b]-v[0],by=v[b+1]-v[1],bz=v[b+2]-v[2]
    const cx=v[c]-v[0],cy=v[c+1]-v[1],cz=v[c+2]-v[2]
    sum+=ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx)
  }
  return Math.abs(sum)/(6*25.4**3)
}
async function compare(model,result,batch){
  const base=process.env.BEAN_OCCT_DIR||path.resolve(__dirname,'../../dist/play')
  const occt=require(path.join(base,'occt.js'))
  const oc=await occt({wasmBinary:gunzipSync(fs.readFileSync(path.join(base,'kernel.bin')))})
  let worst=0,total=0,maxVolumeError=0
  // A single module housing can have more faces than 100 small parts.
  // Bound the OCCT WebAssembly import by unique facets as well as occurrences.
  for(let start=0,end=0;start<model.parts.length;start=end){
    const seen=new Set()
    let triangles=0
    while(end<model.parts.length && end-start<batch){
      const i=model.parts[end].mesh
      const extra=seen.has(i)?0:model.mesh[i][1].length/3
      if(end>start && triangles+extra>12000)break
      seen.add(i)
      triangles+=extra
      end++
    }
    const parts=model.parts.slice(start,end)
    const data=parts.length===model.parts.length?result.text:step(model,null,new Set(parts.map(p=>p.id)))
    const r=oc.ReadStepFile(Buffer.from(data),{linearUnit:'millimeter',linearDeflectionType:'bounding_box_ratio',linearDeflection:.001,angularDeflection:.24})
    assert(r.success,'OCCT could not read STEP')
    const nodes=r.root.children[0].children
    assert.equal(nodes.length,parts.length,'Unexpected number of OCCT assembly occurrences')
    for(const [j,node] of nodes.entries()){
      const box=empty(),p=parts[j]
      let volume=0
      assert(node.meshes.length,p.id+' has no reimported bodies')
      for(const i of node.meshes){
        const m=r.meshes[i],v=m.attributes.position.array
        assert(m.color&&m.color.length===3,p.id+' lost its color')
        assert(m.index.array.length>0,p.id+' has no triangles')
        volume+=solidVolume(m)
        for(let k=0;k<v.length;k+=3)include(box,v[k]/25.4,v[k+1]/25.4,v[k+2]/25.4)
        total++
      }
      const diff=Math.max(...box.map((x,k)=>Math.abs(x-result.partBoxes[start+j][k])))
      assert(diff<.0001,p.id+' reimport differs by '+diff+' inches')
      const expected=result.volumes[p.mesh],delta=Math.abs(expected-volume)
      assert(delta<1e-7+expected*1e-5,p.id+' volume differs by '+delta+' cubic inches')
      maxVolumeError=Math.max(maxVolumeError,delta)
      worst=Math.max(worst,diff)
    }
  }
  console.log('OCCT reimport',total,'colored bodies, max bounds error',worst.toPrecision(4),'inches, max volume error',maxVolumeError.toPrecision(4),'cubic inches')
}
async function main(){
  const args=process.argv.slice(2)
  const file=args.find(a=>!a.startsWith('--'))||path.join(__dirname,'model.json.gz')
  let model=args.includes('--fixture')?fixture():JSON.parse((file.endsWith('.gz')?gunzipSync(fs.readFileSync(file)):fs.readFileSync(file)).toString('utf8').replace(/^\ufeff/,''))
  if(args.includes('--stowed')){
    const df=require('./motion.js'),poses=df.pose(model,{fold:108})
    model=df.forStep(model,poses)
    model.parts=model.parts.map((p,i)=>({...p,...poses[i]}))
  }
  if(args.includes('--unique')){
    const seen=new Set()
    model.parts=model.parts.filter(p=>{
      if(seen.has(p.mesh))return false
      seen.add(p.mesh)
      return true
    })
  }
  const result=check(model)
  if(args.includes('--occt')){
    const batch=Number(args.find(a=>a.startsWith('--batch='))?.split('=')[1]||model.parts.length)
    assert(Number.isInteger(batch)&&batch>0)
    await compare(model,result,batch)
  }
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
module.exports={check,partBounds,compare}
