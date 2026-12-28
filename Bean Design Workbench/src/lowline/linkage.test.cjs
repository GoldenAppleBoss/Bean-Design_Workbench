// Installed section checks in millimetres. These supplement the assembly
// sweep, exported BREP validity checks and the separate physical tests.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const model=JSON.parse(fs.readFileSync(process.argv[2]||path.join(__dirname,'../../dist/assets/lowline/summit-h.json')))
const U=25.4,tol=1e-4
const face=(a,i,s)=>a.center[i]+s*a.size[i]/2
const overlap=(a,b,i=1)=>Math.min(face(a,i,1),face(b,i,1))-Math.max(face(a,i,-1),face(b,i,-1))
const meet=(u,v,id)=>assert(Math.abs(u-v)<tol,id+' contact gap '+Math.abs(u-v)+' mm')
function hole(a,b,diameter=b.size[0],maxClear=.06){
 const phi=a.angles[1]*Math.PI/180,c=Math.cos(phi),s=Math.sin(phi)
 const x=b.center[0]-a.center[0],z=b.center[2]-a.center[2]
 const d=a.holesY.find(([u,v])=>Math.hypot(x-U*(c*u+s*v),z-U*(c*v-s*u))<tol)
 assert(d,a.id+' missing aligned hole for '+b.id)
 const gap=d[2]*U-diameter
 assert(gap>=-tol&&gap<=maxClear,a.id+' to '+b.id+' excessive interference or clearance '+gap)
 return gap
}
function check(parts){
 const byId=new Map(parts.map(b=>[b.id,b]))
 const get=id=>{assert(byId.has(id),'missing '+id);return byId.get(id)}
 const stats=[]
 for(const side of [-1,1]){
  const L=side>0,S=L?'L':'R',joint=id=>get('Hinge-'+S+'-'+id)
  const base=get(L?'i188':'i163'),beam=get(L?'s183':'s158'),arm=joint('root')
  const guide=get('pivot-guide-'+S),thrust=joint('thrust'),rib=joint('return')
  meet(base.size[1],6.35,base.id)
  meet(arm.size[1],6,arm.id)
  meet(face(rib,2,-1),face(beam,2,1),rib.id)
  meet(face(rib,1,side),face(base,1,-side),base.id)
  assert(overlap(beam,rib)>(L?.36:.5)*U&&overlap(beam,rib,0)>=6.35-tol,'insufficient chassis return footprint')
  for(const i of L?[198,201]:[173,176]){
   const pin=get('i'+i),ear=get('i'+(i+1))
   for(const support of [ear,base]){
    hole(support,pin)
    meet(overlap(support,pin),support.size[1],pin.id+' to '+support.id)
   }
  }
  if(!L)for(const j of [-1,1]){
   const tie=joint('stud'+j),post=get(S+'motor-pillar'+j)
   // The thread root is modeled for the tapped spacer. Check clearance
   // through both plates against the major diameter of a 6-32 thread.
   for(const a of [base,get('s159')])hole(a,tie,.138*U,.014*U)
   meet(overlap(post,tie),post.size[1],tie.id+' reach')
   meet(face(tie,1,side),face(joint('head'+j),1,-side),tie.id)
   assert(overlap(joint('nut'+j),tie)>2.5,'thread engagement')
  }
  meet(face(guide,1,-side),face(base,1,side),guide.id)
  meet(guide.size[0],U*thrust.bore,thrust.id)
  const engagement=overlap(guide,arm),clearance=hole(arm,guide)
  assert(engagement>5.9,guide.id+' axial engagement '+engagement)
  const outer=L?joint('drive'):joint('retainer')
  const axial=overlap(outer,arm),inner=overlap(arm,thrust)
  assert(axial<0&&inner<0&&-axial-inner<.22,'cheek thrust float')
  if(!L)meet(guide.size[0],U*outer.bore,'outer ring')
  else{
   const adapter=get('pivot-adapter-L')
   meet(overlap(adapter,outer),outer.size[1],outer.id)
   for(const j of [-1,1]){
    const pin=joint('dog'+j)
    hole(arm,pin)
    hole(outer,pin)
    assert(overlap(arm,pin)>5.8&&overlap(outer,pin)>1.65,'dowel engagement')
    for(const a of [arm,outer])assert.deepEqual(a.pivot,pin.pivot)
   }
  }
  stats.push({side:S,engagement,clearance,axialFloat:-axial-inner})
 }
 return stats
}
console.log('Slapdown journal dimensions (mm)',check(model.parts))
for(const [id,perturb] of [
 ['Hinge-R-return',b=>b.center[2]+=1],
 ['i188',b=>b.center[1]+=2],
 ['i173',b=>b.center[0]+=.5],
 ['Hinge-L-dog1',b=>b.center[0]+=.25],
 ['pivot-guide-R',b=>b.size[1]/=2]
]){
 const trial=model.parts.map(b=>b.id===id?structuredClone(b):b)
 perturb(trial.find(b=>b.id===id))
 assert.throws(()=>check(trial),assert.AssertionError,id+' defect undetected')
}
console.log('Both mounting chains and five fault injections verified.')
