// Rasterize the same articulated mesh used in a live match. Offline only.
// Requires ImageMagick convert for supersampling and WebP encoding.
import {readFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import * as T from 'three'
import {Match,lineup,library} from './engine.mjs'
import {robot} from './models.mjs'
import {f3} from './dumper-f3.mjs'
import {interviews} from './interviews.mjs'
const root=new URL('../../dist/play/',import.meta.url),out=process.env.DEST?new URL('file://'+process.env.DEST+'/'):new URL(process.env.PARK?'parked/':'looks/',root)
mkdirSync(out,{recursive:true})
globalThis.fetch=async url=>new Response(readFileSync(new URL(url,root)))
const w=1584,h=1080
function render(model,id){
 model.updateMatrixWorld(true)
 const eye=new T.Vector3(...(process.env.VIEW||(process.env.PARK?"-.95,-1,.53":id==='citrus25'?'.77,1,.49':id==='ripcurrent'?'1,-.84,.81':".74,-1,.61")).split(",").map(Number)).normalize(),u=new T.Vector3(-eye.y,eye.x,0).normalize(),v=u.clone().cross(eye)
 const proj=new T.Matrix4().makeBasis(u,v,eye).transpose()
 const meshes=[],bounds=new T.Box3()
 model.traverseVisible(n=>{
  if(!n.isMesh||!n.geometry.attributes.position)return
  const g=n.geometry,p=g.attributes.position,c=g.attributes.color
  const xyz=[],mat=proj.clone().multiply(n.matrixWorld)
  for(let j=0;j<p.count;j++){
   const a=new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(mat)
   xyz.push(a);bounds.expandByPoint(a)
  }
  meshes.push({xyz,c,tone:n.material.color?.toArray(),i:g.index?.array,opacity:n.material.opacity})
 })
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 const scale=Math.min(.935*h/size.y,.937*w/size.x)
 const z=new Float32Array(w*h).fill(-Infinity),buf=Buffer.alloc(w*h*3)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=(y*w+x)*3,r=9*y/h+46*Math.exp(-(((x/w-.5)*3.65)**2+((y/h-.821)*10)**2))
  buf[k]=240-r;buf[k+1]=244-r;buf[k+2]=247-r
 }
 const ab=new T.Vector3(),ac=new T.Vector3(),normal=new T.Vector3()
 const light=new T.Vector3(-.4,-.78,.53).normalize()
 for(const {xyz,c,tone,i,opacity} of meshes.sort((a,b)=>b.opacity-a.opacity)){
  for(const a of xyz){a.sub(center).multiplyScalar(scale);a.x+=w*.5;a.y+=h*.5}
  for(let j=0;j<(i?.length??xyz.length);j+=3){
   const ix=i?i[j]:j,a=xyz[ix],b=xyz[i?i[j+1]:j+1],d=xyz[i?i[j+2]:j+2]
   ab.subVectors(b,a);ac.subVectors(d,a);normal.crossVectors(ab,ac)
   if(Math.abs(normal.z)<.001)continue
   const inv=1/normal.z
   normal.normalize()
   if(normal.z<0)normal.negate()
   const lum=.49+.62*Math.max(0,normal.dot(light))+.10*normal.z
   const col=[0,1,2].map(k=>Math.min(255,Math.round(255*Math.pow((c?c.array[ix*c.itemSize+k]:(tone?.[k]??.42))*lum,1/2.2))))
   const x0=Math.ceil(Math.min(a.x,b.x,d.x)),x1=Math.floor(Math.max(a.x,b.x,d.x)),y0=Math.ceil(Math.min(a.y,b.y,d.y)),y1=Math.floor(Math.max(a.y,b.y,d.y))
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const s=((x-a.x)*ac.y-(y-a.y)*ac.x)*inv,t=(ab.x*(y-a.y)-ab.y*(x-a.x))*inv
    if(s<0||t<0||s+t>1)continue
    const depth=a.z+s*ab.z+t*ac.z,index=y*w+x
    if(depth<=z[index])continue
    z[index]=depth
    for(let k=0;k<3;k++)buf[index*3+k]=Math.round(opacity*col[k]+(1-opacity)*buf[index*3+k])
   }
  }
 }
 execFileSync('convert',['-size',w+'x'+h,'-depth','8','rgb:-','-resize',process.env.PARK?'336x229':'456x311','-quality',process.env.PARK?'68':'73','-define','webp:method=6',new URL(id+'.webp',out).pathname],{input:buf})
}
for(const id of Object.keys(process.env.ALL?library:interviews)){
 if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
 const m=library[id],slots=lineup(m.game)
 slots[0].id=id
 const sim=new Match(m.game,slots),b=sim.bots[0],model=await robot(b)
 const parkAngle=b.hopper?.angle
 b.deploy=1;b.elevator=.525
 if(b.hopper){b.hopper.front=.609;b.hopper.angle=.32}
 if(id==='dumper'){b.hopper.front=f3.deploy;b.hopper.angle=0}
 if(id==='citrus26'&&!process.env.PARK)b.hopper.crown=.732
 if(b.turret)b.turretYaw=1.02
 if(b.ma&&!process.env.PARK)b.ma.ground=5*Math.PI/180
 if(process.env.PARK){b.deploy=0;b.elevator=.38;b.turretYaw=0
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
 render(model,id);console.log(id)
 sim.dispose()
}
