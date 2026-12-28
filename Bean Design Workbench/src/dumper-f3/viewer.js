;(function(){
'use strict'
const T=THREE,M=DATA,$=s=>document.getElementById(s),V=T.Vector3,pi=Math.PI,can=$('cad'),stage=$('stage')
const params=new URLSearchParams(location.search)
document.body.classList.toggle('embed',self!==top)
const sc=new T.Scene(),r=new T.WebGLRenderer({canvas:can,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setPixelRatio(Math.min(2,devicePixelRatio));r.localClippingEnabled=true
sc.add(new T.HemisphereLight(0xffffff,0xb3c5d6,1.85))
for(const [x,y,z,i] of [[8,-6,12,1.83],[-10,7,9,1.48],[5,9,2,.44]]){const l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);sc.add(l)}
const floor=new T.GridHelper(400,100,0x7e9aaa,0xb0c2cc)
floor.rotation.x=pi/2;floor.position.z=-.028;floor.material.transparent=true;floor.material.opacity=.33;sc.add(floor)
floor.visible=false
const tex=document.createElement('canvas');tex.width=tex.height=256
const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(128,128,20,128,128,126)
grad.addColorStop(0,'#18263883');grad.addColorStop(.62,'#18263847');grad.addColorStop(1,'#18263800');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
const contact=new T.Mesh(new T.PlaneGeometry(55,55),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false}));contact.position.z=-.01;sc.add(contact)
contact.material.opacity=.33
const P=M.parts,normal=new T.MeshStandardMaterial({roughness:.6,metalness:.21,side:T.DoubleSide}),glass=normal.clone()
const isMotor=p=>p.motor||p.material==='Motor assembly'||/^(Drive|Azimuth) motor$/.test(p.label)
$('motorCount').textContent=P.filter(isMotor).length
glass.transparent=true;glass.depthWrite=false
const glassByOpacity=new Map()
function clearStock(alpha){
 if(!glassByOpacity.has(alpha))glassByOpacity.set(alpha,Object.assign(glass.clone(),{opacity:alpha}))
 return glassByOpacity.get(alpha)
}
const geos=M.mesh.map(([v,t])=>{
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.map(x=>x*.001),3));g.setIndex(t)
 const f=g.toNonIndexed();f.computeVertexNormals();g.dispose();return f
})
const groups={},pools={},batches=[],pal=['#475b65','#cc204b','#155d83','#8264ad','#008d87','#f1932d','#577f9b','#3ca893','#4062af','#ca5735','#13a6ad','#d09b2b']
globalThis.BeanPanels.blacken(P)
P.forEach((p,i)=>{(groups[p.group]??=[]).push(i);(pools[p.mesh+':'+p.alpha]??=[]).push(i)})
const assembly=new T.Group();sc.add(assembly)
for(let list of Object.values(pools)){
 const p=P[list[0]],b=new T.InstancedMesh(geos[p.mesh],p.alpha?clearStock(p.alpha):normal,list.length)
 b.frustumCulled=false;b.userData.list=list;b.userData.map=[];batches.push(b);assembly.add(b)
}
const sponsorPrints=globalThis.BeanDumperPanels.map(p=>{
 const i=P.findIndex(o=>o.id===p.mountId),face=globalThis.BeanPanels.mark(T,p,1)
 if(i<0)throw Error('Missing hopper leaf '+p.mountId)
 assembly.add(face)
 return {i,face}
})
globalThis.BeanFinish.apply(assembly,{edges:true,THREE:T})
const names=Object.keys(groups),perm=[...new Set(P.map(p=>p.material))],q={fold:0,pitch:0,spin:0,crown:0}
const temp=new T.Object3D(),busy=[],slow=[],sim=new Fuel(M)
let poses=[],hidden=new Set(),selected=-1,active='',tab='inspect',playing=false,cycle=false,rolling=false,follow=false,phase=0,mode='',dirty=true,ortho=true,edge=true,focus=new V(3,0,10.5),yaw=-1,pitch=.47,span=45,camera,section=null,ray=new T.Raycaster(),clickA=null,noticeTimer=0,stamp=0
const mark=(id,v)=>$(id).classList.toggle('on',!!v)
let clip=null,autoCamera=null
function notify(t){$('note').textContent=t;$('note').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('note').hidden=true,2300)}
const origin=p=>p.sourcing||'BEAN geometry'
const shades={'Supplier CAD':'#0b9389','Machined hardware':'#2266ae','Cut stock':'#b68021','Machined stock':'#ae4c21','Fitted belt':'#6f56c2','Dimension model':'#c45485','BEAN geometry':'#596271'}
const sourceKey=$('sourceKey')
for(const [key,color] of Object.entries(shades)){
 const count=P.filter(p=>origin(p)===key).length
 if(!count)continue
 const row=document.createElement('div'),swatch=document.createElement('span')
 swatch.className='swatch';swatch.style.background=color
 row.append(swatch,key+' · '+count);sourceKey.append(row)
}
function tint(p,i){
 if(i===selected||active===p.group)return '#ff9214'
 const b=$('color').value
 if(b==='Sourcing')return shades[origin(p)]
 if(b==='Assembly')return pal[names.indexOf(p.group)%pal.length]
 if(b==='Material')return pal[perm.indexOf(p.material)%pal.length]
 if(b==='Motion')return (p.motion==='arm'||p.fourbar)?'#05ac91':p.motion==='hood'||p.motion==='pinion'?'#c15c2b':p.motion?'#b093ca':p.spin?'#238cc1':'#a1abb3'
 return p.color
}
const matrices=P.map(()=>new T.Matrix4())
const partNames=new Map(P.map(p=>[p.id,p.label]))
const write=(el,value)=>{if(el.textContent!==String(value))el.textContent=value}
function update(recolor=false){
 poses=DF.pose(M,q)
 for(const {i,face} of sponsorPrints){
  face.position.x=poses[i].pos[0]-P[i].pos[0]
  face.visible=!hidden.has(i)
  if(face.userData.section!==section){
   face.material.clippingPlanes=section?[section]:[]
   face.material.needsUpdate=true;face.userData.section=section
  }
 }
 if($('view').value==='Kicker cutaway')focusOnIntake()
 for(let b of batches){
  let n=0
  for(let i of b.userData.list){
   if(hidden.has(i))continue
   const p=poses[i],o=P[i]
   if(recolor||o.edge||o.motion||o.spin||o.slide||o.fourbar){
    temp.position.set(...p.pos);temp.rotation.set(...p.angle);temp.scale.set(p.scale,1,1);temp.updateMatrix()
    matrices[i].copy(temp.matrix);b.setMatrixAt(n,temp.matrix)
   }
   if(recolor)b.setColorAt(n,new T.Color(tint(o,i)))
   b.userData.map[n++]=i
  }
  b.count=n;b.boundingSphere=null;b.visible=n>0;b.instanceMatrix.needsUpdate=true
  if(recolor&&b.instanceColor)b.instanceColor.needsUpdate=true
 }
 if(recolor)write($('summary'),(P.length-hidden.size).toLocaleString('en-US')+' visible  /  '+P.length.toLocaleString('en-US')+' parts   ·   '+M.mesh.length+' mesh definitions')
 if(tab!=='test'){
  const face=poses[P.findIndex(p=>p.id==='front_rail')].pos[0]
  $('fOut').textContent=q.fold.toFixed(1)+'°';$('hOut').textContent=q.pitch.toFixed(1)+'°'
  $('fold').value=q.fold;$('hood').value=q.pitch
  $('wall').textContent='Wall X '+face.toFixed(2)+'″  ·  '+(q.fold<=24?'24° dwell':'Guided return')
  $('title').textContent=active||((cycle?'Collector sweep':$('pose').selectedOptions[0].textContent))
  $('status').textContent='Collector '+q.fold.toFixed(1)+'°   ·   Hood '+q.pitch.toFixed(1)+'°'
 }
 if(selected>=0&&$('coords'))$('coords').textContent=poses[selected].pos.map(x=>x.toFixed(2)).join('  /  ')+' in'
 dirty=true
}
mark('edges',edge)
$('edges').onclick=()=>{edge=!edge;mark('edges',edge);globalThis.BeanFinish.edges(assembly,edge);dirty=true}
function cut(){
 let a=$('cut').selectedIndex;$('plane').hidden=!a
 let normalV=new V()
 if(a)normalV.setComponent(a-1,a===2?1:-1)
 section=a?new T.Plane(normalV,+$('plane').value*(a===2?-1:1)):null
 for(const m of new Set([...batches,...sponsorPrints.map(p=>p.face)].map(b=>b.material))){m.clippingPlanes=section?[section]:[];m.needsUpdate=true}
 for(const b of fuelMeshes)if(b.visible)sectionBall(b)
 dirty=true
}
$('cut').onchange=$('plane').oninput=()=>{presetCut=null;cut()}
function track(points,col,group=sc){
 let line=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new V(...p))),new T.LineBasicMaterial({color:col}));group.add(line);return line
}
const demo=new Fuel(M),trace=[]
for(let i=0;i<180;i++){const p=demo.balls[0].p;if(p[2]>28)break;if(p[0]<29)trace.push([...p]);demo.step(1/200)}
const route=track(trace,0xf27a16),limits=new T.Group();sc.add(limits);route.visible=limits.visible=false
for(let [x,h,c] of [[13.5,30,0x038d83],[25.5,30,0xd25933]]){
 let obj=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(x+13.5,28,h)),new T.LineBasicMaterial({color:c,transparent:true,opacity:.56}))
 obj.position.set((x-13.5)*.5,0,h*.5);limits.add(obj)
}
$('path').onchange=()=>{if($('path').checked){$('pose').value='open';$('pose').onchange()}route.visible=$('path').checked;dirty=true}
$('outline').onchange=()=>{limits.visible=$('outline').checked;dirty=true}
let presetCut
const cams={'Kicker cutaway':[-1.32,.14,17,18.6,0,7.5],'Tower cutaway':[-1.35,.12,19,-4.25,0,12.8],Isometric:[-.96,.51,45,3,0,10.5],Intake:[0,.06,41,0,0,10],Side:[-pi/2,.015,43,4,0,10.6],Top:[-pi/2,pi/2-.001,49,4,0,10],Rear:[pi,.15,42,0,0,11],Underside:[-.88,-1.15,47,0,0,4],Primer:[-1.19,.22,21,-4,0,10],Hood:[-2.17,.61,28,-5,0,15]}
function focusOnIntake(){
 const a=q.fold*pi/180
 focus.set(12+7.1*Math.cos(a)+2*Math.sin(a),0,9+7.1*Math.sin(a)-2*Math.cos(a))
}
function view(k){
 const sliced=k.endsWith('cutaway')
 if(sliced){
  presetCut??=[$('cut').value,$('plane').value]
  $('cut').value='Y';$('plane').value=0;cut()
 }else if(presetCut){
  ;[$('cut').value,$('plane').value]=presetCut
  presetCut=null;cut()
 }
 if(k==='Field'){const pass=sim.mode==='pass',w=pass?293:+$('range').value+103;focus.set(pass?-93:3-$('range').value/2,0,41);yaw=-1.48;pitch=.196;span=Math.max(112,w*stage.clientHeight/stage.clientWidth)}
 else{let a=cams[k];[yaw,pitch,span]=a;focus.set(...a.slice(3));if(k==='Isometric'){focus.z=q.crown?12.3:8;span=Math.max(46,64*stage.clientHeight/stage.clientWidth)}}
 if(k==='Kicker cutaway')focusOnIntake()
 if(!sliced&&k!=='Field'&&!['Hood','Primer'].includes(k))span=Math.max(span,(k==='Intake'||k==='Rear'?42:57)*stage.clientHeight/stage.clientWidth);$('view').value=k;dirty=true
}
function fit(){
 if(!hidden.size&&selected<0&&!active){view(tab==='test'?'Field':'Isometric');return}
 let bb=new T.Box3()
 for(let i of chosen()){
  const g=geos[P[i].mesh];if(!g.boundingBox)g.computeBoundingBox()
  bb.union(g.boundingBox.clone().applyMatrix4(matrices[i]))
 }
 if(bb.isEmpty())return
 bb.getCenter(focus);span=Math.max(.8,bb.getSize(new V()).length()*1.04*Math.max(1,stage.clientHeight/stage.clientWidth));dirty=true
}
$('fit').onclick=fit;$('view').onchange=()=>view($('view').value)
mark('ortho',ortho)
$('ortho').onclick=()=>{ortho=!ortho;mark('ortho',ortho);dirty=true}
const pc=new T.PerspectiveCamera(31,1,.026,2200),oc=new T.OrthographicCamera(-1,1,1,-1,.02,2200)
function cameraUpdate(){
 let w=stage.clientWidth,h=stage.clientHeight,a=w/h
 camera=ortho?oc:pc
 pc.near=Math.max(.025,span*.028);pc.aspect=a;oc.top=span/2;oc.right=span*a/2;oc.left=-oc.right;oc.bottom=-oc.top
 camera.position.set(Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(ortho?560:span*.5/Math.tan(15.5*pi/180)).add(focus)
 camera.up.set(0,0,1);camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
new ResizeObserver(()=>{r.setSize(stage.clientWidth,stage.clientHeight,false);dirty=true}).observe(stage)
const open=new Set()
function tree(){
 const text=$('search').value.trim().toLowerCase(),f=$('filter').selectedIndex
 $('tree').innerHTML='';let count=0
 const matches=new Set()
 for(let g of names){
  let list=groups[g].filter(i=>{
   const p=P[i]
   const src=origin(p),ref=M.catalog?.[p.catalog]
   const haystack=[p.label,p.id,g,p.material,p.source,ref?.name,src].join(' ').toLowerCase()
   return haystack.includes(text)&&[true,p.motion||p.spin||p.slide||p.fourbar,isMotor(p),/gear|sprocket|pulley|drive|belt|chain|pinion/i.test(p.label),/plate|guard|wall|bulkhead|cheek|sector/i.test(p.label),
    src==='Supplier CAD',src==='Machined hardware',src.endsWith('stock'),src==='Fitted belt',src==='Dimension model',!p.source][f]
  })
  if(!list.length)continue
  count+=list.length
  for(const i of list)matches.add(i)
  const exp=open.has(g)||!!text||!!f,el=document.createElement('div');el.className='node'+(active===g?' current':'')
  el.innerHTML='<button class="open" aria-label="Expand '+g+'">'+(exp?'−':'+')+'</button><button class="name">'+g+'</button><span class="qty">'+list.length+'</span><button class="eye" title="Toggle visibility">'+(groups[g].every(i=>hidden.has(i))?'○':'●')+'</button>'
  el.children[0].onclick=()=>{open.has(g)?open.delete(g):open.add(g);tree()}
  el.children[1].onclick=()=>select(-1,g)
  el.children[3].onclick=()=>toggle(groups[g])
  $('tree').append(el)
  if(exp)for(let i of list){
   let p=P[i],e=document.createElement('div');e.className='node sub'+(selected===i?' current':'')
   e.innerHTML='<button class="name"><span class="swatch" style="background:'+p.color+'"></span>'+p.label+'</button><button class="eye" title="Toggle visibility">'+(hidden.has(i)?'○':'●')+'</button>'
   e.title=p.id+' · '+p.label;e.firstChild.onclick=()=>select(i);e.lastChild.onclick=()=>toggle([i]);$('tree').append(e)
  }
 }
 $('count').textContent=count.toLocaleString('en-US')+' parts'
 $('showMatches').hidden=!count||count===P.length
 $('showMatches').onclick=()=>{visibility(new Set(P.map((_,i)=>i).filter(i=>!matches.has(i))));fit()}
}
$('search').oninput=$('filter').onchange=tree
$('color').onchange=()=>{sourceKey.hidden=$('color').value!=='Sourcing';update(true)}
function chosen(){return selected>=0?[selected]:active?groups[active]:P.map((p,i)=>i).filter(i=>!hidden.has(i))}
function select(i,g=''){
 selected=i;active=g
 let el=$('part')
 if(i>=0){
  const p=P[i]
  el.innerHTML='<div class="caps">'+p.group+'</div><strong>'+p.label+'</strong><small>'+p.id+' · '+p.material+'</small><div>Local bounds · in<br><b>'+p.size.map(x=>x.toFixed(3)).join(' × ')+'</b></div><div>Datum X / Y / Z<br><b id="coords"></b></div><small>Joint · '+(p.motion||p.spin||'Fixed')+'</small><button class="wide" id="groupSelect">Select '+p.group+'</button>'
  $('groupSelect').onclick=()=>select(-1,p.group)
  if(p.source){
   const source=document.createElement('p')
   source.className='note';source.textContent=origin(p)+' · '+p.source
   const ref=M.catalog?.[p.catalog]
   if(ref){
    const link=document.createElement('a')
    link.href=ref.url;link.rel='noopener noreferrer';link.target='_blank'
    link.textContent=ref.id?'Open revision ↗':ref.url.includes('cad.onshape.com')?'Open CAD ↗':'Open product ↗';link.style.color='inherit'
    source.append(document.createElement('br'),ref.config,document.createElement('br'),link)
    if(ref.stepUrl&&ref.stepUrl!==ref.url){
     const file=link.cloneNode();file.href=ref.stepUrl;file.textContent='Supplier STEP ↗';source.append(' · ',file)
    }
   }
   el.append(source)
  }else{
   const note=document.createElement('p')
   note.className='note';note.textContent='BEAN geometry · '+p.review
   el.append(note)
  }
  $('read').textContent=p.id+'  ·  '+p.label
 }else if(g){el.innerHTML='<div class="caps">Subsystem</div><strong>'+g+'</strong><p>'+groups[g].length+' components</p><button id="solo" class="wide">Isolate and fit</button>';$('solo').onclick=()=>{$('iso').click();fit()};$('read').textContent=g+'  ·  '+groups[g].length+' parts'}
 else{el.innerHTML='<h3>Part inspection</h3><p class="small">Select a part in the model or assembly tree to inspect its dimensions and joint. Choose a subsystem to isolate it.</p>';$('read').textContent='Orbit · drag     Pan · right drag     Zoom · wheel'}
 tree();update(true)
}
function visibility(set,save=true){
 if(save){busy.push(hidden);slow.length=0}
 hidden=set;select(-1);$('undo').disabled=!busy.length;$('redo').disabled=!slow.length
}
function toggle(indices){let h=new Set(hidden),show=indices.every(i=>h.has(i));for(let i of indices)show?h.delete(i):h.add(i);visibility(h)}
$('hide').onclick=()=>{if(active||selected>=0)toggle(chosen());else notify('Select a part or subsystem')}
$('iso').onclick=()=>{if(!active&&selected<0)return notify('Select a part or subsystem');const set=new Set(chosen());visibility(new Set(P.map((_,i)=>i).filter(i=>!set.has(i))))}
$('all').onclick=()=>visibility(new Set())
$('undo').onclick=()=>{if(busy.length){slow.push(hidden);visibility(busy.pop(),false)}}
$('redo').onclick=()=>{if(slow.length){busy.push(hidden);visibility(slow.pop(),false)}}
const fuelMeshes=[],field=new T.Group(),trails=[]
const trail=track([[0,0,0]],0xda8808);trail.visible=false;trail.frustumCulled=false
function clearTrail(){trail.visible=false;trails.length=0}
sc.add(field)
function sphere(i){
 if(!fuelMeshes[i]){
  let b=new T.Mesh(new T.SphereGeometry(Fuel.radius,52,40),new T.MeshStandardMaterial({color:0xffc51b,roughness:.85}));sc.add(b);b.userData.ball=i;fuelMeshes.push(b)
 }
 return fuelMeshes[i]
}
// Intersect the displayed, compressed shell with the same CAD section.
// A midplane cap keeps the near half of the ball from hiding the contact.
function sectionBall(b){
 const active=!!section
 if(b.userData.section!==section){
  b.material.clippingPlanes=active?[section]:[]
  b.material.needsUpdate=true;b.userData.section=section
 }
 let cap=b.userData.cap
 if(cap)cap.visible=false
 if(!active)return
 const h=section.distanceToPoint(b.position)
 if(Math.abs(h)>=Fuel.radius)return
 const n=section.normal,v=b.geometry.attributes.position.array,index=b.geometry.index.array
 const axis=n.y?1:n.z?2:0,u=(axis+1)%3,w=(axis+2)%3
 const dir=n.getComponent(axis),points=[]
 for(let i=0;i<index.length;i+=3){
  for(let k=0;k<3;k++){
   const a=index[i+k]*3,c=index[i+(k+1)%3]*3
   const s=h+v[a+axis]*dir,t=h+v[c+axis]*dir
   if(s>=0||t<0)continue
   const f=s/(s-t)
   points.push([v[a+u]*(1-f)+v[c+u]*f,v[a+w]*(1-f)+v[c+w]*f])
  }
 }
 if(points.length<3)return
 if(!cap){
  cap=b.userData.cap=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xffce48,side:T.DoubleSide}))
  cap.frustumCulled=false;b.add(cap)
 }
 const count=points.length,cx=points.reduce((x,p)=>x+p[0],0)/count,cy=points.reduce((y,p)=>y+p[1],0)/count
 points.sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx))
 let attr=cap.geometry.attributes.position
 if(!attr||attr.count<3*count)cap.geometry.setAttribute('position',attr=new T.BufferAttribute(new Float32Array(Math.max(512,count)*9),3))
 for(let i=0;i<count;i++){
  let j=i*9
  for(const [x,y] of [[cx,cy],points[i],points[(i+1)%count]]){
   attr.array[j+axis]=-h*dir;attr.array[j+u]=x;attr.array[j+w]=y;j+=3
  }
 }
 cap.visible=true;cap.geometry.setDrawRange(0,count*3);attr.needsUpdate=true
}
function shapeFuel(b,contacts){
 const data=b.userData,g=b.geometry,attr=g.attributes.position
 if(!contacts.length&&!data.pressed)return
 data.rest??=attr.array.slice()
 const v=attr.array
 v.set(data.rest)
 // Contact is deepest at the normal. Ease the material around the
 // roller, keeping the skin outside its local cylindrical profile.
 for(const [nx,ny,nz,limit,radius=0] of contacts){
  const bend=Math.max(.001,(Fuel.radius-limit)*.58)
  for(let j=0;j<v.length;j+=3){
   // Most vertices never enter a contact patch. Curvature can only
   // reduce indentation, so reject them before the expensive profile.
   const depth=v[j]*nx+v[j+1]*ny+v[j+2]*nz-limit
   if(depth<=-.1)continue
   const span=v[j]*nz-v[j+2]*nx
   const relief=radius?bend*Math.tanh((Math.sqrt(radius*radius+span*span)-radius)/bend):0
   const d=depth-relief
   if(d<=-.1)continue
   const push=d>=.1?d:(d+.1)**2/.4
   v[j]-=nx*push;v[j+1]-=ny*push;v[j+2]-=nz*push
  }
 }
 data.pressed=!!contacts.length;attr.needsUpdate=true;g.computeVertexNormals()
}
function showBalls(a=[],live=false){
 fuelMeshes.forEach(b=>b.visible=false)
 a.forEach((p,i)=>{if(p){let b=sphere(i);b.visible=true;b.position.set(...p);shapeFuel(b,live?sim.contactPatches(sim.balls[i]):[]);sectionBall(b)}})
 dirty=true
}
function fieldObject(geo,col,x,y,z,alpha=1){
 const a=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,transparent:alpha<1,opacity:alpha,side:T.DoubleSide}));a.position.set(x,y,z);field.add(a);return a
}
function arena(){
 field.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 field.clear()
 const h=sim.hub
 field.visible=tab==='test'&&sim.mode!=='load'&&$('field').checked
 if(!field.visible)return
 if(sim.mode==='pass'){
  fieldObject(new T.BoxGeometry(140,60,.022),0x36b39a,-188,0,0,.14)
  track([[-118,-30,.03],[-118,30,.03]],0x008c88,field);return
 }
 const {x,z,r:radius,outer,base,baseH,neck,lipZ}=h
 fieldObject(new T.BoxGeometry(base,base,baseH),0x416578,x,0,baseH/2,.29)
 fieldObject(new T.CylinderGeometry(neck,neck,lipZ-baseH,40),0x527282,x,0,(baseH+lipZ)/2,.6).rotation.x=pi/2
 fieldObject(new T.RingGeometry(radius,outer,56),0x116659,x,0,z).rotation.x=0
 fieldObject(new T.CylinderGeometry(outer,outer,z-lipZ,56,1,true),0x07987c,x,0,(lipZ+z)/2,.45).rotation.x=pi/2
 for(let s of [-1,1])for(let t of [-1,1])fieldObject(new T.BoxGeometry(1.4,1.4,baseH),0x284b63,x+s*base/2,t*base/2,baseH/2)
}
// For a stream, count the settling window from the final presentation.
const pickupCount=()=>sim.balls.length+sim.pending
const multi=()=>sim.mode==='pickup'&&pickupCount()>1
const compressionTest=()=>multi()||sim.mode==='burst'||sim.mode==='full'
let stopAt=7,rpmEdited=false
const history=new FuelTimeline(sim),hz=FuelTimeline.hz
let frameDebt=0,extended=false
const trialState=()=>({stopAt,rpmEdited,extended})
function setDeadline(t){
 stopAt=t
 if(clip?.fuel)clip.duration=t
}
function setPickupView(){
 autoCamera=null;view('Isometric')
 focus.x=7;span=Math.max(52,74*stage.clientHeight/stage.clientWidth)
}
const presets=document.querySelectorAll('[data-fuel]')
function updateFeed(){
 if(sim.mode==='pickup'){
  write($('queueState'),sim.balls.length+' fed · '+sim.pending+' queued')
  $('feedBlocked').hidden=!sim.pending||sim.time-sim.lastRow<=2
 }
 if(!$('compression').hidden||sim.mode==='load'){
  write($('sequence'),'Arm '+Math.round(sim.fold)+'° · Wall '+sim.wall.toFixed(1)+'″ · '+sim.jogs+(sim.jogs===1?' pulse':' pulses'))
  write($('feedState'),sim.time>0?'Stranded '+sim.stats.stranded+' · Peak net contact '+Math.round(sim.stats.netPeak)+' N':'')
  const p=sim.pid
  $('pidInfo').hidden=!p
  if(p){
   const state=!sim.options.compress?'Open':!sim.options.jog?'Pulses off':p.backing?'Backing off':p.interlock?'Interlocked':p.running?'Pulsing':'Idle'
   write($('pidState'),state)
   $('pidInfo').classList.toggle('alert',p.backing||p.interlock)
   write($('pidDrive'),'Drive '+p.torque.toFixed(1)+' N·m')
   write($('pidLoad'),p.resistance.toFixed(1)+' N·m')
   write($('pidTarget'),p.target.toFixed(1)+'° · '+sim.stats.backoffs)
   write($('pidAmplitude'),p.amplitude.toFixed(1)+'°')
  }
  const fill=sim.mode==='load'
  $('watchFill').disabled=fill&&(sim.pending>0||sim.balls.some(b=>b.held))
  if(fill)$('watchFill').textContent=sim.pending?'Loading · '+sim.pending+' queued':'Discharge this load'
  const settled=fill?{...sim.packing(),peakPath:sim.peakPath,requested:sim.options.preload,seconds:sim.time}:sim.settled
  if(settled){
   $('loadBreakdown').hidden=false
   write($('retained'),settled.retained+' / '+settled.requested+' retained')
   write($('settleTime'),settled.seconds.toFixed(2)+' s fill')
   write($('hopperCount'),'Hopper '+settled.hopper)
   write($('throatCount'),'Throat '+settled.throat)
   write($('nipCount'),'Intake nip '+settled.nip)
   write($('outsideCount'),'Outside '+settled.outside)
   write($('settled'),(fill?sim.pending+' queued · ':'At 0 s · ')+settled.balls+' touching net · '+settled.contacts+' contacts · '+settled.peak.toFixed(1)+'″ lift')
   const over=settled.peakPath>30?'Fill exceeded the 30″ reference. ':sim.net.path>30?'Above the 30″ reference. ':''
   write($('netWarning'),over+'Longest cord · '+settled.peakPath.toFixed(1)+'″ peak fill · '+(fill?'':settled.path.toFixed(1)+'″ at start · ')+sim.net.path.toFixed(1)+'″ now.')
  }
 }
}
function feedControls(){
 if(sim.mode==='pickup'){
  const total=pickupCount(),increment=Math.min(96-total,+$('lanes').value)
  $('add').disabled=increment<=0
  $('add').textContent=increment>0?'Add fuel +'+increment:'96 fuel limit'
  for(const b of presets)b.classList.toggle('on',+b.dataset.fuel===total)
 }
}
function controls(){
 const running=playing
 const label=running?'Pause':history.index<history.last?'Resume':atEnd()?'Continue':history.index?'Resume':'Play'
 write($('play'),label==='Play'?'Run test':label)
 $('cycle').textContent=cycle?'Pause cycle':'Cycle arm'
 mark('roll',rolling);mark('follow',follow)
 $('transport').hidden=tab!=='test'&&!clip
 if($('transport').hidden)return
 write($('togglePlay'),tab==='test'?label:clip.moving?'Pause':clip.time>=clip.duration?'Replay':'Play')
 progress()
}
function pause(){
 cycle=playing=rolling=false
 if(clip)clip.moving=false
 frameDebt=0;dirty=true;controls()
}
function manual(){
 endClip()
 route.visible=$('path').checked=false;pause();q.crown=0;delete q.net;delete q.angles;delete q.wall;$('pose').value='manual';showBalls();q.fold=+$('fold').value;q.pitch=+$('hood').value;update()
}
$('fold').oninput=$('hood').oninput=manual
$('pose').onchange=()=>{
 endClip()
 if($('pose').value!=='open')route.visible=$('path').checked=false
 const val=$('pose').value;pause();q.fold={start:108,fold:61,trench:108}[val]||0;q.pitch=val==='pass'?10:0;q.crown=0;delete q.wall;delete q.net;delete q.angles
 if(val==='load'){
  sim.reset('full')
  Object.assign(q,{crown:sim.options.crown,wall:sim.wall,net:sim.net.heights,angles:sim.angles,fold:sim.fold})
  showBalls(sim.balls.map(b=>b.p),true)
 }else showBalls()
 if($('view').value==='Isometric')view('Isometric');update()
}
$('cycle').onclick=()=>{
 endClip()
 if(!cycle){route.visible=$('path').checked=false;phase=Math.acos(1-q.fold/54);q.crown=0;delete q.net;delete q.angles;delete q.wall;showBalls();$('pose').value='manual'}
 cycle=!cycle;controls()
}
$('roll').onclick=()=>{rolling=!rolling;controls()}
const scoreCells=Array.from({length:6},()=>{
 const tile=document.createElement('div'),key=document.createElement('small'),value=document.createElement('b')
 tile.className='tile';tile.append(key,value);$('scores').append(tile)
 return {key,value}
})
let lastEvent=null
function refresh(){
 const s=sim.stats
 q.fold=sim.fold;q.pitch=sim.options.pitch;q.crown=sim.options.crown;q.angles=sim.angles
 q.wall=sim.wall;q.net=sim.net?.heights
 showBalls(sim.balls.map(b=>b.done?null:b.p),true);update()
 const b=sim.balls.find(b=>!b.done&&!b.landed&&!b.escaped)
 if(follow&&b)focus.set(...b.p)
 write($('title'),trialTitle())
 $('status').textContent=(sim.mode==='load'?(atEnd()?'Fill complete':sim.options.pickup===false?'Settling':'Filling'):sim.status)+'  ·  '+sim.time.toFixed(2)+' s'
 write($('pressure'),s.instant>.03?'Local compression '+s.instant.toFixed(2)+'″  ·  '+(partNames.get(s.surface)||s.surface):'')
 $('pressure').hidden=!(s.instant>.03)
 $('clock').textContent=sim.time.toFixed(2)+' s   ·   '+Math.round(s.rpm)+' rpm'
 const info=sim.mode==='load'?[['Presented',sim.balls.length],['Queued',sim.pending],['Net contacts',sim.packing().contacts],['Lift',sim.options.crown.toFixed(2)+'″'],['Peak depth',s.peakDepth.toFixed(2)+'″'],['Peak force',Math.round(s.peakN)+' N']]:[['burst','full'].includes(sim.mode)?['Unreleased',sim.balls.length-s.shots]:['Captured',s.captured],['Released',s.shots],[sim.mode==='pass'?'Passed':'HUB entries',sim.mode==='pass'?s.passes:s.scored],['Exit ft/s',s.exitSpeed.toFixed(1)],['Peak depth',s.peakDepth.toFixed(2)+'″'],['Peak force',Math.round(s.peakN)+' N']]
 info.forEach(([k,v],i)=>{write(scoreCells[i].key,k);write(scoreCells[i].value,v)})
 $('squish').value=s.instant||0
 write($('surface'),s.instant?s.surface+' · '+s.instant.toFixed(2)+'″':'No active contact')
 write($('beams'),['Entry','Split','Throat'].map((a,i)=>(sim.beams[i]?'● ':'○ ')+a).join('    '))
 if(lastEvent!==sim.log.at(-1)){
  lastEvent=sim.log.at(-1)
  $('history').innerHTML=sim.log.slice(-6).reverse().map(v=>'<div class="event"><b class="num">'+v.time.toFixed(3)+'</b>  #'+v.id+' · '+v.phase+'</div>').join('')
 }
 updateFeed()
 const stranded=$('compression').hidden?'':'   ·   Stranded '+s.stranded
 write($('read'),sim.mode==='load'?sim.balls.length+' presented · '+sim.pending+' queued · '+(atEnd()?'Settled':sim.options.pickup===false?'Settling':'Pickup on'):'Released '+s.shots+'   ·   '+(sim.mode==='pass'?'Passed '+s.passes:'HUB '+s.scored)+'   ·   Low '+Math.round(s.minRPM)+' rpm'+stranded)
}
const loadPresets=document.querySelectorAll('[data-load]')
let filledLoad=null
const trialTitle=()=>sim.mode==='full'?'Preload study · '+(sim.settled?.requested??sim.balls.length)+' requested':$('mode').selectedOptions[0].textContent
function reset(reframe=false){
 pause();q.spin=0;delete q.flywheel
 const preload=Math.round(Math.max(36,Math.min(60,+$('preload').value||36)))
 $('preload').value=preload
 const fill=$('mode').value==='load'
 $('preloadSetup').hidden=!fill&&$('mode').value!=='full'
 $('watchFill').textContent=fill?'Start preloaded discharge':'Watch fill and settle'
 for(const id of ['rpm','pitch','force','field','range'])$(id).disabled=fill
 for(const btn of loadPresets)btn.classList.toggle('on',+btn.dataset.load===preload)
 const k=$('mode').value,pickup=k==='pickup',prevMulti=multi()
 $('pickupSetup').hidden=$('nipRow').hidden=!pickup
 $('compression').hidden=!pickup&&k!=='burst'&&k!=='full'
 const count=Math.round(Math.max(1,Math.min(96,+$('fuelCount').value||1)))
 $('fuelCount').value=count
 if(!rpmEdited)$('rpm').value=(pickup&&count>1)||k==='burst'||k==='full'?107:100
 const lanes=+$('lanes').value,approach=+$('approach').value
 const limit=pickup?Math.floor((10-3.05*(lanes-1))*2)/2:14
 $('lat').min=-limit;$('lat').max=limit
 $('lat').closest('label').hidden=k==='burst'||k==='full'||fill
 const o={pitch:+$('pitch').value,offset:+$('lat').value,field:$('field').checked,speed:+$('rpm').value/100,range:+$('range').value,
  compress:$('compress').checked,hopperFirst:$('hopperFirst').checked,hardness:+$('force').value,jog:$('jog').checked}
 if(pickup)Object.assign(o,{count,lanes,approach})
 if(k==='full'||fill)o.preload=preload
 $('hopperFirst').disabled=$('jog').disabled=!o.compress
 $('compressOptions').classList.toggle('off',!o.compress)
 $('orderState').textContent=!o.compress?'Off':o.hopperFirst?'Hopper → intake':'Intake → hopper'
 $('forceOut').textContent=o.hardness.toFixed(2)+' lbf'
 $('approachOut').textContent=approach+' in/s'
 if(k!=='full'||filledLoad?.data.requested!==preload)filledLoad=null
 sim.reset(k,o,filledLoad);clearTrail();arena();feedControls()
 setDeadline(fill?Math.ceil(DATA.fixtures[preload].data.seconds*hz-1e-7)/hz:compressionTest()?15:clip?.fuel?3:7)
 extended=false;frameDebt=0;history.start(trialState())
 if(prevMulti!==multi()&&pickup)reframe=true
 for(let [a,v] of Object.entries({lat:o.offset+'″',pitch:o.pitch+'°',rpm:Math.round(sim.targetRPM)+' rpm',range:o.range+'″'}))$(a+'Out').textContent=v
 if(reframe){if(pickup||k==='full'||fill)setPickupView();else view(k==='drop'?'Isometric':'Field')}
 if(clip?.fuel&&reframe)prepareCamera(k)
 refresh();controls()
}
$('mode').onchange=()=>{endClip();rpmEdited=false;$('pitch').value=$('mode').value==='pass'?10:0;reset(true)}
$('reset').onclick=()=>reset()
for(let k of ['range','pitch','lat','compress','hopperFirst','field','jog','force','lanes','approach'])$(k).oninput=()=>reset(k==='range'&&$('view').value==='Field')
$('rpm').oninput=()=>{rpmEdited=true;reset()}
$('fuelCount').onchange=()=>reset()
$('watchFill').onclick=()=>{
 filledLoad=sim.captureLoad()
 $('mode').value=$('mode').value==='load'?'full':'load'
 $('mode').onchange();$('play').click()
}
$('preload').onchange=()=>reset()
$('preload').onkeydown=e=>{if(e.key==='Enter')$('preload').blur()}
for(const btn of loadPresets)btn.onclick=()=>{
 $('preload').value=btn.dataset.load;reset()
}
for(const btn of presets)btn.onclick=()=>{
 $('fuelCount').value=btn.dataset.fuel;reset()
}
$('play').onclick=()=>{
 if(playing){pause();return}
 if(history.index===history.last&&atEnd())extendTrial()
 frameDebt=0;playing=true;controls()
}
$('squeeze').onclick=()=>{
 autoCamera=null;follow=false;reset()
 // Inspect the largest recorded patch, keeping the neighboring frames
 // available for review instead of re-running a second solver pass.
 advance(23/hz)
 let peak=0
 for(let i=1;i<history.frames.length;i++){
  if(history.frames[i].state.stats.instant>history.frames[peak].state.stats.instant)peak=i
 }
 jump(peak);view('Kicker cutaway');yaw=-1.49;pitch=.07;span=13;trail.visible=false;controls()
}
$('follow').onclick=()=>{follow=!follow;if(follow){span=54;yaw=-1.25;pitch=.32}else view('Field');refresh();controls()}
$('add').onclick=()=>{
 const first=!multi(),lanes=+$('lanes').value
 const added=sim.enqueue(Math.min(lanes,96-pickupCount()),lanes,+$('approach').value,+$('lat').value)
 if(!added)return notify('Fuel queue is full')
 $('fuelCount').value=pickupCount()
 // Match a configured multi-ball run before kickoff. Mid-run additions
 // keep the live motor setpoint and all existing contacts intact.
 if(first&&!playing&&sim.time===0&&!rpmEdited){reset();return}
 if(first)rpmEdited=true
 feedControls()
 if(first&&clip?.fuel&&!follow)setPickupView()
 extended=false;setDeadline(sim.time+15)
 history.edit(trialState())
 refresh();controls()
}
function extendTrial(){
 extended=true
 setDeadline(sim.time+15)
 history.edit(trialState())
}
function restoreFrame(index){
 const state=history.seek(index)
 setDeadline(state.stopAt);rpmEdited=state.rpmEdited;extended=state.extended
 if(sim.mode==='pickup'){$('fuelCount').value=pickupCount();feedControls()}
}
function showTrial(rebuild=false){
 // Only draw the trajectory up to the selected instant. Rebuild on a
 // backward jump, append on continuous playback and never simulate a seek.
 const before=trails.length
 if(rebuild)clearTrail()
 const add=b=>{
  if(b&&!b.done&&!b.held){
   const p=new V(...b.p)
   if(!trails.length||trails.at(-1).distanceTo(p)>.5)trails.push(p)
  }
 }
 if(rebuild){
  for(let i=0;i<=history.index-history.first;i++)add(history.frames[i].pieces[0])
 }else add(sim.balls[0])
 if(trails.length>1&&(rebuild||before!==trails.length)){
  trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(trails);trail.visible=true
 }
 refresh()
 if(autoCamera)transitionCamera()
 controls()
}
function advance(dt,budget=Infinity){
 // One film frame is exactly 16 of the DEM solver's 960 Hz ticks.
 frameDebt+=dt*hz
 let n=Math.floor(frameDebt+1e-9)
 if(!n)return
 frameDebt-=n
 if(history.index<history.last){
  const replay=Math.min(n,history.last-history.index)
  restoreFrame(history.index+replay);n-=replay
 }
 while(n-- > 0&&!atEnd()){
  sim.step(1/hz)
  if(compressionTest()){
   if(sim.pending)setDeadline(sim.time+15)
   else if(!extended&&sim.balls.every(b=>b.done||b.landed||b.escaped))setDeadline(sim.time)
  }
  history.capture(trialState())
  // Yield between integrated frames on slower machines. Avoid spending
  // several heavy frames in a single callback while the user tries to pause.
  if(performance.now()>=budget)break
 }
 if(atEnd()&&history.index===history.last)pause()
 showTrial()
}
function tabs(t){
 endClip()
 pause();setMode('')
 if(tab==='test'&&t!=='test'){$('pressure').hidden=true;delete q.angles;delete q.wall;delete q.net;history.clear();clearTrail();field.visible=false;follow=false;$('pose').value='open';$('pose').onchange();view('Isometric')}
 tab=t
 floor.visible=t==='test'
 for(let b of document.querySelectorAll('[data-tab]')){let yes=b.dataset.tab===t;b.classList.toggle('on',yes);$(b.dataset.tab).hidden=!yes}
 select(-1)
 if(t==='test'){
  presetCut=null;$('cut').value='Off';cut();$('outline').checked=$('path').checked=route.visible=limits.visible=false
  if(hidden.size)visibility(new Set())
  reset(true)
 }
 controls();dirty=true
}
for(let b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tabs(b.dataset.tab)
for(let k of ['L','R'])$('toggle'+k).onclick=()=>{let left=k==='L';$(left?'right':'left').classList.remove('show');$(left?'left':'right').classList.toggle('show')}
$('section').onclick=()=>{presetCut=null;tabs('inspect');$('pose').value='open';$('pose').onchange();$('cut').value='Y';$('plane').value=0;cut();$('path').checked=route.visible=true;view('Side');ortho=true;mark('ortho',true)}
$('trial').onclick=()=>{rpmEdited=false;$('mode').value='burst';$('pitch').value=0;$('compress').checked=true;tabs('test');$('play').click()}
$('topics').innerHTML=[
 ['Motor geometry','Paired X60s run the pickup and primer directly. Each floor bank has its own drive. Verify shared motor phasing, mounting and cable access before applying power.'],
 ['Pickup and transfer','The 2″ pickup feeds two counter-rotating kickers. The lower one lifts fuel off the carpet. The upper one carries it over a separate bridge ahead of the bumper.'],
 ['Inside the tower','Two 65T belts drive the 35A primer row. The wheels lift fuel against the first tower roller before it touches the 4″ drum. Use Tower cutaway to inspect the contact.'],
 ['Sliding sides','A fixed 1/16″ rear panel and .030″ moving leaf overlap 0.58″ at full extension. Check loaded flex and the taped return before operating.'],
 ['Compression order','Run the same load twice. Select Hopper first to start with the sliding wall. Clear it to start with the collector. The test assumes independent control of the wall. Verify actuation and follower clearance under load.'],
 ['Shot sensitivity','Thirteen green 35A wheels feed three rows of four into the drum. Contact work slows the flywheel. Compare the 1,590 rpm single shot with the higher burst setting at the same range.'],
 ['Capacity and clearance','Ground pickup presents up to 96 balls in rows. Preloaded discharge settles 36–60 balls before time zero. Compare stranded fuel with PID pulses enabled and disabled. The 30″ net screen is a dimensional check. Verify stretch and strength on hardware.'],
 ['Before fabrication','Confirm physical stops, feed slip, wedge recovery, cam and cable routing, gearbox fit, motor current, mass, battery access and loaded clearance. The CAD represents nominal interfaces.']
].map(([a,b])=>'<details open><summary>'+a+'</summary><p>'+b+'</p></details>').join('')
function setMode(v){
 mode=mode===v?'':v;clickA=null
 for(let k of ['measure','drag','grab'])mark(k,k===mode)
 can.style.cursor=mode?'crosshair':'grab'
 if(mode)$('read').textContent=mode==='measure'?'Pick two surface points':mode==='drag'?'Drag a collector or hood part vertically':'Drag a ball parallel to the camera'
}
for(let k of ['measure','drag','grab'])$(k).onclick=()=>{if(k==='drag')tabs('inspect');setMode(k)}
function pointer(e){
 let b=can.getBoundingClientRect()
 cameraUpdate();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera)
}
function pick(e){
 pointer(e)
 const it=ray.intersectObjects(batches.filter(b=>b.visible),false).find(a=>!section||section.distanceToPoint(a.point)>=-.001)
 if(it)it.i=it.object.userData.map[it.instanceId];return it
}
let gesture=null,lastLine=null,pointers=new Map(),pinch=0
const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
can.oncontextmenu=e=>e.preventDefault()
can.onpointerdown=e=>{
 can.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size>1){pinch=dist();if(gesture)gesture.moved=true;return}
 const a=gesture={x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey}
 if(mode==='drag'){
  let p=pick(e);if(p){let j=P[p.i].motion;if(j){a.axis=j==='hood'||j==='pinion'?'hood':'fold';pause()}}
 }else if(mode==='grab'){
  pointer(e)
  const hit=ray.intersectObjects(fuelMeshes.filter(b=>b.visible),false).find(hit=>!section||section.distanceToPoint(hit.point)>=0)||ray.intersectObjects(fuelMeshes.filter(b=>b.visible),false)[0]
  if(hit){
   pause();a.b=sim.balls[hit.object.userData.ball];a.b.held=true
   a.plane=new T.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new V()),new V(...a.b.p))
  }
 }
}
can.onpointermove=e=>{
 if(!gesture||!pointers.has(e.pointerId))return
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size>1){let t=dist();span=Math.max(.5,Math.min(600,span*pinch/(t||1)));pinch=t;dirty=true;return}
 const a=gesture,dx=e.clientX-a.x,dy=e.clientY-a.y
 if(Math.abs(dx)+Math.abs(dy)<3&&!a.moved)return
 a.moved=true;a.x=e.clientX;a.y=e.clientY
 if(a.axis){$(a.axis).value=+$(a.axis).value-dy*(a.axis==='hood'?.07:.44);manual()}
 else if(a.b){pointer(e);const p=ray.ray.intersectPlane(a.plane,new V());if(p){sim.drag(a.b,[p.x,p.y,Math.max(p.z,Fuel.radius)]);refresh()}}
 else if(a.pan){focus.addScaledVector(new V().setFromMatrixColumn(camera.matrixWorld,0),-dx*span/stage.clientHeight).addScaledVector(new V().setFromMatrixColumn(camera.matrixWorld,1),dy*span/stage.clientHeight)}
 else{yaw-=dx*.008;pitch=Math.min(1.57,Math.max(-1.57,pitch+dy*.008))}
 dirty=true
}
can.onpointerup=can.onpointercancel=e=>{
 pointers.delete(e.pointerId)
 const a=gesture;gesture=null;if(!a)return
 if(a.b){
  a.b.held=false
  if(a.moved&&sim.balls.includes(a.b)){
   extended=false;setDeadline(sim.time+15);history.edit(trialState())
   showTrial(true)
  }
  return
 }
 if(a.moved||a.pan||e.type==='pointercancel'){dirty=true;return}
 const hit=pick(e)
 if(mode==='measure'&&hit){
  if(clickA){
   const size=clickA.distanceTo(hit.point)
   if(lastLine)sc.remove(lastLine)
   lastLine=track([clickA.toArray(),hit.point.toArray()],0xe84927);lastLine.material.depthTest=false;lastLine.renderOrder=99
   $('read').textContent=size.toFixed(3)+' in    /    '+(size*25.4).toFixed(2)+' mm';clickA=null
  }else{clickA=hit.point;$('read').textContent='Pick the second point'}
  dirty=true
 }else select(hit?.i??-1)
}
can.ondblclick=e=>{const p=pick(e);if(p){focus.copy(p.point);dirty=true}}
can.onwheel=e=>{e.preventDefault();const old=span;span=Math.max(.45,Math.min(600,span*Math.exp(e.deltaY*.001)));const a=pick(e);if(a)focus.lerp(a.point,1-span/old);dirty=true}
document.onkeydown=e=>{
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
 if(tab==='test'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  const cmd=({ArrowLeft:'prev',ArrowRight:'next',Home:'firstFrame',End:'lastFrame',' ':'togglePlay'})[e.key]
  if(cmd&&!(e.key===' '&&e.target.tagName==='BUTTON')){
   e.preventDefault();if(e.key!==' '||!e.repeat)$(cmd).click();return
  }
 }
 let cmd=({i:'iso',a:'all',h:'hide',f:'fit',o:'ortho',m:'measure',v:'drag',e:'edges',g:tab==='test'?'grab':null})[e.key.toLowerCase()]
 if(e.ctrlKey||e.metaKey)cmd=({z:'undo',y:'redo'})[e.key]
 if(cmd){e.preventDefault();$(cmd).click()}
 if(e.key==='Escape'){setMode('');if(lastLine)sc.remove(lastLine);select(-1)}
}
function download(data,name){
 let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([data]));el.download='Dumper F3 '+name;el.click();setTimeout(()=>URL.revokeObjectURL(el.href),60000)
}
$('step').onclick=async()=>{
 pause();if(hidden.size===P.length)return notify('No visible components')
 $('step').disabled=true;$('step').textContent='Preparing…'
 await new Promise(resolve=>setTimeout(resolve,60))
 try{const ids=new Set(P.filter((_,i)=>!hidden.has(i)).map(p=>p.id));download(exportSTEP(DF.forStep(M,poses),poses,ids),'Assembly.step');notify(ids.size+' visible bodies exported')}
 catch(e){notify(e.message)}finally{$('step').disabled=false;$('step').textContent='Export STEP'}
}
$('csv').onclick=()=>{
 pause()
 const rows=[['ID','Label','System','Material','X in','Y in','Z in','Rx rad','Ry rad','Rz rad','Local X in','Local Y in','Local Z in','Source','Revision','Configuration','Geometry','Supplier STEP']]
 P.forEach((p,i)=>{
  if(hidden.has(i))return
  const ref=M.catalog?.[p.catalog]
  rows.push([p.id,p.label,p.group,p.material,...poses[i].pos,...poses[i].angle,p.size[0]*poses[i].scale,...p.size.slice(1),p.source||'BEAN model',ref?.url||'',ref?.config||p.review||'',origin(p),ref?.stepUrl||''])
 })
 download(rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'),'Dumper-F3-parts.csv')
}
// The embedded player and the standalone model share the simulator, pose
// transforms, camera presets and STEP exporter. A URL only selects a run.
const strokes={deploy:['Deployment',.665],return:['Fold and compress',108/105]}
const testLength=()=>clip?.fuel?clip.duration:stopAt
const atEnd=()=>sim.time>=testLength()-1e-9
const clipTime=()=>tab==='test'?sim.time:clip.time
function progress(){
 const physics=tab==='test',slider=$('progress')
 const first=physics?history.first:0,last=physics?Math.max(first,history.last):Math.ceil(clip.duration*hz)
 const index=physics?history.index:Math.min(last,Math.round(clip.time*hz))
 const time=clipTime()
 slider.min=first;slider.max=Math.max(first+1,last);slider.value=index
 slider.disabled=first===last
 slider.setAttribute('aria-valuetext','Frame '+index+' at '+time.toFixed(3)+' seconds')
 $('firstFrame').disabled=$('prev').disabled=index===first
 $('lastFrame').disabled=index>=last
 $('next').disabled=!physics&&index>=last
 $('replay').disabled=last===first
 write($('clipName'),physics?(trialTitle()):clip.title)
 const kind=physics?(index<last?'Review':playing?'Live':'Paused'):clip.moving?'Playing':'Paused'
 write($('frameState'),kind+' · '+index+' / '+last+' f')
 write($('elapsed'),time.toFixed(3)+' s')
}
function jump(frame){
 if(gesture?.b)return
 pause();autoCamera=null
 if(tab==='test'){
  if(!history.frames.length)return
  if(frame>history.last){
   if(atEnd())extendTrial()
   advance(1/hz)
  }else{
   restoreFrame(frame);showTrial(true)
  }
 }else if(clip){
  clip.time=Math.max(0,Math.min(clip.duration,frame/hz));stroke(0);controls()
 }
}
$('progress').onpointerdown=()=>{pause();autoCamera=null}
$('progress').oninput=()=>jump(+$('progress').value)
$('firstFrame').onclick=()=>jump(+$('progress').min)
$('lastFrame').onclick=()=>jump(+$('progress').max)
for(const [id,dir] of [['prev',-1],['next',1]]){
 const el=$(id)
 let timer,held=false
 const step=()=>{if(!el.disabled)jump(+$('progress').value+dir)}
 el.onpointerdown=e=>{
  if(e.button!==0)return
  el.setPointerCapture(e.pointerId);held=false;pause()
  const repeat=()=>{
   if(el.disabled||$('transport').hidden)return
   held=true;step();timer=setTimeout(repeat,65)
  }
  timer=setTimeout(repeat,270)
 }
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>clearTimeout(timer)
 el.onclick=e=>{if(!held||!e?.detail)step();held=false}
}
function endClip(){
 clip=autoCamera=null
 $('transport').hidden=true
}
function prepareCamera(k){
 autoCamera=null
 if(!['pickup','drop'].includes(k)||multi()||follow)return
 // Begin close enough to inspect the handoff, then widen to include the
 // hub. Orbiting, zooming or choosing a different view cancels this move.
 const start={focus:focus.clone(),yaw,pitch,span}
 view('Field')
 autoCamera={start,end:{focus:focus.clone(),yaw,pitch,span},at:k==='pickup'?.46:.16}
 transitionCamera()
}
function transitionCamera(){
 const {start,end,at}=autoCamera
 const t=Math.min(1,Math.max(0,(sim.time-at)/.39)),u=t*t*(3-2*t)
 focus.lerpVectors(start.focus,end.focus,u)
 yaw=start.yaw+(end.yaw-start.yaw)*u
 pitch=start.pitch+(end.pitch-start.pitch)*u
 span=start.span+(end.span-start.span)*u
 $('view').value=t<.5?'Isometric':'Field'
 if(t===1)autoCamera=null
 dirty=true
}
for(const el of [can,$('view'),$('fit'),$('follow')]){
 for(const type of ['pointerdown','wheel','change','click'])el.addEventListener(type,()=>{autoCamera=null})
}
function stroke(dt){
 const c=clip
 c.time=Math.min(c.duration,c.time+dt)
 const t=c.time/c.duration
 {
  // 72:1 unloaded deployment estimate. Return uses the contact trial's
  // 105 degrees per second and the same 24-degree follower dwell.
  q.fold=c.name==='deploy'?54*(1+Math.cos(pi*t)):108*t
  if(t===1)$('pose').value=c.name==='deploy'?'open':'start'
 }
 update();$('title').textContent=c.title
 if(t===1)pause()
}
function runClip(name){
 const fuel=Array.from($('mode').options).some(o=>o.value===name)
 if(!fuel&&!Object.hasOwn(strokes,name))return
 if(fuel){
  const param=(name,def,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(Number(params.get(name))||def)))
  $('fuelCount').value=param('count',name==='pickup'?1:24,1,96)
  $('preload').value=param('preload',name==='full'?param('count',36,36,60):36,36,60)
  $('lanes').value=param('lanes',3,1,4)
  $('approach').value=param('approach',74,40,105)
  for(const key of ['hopperFirst','jog','compress'])if(params.has(key))$(key).checked=params.get(key)!=='0'
  $('mode').value=name
  rpmEdited=false
  $('pitch').value=name==='pass'?10:0
  follow=false;tabs('test')
 }else{
  tabs('inspect')
  $('pose').value=name==='deploy'?'start':name==='load'?'load':'open'
  $('pose').onchange();view('Isometric')
 }
 const [title,duration]=fuel?[$('mode').selectedOptions[0].textContent,(compressionTest()||name==='load')?stopAt:3]:strokes[name]
 clip={name,title,duration,fuel,time:0,moving:!fuel}
 $('clipName').textContent=title;$('transport').hidden=false
 $('clipSpeed').value=$('rate').value
 if(fuel){
  setDeadline(duration);history.edit(trialState())
  prepareCamera(name);$('play').click()
 }
 else stroke(0)
 controls()
}
$('clipSpeed').onchange=()=>{$('rate').value=$('clipSpeed').value}
$('rate').onchange=()=>{$('clipSpeed').value=$('rate').value}
$('togglePlay').onclick=()=>{
 if(tab==='test')$('play').click()
 else if(clip.time>=clip.duration)runClip(clip.name)
 else{clip.moving=!clip.moving;controls()}
}
$('replay').onclick=()=>{
 if(tab==='test'){
  follow=false;jump(history.first);$('play').click()
 }else runClip(clip.name)
}
$('cancelExport').onclick=()=>$('stepDialog').close()
$('confirmExport').onclick=()=>{
 $('stepDialog').close()
 $('pose').value=$('exportPose').value;$('pose').onchange()
 $('step').click()
}
function tick(now){
 let dt=Math.min(.07,(now-stamp)*.001);stamp=now
 if(playing)advance(dt*+$('rate').value,performance.now()+14)
 if(clip?.moving)stroke(dt*+$('rate').value)
 if(clip?.moving)progress()
 if(rolling||cycle){
  if(rolling){q.spin+=dt*.07;delete q.flywheel}
  if(cycle){phase+=dt*1.67;q.fold=54*(1-Math.cos(phase))}
  update()
 }
 if(dirty){
  dirty=false
  const detail=Math.min(cycle||playing||rolling||clip?.moving?1.5:2,Math.max(1.5,devicePixelRatio))
  if(detail!==r.getPixelRatio())r.setPixelRatio(detail)
  cameraUpdate()
  globalThis.BeanFinish.draw(T,r,sc,camera,edge)
 }
 requestAnimationFrame(tick)
}
$('undo').disabled=$('redo').disabled=true
$('pose').value='open'
view('Isometric');select(-1);$('pose').onchange();controls()
if(params.get('export')==='step'){
 $('stepInfo').textContent=P.length.toLocaleString('en-US')+' components · faceted STEP from the displayed CAD model.'
 $('stepDialog').showModal()
}else if(params.has('run'))runClip(params.get('run'))
requestAnimationFrame(tick)
})()
