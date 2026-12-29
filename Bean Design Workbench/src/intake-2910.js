// Shared presentation of the two 2910-derived intakes. Positions in the
// mesh buffers are metres. BioBean uses one rigid head with its deployed
// datums in mm. Lowline carries a separate table of sampled joint positions.
;(()=>{
'use strict'
const packs=new Map()
async function load(T,url,bytes){
 const read=(s,Type)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 if(bytes==null){
  const embed=globalThis.document?.getElementById('intake-data')?.textContent.trim()
  if(embed)bytes=read(embed,Uint8Array)
  else{
   const res=await fetch(url)
   if(!res.ok)throw Error('Intake geometry unavailable ('+res.status+')')
   bytes=new Uint8Array(await res.arrayBuffer())
  }
 }
 const stream=new Response(bytes).body
 const data=await new Response(bytes[0]===31&&bytes[1]===139?stream.pipeThrough(new DecompressionStream('gzip')):stream).json()
 for(const part of data.parts){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(read(part.v,Float32Array),3))
  g.setIndex(new T.BufferAttribute(read(part.t,Uint32Array),1))
  g.computeVertexNormals()
  part.geometry=g
  delete part.v;delete part.t
 }
 return data
}
function lowlineFinish(name,stock){
 const [color,metalness,roughness]=/Kraken/.test(stock)?[0x283440,.45,.32]:
  /servo estimate/.test(stock)?(/spline/.test(name)?[0x9f885e,.71,.35]:[0x33383d,.14,.53]):
  /bearing/.test(stock)?[0x8795a6,.72,.23]:
  /belt|tread|traction sleeve/i.test(name)?[0x25292c,.01,.89]:
  stock==='polycarbonate'?[0x70bbca,.04,.27]:stock==='polymer'?[0x282f36,.04,.82]:
  stock==='steel'?[0x778799,.52,.37]:[0xc4cbd1,.41,.36]
 return {color,metalness,roughness,side:2}
}
// Offline renders pass the exact .bin bytes. A supplied pack must never
// replace or be shadowed by another revision in the browser URL cache.
async function mount(T,root,bio,url,bytes){
 if(bytes==null&&!packs.has(url))packs.set(url,load(T,url).catch(e=>{packs.delete(url);throw e}))
 const spec=await (bytes==null?packs.get(url):load(T,url,bytes))
 const moving=[],old=[],replaced=[],obsolete=new Set()
 if(!bio)for(const part of root.userData.summit.parts){
  const id=part.id
  if(/^(Shield-apron|apron-seat|[LR]Check-)/.test(id)||(part.pivot&&!id.startsWith('pivot-adapter'))||
   ['i161','i186','pickup','apron','tie','i095','i096','i097','lip','J1','J2','pivot-adapter-L'].includes(id))obsolete.add(id)
 }
 root.traverse(o=>{
  const a=o.userData.records?.[0]
  if(a&&(bio?(a.link==='Lift'||(+a.studyId>=4176&&+a.studyId<=4234)):obsolete.has(a.studyId)))old.push(o)
 })
 root.updateMatrixWorld(true)
 const local=root.matrixWorld.clone().invert()
 // Fixed hopper keeper. Hole locations follow the moved #10-32 fasteners.
 // Sizes are mm in the robot frame, +X forward. CAD and worker are in metres
 // and inches respectively, so the local geometry is explicitly scaled here.
 function drilledKeeper(id){
  const right=id==='Q1',ys=[-192.405,192.405]
  const profile=(x0,x1,y0,y1,holes)=>{
    const shape=new T.Shape()
    shape.moveTo(x0,y0);shape.lineTo(x1,y0)
    if(id==='H-roof' && x1===26)for(const y of [-182,142]){
     shape.lineTo(26,y);shape.lineTo(-14,y)
     shape.absarc(-14,y+3,3,-Math.PI/2,-Math.PI,true)
     shape.lineTo(-17,y+37);shape.absarc(-14,y+37,3,Math.PI,Math.PI/2,true)
     shape.lineTo(26,y+40)
    }
    shape.lineTo(x1,y1);shape.lineTo(x0,y1);shape.closePath()
    for(const [x,y,d] of holes){
     if(Math.min(x-x0,x1-x,y-y0,y1-y)<d/2)throw Error('Keeper fastener outside stock')
     const bore=new T.Path()
     bore.absarc(x,y,d/2,0,Math.PI*2,true)
     shape.holes.push(bore)
    }
    return shape
  }
  const rail=id==='Q1'||id==='Q64'
  const stock=rail?[profile(-70.104,245,right?-201.676:184.15,right?-184.15:201.676,[-30.48,right?143:166.55].map(x=>[x,right?ys[0]:ys[1],5.159375]))]:[
    profile(-68.58,26,-200.025,200.025,[...ys.map(y=>[-30.48,y,6.35]),[-46.736,0,6.9]]),
    profile(153,175,-169,200.025,[[166.55,ys[1],6.35]])
  ]
  return new T.ExtrudeGeometry(stock,{depth:rail?2.794:3.175,bevelEnabled:false,curveSegments:32}).translate(0,0,rail?413.258:447.802).scale(.001,.001,.001)
 }
 // BioBean entry ToF. The existing sightline stays at X214 Z248. The two
 // post centres lie in solid material of 5085 after the forward web trim.
 const sensorPosts=[[236.8,245],[216,276]]
 const entrySensor=(id,g)=>{
   const n=+id
   if(n===5077)return g.translate(0,.0001,0)
   if(n===5078){
     const plate=new T.Shape()
     plate.moveTo(199,230.75);plate.lineTo(241,230.75);plate.quadraticCurveTo(244,230.75,244,233.75)
     plate.lineTo(244,249);plate.quadraticCurveTo(244,252,241,252);plate.lineTo(236,252)
     plate.quadraticCurveTo(233,252,233,255);plate.lineTo(233,280);plate.quadraticCurveTo(233,283,230,283)
     plate.lineTo(199,283);plate.quadraticCurveTo(196,283,196,280);plate.lineTo(196,233.75)
     plate.quadraticCurveTo(196,230.75,199,230.75)
     for(const [x,z,r=4.83] of [...sensorPosts,[201.3,248,1.03],[226.7,248,1.03]]){
       const bore=new T.Path();bore.absarc(x,z,r,0,2*Math.PI,true);plate.holes.push(bore)
     }
     // Flush 82 degree heads tuck under the full belt sweep. Continue the
     // cone through the 0.8 mm countersunk shim behind each 2 mm plate.
     const platePart=new T.ExtrudeGeometry(plate,{depth:2,bevelEnabled:false,curveSegments:24})
     const v=platePart.attributes.position
     for(let k=0;k<v.count;k++)if(v.getZ(k)>1)for(const [x,z] of sensorPosts){
       const u=v.getX(k)-x,w=v.getY(k)-z
       if(Math.abs(Math.hypot(u,w)-4.83)<.001){
         const s=(4.83-2*Math.tan(41*Math.PI/180))/4.83
         v.setXY(k,x+s*u,z+s*w)
       }
     }
     platePart.computeVertexNormals()
     return platePart.rotateX(Math.PI/2).translate(0,171.7215,0).scale(.001,.001,.001)
   }
   const [x,z]=sensorPosts[+(n>=5082)]
   if(n===5081||n===5084){
     const cap=spec.parts.find(p=>p.label==='L J flat 10-32 screw 0').geometry
     cap.computeBoundingBox()
     const b=cap.boundingBox,c=b.getCenter(new T.Vector3())
     return cap.clone().translate(-c.x,-b.min.y,-c.z).rotateX(Math.PI).translate(x*.001,.1717015,z*.001)
   }
   // Through-tapped #10-32 post, minor diameter matching the supplied
   // 3.99 mm root shank. Two 3/8 in screws leave 4.38 mm between tips.
   const profile=(n===5079||n===5082)
     ?[[2.005,151.59],[5,151.59],[5,168.9215],[2.005,168.9215],[2.005,151.59]]
     :[[2.6,168.9215],[5,168.9215],[5,169.7215],[4.83-2*Math.tan(41*Math.PI/180),169.7215],[2.6,169.156],[2.6,168.9215]]
   return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),96).translate(x,0,z).scale(.001,.001,.001)
 }
 const fixed=(o,offset=0,limits=null)=>{
  let g=o.geometry.clone().applyMatrix4(local.clone().multiply(o.matrixWorld))
  const id=o.userData.records[0].studyId
  if(!bio&&['Q1','Q64','H-roof'].includes(id))g=drilledKeeper(id)
  else if(limits){
   const p=g.attributes.position,ix=g.index,verts=[]
   const clip=(poly,plane)=>{
    const result=[]
    for(let j=0;j<poly.length;j++){
     const v=poly[j],u=poly[(j+1)%poly.length],a=plane(v),b=plane(u)
     if(a>=0)result.push(v)
     if(a*b<0)result.push(v.clone().lerp(u,a/(a-b)))
    }
    return result
   }
   const web=bio&&['5029','5085'].includes(String(o.userData.records[0].studyId))
   const drill=web?[[.201,.348],[.216,.362],[.232,.348]]:[]
   if(bio&&String(id)==='5085')drill.push(...sensorPosts.map(([x,z])=>[x*.001,z*.001,true]))
   const rims=drill.map(([x,z,sink])=>Object.assign(Array.from({length:32},(_,k)=>{
     const a=k*Math.PI/16;return [x+.0026*Math.cos(a),z+.0026*Math.sin(a)]
   }),{sink,x,z}))
   const emit=poly=>{for(let j=2;j<poly.length;j++)for(const v of [poly[0],poly[j-1],poly[j]])verts.push(v.x,v.y,v.z)}
   for(let t=0;t<(ix?ix.count:p.count);t+=3){
    const tri=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,ix?ix.getX(t+j):t+j))
    for(const region of limits){
     const poly=region.reduce(clip,tri)
     let fragments=[poly]
     for(const loop of rims){
       const remainder=[]
       for(let face of fragments){
         for(let k=0;k<32&&face.length>=3;k++){
           const [x,z]=loop[k],[X,Z]=loop[(k+1)%32]
           const edge=loop.sink?Math.hypot(X-x,Z-z)*Math.cos(Math.PI/32):0
           const inside=loop.sink?v=>(X-x)*(v.z-z)-(Z-z)*(v.x-x)+edge*Math.max(0,.00223-(v.y-.14841)*Math.tan(41*Math.PI/180)):v=>(X-x)*(v.z-z)-(Z-z)*(v.x-x)
           const cut=clip(face,v=>-inside(v))
           if(cut.length>=3)remainder.push(cut)
           face=clip(face,inside)
         }
       }
       fragments=remainder
     }
     fragments.forEach(emit)
    }
   }
   const sign=String(o.userData.records[0].studyId)==='5029'?-1:1
   for(const loop of rims)for(let i=0;i<32;i++){
     const [x,z]=loop[i],[X,Z]=loop[(i+1)%32]
     const l=sign*.1484125,h=sign*.1515875
     if(loop.sink){
       const low=.14841,mid=low+.00223/Math.tan(41*Math.PI/180)
       const at=(a,o)=>o+(a-o)*(.00483/.0026)
       const a=at(x,loop.x),b=at(z,loop.z),A=at(X,loop.x),B=at(Z,loop.z)
       verts.push(a,low,b,A,low,B,X,mid,Z,a,low,b,X,mid,Z,x,mid,z,x,mid,z,X,mid,Z,X,.15159,Z,x,mid,z,X,.15159,Z,x,.15159,z)
     }else verts.push(x,l,z,X,l,Z,X,h,Z,x,l,z,X,h,Z,x,h,z)
   }
   if(!verts.length){old.push(o);return}
   g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals()
  }
  g.translate(offset*.001,0,0)
  if(bio&&+id>=5077&&+id<=5084)g=entrySensor(id,g)
  const a=o.userData.records[0]
  const item=new T.Mesh(g,new T.MeshStandardMaterial(!bio&&id==='H-roof'?{color:0x81bfce,transparent:true,opacity:.47,depthWrite:false,metalness:.02,roughness:.24,side:T.DoubleSide}:{side:T.DoubleSide,color:0xbfc6ce}))
  item.userData.records=[{...a,label:'Revised · '+a.label}]
  item.name=o.name
  if(!bio&&['Q1','Q64','H-roof'].includes(id)){
   const weight=spec.mass.added.find(p=>p.id===id)
   const label=id==='H-roof'?'R2 rear and front keeper sheets':id==='Q1'?'R2 right keeper rail':'R2 left keeper rail'
   Object.assign(item.userData.records[0],{label,installedIntake:true,mat:weight.material,g:weight.kg*1000,
    review:['Keeper geometry in the deployed R2 intake STEP.','','']})
  }
  if(bio&&+id>=5079&&+id<=5084){
    item.name=[5079,5082].includes(+id)?'Entry post 10-32 tapped':[5080,5083].includes(+id)?'Entry countersunk shim':'Entry 10-32 flat head'
    item.userData.records[0].label=item.name
  }
  replaced.push(item);old.push(o)
 }
 root.traverse(o=>{
  const a=o.userData.records?.[0]
  if(!a||old.includes(o)||!o.isMesh)return
  const id=String(a.studyId)
  if(bio){
   if(id==='5010'||id==='5014'){old.push(o);return}
   if(['5029','5085'].includes(id))fixed(o,0,[[v=>.186-v.z],[v=>v.z-.186,v=>.243-v.x]])
   if(['5036','5096'].includes(id))fixed(o,0,[[v=>.243-v.x]])
   if(+id>=5077&&+id<=5084)fixed(o,-86)
   if(['5009','5013','5011','5015'].includes(id)){
    if(['5009','5013'].includes(id)){
      old.push(o)
    }else{
      old.push(o)
      const y=id==='5011'?-.023:.019
      // New pitch and tread envelope with tangents between unequal drum radii.
      const a=[.0554,.36],b=[.284,.336]
      const phi=Math.atan2(b[1]-a[1],b[0]-a[0]),dist=Math.hypot(b[1]-a[1],b[0]-a[0])
      const path=(ra,rb)=>{
       const angle=Math.acos((ra-rb)/dist)
       const p=[]
       for(const [center,r,base,span] of [[a,ra,phi+angle,2*(Math.PI-angle)],[b,rb,phi-angle,2*angle]])
        for(let i=0;i<=48;i++)p.push(new T.Vector2(center[0]+r*Math.cos(base+i*span/48),center[1]+r*Math.sin(base+i*span/48)))
       return p
      }
      const outline=new T.Shape(path(.0337,.0242))
      outline.holes.push(new T.Path(path(.0281,.0186).reverse()))
      const g=new T.ExtrudeGeometry(outline,{depth:.015,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,y+.0075,0)
      const belt=new T.Mesh(g,new T.MeshStandardMaterial({color:0x29292a,side:T.DoubleSide}))
      belt.userData.records=[{...o.userData.records[0],label:'Receiver belt envelope',studyId:id,beltPath:path(.0309,.0214).map(p=>[p.x*1000,p.y*1000]),center:[0,y,0],size:[.29,.015,.09]}]
      replaced.push(belt)
    }
   }
  }else{
   if(id==='t205'||id==='t261')fixed(o,0,[[v=>.209-v.x],[v=>v.x-.209,v=>v.z-.312]])
   if(/^Q(1|2|64|65)$/.test(id))fixed(o,0,[[v=>.245-v.x]])
   if(/^Q(4|5|6|13|14|16|19|21|67|68|69|75|78)$/.test(id)||id.startsWith('B-'))fixed(o,-75.336)

   if(id==='H-roof'||id==='J3'||id==='H-cross0'){
    if(id==='H-roof'||id==='J3'){
     const x=-.046736,r=.00345
     const cuts=[[v=>x-r-v.x],[v=>v.x-x+r,v=>x+r-v.x,v=>v.y-r],[v=>v.x-x+r,v=>x+r-v.x,v=>-r-v.y],[v=>v.x-x-r]]
     if(id==='H-roof'){cuts[3].push(v=>-.017-v.x);cuts.push([v=>v.x-.153,v=>.175-v.x])}
     fixed(o,0,cuts)
    }else{
     fixed(o,0,[[v=>-.03048-.00265-v.x],[v=>v.x+.03048-.00265],...[[null,-.03065],[-.02535,.02535],[.03065,null]].map(([lo,hi])=>[v=>v.x+.03048+.00265,v=>-.03048+.00265-v.x,v=>v.y-(lo??-1),v=>(hi??1)-v.y])])
    }
   }

   if(/^H-(cross1|1[LR])/.test(id))old.push(o)
   if(id==='H-cross2')old.push(o)
   if(/^H-2[LR]/.test(id))fixed(o,id.startsWith('H-2R')?-66.55:-43)
  }
 })
 // 5085 has an uninterrupted opening at the ToF beam centre. Clamp each
 // tapped 17.33 mm post from the inside using the existing 3/8 in FHCS.
 if(bio){
   const put=(g,label,number)=>{
     const item=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,color:0xbcc3c7}))
     item.name=label
     item.userData.records=[{start:0,studyId:'ToF-'+number,label,assembly:'Entry ToF',link:'fixed'}]
     replaced.push(item)
   }
   const flat=spec.parts.find(p=>p.label==='L J flat 10-32 screw 0').geometry
   flat.computeBoundingBox()
   const b=flat.boundingBox,c=b.getCenter(new T.Vector3())
   sensorPosts.forEach(([x,z],i)=>put(flat.clone().translate(x*.001-c.x,.14843-b.min.y,z*.001-c.z),'Entry post 10-32 flat head '+i,'post'+i))
   // M2.5 x 18 SHCS envelope, trim to 17 mm and tap both plate holes.
   // The existing head pockets in 5077 face the web. Preassemble first.
   for(const x of [201.3,226.7]){
     const screw=new T.LatheGeometry([[0,152.361],[2.25,152.361],[2.25,154.861],[1.02,154.861],[1.02,171.861],[0,171.861]].map(([r,y])=>new T.Vector2(r,y)),48)
     put(screw.translate(x,0,248).scale(.001,.001,.001),'Entry ToF M2.5 x 17 trimmed SHCS envelope '+x,'screw'+x)
   }
 }
 old.forEach(o=>o.removeFromParent());replaced.forEach(o=>root.add(o))

 const weights=new Map(spec.mass?.added.map(p=>[p.id,p]))
 for(const {geometry,label,group,key,custom,spin} of spec.parts){
  const color=!custom?(/belt|sleeve/.test(label)?0x27292b:0xbcc3c7):
   (bio?/belt|tread|sleeve|pitch envelope/i:/belt/i).test(label)?(bio?0x29292a:0x24272c):
   /bearing|axle|collar|head/i.test(label)?0x777f89:0xbcc3c7
  const p=weights.get(key)
  const finish=bio?{color,side:custom?T.DoubleSide:T.FrontSide}:lowlineFinish(label,p?.material)
  const o=new T.Mesh(geometry,new T.MeshStandardMaterial(finish))
  o.name=label;o.userData.mount=!!custom
  o.userData.records=[{start:0,studyId:key,label,installedIntake:true,assembly:custom?'Transfer and drives':'Intake linkage',
   link:group,joint:group==='fixed'?null:'intake',mat:p?.material,g:p?.kg!=null?p.kg*1000:undefined}]
  // Only the native supplier bodies share the catalog reference. The
  // cartridge, carriers, horns and fasteners remain engineered parts.
  if(!bio&&key.startsWith('R2-')){
   const ref=label.includes('WCP-0941')?'X44':label.includes('REV-41-3336')?'gateServo':null
   const v=ref&&globalThis.LowVendor?.spec?.[ref]
   if(v)Object.assign(o.userData.records[0],{
    source:'Supplier CAD',sku:v.sku,sha256:v.sha256,
    review:[ref==='X44'?'Original motor CAD, mounted without scaling.':'Original servo exterior split at the output neck for motion.',v.sku+' · '+v.name,v.source]
   })
  }
  root.add(o);moving.push({o,group,spin})
 }
 const a=spec.poses?.[0],angle=([x,z],[u,w])=>Math.atan2(w-z,u-x)
 const set=bio?seedDrive():bubbleDrive()
 set(0)
 return {set,mass:spec.mass}
 function seedDrive(){
  const axis=([x,z])=>new T.Vector3(.001*x,0,.001*z)
  const hinge=axis(spec.J),temp=new T.Vector3(),before=new T.Vector3()
  const spins=[]
  for(const {o,group,spin} of moving){
   if(group!=='input'&&group!=='fixed')throw Error('Unknown rigid intake body '+o.name)
   if(spin){
    const a=spec.axes[spin]
    spins.push({o,pivot:axis(a),rate:a[2],receiver:spin==='D'||spin==='R'})
   }
  }
  return function set(f,headRad=0,indexRad=0){
   const pitch=-spec.stroke*Math.PI/180*(1-Math.max(0,Math.min(1,f)))
   for(const {o,group} of moving){
    o.rotation.set(0,group==='input'?pitch:0,0)
    o.position.copy(hinge).sub(temp.copy(hinge).applyQuaternion(o.quaternion))
   }
   for(const {o,pivot,rate,receiver} of spins){
    before.copy(pivot).applyQuaternion(o.quaternion)
    o.rotateY(rate*(receiver?indexRad:headRad))
    o.position.add(before.sub(temp.copy(pivot).applyQuaternion(o.quaternion)))
   }
  }
 }
 function bubbleDrive(){
  function set(f,headRadians=0,splitterRadians=0,guidePhi){
   const k=Math.max(0,Math.min(200,Math.round(200*(1-f)))),b=spec.poses[k]
   for(const {o,group} of moving){
    const id=Number(o.name.split('· ')[1])
    const shaft=[168,171,174,178].includes(id)?a[2]:[187,192,194,198].includes(id)?a[1]:[222,226,238,239].includes(id)?a[0]:o.name.startsWith('H ')?a[5]:null
    if(/^Divider (through|traction|broached|upper|axial)/.test(o.name)){
     const axis=new T.Vector3(-.046736,0,0)
     o.rotation.set(0,0,splitterRadians)
     o.position.copy(axis).sub(axis.applyQuaternion(o.quaternion))
    }
    if(group==='fixed')continue
    const pair=({HE:[5,6],RE:[8,6],IP:[2,7]})[group]
    if(pair){
     const [l,r]=pair
     o.rotation.y=angle(a[l],a[r])-angle(b[l],b[r])
     o.position.set(-a[l][0],0,-a[l][1]).applyQuaternion(o.quaternion).add(new T.Vector3(b[l][0],0,b[l][1])).multiplyScalar(.001)
     continue
    }
    const [x,y,u,v]=group==='head'?[a[0],a[1],b[0],b[1]]:(group==='input'||group==='guide')?[spec.J,a[0],spec.J,b[0]]:[spec.K,a[1],spec.K,b[1]]
    o.rotation.set(0,angle(x,y)-angle(u,v),0)
    o.position.set(-x[0],0,-x[1]).applyQuaternion(o.quaternion).add(new T.Vector3(u[0],0,u[1])).multiplyScalar(.001)
    if(group==='guide'){
      const axis=new T.Vector3(.590,0,.152)
      const before=axis.clone().applyQuaternion(o.quaternion)
      o.rotation.y-=guidePhi?.[o.name.startsWith("L ")?1:0]??(56*Math.PI/180*Math.min(1,(1-f)/.62))
      o.position.add(before.sub(axis.applyQuaternion(o.quaternion)))
    }
    if(shaft&&headRadians){
      const center=new T.Vector3(shaft[0]*.001,0,shaft[1]*.001)
      const pos=center.clone().applyQuaternion(o.quaternion)
      o.rotation.y+=(shaft===a[0]||shaft===a[5]?1:-1)*headRadians
      o.position.add(pos.sub(center.applyQuaternion(o.quaternion)))
    }
   }
  }
  return set
 }
}
globalThis.BeanIntake={mount}
})()
