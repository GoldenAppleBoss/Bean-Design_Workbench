// Regression for Summit E's separate low-arm carrier. Validate actual
// registrations in the assembled model, with a corrupted example per rule.
'use strict'
const path=require('node:path'),assert=require('node:assert/strict')
const m=require(path.resolve(process.argv[2]||path.join(__dirname,'../../dist/assets/lowline/summit-h.json')))
const U=25.4,rad=Math.PI/180,axes=['nose','kick','bend','crest','bridge']
const near=(a,b,e=.001)=>assert.ok(Math.abs(a-b)<e,[a,b])
function check(parts){
 const by=new Map(parts.map(p=>[p.id,p])),get=id=>{assert(by.has(id),id);return by.get(id)}
 const root=get('cheekL').pivot
 assert(!parts.some(p=>p.outerPivot||/^K-(rocker|carrier|post|stay|pivot)|^(nose|kick|bend|crest|bridge)-[WD]\d+$/.test(p.id)))
 const points=(p,t)=>{
  assert.deepEqual(p.pivot,root,p.id)
  const [x,z,r]=root,[a,,b]=p.center
  const dx=a-x*U,dz=b-z*U,c=Math.cos(t*r*rad),s=Math.sin(t*r*rad)
  return [x*U+c*dx+s*dz,z*U-s*dx+c*dz]
 }
 const reference=require('./source-2910.json')
 const floor=reference.rollers.find(r=>r.location==='floor')
 const [nx,nz]=points(get('nose'),1),[kx,kz]=points(get('kick'),1)
 near(kz-nz,floor.from_nose_mm[1])
 const scale=(kx-nx)/floor.from_nose_mm[0]
 for(const sign of [-1,1]){
  const p=get(sign===1?'cheekL':'cheekR')
  near(p.size[1],6)
  for(const [u,v] of reference.common_moving_plates.outline_mm.slice(15,26)){
   const [x,z]=floor.center_mm
   const rx=kx+scale*(u-x),rz=kz+v-z
   assert(p.web.some(([i,j])=>Math.hypot((i+root[0])*U-rx,(j+root[1])*U-rz)<.001))
  }
  for(const axis of axes){
   const b=get(axis+'-B'+sign),shaft=get(axis),skin=get(axis+'-tread'),tube=get(axis+'-tube')
   assert.equal(b.vendor,'bearing')
   for(const part of [b,skin,tube])for(const k of [0,2])near(part.center[k],shaft.center[k])
   near(skin.size[1],538.48);near(skin.size[0],50.8)
   near(skin.bore*U,tube.size[0])
   assert(skin.spin==='grip'&&skin.spinRatio===(axis==='kick'?-1:1))
   const [u,v]=points(b,1)
   const bore=p.holesY.find(([x,z,d])=>Math.abs(d-.875)<1e-7&&Math.hypot((x+root[0])*U-u,(z+root[1])*U-v)<.001)
   assert(bore,'Unregistered bearing '+b.id)
   const overlap=(p.size[1]+b.size[1])/2-Math.abs(p.center[1]-b.center[1])
   assert(overlap>5.5,b.id+' axial seat')
   for(let i=0;i<=600;i++){
    const t=i/600,a=(p.angles[1]+root[2]*t)*rad,c=Math.cos(a),s=Math.sin(a)
    const [x,z]=points(p,t),[X,Z]=points(b,t)
    near(x+U*(c*bore[0]+s*bore[1]),X);near(z+U*(c*bore[1]-s*bore[0]),Z)
    for(const part of [skin,shaft,tube]){
     const [q,r]=points(part,t);near(q,X);near(r,Z)
    }
   }
  }
 }
}
check(m.parts)
for(const [id,breakIt] of [
 ['kick',p=>p.pivot[2]+=2],['kick-B1',p=>p.center[0]+=2],
 ['cheekR',p=>p.holesY.splice(2,1)],['bridge-tread',p=>p.outerPivot=[0,0,0]],
 ['nose-tread',p=>p.size[1]-=25.4],['kick-tread',p=>p.spinRatio=1]
]){
 const parts=structuredClone(m.parts)
 breakIt(parts.find(b=>b.id===id))
 assert.throws(()=>check(parts),assert.AssertionError,id)
}
console.log('Five continuous roller axes registered in both cheeks at 601 poses. Six fault injections detected.')
