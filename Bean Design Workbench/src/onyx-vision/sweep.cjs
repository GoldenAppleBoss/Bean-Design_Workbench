// Run at Workbench root. Inject one observer into the repository's v27 solver harness.
const fs=require('fs'),T=require(process.cwd()+'/src/dumper-f3/three.js'),vec=a=>new T.Vector3(...a)
const root=process.cwd(),dir=root+'/verification/onyx27'
const src=fs.readFileSync(dir+'/mechanisms.cjs','utf8')
const observer=`
const fn='  function B(e, t) {\\n    let o = t.home, E = {}'
const pos=s.indexOf(fn)
if(pos<0)throw Error('Check v27 inspector source')
configure(onyxData,Function('return ('+s.slice(pos,s.indexOf('\\n  }',pos)+4)+')')())
`
let sample
function configure(d,angles){
 const meshes=d.mesh.map(([v])=>{
   const bb=new T.Box3()
   for(let i=0;i<v.length;i+=3)bb.expandByPoint(new T.Vector3(v[i],v[i+1],v[i+2]).multiplyScalar(.001))
   return bb
 })
 const moving=d.items.filter(p=>p[2]!=='Frame').map(([id,,link,m,,p,r])=>[id,link,meshes[m].clone().applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r,'ZYX')).setPosition(vec(p)))])
 let count=0,issues=new Set()
 sample=pose=>{
   count++
   const a=angles(pose,d),world={Frame:new T.Matrix4()}
   function transform(k){
     if(world[k])return world[k]
     const {parent,type,axis,center}=d.links[k],c=vec(center),n=vec(axis),q=a[k]||0
     if(!['slide','hinge'].includes(type))throw Error(k+' '+type)
     const m=type==='slide'?new T.Matrix4().makeTranslation(...n.multiplyScalar(q).toArray()):new T.Matrix4().makeTranslation(...center).multiply(new T.Matrix4().makeRotationAxis(n,q)).multiply(new T.Matrix4().makeTranslation(...c.negate().toArray()))
     return world[k]=transform(parent).clone().multiply(m)
   }
   for(const [id,k,b] of moving){
     const {min:l,max:h}=b.clone().applyMatrix4(transform(k))
     if(!Number.isFinite(l.x+h.y+l.z))throw Error(id)
     if(h.x<15.39||l.z>15.56||h.z<13.74||l.x>18.05)continue
     for(let sign of [-1,1]){
       const y=sign===1?l.y:-h.y,Y=sign===1?h.y:-l.y
       if(h.x>=16.86&&y<=13.61&&Y>=10.42||y<=13.09&&Y>=12.35&&l.x<17.09)issues.add(id)
     }
   }
 }
 globalThis.checkVision=p=>sample(p)
 process.on('beforeExit',()=>{console.log('Vision pose samples',count,'moving bodies',moving.length,'candidates',[...issues]);if(!count||issues.size)process.exitCode=1})
}
const harness=src.replace('s=s.slice(0,s.indexOf',observer+'\ns=s.slice(0,s.indexOf').replace('f.step(.05)','f.step(.05);checkVision(f.pose)')
Function('require','__dirname','configure',harness)(require,dir,configure)
