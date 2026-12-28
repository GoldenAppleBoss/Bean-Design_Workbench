// Use the installed chain path and a conservative full-arm envelope sweep.
// node travel.cjs <Workbench directory> [onyx-r9.bin]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2])
const T=require(path.join(root,'src/dumper-f3/three.js'))
const d=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(process.argv[3]||path.join(root,'src/crystal/onyx-r9.bin'))))
const src=fs.readFileSync(path.join(root,'src/crystal/r9.js'),'utf8')
const chains=Function(src.slice(src.indexOf('function BeanChains26(){'),src.indexOf('function prepare(T,data,lite)'))+';return BeanChains26()')()
const box=(min,max)=>new T.Box3(new T.Vector3(...min),new T.Vector3(...max))
function bbox(v,m) {
 const q=new T.Box3(),p=new T.Vector3()
 for(let j=0;j<v.length;j+=3)q.expandByPoint(p.fromArray(v,j).multiplyScalar(.001).applyMatrix4(m))
 return q
}
function separation(p,q) {
 const gap=k=>Math.max(0,p.min[k]-q.max[k],q.min[k]-p.max[k])
 return Math.hypot(gap('x'),gap('y'),gap('z'))
}
function parent(k) {
 while(k&&k!=='Frame'&&k!=='Tray')k=d.links[k].parent
 return k==='Tray'
}
const bases=[],arms=[],links=new Map()
for(const [id,,joint,h,,pos,r] of d.items){
 const v=d.mesh[h][0]
 const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(...r,'ZYX')).setPosition(...pos)
 if(id.startsWith('DR-FOOT')){
   bases.push(bbox(v,local))
   assert(Math.abs(bases.at(-1).max.z-6.595)<.00002)
 }
 if(id.startsWith('T0075'))links.set(id,v)
 if(parent(joint)){
   const home=bbox(v,local)
   if(home.max.y>10.2||home.min.y<-10.2)arms.push({id,local,v})
 }
}
assert.equal(links.size,178)
assert.equal(bases.length,2)
const walk=chains.layout(T,d,links)
const center=d.links.Tray.center
const stats={}
const travel=281
// A long diagonal cheek can have a world-aligned bounding box that
// crosses the foot even though the two solids are on opposite sides
// of a slanted plane. Project every vertex against the entire base box.
// Each separating interval is a lower bound on 3D distance.
function projectedGap(v,m,base) {
 const points=[]
 for(let j=0;j<v.length;j+=3)points.push(new T.Vector3().fromArray(v,j).multiplyScalar(.001).applyMatrix4(m))
 const c=base.getCenter(new T.Vector3()),h=base.getSize(new T.Vector3()).multiplyScalar(.5)
 let best=0
 for(let i=0;i<72;i++){
   const a=i*Math.PI/72,x=Math.cos(a),z=Math.sin(a)
   const mid=c.x*x+c.z*z,half=h.x*Math.abs(x)+h.z*Math.abs(z)
   let lo=Infinity,hi=-Infinity
   for(const q of points){const d=q.x*x+q.z*z;lo=Math.min(lo,d);hi=Math.max(hi,d)}
   best=Math.max(best,lo-mid-half,mid-half-hi)
 }
 return best
}
function test(name,id,mesh,i,v,m){
 for(const base of bases){
  let gap=separation(mesh,base)
  if(gap<.1 && v)gap=Math.max(gap,projectedGap(v,m,base))
  if(!stats[name]||stats[name].gap>gap)stats[name]={gap,id,index:i}
 }
}
for(let i=0;i<travel;i++){
 const angle=-2.445*i/(travel-1)
 const mat=new T.Matrix4().makeTranslation(...center).multiply(new T.Matrix4().makeRotationY(angle)).multiply(new T.Matrix4().makeTranslation(...center.map(x=>-x)))
 for(const {id,local,v} of arms){
   const pose=mat.clone().multiply(local)
   test('tray',id,bbox(v,pose),i,v,pose)
 }
 walk({}, {Tray:angle,LowPivotDrive:0,HighPivotDrive:0,Shoulder:0,Elbow:0,TransferOut:0},({id,part},frame)=>test('chain',id,bbox(part,frame),i))
}
console.log(JSON.stringify({travel,links:links.size,arms:arms.length,...stats},null,2))
assert(stats.chain.gap>.30&&stats.tray.gap>.04)
