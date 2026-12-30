import './download.mjs'
import '../../../../crystal/stickers.js'
import '../../../../sponsor-panels.js'
import {installSponsorArt} from '../panels/sponsor-bioturret.mjs'
import {replay} from './replay.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const $=s=>document.querySelector(s)
const canvas=$('#view'),stage=$('#stage'),park=94.8
const px=-.194,mm=.001,rad=Math.PI/180
const pivots={head:park,grip:0}
const names={host:'Chassis and intake',fixed:'Fixed structure and feed',head:'Launcher',grip:'Receiver'}
const roles={TruckR:'host',TruckL:'host',host:'host',head:'head',grip:'grip',fixed:'fixed','Aim LYDL rolling':'head','Index LYDL rolling':'grip'}
const looks={iso:[.71,-1,.54],side:[0,-1,0],top:[0,-.000001,1],front:[1,0,0]}
const format=n=>n.toLocaleString('en-US')
function must(check,explain){if(!check)throw Error(explain)}
async function decoded(url,host){
 const r=await fetch(url,{cache:'no-store'})
 must(r.ok&&r.body,host?'Cannot open the chassis mesh.':'R4 export unavailable. Refresh after the module is built.')
 const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const io=new DataView(data)
 must(data.byteLength>12&&io.getUint32(0)===0x42545232,'Unexpected mesh format.')
 const size=io.getUint32(4,true),total=io.getUint32(8,true),base=12+Math.ceil(size/4)*4
 must(total+base===data.byteLength,'Incomplete geometry data.')
 const {items,bank,source}=JSON.parse(new TextDecoder().decode(new Uint8Array(data,12,size)))
 const rows=host?items.filter(r=>!/^(BT|QX)/.test(r[0])):items
 if(host)must(rows.length===1754&&source?.['frame.step.gz']?.startsWith('a03ce03f6bf0a627'),'Unexpected chassis revision.')
 const mesh=bank.map(([off,n,count,width,q])=>{
  const faces=off+Math.ceil(n*6/4)*4
  must(n>0&&count%3===0&&[2,4].includes(width)&&faces+count*width<=total&&q>=1,'Invalid triangle bank.')
  const Index=width===2?Uint16Array:Uint32Array
  return {n,p:new Int16Array(data,base+off,n*3),idx:new Index(data,base+faces,count),q}
 })
 const counts={}
 const parts=rows.map(row=>{
  // All retained host positions are the deployed STEP state. No stow rotation.
  const role=host?'host':roles[row[3]]
  must(role,'Unknown moving group '+row[3])
  const geo=mesh[row.at(-2)],xyz=row.at(-1)
  must(geo&&xyz?.length===3&&xyz.every(Number.isFinite),'Invalid part placement.')
  counts[role]=(counts[role]||0)+1
  return {role,row,geo,xyz}
 })
 if(!host&&url.endsWith("r4.bin"))must(counts.head&&counts.grip&&counts.fixed,'No moving geometry in R4 module.')
 return {parts,source,counts}
}
function merged(parts){
 const n=parts.reduce((s,a)=>s+a.geo.n,0)
 const count=parts.reduce((s,a)=>s+a.geo.idx.length,0)
 const p=new Float32Array(n*3),colors=new Uint8Array(n*3)
 const indices=n<65536?new Uint16Array(count):new Uint32Array(count),col=new T.Color()
 let v=0,k=0
 for(const a of parts){
  const {row,geo,xyz}=a,scale=mm/geo.q
  const x=mm*xyz[0],y=mm*xyz[1],z=mm*xyz[2]
  col.set(row[5])
  const c=col.toArray().map(q=>Math.round(q*255))
  for(let i=0,j=v*3;i<geo.p.length;i+=3,j+=3){
   p[j]=x+scale*geo.p[i];p[j+1]=y+scale*geo.p[i+1];p[j+2]=z+scale*geo.p[i+2]
   colors[j]=c[0];colors[j+1]=c[1];colors[j+2]=c[2]
  }
  a.start=k
  for(const j of geo.idx)indices[k++]=v+j
  a.end=k
  v+=geo.n
  delete a.geo
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(p,3))
 geometry.setAttribute('color',new T.BufferAttribute(colors,3,true))
 geometry.setIndex(new T.BufferAttribute(indices,1))
 geometry.computeVertexNormals()
 geometry.computeBoundingBox()
 return geometry
}
async function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,15)
 camera.up.set(0,0,1)
 camera.position.set(2,-2,1.7)
 const controls=new OrbitControls(camera,canvas)
 controls.minZoom=.2;controls.maxZoom=55
 controls.screenSpacePanning=true;controls.zoomToCursor=true
 const line=new T.Plane(new T.Vector3(0,1,0),0)
 let flip=1
 const frames={},root=new T.Group()
 scene.add(root)
 for(const role of Object.keys(names)){
  const g=frames[role]=new T.Group()
  g.name=names[role]
  root.add(g)
 }
 scene.add(new T.HemisphereLight(0xf8fbff,0xa4b5c7,1.56))
 for(const [x,y,z,i,color] of [[2,-3,5,2.1,0xf8fbff],[-2,2,3,1.45,0xe4efff],[-3,-1,-.25,.31,0xffffff]]){
  const a=new T.DirectionalLight(color,i)
  a.position.set(x,y,z);scene.add(a)
 }
 const solid=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72,metalness:.12})
 const glass=solid.clone()
 glass.transparent=true;glass.opacity=.42;glass.depthWrite=false
 const [host,tower]=await Promise.all([decoded('./host.bin',true),decoded('./r4.bin',false)])
 const skins=await decoded('./panels.bin',false)
 host.parts.push(...skins.parts,...tower.parts.filter(p=>p.role==='host'))
 tower.parts=tower.parts.filter(p=>p.role!=='host')
 const tipTags=new Map(), moving=[]
 installSponsorArt(T,()=>frames.host,.001)
 function tipId(name){
  const m=/^Tip (-?1) (.*)/.exec(name)
  if(!m)return ''
  const [,side,part]=m
  const kind=/Face|return|run|elbow|wrist|pivot bar/.test(part)?'slide':/25T output|Horn|Spline retainer|swing/.test(part)?part.includes('106.0 swing')?'106':'91.5':''
  if(!kind)return ''
  const k=side+'_'+kind
  tipTags.set(k,[+side,kind])
  return k
 }
 function moveTips(t){
  const d=9.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t/.50)))
  for(const [mesh,[side,kind]] of moving){
   if(kind==='slide')mesh.position.set(0,mm*side*(d-9.5),mm*(Math.sqrt(625-9.5**2)-Math.sqrt(625-d*d)))
   else{
    const c=new T.Vector3(px,mm*side*Number(kind),.4251246621596944)
    mesh.rotation.x=-side*(Math.asin(9.5/25)-Math.asin(d/25))
    mesh.position.copy(c).sub(c.clone().applyQuaternion(mesh.quaternion))
   }
  }
 }
 const batches=new Map(),objects=[]
 for(const p of [...host.parts,...tower.parts]){
  const key=p.role+tipId(p.row[1])+(/^(PC|polycarbonate)$/i.test(p.row[6])?'clear':'solid')
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(p)
 }
 for(const [key,parts] of batches){
  const mesh=new T.Mesh(merged(parts),key.endsWith('clear')?glass:solid)
  const tag=tipTags.get(tipId(parts[0].row[1]));if(tag)moving.push([mesh,tag])
  mesh.userData.parts=parts
  frames[parts[0].role].add(mesh)
  objects.push(mesh)
 }
 // Retain supplier vertex colours on the mesh. Selection is a separate overlay.
 const highlight=new T.MeshBasicMaterial({color:0x0099b6,transparent:true,opacity:.33,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1,depthWrite:false})
 let picked=null
 function selection(mesh,p){
  if(picked){picked.removeFromParent();picked.geometry.dispose();picked=null}
  const info=$('#selection')
  info.replaceChildren()
  $('#clear').hidden=!p
  function text(node,str,parent=info){
   const e=document.createElement(node);e.textContent=str;parent.append(e);return e
  }
  if(!p){text('p','Click a part to see its name and assembly.');draw();return}
  const g=new T.BufferGeometry()
  g.setAttribute('position',mesh.geometry.getAttribute('position'))
  g.setIndex(mesh.geometry.getIndex());g.setDrawRange(p.start,p.end-p.start)
  picked=new T.Mesh(g,highlight);picked.raycast=()=>{}
  mesh.add(picked)
  text('b',p.row[1])
  for(const [label,val] of [['Assembly',names[p.role]],['Reference',p.row[11]||p.row[0]],['Material',p.row[6]]]){
   if(val==null||val==='')continue
   const pair=text('div','')
   text('span',label,pair);text('em',String(val),pair)
  }
  draw()
 }
 // A soft floor cue for the four wheels, excluded from measurement and picking.
 const floor=new T.Group()
 scene.add(floor)
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const ctx=shade.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'rgba(40,61,88,.6)');gradient.addColorStop(.4,'rgba(40,61,88,.36)');gradient.addColorStop(1,'rgba(40,61,88,0)')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const texture=new T.CanvasTexture(shade)
 const plane=new T.PlaneGeometry(1,1)
 function shadow(x,y,size,opacity){
  const m=new T.Mesh(plane,new T.MeshBasicMaterial({map:texture,transparent:true,opacity,depthWrite:false}))
  m.position.set(x,y,-.002);m.scale.setScalar(size);floor.add(m)
 }
 shadow(0,0,1.37,.5)
 for(const x of [-.289,.289])for(const y of [-.289,.289])shadow(x,y,.24,.68)
 let scheduled=false,viewName='iso'
 function draw(){
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(()=>{
   scheduled=false
   floor.visible=frames.host.visible&&!$('#cut').checked&&camera.position.z>0
   const pixels=stage.clientWidth*camera.zoom/(camera.right-camera.left)/1000
   const max=Math.min(115,stage.clientWidth*.3)
   const length=[1,2,5,10,20,50,100,200,500,1000].filter(n=>n*pixels<=max).at(-1)??1
   $('#distance').textContent=length+' mm'
   $('#scale i').style.width=(length*pixels)+'px'
   renderer.render(scene,camera)
   document.body.dataset.drawn='yes'
  })
 }
 controls.addEventListener('change',draw)
 function press(nodes,key,value){for(const el of nodes)el.setAttribute('aria-pressed',String(el.dataset[key]===value))}
 const views=document.querySelectorAll('[data-look]'),focus=document.querySelectorAll('[data-focus]')
 function visibleBounds(){
  root.updateMatrixWorld(true)
  const b=new T.Box3()
  for(const o of objects)if(o.parent.visible)b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
  return b
 }
 function fit(name){
  const b=visibleBounds(),center=b.getCenter(new T.Vector3())
  const dir=name?new T.Vector3(...looks[name]):camera.position.clone().sub(controls.target)
  controls.target.copy(center);camera.position.copy(center).add(dir.normalize().multiplyScalar(3))
  camera.lookAt(center)
  camera.updateMatrixWorld(true)
  // Project actual vertices rather than a rotated bounding box for framing.
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity
  const m=new T.Matrix4()
  for(const o of objects){
   if(!o.parent.visible)continue
   const p=o.geometry.attributes.position.array
   m.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
   const e=m.elements
   for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    const u=x*e[0]+y*e[4]+z*e[8]+e[12],v=x*e[1]+y*e[5]+z*e[9]+e[13]
    left=Math.min(left,u);right=Math.max(right,u);bottom=Math.min(bottom,v);top=Math.max(top,v)
   }
  }
  const w=stage.clientWidth,h=stage.clientHeight
  camera.right=w/h;camera.left=-w/h
  camera.zoom=Math.min((w-40)*2/h/(right-left),(h-96)*2/h/(top-bottom))*.91
  const shift=new T.Vector3((left+right)/2,(top+bottom)/2-.025/camera.zoom,0).applyQuaternion(camera.quaternion)
  camera.position.add(shift);controls.target.add(shift)
  camera.updateProjectionMatrix();controls.update()
  draw()
 }
 function changeView(name){viewName=name;press(views,'look',name);fit(name)}
 for(const button of views)button.onclick=()=>changeView(button.dataset.look)
 for(const button of focus)button.onclick=()=>{
  const mode=button.dataset.focus
  press(focus,'focus',mode)
  frames.host.visible=mode==='robot'
  $('#partCount').textContent=format(tower.parts.length+Number(frames.host.visible)*host.parts.length)
  selection()
  fit(viewName)
 }
 const fitCurrent=()=>fit(viewName)
 $('#fit').onclick=fitCurrent
 $('#clear').onclick=()=>selection()
 function range(id){
  const el=$('#'+id),v=el.valueAsNumber
  el.style.setProperty('--pos',100*(v-Number(el.min))/(Number(el.max)-Number(el.min))+'%')
  const str=id==='offset'?v+' mm':v.toFixed(1)+'°'
  $('#'+id+'Value').textContent=str
  el.setAttribute('aria-valuetext',str)
  return v
 }
 function pose(){
  let parked=true
  for(const [id,datum] of Object.entries(pivots)){
   const group=frames[id],angle=(range(id)-datum)*rad
   // Projected STEP already includes its parked azimuth.
   group.rotation.z=angle
   group.position.set(px*(1-Math.cos(angle)),-px*Math.sin(angle),0)
   if(Math.abs(angle)>1e-9)parked=false
  }
  $('#state').textContent=parked?'Parked':'Adjusted'
  $('#state').classList.toggle('exploring',!parked)
  draw()
 }
 $('#grip').oninput=$('#head').oninput=pose
 $('#park').onclick=()=>{
  for(const [id,val] of Object.entries(pivots))$('#'+id).value=String(val)
  pose();fitCurrent()
 }
 function cut(){
  const on=$('#cut').checked
  $('#plane').hidden=!on
  line.normal.set(0,flip,0)
  line.constant=-flip*range('offset')*mm
  renderer.clippingPlanes=on?[line]:[]
  selection();draw()
 }
 $('#cut').onchange=$('#offset').oninput=cut
 $('#flip').onclick=()=>{flip*=-1;cut()}
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key.toLowerCase()==='f')fitCurrent()
  if(e.key==='Escape')selection()
 })
 let start=null
 canvas.addEventListener('pointerdown',e=>{start=e.button===0?[e.clientX,e.clientY]:null})
 canvas.addEventListener('pointermove',e=>{
  if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>5){
   start=null;viewName=null;press(views,'look',null)
  }
 })
 canvas.addEventListener('pointerup',e=>{
  if(!start||e.button!==0)return
  start=null
  const box=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2),camera)
  const hit=ray.intersectObjects(objects.filter(o=>o.parent.visible),false)
   .find(h=>!$('#cut').checked||line.distanceToPoint(h.point)>=0)
  if(!hit){selection();return}
  const part=hit.object.userData.parts.find(p=>p.end>3*hit.faceIndex)
  if(part)selection(hit.object,part)
 })
 function resize(){
  renderer.setSize(stage.clientWidth,stage.clientHeight,false)
  fitCurrent()
 }
 $('#partCount').textContent=format(host.parts.length+tower.parts.length)
 replay(scene,draw,pose,fitCurrent,moveTips)
 pose();resize()
 new ResizeObserver(resize).observe(stage)
 if(new URLSearchParams(location.search).get('bench')==='1'){
  $('[data-focus="tower"]').click()
  $('#replay').click()
 }
 $('#loader').hidden=true
 document.body.dataset.ready='yes'
 console.log('R4 groups',tower.counts,'Retained',host.counts,'Sources',tower.source)
}
start().catch(e=>{
 $('#loader').hidden=false
 $('#loader').classList.add('error')
 $('#progress').textContent=e.message
 console.error(e)
})
