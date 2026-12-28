// Extract the two cage heights, chain and fittings from Playground's welded
// field. Reuse the actual red and blue templates for all six driver stations.
import * as T from 'three'
import {cageLanes,cagePose,deepEye,shallowEye,mounts} from './reef-cage.mjs'
export function splitCages(field){
 const g=field.geometry,{position:{array:p},color:{array:c}}=g.attributes
 const templates=new Map()
 let write=0
 for(let i=0;i<p.length;i+=9){
  const x=p[i],y=p[i+1],z=p[i+2]
  if(Math.abs(x)<.11&&z>.05&&z<1.53){
   const lane=cageLanes.findIndex(cy=>Math.abs(Math.abs(y)-cy)<.11)
   if(lane!==-1){
    const shallow=lane===1,eye=shallow?shallowEye:deepEye
    const cy=Math.sign(y)*cageLanes[lane]
    // The upper shackle (at the truss) remains fixed. All four pipes,
    // both plates and the threaded eye pivot together on the lower link.
    const kind=y>0?0:1,key=kind+(shallow?2:0)
    if(!templates.has(key))templates.set(key,{frame:{v:[],c:[]},chain:{v:[],c:[]}})
    if(lane!==2){
     const piece=z<eye-.032?templates.get(key).frame:templates.get(key).chain
     for(let k=i;k<i+9;k+=3){
      piece.v.push(p[k],p[k+1]-cy,p[k+2]-eye)
      piece.c.push(c[k],c[k+1],c[k+2])
     }
    }
    continue
   }
  }
  if(i!==write){p.copyWithin(write,i,i+9);c.copyWithin(write,i,i+9)}
  write+=9
 }
 g.setDrawRange(0,write/3)
 // Crop the attributes as well, so the camera's static volume builder
 // never sees the source field's original six cage locations.
 g.setAttribute('position',new T.BufferAttribute(p.subarray(0,write),3))
 g.setAttribute('color',new T.BufferAttribute(c.subarray(0,write),3))
 const shapes=new Map()
 for(const [key,parts] of templates){
  const geometries={}
  for(const [id,a] of Object.entries(parts)){
   const geo=geometries[id]=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(a.v,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(a.c,3))
  }
  shapes.set(key,geometries)
 }
 const ring=new T.TorusGeometry(.028,.005,16,48),steel=new T.MeshStandardMaterial({color:0xb3b7b9,metalness:.4,roughness:.63})
 const cells=new Map()
 field.tick=sim=>{
  for(const b of sim.bots){
   const pose=cagePose(b)
   let cell=cells.get(b.i)
   if(!cell){
    const frame=new T.Mesh(undefined,field.material),chain=new T.Mesh(undefined,field.material)
    const eye=new T.Mesh(ring,steel)
    eye.position.z=-.026;frame.add(eye)
    // The camera grid is baked once. A cage and its chain share the
    // inspection focus during a pull, so neither is a static obstruction.
    frame.userData.mobile=chain.userData.mobile=eye.userData.mobile=true
    frame.name='Cage '+(b.i+1);chain.name='Chain '+(b.i+1)
    field.add(frame,chain)
    cells.set(b.i,cell={frame,chain})
   }
   const {frame,chain}=cell,shape=shapes.get(b.team+(b.dock.seat===1?2:0))
   frame.geometry=shape.frame;chain.geometry=shape.chain
   chain.position.set(pose.x,pose.y,pose.z)
   frame.position.copy(chain.position)
   frame.rotation.set(0,pose.s*pose.tilt,pose.yaw,'ZYX')
  }
 }
 return field
}

// Pivoting winches and capture devices for the modeled builds without a
// moving CAD climb assembly. Construct in the same local approach frame
// used to place the bumper and solve the grip.
export function cageRig(root,b,updates,{chassis,shapes}){
 const p=mounts[b.m.id],id=b.m.id
 const wheel=id==='citrus25'||id==='undertow',barb=id==='baja25'||id==='bread25',jack=id==='vortex25',daisy=id==='daisy25'
 const color=b.m.teamModel?.tint||0xc4cbd1,alloy=0xc5cfd1,ink=0x202931,amber=0xe7ab34
 const mount=new T.Group(),arm=new T.Group(),tip=new T.Group(),line=new T.Group()
 mount.rotation.z=p.a;root.add(mount)
 arm.name='Cage shoulder';arm.position.set(p.pivot,p.offset,p.height);mount.add(arm)
 tip.name='Cage hook';tip.position.x=p.length;arm.add(tip)
 const half=daisy?.151:wheel?.077:.038
 const winch=daisy||jack,drumX=p.pivot+.066,drumZ=.206,radius=.020,pin=.72*p.length
 const lineColor=daisy?ink:0x427df4
 mount.add(chassis((put,bar)=>{
  for(const s of [-1,1]){
   const y=p.offset+s*(half+.016)
   bar(.093,y,.144,p.pivot,y,p.height,.018,alloy)
   bar(.308,y,.141,p.pivot,y,p.height,.016,ink)
   put(p.pivot,y,p.height,.046,.013,.046,alloy,0,shapes.roller)
   if(winch){
    bar(.308,y,.141,drumX,y,drumZ,.016,ink)
    put(drumX,y,drumZ,.034,.013,.034,alloy,0,shapes.roller)
   }
  }
  put(p.pivot,p.offset,p.height,.018,2*half+.054,.018,ink,0,shapes.roller)
  if(winch){
   put(drumX,p.offset,drumZ,.013,2*half+.054,.013,alloy,0,shapes.roller)
   return
  }
  put(.102,p.offset,.184,.053,.093,.053,ink,0,shapes.roller)
  put(.102,p.offset+.056,.184,.036,.02,.036,amber,0,shapes.roller)
 }))
 arm.add(chassis((put,bar)=>{
  for(const s of [-1,1]){
   const y=s*half
   put(p.length/2,y,0,p.length,.014,.029,alloy)
   bar(.018,y,winch?.043:-.043,p.length-.034,y,0,.009,color)
   for(let i=1;i<7;i++)put(p.length*i/8,y+.008*s,0,.012,.003,.012,ink,0,shapes.roller)
  }
  put(.018,0,winch?.043:-.043,.017,2*half+.019,.017,ink,0,shapes.roller)
  if(winch)put(pin,0,0,.016,2*half+.019,.016,alloy,0,shapes.roller)
 }))
 let drum
 if(winch){
  drum=chassis(put=>{
   put(0,0,0,.034,.046,.034,ink,0,shapes.roller)
   put(0,0,0,2*radius,daisy?.017:.039,2*radius,lineColor,0,shapes.roller)
   for(const s of [-1,1]){
    put(0,s*.023,0,.052,.004,.052,alloy,0,shapes.roller)
    put(.016,s*.026,0,.017,.002,.005,amber)
   }
  })
  drum.name='Climb winch drum'
  drum.position.set(drumX,p.offset,drumZ);mount.add(drum)
 }
 const cable=chassis(put=>put(0,0,.5,winch?.004:.005,daisy?.017:jack?.005:.004,1,lineColor))
 line.name='Climb winch line'
 line.add(cable);mount.add(line);line.position.set(.102,p.offset,.184)
 const hooks=[],rollers=[]
 for(const s of [-1,1]){
  const latch=new T.Group()
  latch.position.set(wheel?-.021:.014,s*(wheel?.054:.028),0)
  tip.add(latch);hooks.push({latch,s})
  latch.add(chassis((put,bar)=>{
   bar(0,0,0,.041,s*(wheel?-.02:.058),0,.015,daisy?amber:alloy)
   bar(.041,s*(wheel?-.02:.058),0,.028,s*(wheel?-.041:.078),0,.014,ink)
  }))
  if(wheel){
   const r=id==='undertow'?.0508:.041
   const roller=chassis(put=>{
    put(0,0,0,2*r,2*r,.048,id==='citrus25'?0x65ba41:ink,0,shapes.post)
    put(0,0,.025,.035,.035,.007,alloy,0,shapes.post)
    put(r*.67,0,.025,r*.49,.006,.004,amber)
   })
   roller.position.set(-.008,s*(r+.014),0)
   tip.add(roller);rollers.push({roller,s})
  }
 }
 tip.add(chassis((put,bar)=>{
  if(wheel){
   for(const s of [-1,1]){
    put(-.029,0,s*.032,.094,.18,.008,alloy)
    bar(-.008,s*.096,0,.063,s*.142,0,.012,ink)
   }
  }else if(barb||daisy){
   const span=barb?.124:.151
   put(-.036,0,0,.024,2*span,.024,alloy,0,shapes.roller)
   put(.016,0,0,.108,.029,.029,color)
   for(const s of [-1,1]){
    bar(-.036,s*.053,0,.041,s*span,0,.014,ink)
    if(daisy){
     bar(-.036,s*span,0,.026,s*span,.061,.013,amber)
     bar(-.036,s*span,0,.026,s*span,-.061,.013,amber)
    }
   }
  }else if(jack){
   for(const s of [-1,1]){
    put(-.044,s*.104,0,.033,.025,.205,alloy)
    bar(-.042,s*.104,-.089,.033,s*.104,-.058,.028,color)
    bar(-.042,s*.104,.096,.047,s*.104,.072,.022,ink)
   }
   put(-.044,0,0,.035,.227,.035,color)
  }
 }))
 const idle=jack?1.35:daisy?1.51:wheel?1.83:1.68,a=Math.atan2(p.z-p.height,p.reach-p.pivot),v=new T.Vector3(),up=new T.Vector3(0,0,1)
 updates.push(q=>{
  const h=q.hang,u=h?.reach||0,c=h?.close||0
  arm.rotation.y=-(idle+(a-idle)*u+(h?.swing||0))
  tip.rotation.y=(h?.gripPitch||0)-arm.rotation.y
  for(const {latch,s} of hooks)latch.rotation.z=s*(wheel?.99:-1.05)*(1-c)
  for(const {roller,s} of rollers)roller.rotation.z=s*15*c
  if(winch){
   // Leave the winding tangent to the drum and terminate at the moving
   // cross pin. Track both free length and the changing contact arc so
   // the drum also winds correctly when scrubbing the inspector backwards.
   v.set(pin,0,0).applyQuaternion(arm.quaternion).add(arm.position).sub(drum.position)
   const length=Math.sqrt(v.lengthSq()-radius*radius)
   const angle=Math.atan2(v.x,v.z)-Math.atan2(radius,length)
   line.position.set(drumX+radius*Math.cos(angle),p.offset,drumZ-radius*Math.sin(angle))
   line.rotation.y=angle;line.scale.z=length
   drum.rotation.y=angle-length/radius
   return
  }
  v.set(.018,0,-.043).applyQuaternion(arm.quaternion).add(arm.position).sub(line.position)
  line.scale.z=v.length()
  line.quaternion.setFromUnitVectors(up,v.normalize())
 })
}
