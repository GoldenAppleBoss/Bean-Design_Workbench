// Shared by standalone inspectors, Playground and both offline image generators.
// Display-only refinement. Never change the positions or triangle IDs that drive
// picking, engineering measurements, deformation, collision or file exchange.
;(()=>{
 const budgets=new WeakMap(),surfaces=new WeakMap(),installed=new WeakMap(),passes=new WeakMap()
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const norm=a=>Math.sqrt(dot(a,a))
 // Recover circular strips from three consecutive rectangular facets. Match
 // both rails, require equal chord length and equal, signed turning angle.
 // Split the end caps and diagonal at the same station to keep seams closed.
 function arcs(p,t,limit=30000){
  const n=p.length/3,m=t?t.length:n
  if(m<24||m>limit||m%3)return
  const key=(a,b)=>a<b?a*n+b:b*n+a
  const points=[],ids=[],lookup=new Map(),diagonals=new Map(),rails=new Map()
  for(let i=0;i<n;i++){
   const x=p[i*3],y=p[i*3+1],z=p[i*3+2]
   const hash=(x||0).toFixed(7)+','+(y||0).toFixed(7)+','+(z||0).toFixed(7)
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
   if(!(cos>.855&&cos<.9975)||Math.abs(dot(r,v)/v2-cos)>.004||
      Math.abs(dot(l,l)/v2-1)>.012||Math.abs(dot(r,r)/v2-1)>.012)continue
   const delta=sub(l,r)
   if(Math.abs(dot(delta,delta)/v2-4*(1-cos*cos))>.008)continue
   const half=Math.sqrt((1+cos)*.5)
   const offset=delta.map(x=>x/(8*half*(1+half)))
   for(const k of [key(a,c),key(b,d),diag])split.set(k,offset)
  }
  if(!split.size)return
  const positions=Array.from(p),indices=[],parents=[],midpoints=new Map()
  function midpoint(a,b){
   const k=key(ids[a],ids[b]),o=split.get(k)
   if(!o)return -1
   const raw=key(a,b)
   if(midpoints.has(raw))return midpoints.get(raw)
   const j=positions.length/3
   for(let l=0;l<3;l++)positions.push((p[3*a+l]+p[3*b+l])*.5+o[l])
   midpoints.set(raw,j);parents.push(a,b);return j
  }
  for(let i=0;i<m;i+=3){
   const a=t?t[i]:i,b=t?t[i+1]:i+1,c=t?t[i+2]:i+2
   const x=midpoint(a,b),y=midpoint(b,c),z=midpoint(c,a)
   function two(a,b,c,x,y){indices.push(a,x,c,x,y,c,x,b,y)}
   if(x>=0&&y>=0&&z>=0)indices.push(a,x,z,b,y,x,c,z,y,x,y,z)
   else if(x>=0&&y>=0)two(a,b,c,x,y)
   else if(y>=0&&z>=0)two(b,c,a,y,z)
   else if(z>=0&&x>=0)two(c,a,b,z,x)
   else if(x>=0)indices.push(a,x,c,x,b,c)
   else if(y>=0)indices.push(b,y,a,y,c,a)
   else if(z>=0)indices.push(c,z,b,z,a,b)
   else indices.push(a,b,c)
  }
  return {positions:new Float32Array(positions),indices,parents}
 }
 function polished(g,limit){
  const attr=g.attributes.position
  if(!attr||attr.version||g.index?.version||attr.isInterleavedBufferAttribute||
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
   for(let i=0;i<parents.length;i+=2)for(let j=0;j<w;j++)
    buf[(attr.count+i/2)*w+j]=(source.array[parents[i]*w+j]+source.array[parents[i+1]*w+j])*.5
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
  mat.customProgramCacheKey=()=>cache+'/bean-cad-1'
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
    'float specCAD = .109*pow(max(0.,dot(nCAD,normalize(vec3(-.32,.52,.84)))),32.) + .055*pow(fillCAD,16.);',
    'vec3 stockCAD = diffuseColor.rgb*(.265 + .64*keyCAD + .36*fillCAD + .09*abs(nCAD.z)) + vec3(specCAD);',
    'float contourCAD = smoothstep(.02,.19,abs(nCAD.z));',
    'outgoingLight = mix(outgoingLight,stockCAD,.72)*mix(1.,.24+.76*contourCAD,beanInk);',
    '#include <opaque_fragment>'
   ].join('\n'))
  }
  mat.needsUpdate=true
 }
 function apply(root,{edges=true,limit=18000}={}){
  root.traverse(o=>{
   if(!o.isMesh)return
   budgets.set(o,limit)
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
    ' return smoothstep(.48,1.9,abs(a+b)/(unit+.35*min(abs(a),abs(b))));}',
    'void main(){ vec4 ink=texture2D(paint,v);float z=Z(v);',
    ' float unit=worldPixel*(parallel>.5?1.:z);',
    ' float line=z>=clipRange.y*.999?0.:max(crease(vec2(pixel.x,0.),z,unit),crease(vec2(0.,pixel.y),z,unit));',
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
    ' ink.rgb=mix(ink.rgb,vec3(.002,.003,.005)*ink.a,line*.90);gl_FragColor=ink;',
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
  const saved=[]
  try{
   root.traverseVisible(o=>{
    if(!o.isMesh||!budgets.get(o)||Array.isArray(o.material))return
    const orig=o.geometry,display=polished(orig,budgets.get(o))
    if(orig!==display){saved.push([o,orig]);o.geometry=display}
   })
   return run()
  }finally{for(const [o,g] of saved)o.geometry=g}
 }
 function draw(T,renderer,scene,camera,ink=true,robots=null){
  swap(scene,()=>{
   if(!ink||!renderer.isWebGLRenderer||!renderer.capabilities.isWebGL2||!T.DepthTexture)return renderer.render(scene,camera)
   if(!passes.has(renderer))passes.set(renderer,pass(T,renderer))
   passes.get(renderer)(scene,camera,robots)
  })
 }
 globalThis.BeanFinish={arcs,apply,edges,swap,draw}
})()
