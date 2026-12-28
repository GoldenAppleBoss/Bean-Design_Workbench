// Sponsor treatments shared by the interactive rigs and the two cover renderers.
// Units stay in the mount register until the final mesh transform. Artwork
// occupies no mechanical volume and never receives a pick ID or collision hull.
;(()=>{
 const ink='#101318',layoutCache=new WeakMap()
 const weights={Platinum:42,Gold:26,Silver:12,Bronze:9,Supporter:6}
 // Search horizontal/vertical cuts between consecutive marks. Discard every
 // rectangle dominated in both dimensions. This gives wide, narrow and split
 // guards the same area hierarchy without stretching a single logo.
 function pack(marks,[left,base,width,height],side){
  const gap=.75,memo=new Map()
  function cuts(lo,hi){
   const key=lo+':'+hi
   if(memo.has(key))return memo.get(key)
   if(hi===lo+1){
    const mark=marks[lo],area=weights[mark.tier],ratio=Math.abs(mark.w/mark.h)
    return [{mark,w:Math.sqrt(area*ratio),h:Math.sqrt(area/ratio)}]
   }
   const options=[]
   for(let i=lo+1;i<hi;i++)for(const a of cuts(lo,i))for(const b of cuts(i,hi)){
    options.push({a,b,w:a.w+b.w+gap,h:Math.max(a.h,b.h),row:true})
    options.push({a,b,w:Math.max(a.w,b.w),h:a.h+b.h+gap,row:false})
   }
   options.sort((a,b)=>a.w-b.w||a.h-b.h)
   const keep=[]
   for(const v of options)if(!keep.length||v.h<keep[keep.length-1].h)keep.push(v)
   memo.set(key,keep)
   return keep
  }
  const choices=cuts(0,marks.length),scale=v=>Math.min(width/v.w,height/v.h)
  const best=choices.reduce((a,b)=>scale(a)>=scale(b)?a:b)
  const s=scale(best),result=[]
  function place(node,x,y,w,h){
   if(node.mark){
    const a=node.w*s,b=node.h*s,u=x+(w-a)/2
    result.push({...node.mark,x:side<0?left+u:left+width-u,z:base+height-y-(h-b)/2,w:-side*a,h:-b})
    return
   }
   const {a,b,row}=node
   if(row){
    const cut=(w-gap*s)*a.w/(a.w+b.w)
    place(a,x,y,cut,h);place(b,x+cut+gap*s,y,w-cut-gap*s,h)
   }else{
    const cut=(h-gap*s)*a.h/(a.h+b.h)
    place(a,x,y,w,cut);place(b,x,y+cut+gap*s,w,h-cut-gap*s)
   }
  }
  place(best,0,0,width,height)
  return result
 }
 // Separate, registered print fields keep white vinyl off the service ports
 // and fasteners. A row reads left to right from OUTSIDE the robot. Columns
 // read top to bottom. Numbers are indices in the approved Onyx side roster.
 const row=(...items)=>({items,row:true}),col=(...items)=>({items,row:false})
 const plans={
  bio:[
   [row(3,6,col(5,row(7,8)),col(4,11)),1,col(0,9,10),2],
   [row(1,col(row(6,col(4,8)),row(9,10))),col(2,5),col(row(3,7),11),0]
  ],
  summit:[
   [col(0,row(1,col(3,8)),2,5,10),col(4,9),col(6,11),7],
   [col(0,row(col(2,5),7),4,8,9,10,11),1,3,6]
  ],
  legacy:[
   [col(row(col(0,2),col(3,6)),row(5,8)),col(row(1,col(7,9,11)),10),4],
   [col(row(3,col(0,10,11)),row(2,col(5,9))),col(row(1,7),4,8),6]
  ]
 }
 const spaces=p=>[p.art,p.art2,p.art3,p.art4].filter(Boolean)
 function showcase(panel,marks){
  // Reference area in mm². Give very wide names enough cap height while
  // preserving tier order. Fit every zone on a side at the same scale.
  const areas={Platinum:9500,Gold:6400,Silver:3350,Bronze:2670,Supporter:2200}
  const compact=panel.printPlan==='legacy'
  if(compact)Object.assign(areas,{Platinum:8320,Gold:5300,Silver:2970})
  const gap=compact?5.5:6,fields=spaces(panel),side=panel.side
  function measure(group){
   if(typeof group==='number'){
    const mark=marks[group],ratio=Math.abs(mark.w/mark.h)
    let area=areas[mark.tier]
    if(mark.tier==='Supporter')area=Math.max(1510,area*ratio/13.62)
    if(mark.tier==='Bronze')area=Math.max(2450,area*ratio/14.94)
    return {mark,w:Math.sqrt(area*ratio),h:Math.sqrt(area/ratio)}
   }
   const items=group.items.map(measure),{row}=group
   const along=row?'w':'h',across=row?'h':'w'
   return {items,row,[along]:items.reduce((s,c)=>s+c[along],gap*(items.length-1)),
    [across]:Math.max(...items.map(c=>c[across]))}
  }
  const blocks=plans[panel.printPlan][side<0?0:1].map(measure)
  if(blocks.length!==fields.length)throw Error('Print field count changed')
  const scale=Math.min(...blocks.map((b,i)=>Math.min(fields[i][2]/b.w,fields[i][3]/b.h)))
  const result=[]
  function place(b,x,z,w,h){
   if(b.mark){
    const dx=b.w*scale,dz=b.h*scale
    result.push({...b.mark,x:x-side*(w-dx)/2,z:z-(h-dz)/2,w:-side*dx,h:-dz})
    return
   }
   const axis=b.row?'w':'h',gaps=gap*(b.items.length-1)
   const factor=((b.row?w:h)-gaps*scale)/(b[axis]-gaps)
   for(const item of b.items){
    const span=item[axis]*factor
    place(item,x,z,b.row?span:w,b.row?h:span)
    if(b.row)x-=side*(span+gap*scale)
    else z-=span+gap*scale
   }
  }
  fields.forEach(([x,z,w,h],i)=>place(blocks[i],side<0?x:x+w,z+h,w,h))
  return result
 }
 function layout(panel){
  if(layoutCache.has(panel))return layoutCache.get(panel)
  const {side,art}=panel,marks=globalThis.BeanStickers.onyx(side)
  const result=panel.printPlan?showcase(panel,marks):pack(marks,art,side)
  layoutCache.set(panel,result)
  return result
 }
 function graphics(T,marks,y){
  // Use the mask's even/odd nesting, including counters within letters.
  const points=[],indices=[]
  function inside(p,ring){
   let hit=false
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i]
    if((a.y>p.y)!==(b.y>p.y)&&p.x<a.x+(p.y-a.y)*(b.x-a.x)/(b.y-a.y))hit=!hit
   }
   return hit
  }
  for(const {paths,x,z,w,h} of marks){
   const rings=paths.map(path=>path.map(([u,v])=>new T.Vector2(x+w*u,z+h*v)))
   const contours=rings.map(p=>({p,area:Math.abs(T.ShapeUtils.area(p)),depth:0,holes:[]})).sort((a,b)=>b.area-a.area)
   for(let i=0;i<contours.length;i++){
    const c=contours[i]
    for(let j=i-1;j>=0;j--){
     const parent=contours[j]
     if(!inside(c.p[0],parent.p))continue
     c.depth=parent.depth+1
     if(c.depth%2)parent.holes.push(c.p)
     break
    }
   }
   for(const {p,holes,depth} of contours)if(!(depth%2)){
    const start=points.length/3,tri=T.ShapeUtils.triangulateShape(p,holes)
    for(const ring of [p,...holes])for(const a of ring)points.push(a.x,y,a.y)
    for(const [a,b,c] of tri)indices.push(start+a,start+b,start+c)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices)
  return g
 }
 function mark(T,p,unit){
  const y=p.side<0?p.from:p.to
  const geometry=graphics(T,layout(p),y).scale(unit,unit,unit)
  // Earcut returns CCW in XZ (outward on -Y). Wind the opposite
  // panel toward +Y so its lettering never bleeds through the hopper.
  const t=geometry.index.array,u=geometry.attributes.position
  for(let i=0;i<t.length;i+=3){
   const a=t[i],b=t[i+1],c=t[i+2]
   const normalY=(u.getZ(b)-u.getZ(a))*(u.getX(c)-u.getX(a))-(u.getX(b)-u.getX(a))*(u.getZ(c)-u.getZ(a))
   if(p.side*normalY<0){t[i+1]=c;t[i+2]=b}
  }
  const mat=new T.MeshBasicMaterial({color:0xffffff,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false})
  const face=new T.Mesh(geometry,mat)
  face.name='White sponsor graphics'
  face.raycast=()=>{}
  face.userData.decal=true
  return face
 }
 function roundHole(x,z,r){
  return Array.from({length:128},(_,i)=>[x+r*Math.cos(i*Math.PI/64),z+r*Math.sin(i*Math.PI/64)])
 }
 function sheet(T,outline,holes,from,to){
  const path=pts=>pts.map(([x,z])=>new T.Vector2(x,z))
  const shape=new T.Shape(path(outline))
  for(const hole of holes)shape.holes.push(new T.Path(path(Array.isArray(hole[0])?hole:roundHole(...hole))))
  return new T.ExtrudeGeometry(shape,{depth:to-from,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,to,0)
 }
 // Integrate the actual closed add-on meshes in millimetres. Adhesive
 // density, vinyl, weld filler and coating thickness are unspecified.
 function mass(T,g,material){
  const density={Aluminum:2.70,Steel:7.85,Polycarbonate:1.20,'Black polycarbonate':1.20}[material]
  if(!density)return {}
  const v=g.attributes.position,t=g.index?.array
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone(),sum=a.clone()
  let volume=0
  for(let i=0;i<(t?.length||v.count);i+=3){
   a.fromBufferAttribute(v,t?t[i]:i);b.fromBufferAttribute(v,t?t[i+1]:i+1);c.fromBufferAttribute(v,t?t[i+2]:i+2)
   const d=a.dot(n.crossVectors(b,c))
   volume+=d;sum.addScaledVector(a.add(b).add(c),d)
  }
  if(!Number.isFinite(volume)||Math.abs(volume)<1e-6)throw Error('Degenerate sponsor part')
  return {g:Math.abs(volume)*density/6000,centerMM:sum.multiplyScalar(.25/volume).toArray()}
 }
 function install(T,root,p,unit){
  const hand=p.side<0?'R':'L'
  let counter=0
  function place(g,color,label,material){
   const load=mass(T,g,material)
   const obj=new T.Mesh(g.scale(unit,unit,unit),new T.MeshStandardMaterial({color,metalness:color===ink ? .03 : .25,roughness:.56}))
   const id='SP-'+hand+'-'+String(++counter).padStart(2,'0')
   obj.name=label+' · '+hand
   obj.userData.records=[{...load,studyId:id,start:0,assembly:'Sponsor panels',label:obj.name,mat:material,link:p.link||'Chassis',
    source:'BEAN accessories',review:['Removable sponsor panel assembly. Dimensions in the accessory STEP.','','']}]
   obj.userData.accessory=true
   root.add(obj)
   return obj
  }
  const shield=place(sheet(T,p.outline,p.holes||[],p.from,p.to),ink,'Sponsor panel','Black polycarbonate')
  shield.add(mark(T,p,unit))
  // The motion proof uses four walls per post and two fastener primitives.
  // Reconstitute each as one selectable part, matching the accessory STEP.
  for(let i=0;i<p.hardware.length;i++){
   const {c,size,r,len,bore,pad,material,label}=p.hardware[i]
   if(pad){
    place(new T.BoxGeometry(...size).translate(...c),material==='Aluminum'?0xb4bec6:0x252931,label,material)
   }else if(size&&i%13===0){
    // The register alternates vertical and horizontal walls. Opposite
    // verticals determine the tube center, just as in the exported STEP.
    const mate=p.hardware[i+2].c
    const square=w=>[[-w,-w],[w,-w],[w,w],[-w,w]]
    const half=size[2]/2,depth=size[1]/2
    const g=sheet(T,square(half),[square(half-size[0])],-depth,depth)
    place(g.translate((mate[0]+c[0])/2,c[1],c[2]),0xb4bec6,'Hollow mount post','Aluminum')
    i+=3
   }else if(size){
    place(new T.BoxGeometry(...size).translate(...c),0xb4bec6,'Weld strap','Aluminum')
   }else if(bore){
    const g=sheet(T,roundHole(0,0,r),[[0,0,bore]],-len/2,len/2)
    place(g.translate(...c),0x78848e,len<2?'Washer':'Tapped boss',len<2?'Steel':'Aluminum')
   }else{
    const head=p.hardware[++i]
    const profile=[[0,-len],[r,-len],[r,0],[head.r,0],[head.r,head.len],[0,head.len]]
    const g=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),128)
    if(p.side<0)g.rotateX(Math.PI)
    place(g.translate(c[0],c[1]+p.side*len/2,c[2]),0x78848e,'#10-32 button screw','Steel')
   }
  }
  return shield
 }
 function blacken(parts){
  const ids=new Set([...globalThis.BeanDumperPanels.map(p=>p.mountId),'l_flank','r_flank'])
  for(const part of parts)if(ids.has(part.id)){delete part.alpha;part.color=ink}
 }
 globalThis.BeanPanels={spaces,layout,graphics,install,mark,blacken}
})()
