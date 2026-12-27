const fs=require('node:fs'),assert=require('node:assert/strict')
function load(file,start){
 const s=fs.readFileSync(file,'utf8')
 const code=s.slice(s.indexOf('function '+start+'('),s.indexOf('function install20('))
 return Function(code+';return {railTree,railOverlap}')()
}
const A=load('rev.js','railTree'),B=load('proto.js','refitRail28')
const T={Vector3:class {
 constructor(x,y,z){this.x=x;this.y=y;this.z=z}
 applyMatrix4(m){
  const {x,y,z}=this,e=m.elements,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15])
  this.x=(e[0]*x+e[4]*y+e[8]*z+e[12])*w
  this.y=(e[1]*x+e[5]*y+e[9]*z+e[13])*w
  this.z=(e[2]*x+e[6]*y+e[10]*z+e[14])*w
  return this
 }
}}
const axis=[.65/Math.hypot(1,.65),0,1/Math.hypot(1,.65)]
const d={mesh:JSON.parse(fs.readFileSync('samples.json')),links:{Carriage:{axis}}}
function matrix(r,y=.1){
 const c=Math.cos(r),s=Math.sin(r)
 return {elements:[c,0,-s,0,0,1,0,0,s,0,c,0,.32*r,y,.017+r,1]}
}
let original=0,refitted=0,n=0,checks=0,overlap=0,calls=0
function validate(t){
 if(t.n===1){n++;return}
 validate(t.l);validate(t.r)
 for(let j=0;j<3;j++){
   assert.equal(t.lo[j],Math.min(t.l.lo[j],t.r.lo[j]))
   assert.equal(t.hi[j],Math.max(t.l.hi[j],t.r.hi[j]))
 }
}
for(const k of Object.keys(d.mesh)){
 let moving=B.railTree(T,d,k,matrix(0),null)
 const target=A.railTree(T,d,k,matrix(0))
 for(const r of [0,.001,.054,.124,.594,-.2,0]){
  const m=matrix(r)
  const t=performance.now()
  const old=A.railTree(T,d,k,m)
  const t1=performance.now(),last=moving
  moving=B.railTree(T,d,k,m,moving)
  const t2=performance.now()
  calls++;original+=t1-t;refitted+=t2-t1
  assert.notEqual(moving,last)
  assert.deepEqual(moving.lo,old.lo)
  assert.deepEqual(moving.hi,old.hi)
  validate(moving)
  // Every triangle vertex in the old tree must be present at the same
  // point in the updated tree. Check the repeated transforms too.
  const expected=B.railTree(T,d,k,m,null)
  assert.deepEqual(moving.points28,expected.points28)
  for(const rel of [-53,-1.2,-.005,0,.053,.2,1.2,53]){
   const want=A.railOverlap(old,target,rel)
   assert.equal(B.railOverlap(moving,target,rel),want)
   checks++;if(want)overlap++
  }
 }
}
console.log({transforms:calls,triangleCount:n,checks,overlap,original,refitted})
