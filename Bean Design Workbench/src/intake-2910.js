// Shared presentation of the two 2910-derived intakes. Positions in the
// mesh buffers are metres. Linkage coordinates are mm at 201 fold samples.
// Each gzip pack contains the poses, indexed Float32 / Uint32 triangle
// buffers and, for Lowline, the corresponding stowed and working mass data.
;(()=>{
'use strict'
const packs=new Map()
async function load(T,url){
 const embed=document.getElementById('intake-data')?.textContent.trim()
 const read=(s,Type)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 const res=embed?new Response(read(embed,Uint8Array)):await fetch(url)
 if(!res.ok)throw Error('Intake geometry unavailable ('+res.status+')')
 const bytes=new Uint8Array(await res.arrayBuffer())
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
async function mount(T,root,bio,url){
 if(!packs.has(url))packs.set(url,load(T,url).catch(e=>{packs.delete(url);throw e}))
 const spec=await packs.get(url)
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
    shape.moveTo(x0,y0);shape.lineTo(x1,y0);shape.lineTo(x1,y1);shape.lineTo(x0,y1);shape.closePath()
    for(const [x,y,d] of holes){
     if(Math.min(x-x0,x1-x,y-y0,y1-y)<d/2)throw Error('Keeper fastener outside stock')
     const bore=new T.Path()
     bore.absarc(x,y,d/2,0,Math.PI*2,true)
     shape.holes.push(bore)
    }
    return shape
  }
  const rail=id==='Q1'||id==='Q64'
  const stock=rail?[profile(-70.104,245,right?-201.676:184.15,right?-184.15:201.676,[-30.48,166.55].map(x=>[x,right?ys[0]:ys[1],5.159375]))]:[
    profile(-68.58,-17,-200.025,200.025,[...ys.map(y=>[-30.48,y,6.35]),[-46.736,0,6.9]]),
    profile(153,175,-200.025,200.025,ys.map(y=>[166.55,y,6.35]))
  ]
  return new T.ExtrudeGeometry(stock,{depth:rail?2.794:3.175,bevelEnabled:false,curveSegments:32}).translate(0,0,rail?413.258:447.802).scale(.001,.001,.001)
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
   const isTower=bio&&(o.userData.records[0].studyId)==='5049'
   const drill=isTower?[[.014,.353],[.014,.380],[.042,.353],[.042,.380]]:web?[[.201,.348],[.216,.362],[.232,.348]]:[]
   const rims=drill.map(([x,z])=>Array.from({length:32},(_,k)=>{
     const a=k*Math.PI/16;return [x+.0026*Math.cos(a),z+.0026*Math.sin(a)]
   }))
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
           const inside=v=>(X-x)*(v.z-z)-(Z-z)*(v.x-x)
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
     const l=isTower?-.2434125:sign*.1484125,h=isTower?-.2465875:sign*.1515875
     verts.push(x,l,z,X,l,Z,X,h,Z,x,l,z,X,h,Z,x,h,z)
   }
   if(!verts.length){old.push(o);return}
   g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals()
  }
  g.translate(offset*.001,0,0)
  const a=o.userData.records[0]
  const item=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,color:0xbfc6ce}))
  item.userData.records=[{...a,label:'Revised · '+a.label}]
  item.name=o.name
  replaced.push(item);old.push(o)
 }
 root.traverse(o=>{
  const a=o.userData.records?.[0]
  if(!a||old.includes(o)||!o.isMesh)return
  const id=String(a.studyId)
  if(bio){
   if(id==='5049'){fixed(o,0,[[]]);return}
   if(id==='5010'||id==='5014'){old.push(o);return}
   if(['5029','5085'].includes(id))fixed(o,0,[[v=>.186-v.z],[v=>v.z-.186,v=>.243-v.x]])
   if(['5036','5096'].includes(id))fixed(o,0,[[v=>.243-v.x]])
   if(+id>=5077&&+id<=5084)fixed(o,-86)
   if(['5009','5013','5011','5015'].includes(id)){
    if(['5009','5013'].includes(id)){
      fixed(o,-45)
      replaced.at(-1).geometry.translate(0,0,.0025)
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
   if(/^H-(cross2|2[LR])/.test(id))fixed(o,-43)
  }
 })
 if(bio){
  const foldX=-15,links=160,pitch=6.35
  const span=(links-30)*pitch,c=(span+Math.sqrt(span**2-8*(30*pitch/(2*Math.PI))**2))/4
  const foldZ=spec.J[1]+Math.sqrt(c*c-(spec.J[0]-foldX)**2),drive=[foldX,foldZ]
  const putFold=(g,name)=>{
   const o=new T.Mesh(g,new T.MeshStandardMaterial({color:/chain/i.test(name)?0x29292a:0xbcc3c7,side:T.DoubleSide}))
   o.name=name;o.userData.fold=true
   o.userData.records=[{start:0,studyId:'fold-'+name,label:name,assembly:'Actuator',link:'fixed',mat:'Deployment drive'}]
   root.add(o);moving.push({o,group:'fixed'})
  }
  for(const o of old){
   const id=+o.userData.records?.[0]?.studyId
   if(id<4199||id>4205||!Number.isFinite(id)||!o.isMesh)continue
   const g=o.geometry.clone().applyMatrix4(local.clone().multiply(o.matrixWorld))
   g.translate(-.329,.2228,-.3335).rotateX(Math.PI).translate(.001*foldX,-.228,.001*foldZ)
   putFold(g,'Fold '+id)
  }

 }
 old.forEach(o=>o.removeFromParent());replaced.forEach(o=>root.add(o))

 const weights=new Map(spec.mass?.added.map(p=>[p.id,p]))
 for(const {geometry,label,group,key,custom} of spec.parts){
  const color=!custom?(/belt|sleeve/.test(label)?0x27292b:0xbcc3c7):
   (bio?/belt|tread|sleeve|offset/i:/belt/i).test(label)?(bio?0x29292a:0x24272c):
   /bearing|axle|collar|head/i.test(label)?0x777f89:0xbcc3c7
  const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:custom?T.DoubleSide:T.FrontSide}))
  const p=weights.get(key)
  o.name=label;o.userData.mount=!!custom
  o.userData.records=[{start:0,studyId:key,label,assembly:custom?'Transfer and drives':'Intake linkage',
   link:group,joint:group==='fixed'?null:'intake',mat:p?.material,g:p?.kg!=null?p.kg*1000:undefined}]
  root.add(o);moving.push({o,group})
 }
 const a=spec.poses[0],angle=([x,z],[u,w])=>Math.atan2(w-z,u-x)
 const set=bio?seedDrive():bubbleDrive()
 set(0)
 return {set,mass:spec.mass}
 function seedDrive(){
  const I=[457.31,92.31],L=[I[0]+69.7*Math.cos(.89),I[1]-69.7*Math.sin(.89)],P=[455,166],H=[600,332],R=[310,365],E=[440,333]
  const spins=[]
  for(const {o} of moving){
   const id=Number(o.name.match(/^2910 +[^ ]+ +([0-9]+)$/)?.[1])
   const data=/^N (tread|tube|offset|journal)/.test(o.name)?[a[0],1]:
     /^(Transfer H$|H (tapped|M4))/.test(o.name)?[H,1]:
     /^(Return idler W$|W (tapped|M4))/.test(o.name)?[[694.21000613,225],23.25/11.75]:
     /^(Knuckle E$|E (tapped|M4))/.test(o.name)?[E,23.25/11.75]:
     /^(Corner C$|C (tapped|M4))/.test(o.name)?[[539,294.5],23.25/11.75]:
     /^(Receiver R$|R (tapped|M4))/.test(o.name)?[R,23.25/11.75*7.35/11.75]:
     /^I sleeve/.test(o.name)||id===178?[I,-1]:
     id===187||id===194?[L,-1]:
     /^Lower P( |$)/.test(o.name)?[P,-16.675/8.725]:
     /^A hex/.test(o.name)?[[450.340988,206.24353],-1]:
     /^J (axial|splined)/.test(o.name)?[spec.J,o.name.endsWith('-1')?-1:22.8/20.8]:
     /^D bushing/.test(o.name)?[[284,336],0]:null
   if(data)spins.push([o,new T.Vector3(.001*data[0][0],0,.001*data[0][1]),data[1]])
  }
  function set(f,headRad=0,indexRad=0){
   for(const [o] of spins){o.quaternion.identity();o.position.set(0,0,0)}
   const k=Math.max(0,Math.min(200,Math.round(200*(1-f)))),b=spec.poses[k]
   for(const {o,group} of moving){
    if(typeof group==='number'){o.position.set(.001*b[group][0],0,.001*b[group][1]);continue}if(group==='fixed')continue
    const pair=({HE:[5,6],RE:[8,6],IP:[2,7]})[group]
    if(pair){
     const [l,r]=pair
     o.rotation.y=angle(a[l],a[r])-angle(b[l],b[r])
     o.position.set(-a[l][0],0,-a[l][1]).applyQuaternion(o.quaternion).add(new T.Vector3(b[l][0],0,b[l][1])).multiplyScalar(.001)
     continue
    }
    const [x,y,u,v]=group==='head'?[a[0],a[1],b[0],b[1]]:group==='input'?[spec.J,a[0],spec.J,b[0]]:[spec.K,a[1],spec.K,b[1]]
    o.rotation.y=angle(x,y)-angle(u,v)
    o.position.set(-x[0],0,-x[1]).applyQuaternion(o.quaternion).add(new T.Vector3(u[0],0,u[1])).multiplyScalar(.001)
   }
   for(const [o,p,rate] of spins){
    const before=p.clone().applyQuaternion(o.quaternion)
    o.rotateY(rate===0?indexRad:headRad*rate)
    o.position.add(before.sub(p.clone().applyQuaternion(o.quaternion)))
   }
  }
  return set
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
