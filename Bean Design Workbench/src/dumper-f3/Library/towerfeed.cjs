'use strict'
// Inboard, two-end drive for the tower entrance. All coordinates in inches.
const parts=require('./towerfeed.json')
const {fitter}=require('./belts.cjs')
const assert=require('node:assert/strict')
module.exports=function installTowerFeed(M){
 const idx=new Map(M.parts.map(p=>[p.id,p]))
 const {x,z,bolts,guard,guardPos,guardSize}=parts
 const dz=z-4.48,dx=x+4.65
 const fit=fitter(M,idx)
 assert(Math.abs(Math.hypot(dx,dz)*25.4-112.5)<1e-6)
 assert(idx.has('feed_idler')&&idx.has('primer_hex'),'Expected the original primer and idler stack')
 // Keep seats, retention, wheels, spacer stacks and driven pulleys concentric.
 for(const p of M.parts)if(p.group==='Primer'&&Math.abs(p.pos[0]+6.66)<1e-5&&Math.abs(p.pos[2]-9.612247)<1e-5){
  p.pos=[x,p.pos[1],z]
 }
 assert.equal(idx.get('primer_hex').pos[0],x)
 assert.equal(M.parts.filter(p=>p.id==='primer'||/^flex_-?[0-9]+$/.test(p.id)).length,13)
 M.parts=M.parts.filter(p=>!/^feed_idler(?:[.]|$)/.test(p.id))
 for(const [side,sign] of [['l',1],['r',-1]]){
  const key=side+'_feed_support',plate=idx.get(key)
  // New 3/16 plate blanks, 1.125 bearing seat and two #10-32 threaded holes.
  plate.mesh=M.mesh.push(parts[key])-1
  plate.label='Tower feed plate · 6061-T6 · 1.125 in bearing seat'
  splitRace(M,idx.get(side+'_primer_bearing'))
  const loop=side+'_primer_belt'
  fit(loop,'PrimerFinal',dx,dz,.621,.069,9/25.4,'Tower primer · 5M 65T × 9 mm')
  const belt=idx.get(loop)
  belt.pos=[x-dx/2,belt.pos[1],z-dz/2]
  assert.equal(idx.get(side+'_primer_bearing').pos[0],x)
  assert.equal(idx.get(side+'_primer_20T').pos[0],x)
  // Reuse the exact mirrored supplier meshes. Low-profile heads face the
  // inside of the bent web and their shanks thread into the support plates.
  const screw=idx.get('feed_idler.'+(-sign)+'.screw')
  for(const [i,[u,w]] of bolts.entries()){
   M.parts.push({...screw,id:side+'.towerGuard.bolt'+i,group:'Primer',spin:'',pos:[u,sign*12.32375,w]})
  }
 }
 M.parts.push({id:'towerGuard',label:'Primer closeout · 1/16 in 6061-T6 · R0.25 bends',
  group:'Primer',mesh:M.mesh.push(guard)-1,pos:guardPos.slice(),size:guardSize.slice(),angle:[0,0,0],
  color:idx.get('l_track_1_mid').color,motion:'',spin:'',material:'Aluminum',
  source:'WCP hardware · WCP-1313',sourcing:'Machined stock'})
 return M
}

function splitRace(M,race){
 // This supplier STEP represents both races by one solid. Separate it at
 // the existing shield seam so the 1/2 in AF bore turns with the hex shaft.
 // Vertex coordinates here are thousandths of an inch.
 const [v,t]=M.mesh[race.mesh]
 function member(inner){
  const a=[],f=[],map=new Map(),lo=[],hi=[]
  function vertex(i){
   if(!map.has(i)){
    const j=a.length/3
    const x=v[3*i],y=v[3*i+1],z=v[3*i+2],r=Math.hypot(x,z)
    // One 70-sided facet sag plus 0.000067 in for the dynamic seam.
    // Bore size and bearing OD stay as supplied.
    const seam=Math.abs(r-380)<.001
    const k=inner&&seam?379.55/380:1
    a.push(x*k,y,z*k)
    if(seam&&Math.abs(Math.abs(y)-141.25)<.001)(y<0?lo:hi).push(j)
    map.set(i,j)
   }
   return map.get(i)
  }
  for(let i=0;i<t.length;i+=3){
   const tri=t.slice(i,i+3)
   if(inner===tri.every(j=>Math.hypot(v[3*j],v[3*j+2])<380.001))f.push(...tri.map(vertex))
  }
  const theta=j=>(Math.atan2(a[3*j+2],a[3*j])+.01+2*Math.PI)%(2*Math.PI)
  for(const ring of [lo,hi]){assert.equal(ring.length,70);ring.sort((i,j)=>theta(i)-theta(j))}
  for(let i=0;i<lo.length;i++){
   const n=(i+1)%lo.length
   const face=[lo[i],hi[i],hi[n],lo[i],hi[n],lo[n]]
   f.push(...(inner?face:face.reverse()))
  }
  return M.mesh.push([a,f])-1
 }
 const outer=member(false),inner=member(true)
 M.parts.push({...race,id:race.id+'.inner',label:'WCP-0783 inner race · included in bearing',spin:'primer',
   pos:race.pos.slice(),size:[.7591,.3125,.7591],mesh:inner})
 race.label='WCP-0783 fixed race and shields · 1/2 in hex bearing'
 race.mesh=outer
}
