// All authoring dimensions in inches, angles in radians. Each mesh has a local datum.
const T=require('./three.js'), mesh=[],parts=[],cache=new Map(),ids=new Set(),pi=Math.PI
const round=x=>Math.round(x*1e6)/1e6
const axes={x:[1,2,0],y:[0,2,1],z:[0,1,2]}
const circle=(u,v,r,n=24)=>Array.from({length:n},(_,i)=>[u+r*Math.cos(i*2*pi/n),v+r*Math.sin(i*2*pi/n)])
const rect=(u,v,w,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[u+a*w/2,v+b*h/2])
function add(id,label,group,pos,size,color,points,index,opt={}){
 if(ids.has(id))throw Error('Duplicate '+id)
 ids.add(id)
 let coords=points.map(x=>Math.round(x*1e6)/1e3)
 if(![...coords,...pos,...size].every(Number.isFinite))throw Error(id+' invalid')
 const key=JSON.stringify([coords,index])
 if(!cache.has(key)){cache.set(key,mesh.length);mesh.push([coords,index])}
 const {angle=[0,0,0],n,...other}=opt
 const part={id,label,group,mesh:cache.get(key),pos:pos.map(round),size:size.map(round),angle,color,...other}
 parts.push(part);return part
}
function plate(id,label,g,axis,at,thick,outer,holes,c,opt={}){
 const [a,b,k]=axes[axis],p=[],size=[]
 const lo=[0,1].map(i=>Math.min(...outer.map(v=>v[i]))),hi=[0,1].map(i=>Math.max(...outer.map(v=>v[i])))
 const mid=lo.map((x,i)=>(x+hi[i])/2)
 p[a]=mid[0];p[b]=mid[1];p[k]=at
 size[a]=hi[0]-lo[0];size[b]=hi[1]-lo[1];size[k]=thick
 if(opt.origin){p[a]=opt.origin[0];p[b]=opt.origin[1];opt={...opt};delete opt.origin}
 const loops=[outer,...holes.map(h=>typeof h[0]==='number'?circle(...h):h)].map((loop,i)=>{
  const pts=loop.map(([u,v])=>new T.Vector2(round(u-p[a]),round(v-p[b])))
  if(pts.at(-1).equals(pts[0]))pts.pop()
  if(T.ShapeUtils.isClockWise(pts)!==!!i)pts.reverse()
  return pts
 })
 const face=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),verts=[],ind=[]
 const flat=loops.flat(),l=flat.length
 for(let sign of [-1,1])for(let pt of flat){
  const q=[];q[a]=pt.x;q[b]=pt.y;q[k]=thick*sign/2;verts.push(...q)
 }
 for(let [i,j,h] of face)ind.push(i,h,j,i+l,j+l,h+l)
 let off=0
 for(let loop of loops){
  for(let n=0;n<loop.length;n++){
   let i=off+n,j=off+(n+1)%loop.length;ind.push(i,j,j+l,i,j+l,i+l)
  }
  off+=loop.length
 }
 if(axis==='y')ind.reverse()
 if(face.length!==l+2*holes.length-2)console.warn('Check profile',id,face.length,l+2*holes.length-2)
 return add(id,label,g,p,size,c,verts,ind,opt)
}
function box(id,label,g,[x,y,z],[l,w,h],c,o){return plate(id,label,g,'z',z,h,rect(x,y,l,w),[],c,o)}
function ring(id,label,g,p,od,d,L,axis,c,o={}){
 const [a,b,k]=axes[axis],u=p[a],v=p[b],n=o.n||24
 return plate(id,label,g,axis,p[k],L,circle(u,v,od/2,n),d?[circle(u,v,d/2,n)]:[],c,{...o,origin:[u,v]})
}
function cyl(id,label,g,p,D,L,axis,c,o){return ring(id,label,g,p,D,0,L,axis,c,o)}
function rod(id,label,g,start,end,d,c,o={}){
 const q=new T.Vector3(...end).sub(new T.Vector3(...start)),len=q.length()
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),q.normalize()))
 return cyl(id,label,g,start.map((x,i)=>(x+end[i])/2),d,len,'z',c,{n:10,...o,angle:[e.x,e.y,e.z]})
}
function bolt(id,g,p,axis,sign,opt={}){
 const at=t=>p.map((x,i)=>i===axes[axis][2]?x+sign*t:x)
 cyl(id+'.shank','1/4 in shoulder',g,at(-.225),.244,.45,axis,'#74818b',{n:12,...opt})
 cyl(id+'.head','Socket head',g,at(.115),.375,.23,axis,'#b5c4ce',{n:16,...opt})
 cyl(id+'.socket','Hex socket inset',g,at(.2305),.19,.003,axis,'#263542',{...opt,n:6})
}
module.exports={T,mesh,parts,add,plate,box,ring,cyl,bolt,rod,rect,circle}
