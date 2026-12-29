// BioTurret R2. Native STEP axes in mm, +X intake, +Z up; view coordinates in m.
// Match meshes are decimated separately. Never use them to measure the mechanism.
import * as T from 'three'
import {dogStroke} from './bio-barn.mjs'

const turn=Math.PI/180,rad=Math.acos(1-258/218),mm=.001
const rotary=new Set(['drive','lower','driveYaw','lowerDrive'])
const cache=new WeakMap(),prepared=new WeakMap()
const driveAxis=(n,a)=>[[-184+(264+n)*.635*Math.cos(a*turn),(264+n)*.635*Math.sin(a*turn),0],'z',n===20?'shuttleYaw':'turretYaw',-264/n]
const yAxis=(x,z,source,ratio=1)=>[[x,0,z],'y',source,ratio]
const added={
 ShuttlePinion:driveAxis(20,38),ShooterPinion:driveAxis(42,120),
 Wheel:yAxis(-299.2,785.5,'flyAngle',-1),
 LiftLower:yAxis(-91.85585,366,'indexAngle',24/18),LiftUpper:yAxis(-91.85585,480,'indexAngle',24/18),
 Entry:yAxis(-14,360,'indexAngle',24/18),
 FollowerLower:yAxis(-275.4,366,'followerAngle',-1),FollowerUpper:yAxis(-275.4,480,'followerAngle',-1),
 ShuttleInA:yAxis(-275.4,540,'shuttleAngle',-1),ShuttleOutA:yAxis(-275.4,711,'shuttleAngle',-1),
 ShuttleInB:yAxis(-92.6,540,'shuttleAngle'),ShuttleOutB:yAxis(-92.6,711,'shuttleAngle'),
 DeployGear:yAxis(-15,499.59968838518,'deployAngle',3),DeployMotor:yAxis(-15,499.59968838518,'deployAngle',75)
}
function decode(blob,inspect){
 const bytes=blob instanceof Uint8Array?blob:new Uint8Array(blob)
 const bad=()=>{throw Error('Invalid BioTurret R2 '+(inspect?'inspection':'match')+' geometry')}
 if(bytes.byteLength<12)bad()
 const io=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(io.getUint32(0)!==0x42545232)bad()
 const text=io.getUint32(4,true),total=io.getUint32(8,true),base=12+Math.ceil(text/4)*4
 if(base+total!==bytes.byteLength)bad()
 const {motion,items,bank,stage,source}=JSON.parse(new TextDecoder().decode(bytes.subarray(12,12+text)))
 if(stage!==(inspect?'inspection':'match')||items.length!==2371||new Set(items.map(r=>r[0])).size!==2371)bad()
 if(!source['BT-yaw.step'].startsWith('5f96aca92eb17d87')||!source['BT-fixed.step'].startsWith('15fe0505a6ee6977'))bad()
 const axes={...motion.axes,...added,...motion.revised}
 for(const [k,[x,z,f]] of Object.entries(motion.inputAxes))axes['in.'+k]=yAxis(x,z,k==='R'||k==='D'?'indexAngle':'rollerAngle',f)
 const start=base+bytes.byteOffset
 const meshes=bank.map(([off,n,count,width,q])=>{
   const Index=width===2?Uint16Array:Uint32Array
   const faces=off+Math.ceil(n*6/4)*4
   if(!n||count%3||faces+count*width>total||q<1)bad()
   return {n,q,p:new Int16Array(bytes.buffer,start+off,3*n),index:new Index(bytes.buffer,start+faces,count)}
 })
 return {items,axes,meshes,motion,source}
}
function split(model,fixed,team,inspect){
 const groups=new Map(),ids=[]
 let triangles=0,dry=0,total=0,sourced=0
 for(const [id,label,assembly,link,spin,paint,mat,g,review,role,origin,supplier,reference,k,xyz] of model.items){
   if(fixed?rotary.has(link):link==='lock')continue
   const podMatch=label.match(/^(Front|Rear) ([RL]) .*MK5n[AB] (steering fork|wheel and tread)$/)
   const pod=podMatch?2*Number(podMatch[1]==='Front')+Number(podMatch[2]==='L'):-1
   const glass=mat==='PC'||mat==='Polycarbonate'
   const key=inspect?id:[link,spin,pod,+glass].join('/')
   if(!groups.has(key))groups.set(key,{link,spin,pod,glass,parts:[],v:0,t:0})
   const batch=groups.get(key)
   const buf=model.meshes[k]
   if(!buf||spin&&!model.axes[spin])throw Error('Unbound R2 part '+id)
   const color=!inspect&&/Bumper cover|Energy absorber|welt/.test(label)?team:paint
   const record={studyId:id,start:0,label,drawing:'BioTurret-R2-'+id,assembly,link,spin,mat,g,review,origin,supplier,reference}
   batch.parts.push({buf,xyz,color,record})
   batch.v+=buf.n;batch.t+=buf.index.length
   triangles+=buf.index.length/3
   total+=g
   if(role==='dry')dry+=g
   if(origin.startsWith('supplier'))sourced++
   ids.push(id)
 }
 if(ids.length!==(fixed?2245:2325))throw Error('R2 variant is missing installed bodies')
 const meshes=[]
 for(const {link,spin,pod,glass,parts,v,t} of groups.values()){
   const geo=new T.BufferGeometry(),p=new Float32Array(3*v),i=v<65536?new Uint16Array(t):new Uint32Array(t)
   const rgb=new Uint8Array(3*v),col=new T.Color()
   let offset=0,j=0
   for(const {buf,xyz,color}of parts){
     col.set(color)
     const a=buf.p,scale=mm/buf.q,x=mm*xyz[0],y=mm*xyz[1],z=mm*xyz[2]
     const cr=Math.round(col.r*255),cg=Math.round(col.g*255),cb=Math.round(col.b*255)
     for(let k=0,k0=offset*3;k<a.length;k+=3,k0+=3){
       p[k0]=x+scale*a[k];p[k0+1]=y+scale*a[k+1];p[k0+2]=z+scale*a[k+2]
       rgb[k0]=cr;rgb[k0+1]=cg;rgb[k0+2]=cb
     }
     for(let k=0;k<buf.index.length;k++)i[j++]=offset+buf.index[k]
     offset+=buf.n
   }
   geo.setAttribute('position',new T.BufferAttribute(p,3))
   geo.setAttribute('color',new T.BufferAttribute(rgb,3,true))
   geo.setIndex(new T.BufferAttribute(i,1))
   geo.computeVertexNormals()
   meshes.push({link,spin,pod,glass,geo,rec:parts[0].record})
 }
 return {meshes,meta:{version:'R2E',fixed,occurrences:ids.length,count:ids.length,triangles,massKg:total/1000,dryKg:dry/1000,sourced,source:model.source}}
}
export async function bioTurretRobot(b,bin,skin,colors,inspect=false){
 const fixed=b.fixed===true||b.m?.id==='bioturret-fixed'
 const file=inspect?'bioturret-r2':'bioturret-r2-match'
 if(!cache.has(bin))cache.set(bin,new Map())
 const byFile=cache.get(bin)
 if(!byFile.has(file))byFile.set(file,Promise.resolve(bin(file)).then(data=>decode(data,inspect)).catch(err=>{byFile.delete(file);throw err}))
 const data=await byFile.get(file)
 if(!prepared.has(data))prepared.set(data,new Map())
 const team=colors?.[b.team]??0x235cb4
 const key=+fixed+':'+(inspect?'cad':team)
 const byConfig=prepared.get(data)
 if(!byConfig.has(key))byConfig.set(key,split(data,fixed,team,inspect))
 const {meshes,meta}=byConfig.get(key)
 const root=new T.Group(),frames=new Map(),updates=[]
 root.name='BioTurret R2'+(fixed?' · fixed':'')
 root.userData.bioTurret={...meta};root.userData.bio=root.userData.bioTurret
 const solid=skin.clone()
 solid.vertexColors=true;solid.flatShading=false
 const glass=solid.clone()
 glass.transparent=true;glass.opacity=.42;glass.depthWrite=false
 function frame(id,parent,pivot,update){
   if(!frames.has(id)){
     const a=new T.Group(),g=new T.Group()
     a.name=id;a.position.fromArray(pivot).multiplyScalar(mm)
     g.position.copy(a.position).negate();parent.add(a);a.add(g)
     frames.set(id,g);updates.push(o=>update(a,o))
   }
   return frames.get(id)
 }
 const {J,stroke}=data.motion
 const fold=o=>-turn*stroke*(1-T.MathUtils.clamp(o.mouth??0,0,1))
 const leg=o=>rad*(o.leg||0)
 for(const {geo,glass:clear,link,spin,pod,rec} of meshes){
   let parent=root
   const sign=link.endsWith('L')?1:-1
   if(link==='yaw'||link==='driveYaw')parent=frame('Shooter azimuth',root,[-184,0,0],(a,o)=>a.rotation.z=fixed?0:o.turretYaw||0)
   else if(link==='feed'||link==='lowerDrive')parent=frame('Transfer shuttle',root,[-184,0,0],(a,o)=>a.rotation.z=fixed?0:o.shuttleYaw||0)
   else if(link==='input')parent=frame('Slapdown',root,[J[0],0,J[1]],(a,o)=>a.rotation.y=fold(o))
   else if(link.startsWith('Truck'))parent=frame(link,root,[0,0,0],(a,o)=>a.position.set(0,sign*.218*Math.sin(leg(o)),.218*(Math.cos(leg(o))-1)))
   else if(link.startsWith('Link'))parent=frame(link,root,link[4]==='0'?[0,sign*267,240]:[0,sign*294,194],(a,o)=>a.rotation.x=-sign*leg(o))
   else if(/^(Lift|Tread)(Dog|Spring)/.test(link))parent=frame(link,root,[0,0,0],(a,o)=>{
     const tread=link.startsWith('Tread'),spring=link.includes('Spring')
     const s=dogStroke(tread,o.leg||0,o.trackTravel||0)
     a.scale.z=spring?1-s/18:1
     const dz=spring?(tread?.3764734012447073:.304)*(1-a.scale.z):s*mm
     a.position.set(0,tread?sign*.218*Math.sin(leg(o)):0,dz+(tread?.218*(Math.cos(leg(o))-1):0))
   })
   if(pod>=0)parent=frame('Steer '+pod,parent,[pod>=2?288.925:-288.925,pod%2?288.925:-288.925,50.8],(a,o)=>a.rotation.z=o.pods?.[pod]?.angle??0)
   // Three dwell angles correspond to -4, 0 and +4 degree settings.
   if(spin==='Opposed'||spin==='Jack'||spin==='HoodEntry')parent=frame(link+' Hood',parent,data.axes.Hood[0],(a,o)=>a.rotation.y=-(o.hoodTrim||0))
   if(spin){
     const [pivot,axis,driver,mul]=data.axes[spin]
     parent=frame(link+' '+spin,parent,pivot,(a,o)=>{
       let q=driver==='deployAngle'?fold(o):driver==='liftLeg'?leg(o):driver==='track'?-(o.trackTravel||0)/( .150/(2*Math.PI) ):
         driver==='wheel'?o.pods?.[pod]?.roll??o.roll:driver==='index'?o.indexAngle:o[driver]
       // Equal open pulleys keep absolute phase. The reversing gears
       // spin relative to the carrier, which itself indexes around Wheel.
       if(spin==='Jack'||spin==='Opposed'||spin==='HoodEntry')q=(q||0)-(o.hoodTrim||0)
       if(driver==='camAngle' && !Number.isFinite(q)){
         const h=T.MathUtils.clamp((o.hoodTrim||0)/turn,-4,4)
         const u=Math.abs(h)
         q=turn*Math.sign(h)*(u>=4-1e-8?100:u<1e-8?0:6+88*Math.acos(1-u/2)/Math.PI)
       }
       a.rotation[axis]=mul*(q||0)
     })
   }
   const obj=new T.Mesh(geo,clear?glass:solid)
   obj.name=rec.label
   if(inspect)obj.userData.records=[{...rec}]
   parent.add(obj)
 }
 root.tick=o=>{for(const run of updates)run(o)}
 root.tick(b)
 return root
}