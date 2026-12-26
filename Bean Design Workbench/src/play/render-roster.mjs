// Offline rendering only. Install Pillow (WebP support) and set PYTHON if
// necessary. Run node render-roster.mjs to refresh all Playground cards,
// or pass model IDs to update a subset. Each view uses the live Match rig.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import * as T from 'three'
import {Match,lineup,library} from './engine.mjs'
import {robot} from './models.mjs'
import {f3} from './dumper-f3.mjs'
import {referenceStrip} from './comparisons.mjs'
const root=new URL('../../dist/play/',import.meta.url)
globalThis.fetch=async url=>new Response(readFileSync(new URL(url,root)))
const w=1728,h=1080
const encode=`
from PIL import Image,ImageFilter
import sys
w,h=map(int,sys.argv[1:3])
pixels=sys.stdin.buffer.read()
art=Image.frombytes('RGBA',(w,h),pixels[:4*w*h])
if not art.getbbox() or min(art.getbbox()[:2])<10 or art.getbbox()[2]>w-10 or art.getbbox()[3]>h-10:
    raise ValueError('Empty or clipped projection')
mask=Image.frombytes('L',(w,h),pixels[4*w*h:])
floor=Image.new('RGBA',(w,h),(13,26,43,0))
floor.putalpha(mask.filter(ImageFilter.GaussianBlur(h*.012)))
out=Image.alpha_composite(floor,art)
out.resize((w//2,h//2),Image.Resampling.LANCZOS).save(sys.argv[3],quality=90,method=5)
`
// Compare pairs of samples around each fragment. A sloped plane has
// opposing gradients, while a recessed part is occluded on both sides.
const samples=[[3,1],[-1,3],[7,-5],[5,7],[17,5],[5,-17],[29,-22],[22,29]]
 .map(([x,y])=>[x+y*w,Math.hypot(x,y)])
function shade(buf,z){
 for(let y=30;y<h-30;y++)for(let ix=y*w+30;ix<(y+1)*w-30;ix++){
  const d=z[ix]
  if(!Number.isFinite(d))continue
  let occlusion=0
  for(const [offset,r] of samples){
   const a=z[ix-offset]-d,b=z[ix+offset]-d
   const l=Math.abs(a)>r*5?0:a/(r+Math.abs(a))
   const m=Math.abs(b)>r*5?0:b/(r+Math.abs(b))
   occlusion+=Math.max(0,l+m)
  }
  const f=Math.max(.56,1-.075*occlusion)
  for(let k=ix*4;k<ix*4+3;k++)buf[k]=Math.round(buf[k]*f)
 }
}
function render(model,id,park){
 model.updateMatrixWorld(true)
 const rearIntake=id==='op25'||id==='manta'
 const stowed=rearIntake?'.95,-1,.63':'-.95,-1,.63'
 const deployed=rearIntake?'-.82,-1,.67':id==='citrus25'?'.77,1,.59':id==='ripcurrent'?'1,-.84,.81':'.82,-1,.71'
 const view=process.env.VIEW||(park?stowed:deployed)
 const eye=new T.Vector3(...view.split(",").map(Number)).normalize()
 const u=new T.Vector3(-eye.y,eye.x,0).normalize(),v=u.clone().cross(eye)
 const proj=new T.Matrix4().makeBasis(u,v,eye).transpose()
 const meshes=[],bounds=new T.Box3()
 let floor=Infinity
 model.traverseVisible(n=>{
  if(!(n.isMesh||n.isLineSegments)||!n.geometry.attributes.position||!n.material.visible||!n.material.opacity)return
  const g=n.geometry,p=g.attributes.position,c=g.attributes.color
  const xyz=[],mat=proj.clone().multiply(n.matrixWorld)
  for(let j=0;j<p.count;j++){
   const a=new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(mat)
   xyz.push(a);bounds.expandByPoint(a)
   floor=Math.min(floor,a.y*v.z+a.z*eye.z)
  }
  meshes.push({xyz,c,tone:n.material.color?.toArray(),i:g.index?.array,opacity:n.material.opacity,lines:n.isLineSegments})
 })
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 const scale=Math.min(.895*h/size.y,.908*w/size.x)
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid projection '+id)
 const z=new Float32Array(w*h).fill(-Infinity),buf=Buffer.alloc(w*h*5),shadow=buf.subarray(w*h*4)
 const floorY=(floor-center.y*v.z-center.z*eye.z)*scale
 const ab=new T.Vector3(),ac=new T.Vector3(),normal=new T.Vector3()
 const key=new T.Vector3(-.49,-.78,.54).normalize(),rim=new T.Vector3(.78,-.50,-.38).normalize()
 const half=key.clone().add(new T.Vector3(0,0,1)).normalize()
 let shaded=false
 function paint(index,depth,col,opacity){
  if(depth<=z[index])return
  z[index]=depth
  const p=index*4
  if(opacity===1){
   buf[p]=col[0];buf[p+1]=col[1];buf[p+2]=col[2];buf[p+3]=255;return
  }
  const back=(1-opacity)*buf[p+3]/255,alpha=opacity+back
  for(let k=0;k<3;k++)buf[p+k]=Math.round((col[k]*opacity+buf[p+k]*back)/alpha)
  buf[p+3]=Math.round(alpha*255)
 }
 for(const {xyz,c,tone,i,opacity,lines} of meshes.sort((a,b)=>b.opacity-a.opacity)){
  if(!shaded&&opacity<1){shade(buf,z);shaded=true}
  for(const a of xyz){a.sub(center).multiplyScalar(scale);a.x+=w*.5;a.y+=h*.495}
  for(let j=0;j<(i?.length??xyz.length);j+=lines?2:3){
   const ix=i?i[j]:j,a=xyz[ix],b=xyz[i?i[j+1]:j+1]
   if(lines){
    const col=tone.map(k=>Math.round(255*Math.pow(k,1/2.2)))
    const n=Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y)))
    for(let p=0;p<n;p++){
     const t=p/n
     paint(Math.round(a.y+t*(b.y-a.y))*w+Math.round(a.x+t*(b.x-a.x)),a.z+t*(b.z-a.z),col,opacity)
    }
    continue
   }
   const d=xyz[i?i[j+2]:j+2]
   ab.subVectors(b,a);ac.subVectors(d,a);normal.crossVectors(ab,ac)
   if(Math.abs(normal.z)<.001)continue
   const inv=1/normal.z
   normal.normalize()
   if(normal.z<0)normal.negate()
   const lum=.43+.71*Math.max(0,normal.dot(key))+.42*Math.max(0,normal.dot(rim))+.16*normal.z
   const glint=.044*Math.max(0,normal.dot(half))**24
   const col=[0,1,2].map(k=>Math.min(255,Math.round(255*Math.pow((c?c.array[ix*c.itemSize+k]:(tone?.[k]??.42))*lum+glint,1/2.2))))
   const x0=Math.ceil(Math.min(a.x,b.x,d.x)),x1=Math.floor(Math.max(a.x,b.x,d.x)),y0=Math.ceil(Math.min(a.y,b.y,d.y)),y1=Math.floor(Math.max(a.y,b.y,d.y))
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const s=((x-a.x)*ac.y-(y-a.y)*ac.x)*inv,t=(ab.x*(y-a.y)-ab.y*(x-a.x))*inv
    if(s<0||t<0||s+t>1)continue
    const depth=a.z+s*ab.z+t*ac.z
    paint(y*w+x,depth,col,opacity)
    // Project low hardware onto the ground. Contact follows each machine's
    // actual footprint, including the collector when it is deployed.
    const height=(y-h*.495)*v.z+depth*eye.z-floorY
    if(opacity===1&&height<.32*scale){
     const sy=Math.round(y-height*v.z)
     if(sy>=h-12)continue
     const k=sy*w+x
     shadow[k]=Math.max(shadow[k],Math.min(90,98-290*height/scale)*Math.min(1,(h-12-sy)/32))
    }
   }
  }
 }
 if(!shaded)shade(buf,z)
 const out=process.env.DEST?pathToFileURL(process.env.DEST+'/'):new URL(park?'parked/':'looks/',root)
 mkdirSync(out,{recursive:true})
 execFileSync(process.env.PYTHON||'python',['-c',encode,w,h,fileURLToPath(new URL(id+'.webp',out))],{input:buf})
}
async function snapshot(id,m,park){
 const slots=lineup(m.game)
 slots[0].id=id
 const sim=new Match(m.game,slots),b=sim.bots[0],model=await robot(b)
 const parkAngle=b.hopper?.angle
 b.deploy=1;b.elevator=.525
 if(b.hopper){b.hopper.front=.609;b.hopper.angle=.32}
 if(id==='dumper'){b.hopper.front=f3.deploy;b.hopper.angle=0}
 if(id==='citrus26'&&!park)b.hopper.crown=.732
 if(b.turret)b.turretYaw=1.02
 if(b.ma&&!park)b.ma.ground=5*Math.PI/180
 if(park){b.deploy=0;b.elevator=.38;b.turretYaw=0
  if(b.hopper){b.hopper.front=id==='dumper'?f3.stow:.332;b.hopper.angle=parkAngle}}
 if(process.env.BARGE){
  b.load=1;b.type=b.mode='algae';b.goal={net:true};b.deploy=0;b.elevator=1.7;b.bargeLift=1;b.wristAngle=-.91
  if(b.ma){b.ma.travel=1.584;b.ma.wrist=0}
 }
 if(process.env.FULL&&b.hopper){
  const {loadCargo}=await import('./mechanisms.mjs'),{cadPaths}=await import('./paths.mjs')
  const group=new T.Group(),sphere=new T.SphereGeometry(.075,20,14)
  sphere.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:sphere.attributes.position.count},()=>[.99,.79,.027]).flat(),3))
  b.intaking=true;b.hopper.angle=0;b.hopper.front=id==='dumper'?f3.deploy:.643636;b.load=0;b.cargo=[]
  for(let i=0;i<Number(process.env.FULL)&&i<b.m.cap;i++){
   loadCargo(b,true);b.load++
   const [x,y,z]=id==='dumper'?cadPaths.fuel[i]:[-.111+.152*(Math.floor(i/4)%5),(i%4-1.5)*.151,.276+.151*Math.floor(i/20)]
   Object.assign(b.cargo.at(-1).ball,{x,y,z})
  }
  const {moveSystems}=await import('./flow.mjs')
  for(let i=0;i<90;i++)moveSystems(b,sim)
  for(const {ball:{x,y,z}} of b.cargo){
   const piece=new T.Mesh(sphere)
   piece.position.set(x,y,z);group.add(piece)
  }
  model.add(group)
 }
 model.tick(b)
 if(process.env.BARGE){
  const {grip}=await import('./teams.mjs'),{mantaPiece}=await import('./advantage.mjs')
  const piece=new T.Mesh(new T.SphereGeometry(.206375,24,16))
  piece.position.set(...(b.ma?mantaPiece(b):grip(b)).slice(0,3))
  piece.geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:piece.geometry.attributes.position.count},()=>[.02,.68,.55]).flat(),3))
  model.add(piece)
 }
 render(model,id,park);console.log(id,park?'stowed':'deployed')
 sim.dispose()
}
const ids=process.argv.slice(2)
for(const id of ids)if(!Object.hasOwn(library,id))throw Error('Unknown model '+id)
for(const [id,m] of Object.entries(library)){
 if(ids.length?!ids.includes(id):!process.env.ALL&&m.group==='BEAN studies')continue
 const paired=referenceStrip(id)&&!process.env.DEST&&!process.env.FULL&&!process.env.BARGE
 if(!process.env.PARK)await snapshot(id,m,false)
 if(process.env.PARK||paired)await snapshot(id,m,true)
}
// One digest per pose keeps unchanged views cached on partial rerenders.
if(!process.env.DEST){
 const versions={}
 for(const [id,m] of Object.entries(library)){
  if(m.group==='BEAN studies')continue
  for(const pose of referenceStrip(id)?['looks','parked']:['looks']){
   const key=pose+'/'+id,bytes=readFileSync(new URL(key+'.webp',root))
   versions[key]=createHash('sha256').update(bytes).digest('hex').slice(0,12)
  }
 }
 writeFileSync(new URL('./roster-rev.json',import.meta.url),JSON.stringify(versions,null,2)+'\n')
}
