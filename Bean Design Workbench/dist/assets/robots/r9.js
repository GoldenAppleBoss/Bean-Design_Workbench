;(()=>{
const systems=['','Chassis','Swerve','Electrical','Guards','Elevator','Arm','Gripper','Climber','Intake','Transfer']
const cache=new Map(),templates=new Map()
async function load(url){
 if(!cache.has(url))cache.set(url,(async()=>{
  const res=await fetch(url);if(!res.ok)throw Error('Onyx R14 asset '+res.status)
  const bytes=await res.arrayBuffer()
  const data=await new Response(new Uint8Array(bytes)[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json()
  if(data.items.length!==2402)throw Error('Onyx assembly incomplete')
  return data
 })().catch(e=>{cache.delete(url);throw e}))
 return cache.get(url)
}
function prepare(T,data,lite){
 const batches=new Map(),v=new T.Vector3(),rot=new T.Euler()
 for(const [id,label,k,index,color,p,a,mat,sys] of data.items){
  const [vs,fs]=data.mesh[index],glass=/polycarbonate|shield040/i.test(mat),bumper=sys==='A01'&&['#1052c3','#073d9d'].includes(color.toLowerCase())
  const key=[k,sys,glass,bumper].join('/')
  if(!batches.has(key))batches.set(key,{k,sys,glass,bumper,pts:[],rgb:[],faces:[],records:[]})
  const b=batches.get(key),base=b.pts.length/3,c=new T.Color(bumper?0xffffff:color)
  rot.set(...a,'ZYX')
  const start=b.faces.length*3
  for(let i=0;i<vs.length;i+=3){
   v.fromArray(vs,i).multiplyScalar(.001).applyEuler(rot)
   b.pts.push(v.x+p[0],v.y+p[1],v.z+p[2]);b.rgb.push(c.r,c.g,c.b)
  }
  for(const j of fs)b.faces.push(j+base)
  b.records.push({start,label:id+' · '+label})
 }
 for(const b of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
  g.setIndex(b.faces);g.computeVertexNormals();g.computeBoundingBox()
  b.geometry=g;delete b.pts;delete b.rgb;delete b.faces
 }
 return [...batches.values()]
}
function angles(q,data){
 const h=data.home,v={},belt=q.belt||0,spin=q.spin||0
 const travel=(q.sx-h.sx)*Math.hypot(1,.65)
 v.Mast1=v.Mast2=Math.max(0,travel-18.45)/2;v.Carriage=travel-2*v.Mast1
 v.Arm=h.a-q.a;v.Wrist=q.pitch-h.pitch-v.Arm
 v.Shoulder=-q.deploy*Math.atan2(13.35,-5.85)+(q.shoulder||0);v.Elbow=q.elbow||0
 v.TrayInput=v.Tray=-q.deploy*(Math.PI/2+Math.atan2(9.1,9.77));v.TrayIdler=-v.Tray
 v.IntakeInput=v.IntakeHub=v.Roll2=spin;v.Roll1=spin-v.Shoulder;v.Roll0=v.Roll1-v.Elbow
 for(const [s,sign] of [['Right',-1],['Left',1]]){
  v[s]=sign*(Math.asin(Math.max(-1,Math.min(1,(q.gap-4.26)/6.65)))-Math.asin((h.gap-4.26)/6.65))
  for(let i=1;i<=4;i++)v[s+i]=(q.drop||0)/4
  v[s+'Spin']=v[s+'HTD0']=v[s+'HTD1']=sign*belt/1.06
  v[s+'Aperture']=-v[s];v[s+'Lift']=(q.drop||0)/.425
 }
 for(const [s,n,key,y,sign] of [['Low',2,'hook','lean',-1],['High',3,'reach','tilt',1]]){
  v[s]=q[y];v[s+'PivotDrive']=-q[y]*48/18
  const a=(q[key]-h[key])/n
  for(let j=1;j<=n;j++)v[s+j]=a
  v[s+'Drum']=sign*a*2;v[s+'Pinion']=-3*v[s+'Drum']
 }
 v.Index=belt%.71;v.TransferIn=v.TransferOut=v.Return=belt*Math.PI*25.4/50;v.Feed=-belt/.89;v.FeedGear=-v.Feed
 v.HoistOut=travel*Math.PI*25.4/85;v.HoistIn=-v.HoistOut
 for(const k in data.links)if(k.includes('Pulley'))v[k]=v.HoistOut*(k.startsWith('Frame')?1:.5)
 for(const [k,[src,m]] of Object.entries(data.followers))v[k]=(v[src]||0)*m
 return v
}
function rig(T,data,{color=0x1052c3,lite=false,inspect=false}={}){
 const root=new T.Group(),links={},meshes=[],mats={}
 for(const [k,d] of Object.entries(data.links)){
  const g=links[k]=new T.Group();g.name=k;g.matrixAutoUpdate=false
  ;(links[d.parent]||root).add(g)
 }
 if(!templates.has(data))templates.set(data,prepare(T,data,lite))
 for(const b of templates.get(data)){
  const key=b.bumper?'b':b.glass?'g':'m'
  const mat=mats[key]??=new T.MeshStandardMaterial({vertexColors:true,color:b.bumper?color:0xffffff,roughness:.52,metalness:.23,flatShading:true,side:T.DoubleSide,transparent:b.glass,depthWrite:!b.glass,opacity:b.glass?.38:1})
  const obj=new T.Mesh(inspect?b.geometry.toNonIndexed():b.geometry,mat);obj.name=b.sys+' '+b.k;obj.userData.records=b.records;links[b.k].add(obj);meshes.push([obj,b.sys])
 }
 const axis=new T.Vector3(),center=new T.Vector3(),temp=new T.Vector3()
 root.updatePose=(pose,filter='')=>{
  const q={...data.home,...pose},v=angles(q,data)
  for(const [k,d] of Object.entries(data.links)){
   const g=links[k],a=Number.isFinite(v[k])?v[k]:0
   axis.fromArray(d.axis);center.fromArray(d.center)
   if(d.type==='hinge'){g.matrix.makeRotationAxis(axis,a);g.matrix.setPosition(temp.copy(center).sub(center.applyMatrix4(g.matrix)))}
   if(d.type==='slide')g.matrix.makeTranslation(...axis.multiplyScalar(a).toArray())
   g.matrixWorldNeedsUpdate=true
  }
  for(const [obj,sys] of meshes)obj.visible=!filter||sys===filter
 }
 root.updatePose(data.home);return root
}
globalThis.BeanR9={load,rig,systems}
})()
