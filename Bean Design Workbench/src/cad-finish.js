// Shared by standalone inspectors, Playground and both offline image generators.
// Display-only refinement. Never change the positions or triangle IDs that drive
// picking, engineering measurements, deformation, collision or file exchange.
;(()=>{
 // This file also ships as a plain script inside the standalone viewers.
 // Read once per assembly, never per frame. The editor can be reopened
 // without reloading the module after a preference change.
 function advanced(){
  if(typeof window==='undefined')return true
  try{return JSON.parse(window.localStorage.getItem('bean.preferences.v1'))?.advanced!==false}
  catch{return true}
 }
 let budgets
 const surfaces=new WeakMap(),installed=new WeakMap(),passes=new WeakMap()
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const norm=a=>Math.sqrt(dot(a,a))
 // Recover circular strips from three consecutive rectangular facets. Match
 // both rails, require equal chord length and equal, signed turning angle.
 // Split the end caps and diagonal at the same station to keep seams closed.
 const steps=6 // Even so that three curved edges share exact midpoints.
 function arcs(p,t,limit=36000){
  const n=p.length/3,m=t?t.length:n
  if(m<24||m>limit||m%3)return
  const key=(a,b)=>a<b?a*n+b:b*n+a
  const points=[],ids=[],lookup=new Map(),diagonals=new Map(),rails=new Map()
  for(let i=0;i<n;i++){
   const x=p[i*3],y=p[i*3+1],z=p[i*3+2]
   const hash=Math.round(x*1e7)+','+Math.round(y*1e7)+','+Math.round(z*1e7)
   if(!lookup.has(hash))lookup.set(hash,points.push([x,y,z])-1)
   ids.push(lookup.get(hash))
  }
  const at=i=>ids[t?t[i]:i]
  function link(a,b,c,d,diag){
   const k=key(a,b)
   let arr=rails.get(k)
   if(!arr)rails.set(k,arr=[])
   arr.push({a,b,c,d,diag})
  }
  for(let i=0;i<m;i+=3){
   let a=at(i),b=at(i+1),c=at(i+2)
   for(let k=0;k<3;k++){
    const u=sub(points[a],points[b]),v=sub(points[c],points[b])
    if(Math.abs(dot(u,v))<=.0006*norm(u)*norm(v)&&a!==c&&a!==b&&b!==c){
     const diag=key(a,c),d=diagonals.get(diag)
     if(d==null)diagonals.set(diag,b)
     else if(d!==b&&norm(sub(u,sub(points[d],points[c])))<.001*Math.min(norm(u),norm(v))){
      link(a,b,d,c,diag);link(b,c,a,d,diag);link(c,d,b,a,diag);link(d,a,c,b,diag)
     }
     break
    }
    const last=a;a=b;b=c;c=last
   }
  }
  const split=new Map()
  function across(a,b,diag){
   const pair=rails.get(key(a,b))
   if(pair?.length!==2)return
   const side=pair[0].diag===diag?pair[1]:pair[0]
   return side.a===a?side.c:side.d
  }
  for(const adj of rails.values())for(const {a,b,c,d,diag} of adj){
   if(split.has(diag))continue
   const prev=across(a,b,diag),next=across(c,d,diag)
   if(prev==null||next==null)continue
   const l=sub(points[a],points[prev]),v=sub(points[c],points[a]),r=sub(points[next],points[c])
   const v2=dot(v,v),cos=dot(l,v)/v2
   if(!(cos>.806&&cos<.9991)||Math.abs(dot(r,v)/v2-cos)>.004||
      Math.abs(dot(l,l)/v2-1)>.012||Math.abs(dot(r,r)/v2-1)>.012)continue
   const delta=sub(l,r)
   if(Math.abs(dot(delta,delta)/v2-4*(1-cos*cos))>.008)continue
   const half=Math.sqrt((1+cos)*.5)
   const offset=delta.map(x=>x/(8*half*(1+half)))
   // Exact circular sagitta along the chord, rationalized for small angles.
   const arc={offset,half}
   for(const k of [key(a,c),key(b,d),diag])split.set(k,arc)
  }
  if(!split.size)return
  const positions=Array.from(p),indices=[],parents=[],samples=new Map()
  function edge(a,b){
   const arc=split.get(key(ids[a],ids[b]))
   if(!arc)return
   const raw=key(a,b)
   let first=samples.get(raw)
   if(first==null){
    const u=Math.min(a,b),v=Math.max(a,b)
    first=positions.length/3;samples.set(raw,first)
    for(let j=1;j<steps;j++){
     const f=j/steps,w=4*f*(1-f),h=arc.half
     const sag=w*(1+h)/(Math.sqrt(h*h+w*(1-h*h))+h)
     for(let l=0;l<3;l++)positions.push(p[3*u+l]*(1-f)+p[3*v+l]*f+arc.offset[l]*sag)
     parents.push(u,v,f)
    }
   }
   return Array.from({length:steps-1},(_,j)=>first+(a<b?j:steps-2-j))
  }
  // Stitch adjacent chord stations. Never span the old flat diagonal.
  function strip(a,b,c,x,y,count=steps){
   let u=x[steps-2],v=y[0]
   indices.push(b,v,u)
   for(let k=1;k<count;k++){
    const f=k===steps-1?a:x[steps-2-k],g=k===steps-1?c:y[k]
    indices.push(u,v,g,u,g,f);u=f;v=g
   }
  }
  function fan(a,b,c,x){
   for(const p of x){indices.push(a,p,c);a=p}
   indices.push(a,b,c)
  }
  for(let i=0;i<m;i+=3){
   const a=t?t[i]:i,b=t?t[i+1]:i+1,c=t?t[i+2]:i+2
   const x=edge(a,b),y=edge(b,c),z=edge(c,a)
   if(x&&y&&z){
    const half=steps/2,k=half-1
    strip(c,a,b,z,x,half);strip(a,b,c,x,y,half);strip(b,c,a,y,z,half)
    indices.push(x[k],y[k],z[k])
   }else if(x&&y)strip(a,b,c,x,y)
   else if(y&&z)strip(b,c,a,y,z)
   else if(z&&x)strip(c,a,b,z,x)
   else if(x)fan(a,b,c,x)
   else if(y)fan(b,c,a,y)
   else if(z)fan(c,a,b,z)
   else indices.push(a,b,c)
  }
  return {positions:new Float32Array(positions),indices,parents}
 }
 function polished(g,limit){
  const attr=g.attributes.position
  if(!attr||attr.isInterleavedBufferAttribute||
     g.drawRange.start||g.drawRange.count!==Infinity||g.isInstancedBufferGeometry||
     Object.keys(g.morphAttributes||{}).length)return g
  if(surfaces.has(g))return surfaces.get(g)
  const patch=arcs(attr.array,g.index?.array,limit)
  if(!patch){surfaces.set(g,g);return g}
  const {positions,indices,parents}=patch
  // Cloning a parametric CylinderGeometry regenerates its old side groups.
  const display=g.clone()
  display.clearGroups()
  display.setAttribute('position',new attr.constructor(positions,3))
  display.setIndex(indices)
  for(const [name,source] of Object.entries(g.attributes)){
   if(name==='position'||name==='normal')continue
   if(source.isInterleavedBufferAttribute||source.count!==attr.count)return g
   const w=source.itemSize,buf=new source.array.constructor(w*positions.length/3)
   buf.set(source.array)
   for(let i=0;i<parents.length;i+=3)for(let j=0;j<w;j++)
    buf[(attr.count+i/3)*w+j]=source.array[parents[i]*w+j]*(1-parents[i+2])+source.array[parents[i+1]*w+j]*parents[i+2]
   display.setAttribute(name,new source.constructor(buf,w,source.normalized))
  }
  display.deleteAttribute('normal');display.computeVertexNormals()
  // Smooth only coincident normals within the same curved face. The end
  // caps, cutouts and machined corners retain their own face normals.
  const normals=display.attributes.normal.array,near=new Map()
  for(let i=0;i<normals.length;i+=3){
   const k=positions[i]+','+positions[i+1]+','+positions[i+2]
   let groups=near.get(k)
   if(!groups)near.set(k,groups=[])
   const v=normals.subarray(i,i+3)
   let group=groups.find(t=>dot(t.first,v)>.94)
   if(!group)groups.push(group={first:v,at:[],sum:[0,0,0]})
   group.at.push(i)
   for(let j=0;j<3;j++)group.sum[j]+=v[j]
  }
  for(const groups of near.values())for(const {at,sum} of groups){
   const len=norm(sum)
   if(!len||at.length<2)continue
   for(const i of at)for(let j=0;j<3;j++)normals[i+j]=sum[j]/len
  }
  display.boundingBox=null;display.boundingSphere=null
  surfaces.set(g,display)
  g.addEventListener('dispose',()=>{display.dispose();surfaces.delete(g)})
  return display
 }
 function finish(mat,edges){
  if(!mat||!mat.isMeshStandardMaterial&&!mat.isMeshPhongMaterial&&!mat.isMeshLambertMaterial)return
  if(installed.has(mat)){installed.get(mat).value=+edges;return}
  // Use the interpolated normal only when it agrees with the local
  // triangle normal. Unrefined flat stock and moving belts can have no
  // normal attribute at all and must retain derivative shading.
  const line={value:+edges},prior=mat.onBeforeCompile,cache=mat.customProgramCacheKey()
  installed.set(mat,line)
  mat.customProgramCacheKey=()=>cache+'/bean-cad-3'
  mat.onBeforeCompile=function(shader,...args){
   prior.call(this,shader,...args)
   shader.uniforms.beanInk=line
   shader.vertexShader='varying vec3 beanNormal;\n'+shader.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nbeanNormal=transformedNormal;')
   shader.fragmentShader='varying vec3 beanNormal;\n'+shader.fragmentShader
   shader.fragmentShader='uniform float beanInk;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 nCAD = normalize(normal);',
    'if(dot(beanNormal,beanNormal)>.000001){ vec3 smoothCAD=normalize(beanNormal)*(gl_FrontFacing?1.:-1.); if(dot(smoothCAD,nCAD)>.967)nCAD=smoothCAD; }',
    'float keyCAD = max(0.,dot(nCAD,normalize(vec3(-.46,.74,.58))));',
    'float fillCAD = max(0.,dot(nCAD,normalize(vec3(.78,.34,.41))));',
    'float specCAD = .214*pow(max(0.,dot(nCAD,normalize(vec3(-.32,.52,.84)))),40.) + .094*pow(fillCAD,24.);',
    'float rimCAD=pow(1.-clamp(abs(nCAD.z),0.,1.),3.);',
    'float stripCAD=pow(max(0.,dot(nCAD,normalize(vec3(.62,.21,.76)))),72.);',
    'vec3 stockCAD = diffuseColor.rgb*(.135 + .99*keyCAD + .31*fillCAD + .09*abs(nCAD.z)) + vec3(specCAD) + vec3(.81,.9,1.)*(.106*rimCAD+.115*stripCAD);',
    'float contourCAD = smoothstep(.02,.19,abs(nCAD.z));',
    'outgoingLight = mix(outgoingLight,stockCAD,.87)*mix(1.,.18+.82*contourCAD,beanInk);',
    '#include <opaque_fragment>'
   ].join('\n'))
  }
  mat.needsUpdate=true
 }
 function apply(root,{edges=true,limit=33000}={}){
  if(!advanced())return
  budgets??=new WeakMap()
  root.traverse(o=>{
   if(!o.isMesh)return
   // A static part may have a non-zero version after conversion to SI.
   // Record the installed state once. Never reuse it after a deformation.
   const g=o.geometry
   if(!budgets.has(o)&&limit&&!o.userData.decal)budgets.set(o,{limit,g,pos:g.attributes.position,idx:g.index,version:g.attributes.position?.version,indexVersion:g.index?.version})
   for(const mat of [].concat(o.material))finish(mat,edges)
  })
 }
 function edges(root,on){
  root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(installed.has(m))installed.get(m).value=+on})
 }
 // Reconstruct outlines from depth changes. A planar ramp has equal and
 // opposite depth gradients. A silhouette or fold does not. No triangle grid.
 function pass(T,renderer){
  const target=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples),depthBuffer:true})
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  target.texture.colorSpace=T.SRGBColorSpace
  const size=new T.Vector2(),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const shader=new T.ShaderMaterial({
   depthWrite:false,depthTest:false,toneMapped:false,blending:T.NoBlending,
   uniforms:{paint:{value:target.texture},distances:{value:target.depthTexture},pixel:{value:new T.Vector2()},
    arena:{value:false},unproject:{value:new T.Matrix4()},centers:{value:Array.from({length:6},()=>new T.Vector3())},
    clipRange:{value:new T.Vector2()},parallel:{value:0},worldPixel:{value:0}},
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:[
    'varying vec2 v; uniform sampler2D paint, distances; uniform vec2 pixel,clipRange; uniform float parallel,worldPixel;',
    'uniform bool arena; uniform mat4 unproject; uniform vec3 centers[6];',
    'float Z(vec2 p){ float t=texture2D(distances,p).x; float n=clipRange.x,f=clipRange.y;',
    ' return parallel>0.5 ? mix(n,f,t) : n*f/(f-t*(f-n)); }',
    'float crease(vec2 d,float z,float unit){float a=Z(v+d)-z,b=Z(v-d)-z;',
    ' return smoothstep(.4,1.7,abs(a+b)/(unit+.35*min(abs(a),abs(b))));}',
    'void main(){ vec4 ink=texture2D(paint,v);float z=Z(v);',
    ' float unit=worldPixel*(parallel>.5?1.:z);',
    ' float line=z>=clipRange.y*.999?0.:max(crease(vec2(pixel.x,0.),z,unit),crease(vec2(0.,pixel.y),z,unit));',
    ' if(z<clipRange.y*.999){',
    '  line=max(line,.84*max(crease(pixel,z,unit*1.414),crease(vec2(pixel.x,-pixel.y),z,unit*1.414)));',
    ' }',
    // A match uses the physical chassis positions to fade ink outside
    // the robots. Keep the carpet, loose fuel and field markings clean.
    ' if(arena && line>0.){',
    '  vec4 p=unproject*vec4(v*2.-1.,texture2D(distances,v).x*2.-1.,1.);',
    '  vec3 world=p.xyz/p.w; float fade=0.;',
    '  for(int j=0;j<6;j++){vec3 delta=world-centers[j];',
    '   float side=1.-smoothstep(.68,1.04,length(delta.xy));',
    '   fade=max(fade,side*smoothstep(-.04,.07,delta.z));}',
    '  line*=fade*.84;',
    ' }',
    ' ink.rgb=mix(ink.rgb,vec3(.002,.003,.005)*ink.a,line*.94);gl_FragColor=ink;',
    '#include <colorspace_fragment>',
    '}'
   ].join('\n')
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);quad.frustumCulled=false;scene.add(quad)
  renderer.addEventListener?.('dispose',()=>{target.dispose();shader.dispose();quad.geometry.dispose()})
  return (world,camera,robots)=>{
   renderer.getDrawingBufferSize(size)
   if(!size.x||!size.y)return
   target.setSize(size.x,size.y)
   const u=shader.uniforms
   u.pixel.value.set(1/size.x,1/size.y)
   u.parallel.value=+!!camera.isOrthographicCamera
   u.clipRange.value.set(camera.near,camera.far)
   u.worldPixel.value=2/(camera.projectionMatrix.elements[5]*size.y)
   const old=renderer.getRenderTarget()
   try{renderer.setRenderTarget(target);renderer.render(world,camera)}
   finally{renderer.setRenderTarget(old)}
   u.arena.value=!!robots
   if(robots){
    u.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    u.centers.value.forEach((p,i)=>{
     const root=robots[i]?.body
     if(root?.visible)p.setFromMatrixPosition(root.matrixWorld)
     else p.set(1000,1000,1000)
    })
   }
   renderer.render(scene,cam)
  }
 }
 function swap(root,run){
  if(!budgets)return run()
  const saved=[]
  try{
   root.traverseVisible(o=>{
    const budget=budgets.get(o)
    if(!budget||Array.isArray(o.material))return
    const orig=o.geometry
    if(orig!==budget.g||orig.attributes.position!==budget.pos||orig.index!==budget.idx||
       budget.pos?.version!==budget.version||orig.index?.version!==budget.indexVersion)return
    const display=polished(orig,budget.limit)
    if(orig!==display){saved.push([o,orig]);o.geometry=display}
   })
   return run()
  }finally{for(const [o,g] of saved)o.geometry=g}
 }
 function draw(T,renderer,scene,camera,ink=true,robots=null){
  // Basic field rendering needs no robot depth pass. CAD outlines stay
  // independently selectable even on the original, unrefined mesh.
  if(robots&&!budgets)return renderer.render(scene,camera)
  swap(scene,()=>{
   if(!ink||!renderer.isWebGLRenderer||!renderer.capabilities.isWebGL2||!T.DepthTexture)return renderer.render(scene,camera)
   if(!passes.has(renderer))passes.set(renderer,pass(T,renderer))
   passes.get(renderer)(scene,camera,robots)
  })
 }
 // The standalone STEP renderer calls arcs directly while loading solid faces.
 globalThis.BeanFinish={arcs:advanced()?arcs:()=>undefined,apply,edges,swap,draw}
})()
