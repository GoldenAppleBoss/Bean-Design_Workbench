// Orthographic drawing from the same STEP triangles, for offline previews.
const fs=require('fs'),zlib=require('zlib'),M=JSON.parse(require('node:zlib').gunzipSync(require('node:fs').readFileSync('model.json.gz'))),{pose}=require('./motion.js'),axes=require('./step.js').axes
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i])
const norm=a=>a.map(v=>v/(Math.hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const W=2700,H=1850,N=W*H
const dz=new Float32Array(N).fill(-999),pixels=Buffer.alloc(N*3,255),grp=new Uint16Array(N),lum=new Float32Array(N)
const yaw=-1.02,el=.53,dir=[Math.cos(yaw)*Math.cos(el),Math.sin(yaw)*Math.cos(el),Math.sin(el)],right=norm(cross([0,0,1],dir)),up=cross(dir,right)
const unit=W/58,proj=p=>{const v=sub(p,[3,0,10.24]);return [dot(v,right)*unit+W/2,H/2-dot(v,up)*unit,dot(v,dir)]}
const c1=norm([.22,-.4,.87]),c2=norm([-.68,.5,.45]),light=norm(c1.map((v,i)=>v+dir[i]))
function draw(a,b,c,col,n,alpha){
 const normal=norm(cross(sub(b,a),sub(c,a))),facing=dot(normal,dir)
 if(facing<.0001)return
 const diffuse=.57+.49*Math.max(0,dot(c1,normal))+.25*Math.max(0,dot(c2,normal)),highlight=40*Math.pow(Math.max(0,dot(normal,light)),14)+17*Math.pow(1-facing,3)
 const clr=col.map(v=>Math.min(255,v*diffuse+highlight+4))
 const [x,y,h]=proj(a),[u,v,l]=proj(b),[r,s,k]=proj(c),den=(v-s)*(x-r)+(r-u)*(y-s)
 if(Math.abs(den)<1e-6)return
 const y1=Math.min(H-1,Math.floor(Math.max(y,v,s))),x1=Math.min(W-1,Math.floor(Math.max(x,u,r))),x0=Math.max(0,Math.ceil(Math.min(x,u,r)))
 for(let j=Math.max(0,Math.ceil(Math.min(y,v,s)));j<=y1;j++)for(let i=x0;i<=x1;i++){
  const A=((v-s)*(i-r)+(r-u)*(j-s))/den,B=((s-y)*(i-r)+(x-r)*(j-s))/den,C=1-A-B
  if(Math.min(A,B,C)<-.00001)continue
  const z=A*h+B*l+C*k,ix=j*W+i
  if(z<=dz[ix])continue
  if(!alpha){dz[ix]=z;grp[ix]=n}
  for(let t=0;t<3;t++)pixels[ix*3+t]=alpha?(1-alpha)*pixels[ix*3+t]+alpha*clr[t]:clr[t]
 }
}
const q=pose(M,{fold:0})
for(let transparent of [false,true])M.parts.forEach((p,i)=>{
 if(!!p.alpha!==transparent)return
 const [a,b,c]=axes(q[i].angle),[v,t]=M.mesh[p.mesh],world=[]
 for(let j=0;j<v.length;j+=3)world.push(q[i].pos.map((x,k)=>x+.001*(v[j]*a[k]+v[j+1]*b[k]+v[j+2]*c[k])))
 const col=p.color.match(/[a-f0-9]{2}/gi).map(s=>parseInt(s,16))
 for(let j=0;j<t.length;j+=3)draw(world[t[j]],world[t[j+1]],world[t[j+2]],col,i+1,p.alpha)
})
const samples=Array.from({length:30},(_,i)=>{
 const angle=i*2.4,r=2+Math.pow(i/30,1.8)*62
 return [Math.round(r*Math.cos(angle))+W*Math.round(r*Math.sin(angle)),r/unit]
})
for(let i=0;i<N;i++){
 let z=dz[i];if(z===-999)continue
 let occ=0
 for(let [offset,r] of samples){let dd=dz[i+offset]-z;if(dd>r*.65&&dd<4)occ+=Math.min(1,(dd-.65*r)/r)}
 const edge=[1,-1,W,-W].some(k=>grp[i+k]!==grp[i])?.86:1
 const val=(1-.017*occ)*edge
 for(let k=0;k<3;k++)pixels[i*3+k]*=val
}
let w=W/2,h=H/2,buf=Buffer.alloc((3*w+1)*h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++)for(let k=0;k<3;k++){
 let ix=(j*2*W+i*2)*3+k
 buf[j*(w*3+1)+1+i*3+k]=(pixels[ix]+pixels[ix+3]+pixels[ix+W*3]+pixels[ix+W*3+3])/4
}
const nb=n=>{let a=Buffer.alloc(4);a.writeUInt32BE(n>>>0);return a}
const chunk=(s,v)=>{const b=Buffer.concat([Buffer.from(s),v]);return Buffer.concat([nb(v.length),b,nb(zlib.crc32(b))])}
const cover=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([nb(w),nb(h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',zlib.deflateSync(buf)),chunk('IEND',Buffer.alloc(0))])
for(const file of ['../covers/reference.png','../../dist/assets/robots/dumper.png'])fs.writeFileSync(file,cover)
