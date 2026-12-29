(async()=>{
'use strict'
const T=THREE,$=id=>document.getElementById(id), V=T.Vector3,pi=Math.PI,r=pi/180,model=JSON.parse($('data').textContent),stage=$('stage')
const gl=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
gl.setPixelRatio(Math.min(2,Math.max(1.5,devicePixelRatio)));stage.prepend(gl.domElement)
const canvas=gl.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-30,30,30,-30,.1,1100)
camera.up.set(0,0,1);scene.background=new T.Color('#fafbfd')
scene.add(new T.HemisphereLight(0xffffff,0xbfc8d5,1.64))
for(const [x,y,z,p] of [[25,-35,55,2.08],[-45,28,26,1.2]]){
 const light=new T.DirectionalLight(0xfffdfa,p);light.position.set(x,y,z);scene.add(light)
}
const grid=new T.GridHelper(490,98,0xc2cdd9,0xd7dfe8);grid.rotation.x=pi/2;grid.position.z=-.14;scene.add(grid)
grid.material.transparent=true;grid.material.depthWrite=false
const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=256
const ctx=shadowMap.getContext('2d')
ctx.filter='blur(14px)';ctx.fillStyle='#233553';ctx.fillRect(36,36,184,184)
const shadow=new T.Mesh(new T.PlaneGeometry(45,45),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false}))
shadow.position.z=-.06;scene.add(shadow)
const axis=new V(0,1,0),up=new V(0,0,1)
const unit=v=>new V(...v).multiplyScalar(1/25.4)
const group=new T.Group();scene.add(group)
const mat=(color,alpha=1)=>new T.MeshStandardMaterial({color,metalness:.17,roughness:.65,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1})
function box(parent,size,p,color,alpha){
 const m=new T.Mesh(new T.BoxGeometry(...size),mat(color,alpha));m.position.set(...p);parent.add(m);return m
}
const pad=new T.Group(),gate=new T.Group();scene.add(pad,gate)
box(pad,[13,24,6],[2.4,0,68.5],0x526b87,.58)
for(let i of [-1,1]){
 box(pad,[.14,24,.22],[2.4+i*6.5,0,65.5],0xf0a130)
 box(gate,[1,1,22],[-157.18,i*10.5,46],0x1851b4)
 box(gate,[1,20,1],[-157.18,0,46+i*10.5],0x1851b4)
}
// The pad is a free-space test fixture. Its scale is an annotation, never
// an extra reaction point or a simulated structural support.
const scaleMarker=new T.Group();pad.add(scaleMarker)
const scaleX=-25.5
box(pad,[.13,.13,65.5],[scaleX,0,32.75],0x6c829b)
box(pad,[16, .08,.08],[scaleX+8,0,65.5],0x789aba,.62)
box(scaleMarker,[4.2,.18,.4],[scaleX+2,0,0],0x1260bf)
function caption(parent,text,x,y,z,wide=8){
 const sheet=document.createElement('canvas');sheet.width=384;sheet.height=112
 const a=sheet.getContext('2d');a.fillStyle='rgba(249,252,255,.94)';a.fillRect(0,0,384,112)
 a.fillStyle='#304965';a.font='bold 66px Arial';a.textAlign='center';a.fillText(text,192,79)
 const mesh=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(sheet),transparent:true,depthWrite:false}))
 mesh.position.set(x,y,z);mesh.scale.set(wide,wide*112/384,1);parent.add(mesh)
}
for(let z=0;z<=65;z+=5)box(pad,[z%10?.75:1.5,.10,.12],[scaleX,0,z],0x607891)
for(let z of [0,20,38,47,55,65.5]){
 box(pad,[1.65,.16,.22],[scaleX-.75,0,z],0x557291)
 caption(pad,z+' in',scaleX-7,0,z,z===65.5?10:8)
}
caption(gate,'12 ft',-157,0,62,15)
const marks=new T.Group();scene.add(marks)
function number(x,y,z,d){
 const c=document.createElement('canvas');c.width=512;c.height=144
 const a=c.getContext('2d');a.font='italic 950 130px Arial';a.fillStyle='#f9fcff';a.textAlign='center';a.fillText('1833',248,117)
 const q=new T.Mesh(new T.PlaneGeometry(13.4,4.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 q.rotation.order='ZXY';q.rotation.x=pi/2;q.rotation.z=d;q.position.set(x,y,z);marks.add(q)
}
number(0,-16.26,4.15,0);number(0,16.26,4.15,pi);number(16.26,0,4.15,pi/2);number(-16.26,0,4.15,-pi/2)
const quat=(dir,a)=>new T.Quaternion().setFromAxisAngle(dir,a)
const entries=[],byId=new Map(),roles=[...new Set(model.parts.map(b=>b.role))]
const stock=b=>LowVendor.spec[b.vendor]
for(let name of roles)$('filter').add(new Option(name[0].toUpperCase()+name.slice(1),name))
// Local tessellations share the exact drilled, pocketed and bored solids
// used for STEP. The only visual overlay is the stitched bumper cover.
const unpack=(s,Type)=>new Type(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
const solids=LowFabricated.mesh.map(([v,t])=>{
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(unpack(v,Float32Array),3))
 geometry.setIndex(new T.BufferAttribute(unpack(t,Uint16Array),1))
 geometry.computeVertexNormals()
 return geometry
})
function primitive(b){
 const [x,y,z]=b.size.map(q=>q/25.4),body=new T.Group(),g=solids[LowFabricated.byId[b.id]]
 if(!g)throw Error('Missing CAD geometry '+b.id)
 if(b.material==='Fabric and foam'){
  const sign=Math.sign(b.center[x>y?1:0])
  for(const h of [-1,1]){
   const long=x>y
   const seam=box(body,long?[x-.4,.032,.044]:[.032,y-.4,.044],long?[0,sign*y/2,h*2.06]:[sign*x/2,0,h*2.06],0x3267bd)
   seam.material.roughness=.96
   if(long)box(body,[1.02,y+.035,z-.28],[h*(x/2-1.34),0,0],0x154ba6)
  }
 }
 body.add(new T.Mesh(g,mat(b.color,b.material==='Polycarbonate'?.38:1)))
 return body
}
for(let b of model.parts){
 const o=new T.Group(),u=b.vendor?LowVendor.make(T,b.vendor,['rail','hex','tube'].includes(b.vendor)?Math.max(...b.size)/25.4:null):primitive(b)
 if(b.rotation)u.quaternion.setFromRotationMatrix(new T.Matrix4().set(...b.rotation[0],0,...b.rotation[1],0,...b.rotation[2],0,0,0,0,1))
 else u.rotation.set(...b.angles.map(a=>a*r),'ZYX')
 o.add(u);group.add(o);o.userData.assembly=b.id
 let x={b,o,u,pos:unit(b.center),base:u.quaternion.clone(),wheel:u.getObjectByName('wheelSpin')}
 entries.push(x);byId.set(b.id,x)
}
// The viewer's original entries use inches. The replacement intake uses
// metres. The transforms cancel for the untouched chassis and climber.
const mountRoot=new T.Group(),inchEntries=new T.Group()
mountRoot.scale.setScalar(1/.0254);inchEntries.scale.setScalar(.0254)
group.add(mountRoot);mountRoot.add(inchEntries)
mountRoot.userData.summit=model
for(const {o,b,pos} of entries){
 inchEntries.add(o);o.position.copy(pos)
 o.traverse(m=>{if(m.isMesh)m.userData.records=[{studyId:b.id,label:b.label,assembly:b.role}]})
}
const {set:drivePose,mass:mountedMass}=await globalThis.BeanIntake.mount(T,mountRoot,false,'../../play/2910/lowline.bin?v=lowline-r2')
// Replace removed mass and shift the retained centers. Keep the original
// mass for trimmed parts as a conservative estimate for the lift solver.
// One register row per STEP solid. The host displays both keeper sheets in one mesh.
const installedWeights=new Map(mountedMass.added.map(p=>[p.id,p.material]))
const register=mountedMass.register.map(([key,name],i)=>{
 const material=installedWeights.get(key)
 let route=/^2910/.test(name)?'Adapted donor part':'Fabricated or adapted',sku='',source='',sha256='',note='Confirm dimensions, stock and drawing before ordering.'
 let product=/WCP-0941/.test(name)?'X44':/REV-41-3336/.test(name)?'gateServo':material==='Kraken X60'?'X60':''
 if(product){
  const v=LowVendor.spec[product]
  ;({sku,source,sha256}=v)
  route=product==='X60'?'Motor family · confirm variant':'Installed supplier CAD'
  note=product==='X44'?'Factory body and terminal. Internal gearing and wiring are unresolved.':product==='gateServo'?'Unscaled REV case and moving output. Qualify horn retention and wire clearance.':'Envelope only. Confirm mating geometry.'
 }else if(/6900| W bearing [12]|6803|T takeup bearing/.test(name)){
  sku=name.includes('6803')?'6803':name.includes('takeup')?'6705':'6900'
  route='Bearing size · supplier pending'
  note=({6900:'10 × 22 × 6',6803:'17 × 26 × 5',6705:'25 × 32 × 4'})[sku]+' mm bore, OD, width. Confirm seals, tolerance and rating.'
 }else if(name.includes('forward blade')){
  route='Polycarbonate guide';note='9 mm lower corner radii. Verify bond pads and normal thickness.'
 }else if(/screw|nut|washer|bolt|fastener/i.test(name)){
  route='Fastener candidate';note='Verify mating thread, grip length, engagement and head clearance.'
 }else if(/belt|chain|pulley/i.test(name)){
  route='Transmission candidate';note='Confirm pitch, width, tension and hub fit.'
 }else if(/envelope|allowance/i.test(name)){
  route='Packaging estimate';note='Requires detailed design and fit verification.'
 }
 return {key,name,order:i+1,material,route,sku,source,sha256,note}
})
const intakeParts=new Map(register.map(row=>[row.key,row]))

const discarded=new Set(mountedMass.removed)
const loaded=model.parts.filter(p=>!discarded.has(p.id)).map(p=>{
 const dx=mountedMass.shifted.find(q=>q.id===p.id)?.shift
 if(!dx)return p
 const [x,y,z]=p.work_center||p.center
 return {...p,work_center:[x+dx,y,z]}
}).concat(mountedMass.added)
if(loaded.length!==mountedMass.retainedCount+mountedMass.added.length)throw Error('Stale climb mass')

// Use the same installed assemblies for picking, filtering, and the CSV.
const installed=new Map(loaded.map(p=>[p.id,p]))
const retained=entries.filter(({o})=>{
 let visible=false
 o.traverse(m=>{if(m.isMesh)visible=true})
 return visible
})
entries.length=0;byId.clear()
for(const e of retained){entries.push(e);byId.set(e.b.id,e)}
for(const o of mountRoot.children){
 if(!o.isMesh)continue
 const rec=o.userData.records[0],id=rec.studyId
 const prev=installed.get(id)
 if(!prev)throw Error('Unregistered part '+id)
 const size=new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).getSize(new V()).multiplyScalar(1000).toArray()
 o.userData.assembly=id;const b={...prev,intake:intakeParts.get(id),label:rec.label,role:prev.role||'intake',size,material:prev.material||'Modified plate'}
 const e={o,b,pos:unit(prev.center),mounted:true}
 entries.push(e);byId.set(id,e)
}

// Finish rigid parts once. The field, decals and deformable pieces stay separate.
const guards=globalThis.BeanLowlinePanels.map(panel=>{
 const mount=new T.Group();group.add(mount)
 globalThis.BeanPanels.install(T,mount,panel,1/25.4)
 return {mount,side:panel.side}
})
const guardParts=guards.flatMap(({mount})=>mount.children.map(o=>{
 const rec=o.userData.records[0]
 return {id:rec.studyId,center:rec.centerMM,kg:rec.g/1000}
}))
const kitKg=guardParts.reduce((total,part)=>total+part.kg,0)
globalThis.BeanFinish.apply(group,{edges:true,THREE:T})
const balls=[]
for(let i=0;i<6;i++){
 let m=new T.Mesh(new T.SphereGeometry(1,36,24),mat(0xffa52a))
 const stripe=new T.Mesh(new T.TorusGeometry(.999,.013,6,48),mat(0xffe3a3));m.add(stripe)
 m.userData.rest=m.geometry.attributes.position.array.slice();balls.push(m);scene.add(m)
}
const highlight=new T.BoxHelper(entries[0].o,0xe88a00);scene.add(highlight);highlight.visible=false
let mode='cad',cut=false,field=true,focus=null,clip=null,frame=0,playing=false,repeat=false,pending=null,cam='iso'
let yaw=-.91,el=.51,span=53,center=new V(3,0,11),drag=null,raf=null,start=0
const climb=()=>mode==='high'||mode==='medium'
const fmt=(x,n=1)=>Number.isFinite(x)?x.toFixed(n):'—'
function orbit(){
 const factor=stage.clientWidth/Math.max(1,stage.clientHeight)
 camera.top=span/2;camera.bottom=-span/2;camera.right=factor*span/2;camera.left=-camera.right
 camera.position.set(Math.cos(yaw)*Math.cos(el),Math.sin(yaw)*Math.cos(el),Math.sin(el)).multiplyScalar(450).add(center)
 camera.lookAt(center);camera.updateProjectionMatrix()
}
function draw(){
 raf=null;orbit()
 if(highlight.visible)highlight.update()
 globalThis.BeanFinish.draw(T,gl,scene,camera,true)
}
const paint=()=>{if(raf===null)raf=requestAnimationFrame(draw)}
function fit(view='iso'){
 if($('detail'))$('detail').value=''
 cam=view
 yaw=view==='side'?-pi/2:view==='front'?0:-.94;el=view==='iso'?.465:0
 const aspect=stage.clientWidth/Math.max(stage.clientHeight,1)
 const wide=view==='flight',h=climb()?100:wide?91:46
 span=Math.max(h,(climb()?80:wide?214:60)/aspect)
 center.set(wide?-65:climb()?-4:3,0,climb()?36:wide?29:11);if(wide)yaw=-pi/2;paint()
}
// Flatten the loaded contact patch along its measured normal. Elastic
// overlap is shared between foam and rollers. The solver owns the motion.
function deform(m,s,radius){
 const p=m.geometry.attributes.position,rest=m.userData.rest
 if(!s.contacts.length&&!m.userData.loaded)return
 p.array.set(rest);m.userData.loaded=s.contacts.length>0
 for(let [id,force,mm,,,x,y,z] of s.contacts){
  if(force<=0)continue
  const n=new V(x,y,z).applyAxisAngle(axis,-s.angle)
  const fraction=/ball|nose|kicker|bridge|bend|crest|upper|lower|meter/.test(id)?.5:1
  const plane=1-Math.min(.4,fraction*mm/(25.4*radius))
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),c=p.getZ(i),q=-n.x*a-n.y*b-n.z*c-plane
   if(q>0)p.setXYZ(i,a+q*n.x,b+q*n.y,c+q*n.z)
  }
 }
 p.needsUpdate=true;m.geometry.computeVertexNormals()
}
function apply(){
 let f=clip?.frames[frame]||{arm:+($('arm')?.value||0)/100},a=f.arm||0,h=f.up||0,ext=f.extension||0
 drivePose(a,f.q?.[0]||0,f.q?.[7]||0,f.guidePhi)
 const filter=$('filter').value
 const spin={grip:0,meter:1,right:2,left:3,upper:4,lower:5,kick:6}
 for(const {mount,side} of guards)mount.visible=(!cut||side>0)&&filter==='all'&&$('guards')?.getAttribute('aria-pressed')!=='true'
 for(let e of entries){
  let {o,b,pos,u,base,wheel}=e
  o.visible=(!cut||pos.y>=-.02&&!['H-roof','Q13'].includes(b.id))&&(filter==='all'||filter==='r2'&&b.intake||filter==='candidate'&&b.intake?.sku||filter===b.role||filter==='stock'&&(b.vendor||b.intake?.route==='Installed supplier CAD')||filter==='flow'&&['intake','transfer','score','hopper','capture'].includes(b.role))
  if($('guards')?.getAttribute('aria-pressed')==='true'&&(b.shield||['cheekL','cheekR','i188','Hinge-L-root','Hinge-R-root'].includes(b.id)))o.visible=false
  if(e.mounted)continue
  o.position.copy(pos);o.quaternion.identity();o.scale.set(1,1,1)
  if(b.foldRate)u.quaternion.copy(base).premultiply(quat(axis,b.foldRate*model.deployment.th*a))
  const pivot=b.pivot||b.hinge
  if(pivot){
    const p=new V(pivot[0],0,pivot[1]),angle=b.pivot?pivot[2]*a*r:b.face*(f.unfold||0)*pi/2
    o.quaternion.setFromAxisAngle(axis,angle);o.position.sub(p).applyQuaternion(o.quaternion).add(p)
  }
  if(b.outerPivot){
   const [x,z,d]=b.outerPivot,p=new V(x,0,z),q=quat(axis,d*r*a)
   o.position.sub(p).applyQuaternion(q).add(p);o.quaternion.premultiply(q)
  }
  if(b.check!==undefined){
   const {x,z}=model.transport.check,p=new V(x,0,z),q=quat(axis,-(f.flap?.[b.check]||0))
   o.position.sub(p).applyQuaternion(q).add(p);o.quaternion.premultiply(q)
  }
  if(b.pawl)o.position.z+=f.pawlIn||0
  if(b.plungerSpring){const d=f.pawlIn||0;o.scale.z=1-d/.127;o.position.z+=d/2}
  o.position.x+=(b.face||0)*(f.jaw||0)
  o.position.z+=ext*(b.stage||0)/7
  if(b.line||b.tape){o.position.z+=ext/2;o.scale.z=1+ext/(b.size[2]/25.4)}
  if(b.spool||['Z176','Z177','Z178','Z173'].includes(b.id))o.rotation.y=f.drumRad||0
  if(b.screw||b.label.includes('opposed thread screw'))o.rotation.x=f.screwRad||0
  if(/friction shoe/.test(b.label)&&f.unfold>.995){let d=b.face>0?f.frontIn:f.rearIn;o.scale.x=Math.max(.2,1-d/.14);o.position.x+=b.face*d/2}
  if(b.spin){let ang=(f.q?.[spin[b.spin]]||0)*(b.spinRatio||1);u.quaternion.copy(base).premultiply(quat(axis,ang))}
  if(b.gate)o.position.z-=b.gate==='in'?4.45*(f.gate||0):4.2*(f.open?.[b.lane]||0)
  if(b.rack)o.rotation.y=(b.rack==='in'?4.45*(f.gate||0):-4.2*(f.open?.[b.lane]||0))/model.transport.index.radius
  if(wheel){wheel.rotation.y=(f.travel||0)/2;u.getObjectByName('steer').rotation.z=-Math.atan2(b.rotation[1][0],b.rotation[0][0])}
 }
 group.position.set(f.alignX||0,0,h);marks.position.copy(group.position)
 marks.visible=!cut&&(filter==='all'||filter==='bumper')
 shadow.visible=field&&!cut&&filter==='all'
 shadow.material.opacity=.27/(1+h*.12);shadow.position.x=group.position.x;shadow.scale.setScalar(1+h*.009)
 scaleMarker.position.z=h
 grid.visible=field;grid.material.opacity=mode==='cad'?.16:.72
 pad.visible=climb()&&field;gate.visible=mode==='feed'&&field
 for(let [i,b] of balls.entries()){
  let s=f.balls?.[i];b.visible=!!s&&!s.done&&(!cut||s.y>=0)
  if(b.visible){b.position.set(s.x,s.y,s.z);b.rotation.y=s.angle;b.scale.setScalar((clip.options?.diameter||7)/2);deform(b,s,b.scale.x)}
 }
 if(focus){highlight.setFromObject(focus.o);highlight.visible=focus.o.visible}else highlight.visible=false
 if(clip){
  $('phase').textContent=f.phase+(f.stowLocked?' · Stow inhibited':'')+'  ·  '+(climb()?fmt(h)+' in lift':f.exits+' released / '+f.hits+' through')
  $('clock').textContent=fmt(f.t,2)+' / '+fmt(clip.frames.at(-1).t,2)+' s'
  $('track').value=frame
  $('live').innerHTML=(climb()?metric('Lift',fmt(h)+' in')+metric('Line pull',fmt(f.tensionN,0)+' N')+metric('Winch motor',fmt(Math.abs(f.rpm),0)+' rpm'):metric('Captured',f.balls.filter(b=>b.held).length+' / '+f.balls.length)+metric('Flywheel',fmt(f.speed[4],0)+' rpm')+metric('Through',f.hits+' / '+f.balls.length))+metric('Battery',fmt(f.volts,2)+' V')
  $('measure').textContent=climb()?'Total line pull · N':'Upper bank · rpm'
  graph()
 }else $('phase').textContent=mode==='cad'?(focus?.b.label||'Assembly inspection'):'Solving loads and contacts…'
 paint()
}
function graph(){
 const c=$('graph'),w=c.clientWidth,h=c.clientHeight
 if(!w||!h)return
 if(c.width!==w*2||c.height!==h*2){c.width=w*2;c.height=h*2}
 let a=c.getContext('2d');a.setTransform(2,0,0,2,0,0);a.clearRect(0,0,w,h);a.beginPath()
 let y=f=>climb()?f.tensionN:f.speed[4],max=Math.max(1,...clip.frames.map(y))
 clip.frames.forEach((f,i)=>a.lineTo(w*i/(clip.frames.length-1),h-2-(h-5)*y(f)/max))
 a.strokeStyle='#1466c4';a.lineWidth=1.4;a.stroke()
 a.fillStyle='#0f2945';a.fillRect(w*frame/(clip.frames.length-1),0,2,h)
}
const metric=(label,x)=>'<div><small>'+label+'</small><strong>'+x+'</strong></div>'
const row=(label,x)=>'<div class="row"><span>'+label+'</span><b>'+x+'</b></div>'
// Compare one sourcing candidate at a time. Both meshes use inches.
const candidates=new Map(),partsByOrder=register
const overlay=document.createElement('dialog')
overlay.style.cssText='border:1px solid #b9c9d6;border-radius:14px;padding:18px;width:min(720px,90vw);max-height:89vh;color:#123456'
overlay.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between"><strong>Catalog comparison · same scale</strong><button id="dismiss">Close</button></div><p id="current"></p><select aria-label="Catalog item" id="vendorChoice" style="width:100%;max-width:100%"></select><canvas id="compareCanvas" style="width:100%;touch-action:none;cursor:grab"></canvas><div id="dimensions"></div><p>Drag to rotate. Bounds use each model’s original axes. Confirm shaft, mounts, clearance and load before substitution.</p><button id="assign">Record candidate</button> <button id="unset">Clear candidate</button> <button id="exportCandidates">Save choices CSV</button><p id="status" role="status"></p>'
document.body.append(overlay)
const ui=id=>overlay.querySelector('#'+id)
const choices=ui('vendorChoice')
for(const [id,s] of Object.entries(LowVendor.spec))choices.add(new Option(s.sku+' · '+s.name,id))
let renderer,redraw
ui('dismiss').onclick=()=>overlay.close()
ui('exportCandidates').onclick=()=>{
 const rows=[['STEP order','component','candidate','vendor CAD SHA256','review'],...partsByOrder.map(a=>{
  const picked=LowVendor.spec[candidates.get(a.order)]
  return [a.order,a.name,picked?.sku||a.sku,picked?.sha256||a.sha256,picked?'Proposed only, fit unverified':a.route]
 })]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='Lowline-R2-candidates.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function compare(e,part){
 const cv=ui('compareCanvas')
 let geometry=e.o.geometry
 if(part.key==='H-roof'){
  // The host renders the two sheets as one non-indexed extrusion.
  const pos=geometry.attributes.position,vertices=[]
  for(let i=0;i<pos.count;i+=3){
   if((pos.getX(i)<.1)!==(part.order===214))continue
   for(let j=i;j<i+3;j++)vertices.push(pos.getX(j),pos.getY(j),pos.getZ(j))
  }
  geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.computeVertexNormals()
 }
 if(!renderer){
  renderer=new T.WebGLRenderer({canvas:cv,antialias:true})
  renderer.setSize(1200,538,false)
 }
 choices.value=candidates.get(part.order)||Object.keys(LowVendor.spec).find(k=>LowVendor.spec[k].sku===part.sku)||'bearing'
 ui('current').textContent='STEP '+part.order+' · '+part.name+'   /   '+part.route
 function status(){const v=LowVendor.spec[candidates.get(part.order)];ui('status').textContent=v?v.sku+' recorded for this session. Export before closing the page.':'No manual choice. Selections do not change the installed CAD.'}
 status()
 ui('assign').onclick=()=>{candidates.set(part.order,choices.value);status()}
 ui('unset').onclick=()=>{candidates.delete(part.order);status()}
 let yaw=.6,tilt=.36
 const dim=v=>v.toArray().map(x=>(x*25.4).toFixed(1)).join(' × ')
 let prior=[]
 function display(){
  for(const m of prior)m.dispose()
  prior=[]
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,1000)
  scene.background=new T.Color(0xf2f6fa)
  scene.add(new T.HemisphereLight(0xffffff,0xa3acbc,2))
  const lamp=new T.DirectionalLight(0xffffff,2.3);lamp.position.set(2,4,5);scene.add(lamp)
  const installed=new T.Mesh(geometry,e.o.material.clone())
  installed.scale.setScalar(1/.0254)
  const vendor=LowVendor.make(T,choices.value)
  const sizes=[],pairs=[installed,vendor].map(obj=>{
   obj.traverse(o=>{if(o.isMesh)prior.push(o.material)})
   const bounds=new T.Box3().setFromObject(obj)
   sizes.push(bounds.getSize(new T.Vector3()))
   obj.position.sub(bounds.getCenter(new T.Vector3()))
   const pivot=new T.Group();pivot.add(obj);scene.add(pivot);return pivot
  })
  const span=Math.max(...sizes.map(s=>s.length()))*1.06
  camera.top=span/2;camera.bottom=-span/2;camera.right=span*600/538;camera.left=-camera.right
  camera.position.z=220;camera.updateProjectionMatrix()
  ui('dimensions').textContent='Left · '+dim(sizes[0])+' mm     /     Right · '+dim(sizes[1])+' mm'
  redraw=()=>{pairs.forEach((p,i)=>{p.position.x=(i-.5)*span*1.08;p.rotation.set(tilt,yaw,0)});renderer.render(scene,camera)}
  redraw()
 }
 cv.onpointerdown=e=>cv.setPointerCapture(e.pointerId)
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){yaw+=e.movementX*.009;tilt+=e.movementY*.009;redraw()}}
 choices.onchange=display
 overlay.onclose=()=>{for(const m of prior)m.dispose();if(geometry!==e.o.geometry)geometry.dispose()}
 overlay.showModal();display()
}

function select(e){
 focus=e
 const b=e?.b,v=b&&stock(b),part=b?.intake
 $('focus').innerHTML=b?'<div class="meta">'+b.role+' / '+b.id+'</div><h2>'+b.label+'</h2>'+(part?'<p><strong>'+part.route+'</strong></p><p>'+(part.sku?part.sku+' · ':'')+part.note+'</p><p>'+part.material+' · '+b.size.map(t=>fmt(t)).join(' × ')+' mm</p>':v?(v.source.startsWith('https:')?'<a href="'+v.source+'" target="_blank" rel="noopener">'+v.sku+' ↗</a>':'<strong>'+v.sku+'</strong>')+'<p>'+v.name+'</p><p>'+v.geometry+'</p>':'<p>'+b.material+' · '+b.size.map(t=>fmt(t)).join(' × ')+' mm envelope</p>')+row('Mass estimate',fmt(b.kg*1000,0)+' g')+'<button id="clear">Deselect</button>':'<div class="meta">Part inspection</div><p>Click a part to see its source, stock number and mass allowance.</p>'
 if(part)for(const row of register.filter(a=>a.key===b.id)){
  const btn=document.createElement('button')
  btn.textContent='Compare vendor CAD · '+row.order
  btn.onclick=()=>compare(e,row)
  $('focus').append(btn)
 }
 if(b)$('clear').onclick=()=>select(null)
 apply()
}
function pause(){playing=false;$('play').textContent='Play'}
function seek(i){if(!clip)return;pause();frame=Math.max(0,Math.min(clip.frames.length-1,i));apply()}
function tick(t){
 if(!playing||!clip)return
 if(!start)start=t-clip.frames[frame].t*1000/Number($('rate').value)
 let sec=(t-start)*.001*Number($('rate').value)
 while(frame<clip.frames.length-1&&clip.frames[frame+1].t<=sec)frame++
 apply()
 if(frame===clip.frames.length-1){if(repeat){frame=0;start=0}else {pause();return}}
 requestAnimationFrame(tick)
}
function toggle(){
 if(!clip)return
 if(playing)return pause()
 if(frame>=clip.frames.length-1)frame=0
 playing=true;start=0;$('play').textContent='Pause';requestAnimationFrame(tick)
}
const choose=(label,id,list)=>'<label>'+label+'<select id="'+id+'">'+list.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>'
const options=()=>climb()?{level:mode,parts:loaded.concat(guardParts),fault:$('fault').value,ratio:+$('ratio').value,voltage:+$('voltage').value}:
 {stowAt:$('stow').value==='request'?3:undefined,count:+$('count').value,drive:+$('drive').value,diameter:+$('diameter').value,mode:$('plan').value,offset:+$('offset').value,fault:$('fault').value,mu:+$('grip').value,rpm:+$('rpm').value}
function csv(id,rows){
 let q=$(id)
 if(q.href.startsWith('blob:'))URL.revokeObjectURL(q.href)
 q.href=URL.createObjectURL(new Blob([rows.map(a=>a.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
 q.download='Lowline-2910-'+(id==='bom'?'BOM':mode)+'.csv'
}
function result(c){
 clip=c;frame=0;let s=c.metrics
 $('track').max=c.frames.length-1
 $('readout').innerHTML='<div class="meta">Live telemetry</div><div class="metrics" id="live"></div><div class="meta">Run summary</div>'+
 (climb()?row('Result',s.outcome)+row('Settled hold',s.holdS?fmt(s.holdS,2)+' s':'—')+row('Peak line pull',fmt(s.peakTensionN,0)+' N')+row('Maximum drop',fmt(s.maxDropIn,2)+' in')+row('Test load',fmt(s.massKg)+' kg'):
 row('Result',s.status)+(c.options.stowAt?row('Return',s.stowedAt?'Stowed at '+fmt(s.stowedAt,2)+' s':s.guideFault?'Return halted':s.lockAt?'Locked open':'No request reached'):'')+(s.alternate?row('Sensor fallback','Alternating'):'')+row('Through opening',s.hits+' / '+c.options.count)+row('Last exit',s.shots.length?fmt(s.shots.at(-1).t,2)+' s':'—')+row('Contact deflection',fmt(s.peakCompressionMm)+' mm'))+
 row('Lowest bus',fmt(s.minV,2)+' V')+'<p><small>'+(climb()?'Coupled lift model · Assumed 13 in pad, 15% mass margin. Backstop capacity requires a bench test.':'Contact model · 7 in nominal bubble. Friction and stiffness require bench measurements. Fixed 30° banks, 12 ft test station.')+'</small></p>'
 $('solve').disabled=false;$('transport').hidden=false;$('trace').hidden=false
 csv('trace',climb()?[['seconds','phase','lift_in','extension_in','rpm','current_A','bus_V','line_N','normal_N','brake_Nm'],...c.frames.map(f=>[f.t,f.phase,f.up,f.extension,f.rpm,f.amps,f.volts,f.tensionN,f.normalN,f.brakeNm])]:
 [['seconds','phase','id','x_in','y_in','z_in','speed_m_s','captured','released','hits','upper_rpm','lower_rpm','bus_V','supply_A','arm_fraction','intake_A','stow_inhibited','servo_total_A','right_guide_rad','left_guide_rad','right_guide_A','left_guide_A','right_guide_Nm','left_guide_Nm','contacts'],...c.frames.flatMap(f=>f.balls.map(b=>[f.t,f.phase,b.id,b.x,b.y,b.z,b.v,b.held,b.shot,f.hits,f.speed[4],f.speed[5],f.volts,f.amps,f.arm,f.armAmps,f.stowLocked,f.servoA,...f.guidePhi,...f.guideA,...f.guideNm,JSON.stringify(b.contacts)]))])
 apply()
}
const url=URL.createObjectURL(new Blob([$('engine').textContent,'\nself.onmessage=({data:{mode,opts}})=>{if(mode!=="feed")opts.deployment=LowFeed.mounted(opts.deployment);self.postMessage((mode==="feed"?LowFeed:LowClimb).run(opts))};'],{type:'text/javascript'}))
function solve(){
 pause();if(pending)pending.terminate();clip=null;frame=0;$('transport').hidden=true;$('trace').hidden=true
 $('readout').innerHTML='<p>Integrating forces…</p>';$('solve').disabled=true;apply()
 let w=pending=new Worker(url)
 w.onmessage=e=>{w.terminate();pending=null;result(e.data)}
 w.onerror=e=>{w.terminate();pending=null;$('solve').disabled=false;$('readout').textContent=e.message||'Could not start solver'}
 w.postMessage({mode,opts:{...options(),deployment:model.deployment}})
}
function open(next){
 if(pending){pending.terminate();pending=null}
 pause();mode=next;frame=0;clip=null;focus=null;cut=false
 $('filter').value='all';$('cut').classList.remove('on')
 for(let b of document.querySelectorAll('[data-mode]'))b.classList.toggle('on',b.dataset.mode===mode)
 $('transport').hidden=$('trace').hidden=true
 $('setup').innerHTML='<div class="row"><div class="meta">'+(mode==='cad'?'Assembly':climb()?'Lift study':'Transport study')+'</div><button class="mobile" id="hide">Hide</button></div>'+
 (mode==='cad'?'<h2>Inspect the build</h2><label>Detail<select id="detail"><option value="">Whole robot</option><option value="slap">Full intake</option><option value="kicker">Toe roller</option><option value="hingeL">Left hinge</option><option value="hingeR">Right hinge</option><option value="upper">Upper motor</option><option value="lower">Lower motor</option></select></label><label>Intake<input type="range" id="arm" min="0" max="100" value="0"></label><input id="find" placeholder="Part name, ID or SKU" aria-label="Part search"><select id="pick" aria-label="Matching parts"></select>':
 (climb()?choose('Reduction','ratio',[[16,'16:1'],[12,'12:1'],[8,'8:1 original']])+choose('Battery','voltage',[[12.4,'12.4 V'],[11.4,'11.4 V']])+choose('Condition','fault',[['none','Nominal'],['miss','Off center'],['slip','Low friction'],['power','Power cut'],['brake','Brake failure']]):
 choose('Release','plan',[['auto','Auto · beam timing'],['pair','Paired'],['single','Alternating'],['stagger','Offset pickup'],['retain','Brake & hold']])+
 choose('Intake return','stow',[['out','Stay deployed'],['request','Request stow at 3 s']])+
 choose('Bubbles','count',[6,5,4,3,2,1].map(t=>[t,t]))+choose('Approach','drive',[2.1,1.6,2.8,3.5].map(t=>[t,t+' m/s']))+
 choose('Diameter','diameter',[7,6.9,7.1].map(t=>[t,t+' in']))+choose('Grip μ','grip',[.92,.83,.69].map(t=>[t,t]))+
 choose('Lateral offset','offset',[0,.4,-.4,.75,-.75].map(t=>[t,t+' in']))+
 choose('Drum rpm','rpm',[[0,'Automatic'],[2200,2200],[2400,2400],[2750,2750],[3000,3000]])+
 choose('Condition','fault',[['none','Nominal'],['intake','Intake off'],['meter','Meter off'],['belt','Belts off'],['sensor','Lost sensor'],['launcher','Drums off'],['guide','Right guide jam on return']]))+
 '<button class="primary" id="solve">Run again</button>'+(climb()?'':' <button id="flight">Shot view</button>'))
 $('hide').onclick=()=>$('side').classList.add('collapse')
 $('hide').hidden=!matchMedia('(max-width:690px),(max-height:460px)').matches
 $('focus').innerHTML='';select(null)
 if(mode==='cad'){
  let fill=()=>{const q=$('find').value.toLowerCase()
   $('pick').replaceChildren(new Option('Select component…',''))
   for(const {b} of entries)if([b.label,b.id,stock(b)?.sku,b.intake?.sku,b.intake?.route].join(' ').toLowerCase().includes(q))$('pick').add(new Option(b.label+' · '+b.id,b.id))
  };fill();$('find').oninput=fill;$('pick').onchange=()=>select(byId.get($('pick').value))
  $('arm').oninput=apply
  // Inspect the working linkage and its two hinge supports.
  $('detail').onchange=()=>{
   const view=$('detail').value
   $('filter').value='all';cut=false;$('cut').classList.remove('on')
   if($('guards').getAttribute('aria-pressed')==='true')$('guards').click()
   if(!view){fit();apply();return}
   if(view==='slap'||view==='kicker'){
    $('arm').value=100
    const [x,y,z]=[475.7843,260,35.2232].map(n=>n/25.4)
    const wide=view==='slap'
    if(wide)center.set(14.8,0,9.8)
    else center.set(x+1,y,z+1.2)
    yaw=wide ? 1.12 : 1.2
    el=wide ? .27 : .18
    span=Math.max(wide?27:10,(wide?36:12)*stage.clientHeight/Math.max(1,stage.clientWidth))
    apply();paint();return
   }
   const hinge=view.startsWith('hinge'),s=view==='hingeL'||view==='upper'?1:-1
   const datum=hinge?{center:[273.6228,s*265,216.9142]}:byId.get(s>0?'Uppermotor':'Lowermotor').b
   if(hinge)$('arm').value=100
   const [x,y,z]=datum.center.map(n=>n/25.4)
   center.set(x+(hinge?1.6:0),y,z+(hinge ? .6:0))
   yaw=s*(hinge?1.11:2.23);el=hinge ? .28:.36
   span=(hinge?14:12)*Math.max(1,canvas.clientHeight/Math.max(1,canvas.clientWidth))
   apply();paint()
  }
  const dry=mountedMass.dryEstimateLb+kitKg/.45359237
  $('readout').innerHTML='<div class="meta">Configuration</div>'+row('Components',entries.length+guardParts.length)+row('Dry with reserve',fmt(dry,2)+' lb')+row('Operating estimate',fmt((mountedMass.installedKg+model.massBudget.reserve+kitKg)/.45359237,2)+' lb')+'<p class="note">Includes both sponsor guards and the base wiring and hardware allowance. The operating estimate adds bumpers and battery. Confirm the measured weight and loaded take-up before fabrication.</p>'
 }else{
  $('solve').onclick=solve
  if($('flight'))$('flight').onclick=()=>fit('flight')
  for(let c of $('setup').querySelectorAll('select'))c.onchange=solve
  solve()
 }
 fit()
}
const point=e=>new T.Vector2(2*(e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth-1,1-2*(e.clientY-canvas.getBoundingClientRect().top)/canvas.clientHeight)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,total:0,pan:e.button!==0||e.shiftKey}}
canvas.onpointermove=e=>{
 if(!drag)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 drag.total+=Math.abs(x)+Math.abs(y);drag.x=e.clientX;drag.y=e.clientY
 if(drag.pan)center.add(new V(-x,y,0).applyQuaternion(camera.quaternion).multiplyScalar(span/canvas.clientHeight))
 else{yaw-=x*.007;el=Math.max(-1.54,Math.min(1.54,el+y*.007))}
 paint()
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag?.total<4&&!drag.pan){
  let ray=new T.Raycaster();ray.setFromCamera(point(e),camera)
  let hit=ray.intersectObjects(entries.filter(t=>t.o.visible).map(t=>t.o),true).find(x=>x.object.isMesh)?.object
  while(hit&&!hit.userData.assembly)hit=hit.parent
  select(hit?byId.get(hit.userData.assembly):null)
 }
 drag=null
}
canvas.onwheel=e=>{
 e.preventDefault();const p=point(e),n=Math.max(3,Math.min(330,span*Math.exp(e.deltaY*.0011)))
 center.add(new V(p.x*canvas.clientWidth/canvas.clientHeight,p.y,0).applyQuaternion(camera.quaternion).multiplyScalar((span-n)/2))
 span=n;paint()
}
$('home').onclick=()=>fit();$('front').onclick=()=>fit('front');$('sideView').onclick=()=>fit('side')
$('settings').onclick=()=>$('side').classList.toggle('collapse')
$('filter').onchange=apply
$('cut').onclick=()=>{$('cut').classList.toggle('on',cut=!cut);apply()}
if($('guards'))$('guards').onclick=()=>{
 const off=$('guards').getAttribute('aria-pressed')!=='true'
 $('guards').setAttribute('aria-pressed',String(off))
 $('guards').classList.toggle('on',off)
 $('guards').textContent=off?'Close drivetrains':'Open drivetrains'
 apply()
}
$('field').classList.add('on')
$('field').onclick=()=>{$('field').classList.toggle('on',field=!field);apply()}
$('track').onpointerdown=pause;$('track').oninput=()=>seek(+$('track').value)
$('play').onclick=toggle;$('prev').onclick=()=>seek(frame-1);$('next').onclick=()=>seek(frame+1);$('first').onclick=()=>seek(0)
$('rate').onchange=()=>start=0
$('loop').onclick=()=>$('loop').classList.toggle('on',repeat=!repeat)
document.onkeydown=e=>{if(!clip||/INPUT|SELECT|BUTTON/.test(e.target.tagName))return
 if([' ','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.key===' ')toggle();else seek(frame+(e.key==='ArrowLeft'?-1:1))}
}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
for(let b of document.querySelectorAll('[data-mode]'))b.onclick=()=>open(b.dataset.mode)
new ResizeObserver(()=>{gl.setSize(stage.clientWidth,stage.clientHeight,false);paint();if(clip)graph()}).observe(stage)
csv('bom',[['id','system','description','stock','origin','source','source_sha256','estimate_kg','cut_mm','procurement_note'],...entries.map(({b})=>[b.id,b.role,b.label,b.intake?.sku||stock(b)?.sku,b.intake?.route||stock(b)?.geometry||b.material,b.intake?.source||stock(b)?.source,b.intake?.sha256||stock(b)?.sha256,b.kg,['rail','hex','tube'].includes(b.vendor)?Math.max(...b.size):'',b.intake?b.intake.note:b.vendor?.startsWith('mk5')?'Includes an X60 drive motor and an X44 steering motor. Account for both motors separately when purchasing.':''])])
const modeArg=new URLSearchParams(location.search).get('run')
open(['feed','high','medium'].includes(modeArg)?modeArg:'cad')
if(!modeArg){
 $('detail').value='slap';$('detail').onchange()
 yaw=-.84;el=.44;center.set(12,0,11);span=Math.max(35,51*stage.clientHeight/stage.clientWidth)
 apply();paint()
 const row=register.find(r=>r.order===Number(new URLSearchParams(location.search).get('compare')))
 if(row){const e=byId.get(row.key);select(e);compare(e,row)}
}
})().catch(error=>{document.getElementById('phase').textContent='Cannot load Lowline · '+error.message})
