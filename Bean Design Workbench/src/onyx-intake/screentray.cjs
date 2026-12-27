// Run from Workbench root. Sample the installed inspector's link transforms.
const fs=require('fs'),T=require(process.cwd()+'/src/dumper-f3/three.js'),vec=a=>new T.Vector3(...a)
const dir=process.cwd()+'/verification/onyx27'
const src=fs.readFileSync(dir+'/mechanisms.cjs','utf8')
const observer=`
const fn='  function B(e, t) {\\n    let o = t.home, E = {}'
const pos=s.indexOf(fn)
if(pos<0)throw Error('Check v27 inspector source')
configure(onyxData,Function('return ('+s.slice(pos,s.indexOf('\\n  }',pos)+4)+')')())
`
function configure(d,angles){
 const boxes=[],issues=new Set()
 const add=(name,a,b,y,Y,z,Z)=>boxes.push([name,new T.Box3(vec([-b,y,z]),vec([-a,Y,Z])).expandByScalar(-.002)])
 add('center',.915,16.3383,-3.49,3.49,-.125,0)
 for(const s of [-1,1]){
  function zone(name,a,b,y,Y,z,Z){add(name,a,b,s<0?-Y:y,s<0?-y:Y,z,Z)}
  zone('side',1.59,16.3383,4.25,9.57,-.125,0)
  zone('bridge',13.045,16.3383,3.49,4.25,-.125,0)
  zone('inlet',.915,1.59,4.25,6.465,-.125,0)
  zone('inlet',.915,1.59,7.215,9.57,-.125,0)
  zone('rail',.3301,16.0281,9.6,9.76,-.406,0)
  zone('rail',16.0281,16.69,9.6,9.76,-.33,0)
 }
 for(const x of [2.55,7.50,11.55])for(const [y,Y] of [[-9.6,-4.355],[-3.385,3.385],[4.355,9.6]])add('tie',x-.205,x+.205,y,Y,-.375,-.125)
 add('toe',16.3383,17.3383,-9.6,9.6,-.04,0)
 add('backer',15.52,16.69,-9.6,9.6,-.33,-.125)
 add('step',16.3383,16.69,-9.6,9.6,-.125,-.04)
 const check=d.items.filter(p=>!/^TR-|^V20-(TOE|LAND|SKID|EDGE)/.test(p[0])).map(([id,,k,m,,p,r])=>{
   const [v,t]=d.mesh[m],b=new T.Box3(),local=new T.Matrix4().makeRotationFromEuler(new T.Euler(...r,'ZYX')).setPosition(vec(p))
   for(let i=0;i<v.length;i+=3)b.expandByPoint(new T.Vector3().fromArray(v,i).multiplyScalar(.001))
   return {id,k,t,v,b,local}
 })
 const origin=vec(d.links.Tray.center)
 let count=0,min=Infinity
 globalThis.measureTray=pose=>{
   count++
   const a=angles(pose,d),world={Frame:new T.Matrix4()}
   function transform(k){
     if(world[k])return world[k]
     const {parent,type,axis,center}=d.links[k],c=vec(center),n=vec(axis),q=a[k]||0
     const m=type==='slide'?new T.Matrix4().makeTranslation(...n.multiplyScalar(q).toArray()):new T.Matrix4().makeTranslation(...center).multiply(new T.Matrix4().makeRotationAxis(n,q)).multiply(new T.Matrix4().makeTranslation(...c.negate().toArray()))
     return world[k]=transform(parent).clone().multiply(m)
   }
   const tray=transform('Tray').clone().multiply(new T.Matrix4().makeRotationY(Math.PI/2-.08).setPosition(origin))
   for(const [,b] of boxes)min=Math.min(min,b.clone().applyMatrix4(tray).min.z)
   const inv=tray.invert()
   for(const {id,k,v,t,b,local} of check){
     if(k==='Tray'&&count>1)continue
     const m=inv.clone().multiply(transform(k)).multiply(local),bounds=b.clone().applyMatrix4(m)
     if(bounds.min.z>0||bounds.max.z<-.406||bounds.min.x>-.33||bounds.max.x<-17.34)continue
     const cand=boxes.filter(([,q])=>q.intersectsBox(bounds))
     if(!cand.length)continue
     const pts=[]
     for(let i=0;i<v.length;i+=3)pts.push(new T.Vector3().fromArray(v,i).multiplyScalar(.001).applyMatrix4(m))
     for(const [name,q] of cand)for(let i=0;i<t.length;i+=3)if(q.intersectsTriangle(new T.Triangle(pts[t[i]],pts[t[i+1]],pts[t[i+2]]))){issues.add(name+' '+id);break}
   }
 }
 process.on('beforeExit',()=>{console.log({count,min,issues:[...issues]});if(!count||issues.size)process.exitCode=1})
}
const harness=src.replace('s=s.slice(0,s.indexOf',observer+'\ns=s.slice(0,s.indexOf').replace('f.step(.05)','f.step(.05);measureTray(f.pose)')
Function('require','__dirname','configure',harness)(require,dir,configure)
