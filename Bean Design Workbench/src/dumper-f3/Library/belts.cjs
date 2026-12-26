'use strict'
// Onshape's Generic Belt is a 1/8" thick smooth envelope, dimensioned by
// outside diameter. Fit the tooth-free backing to the actual pulley OD.
// Rebase the straight runs onto the shaft datums, preserving both end arcs.
const models=require('./belts.json')
function fitter(M,idx){
 const cache=new Map()
 return function fit(id,tag,dx,dz,r,backing,width,label){
  const p=idx.get(id),b=models[tag],L=Math.hypot(dx,dz)
  if(!p||Math.abs(width-p.size[1])>.11)throw Error('Check '+id)
  const key=[tag,dx,dz,r,backing,width].join(',')
  if(!cache.has(key)){
   const v=[],hi=[-Infinity,-Infinity,-Infinity],lo=hi.map(x=>-x)
   // The catalog surface wraps the inside of the return around the far
   // side of each shaft. Refit the inner skin as a normal offset of
   // the imported running surface, and sew the resulting annulus.
   const ring=b.vertices.filter(([x,y,z])=>x>0&&Math.abs(Math.hypot(y,Math.abs(z)-b.centers/2)-b.radius)<.00001)
     .sort((a,b)=>Math.atan2(a[1],a[2])-Math.atan2(b[1],b[2]))
   const t=[]
   for(const [_,y,z] of ring)for(const [x,outer] of [[-1,0],[-1,1],[1,1],[1,0]]){
    const s=Math.sign(z),u=z-s*b.centers/2,h=Math.hypot(u,y)
    const a=(r+(outer?backing:0))/h,along=s*L/2+u*a,across=y*a
    // Right-handed placement: source X goes to Y, Z goes along the belt.
    const pos=[(dx*along-dz*across)/L,x*width/2,(dz*along+dx*across)/L]
    for(let k=0;k<3;k++){
     lo[k]=Math.min(lo[k],pos[k]);hi[k]=Math.max(hi[k],pos[k]);v.push(+(pos[k]*1000).toFixed(5))
    }
   }
   for(let i=0;i<ring.length;i++)for(let j=0;j<4;j++){
    const a=i*4+j,c=i*4+((j+1)%4),n=ring.length*4
    t.push(a,c,(a+4)%n,c,(c+4)%n,(a+4)%n)
   }
   cache.set(key,{mesh:M.mesh.push([v,t])-1,size:hi.map((x,i)=>+(x-lo[i]).toFixed(6))})
  }
  Object.assign(p,cache.get(key),{label,source:'FRCDesignLib · Generic Belt · fitted backing',material:'Reinforced belt',color:'#232e35'})
 }
}
module.exports=function installBelts(M){
 const idx=new Map(M.parts.map(p=>[p.id,p])),fit=fitter(M,idx)
 for(const side of ['l','r']){
  fit(side+'_primer_belt','PrimerFinal',-2.01,5.132247,.621,.069,9/25.4,'Primer · 5M 76T × 9 mm')
  fit(side+'.pickup.loop','PickupFinal',10.5,-2.95,.747,.070,9/25.4,'Intake · 5M 135T × 9 mm')
 }
 for(const p of M.parts.filter(p=>/^[rl]\.short\d$/.test(p.id)))
  fit(p.id,'PrimerFinal',1.51,.254,.464,.062,.254,'Transfer bank · narrow timing belt')
 // Clear the feed support (outer wall Y=12.400) by shifting this pair
 // and the narrow belt together along their existing spindles.
 for (const id of ['l.short6','l.roller6','l.roller7'])idx.get(id).pos[1]=12.545
 fit('trim.belt','PickupFinal',11.678588,5.464256,.495,.059,.278,'Hood trim · 735 mm timing belt')
 return M
}
module.exports.fitter=fitter
