'use strict'
const assert=require('node:assert/strict')
const stock=require('./chain.json')
const transfer=require('./transfer.json')
const {chainPath,chainAxis}=require('../motion.js')

module.exports=function installChain(M){
 const indices={},links=chainPath(0)
 for(const [key,d] of Object.entries(stock))indices[key]=M.mesh.push(d.mesh)-1
 const byId=new Map(M.parts.map(p=>[p.id,p]))
 // Retainers share their stock definitions with the rest of the conveyor.
 function fit(id,key,sku,y,label,angle=0){
  const p=byId.get(id)
  const data=stock[key]||transfer[key],flip=y<0&&(key==='root'||key==='button')
  const k=key+(flip?'R':'')
  if(indices[k]==null){
   const [v,t]=data.mesh
   indices[k]=M.mesh.push(flip?[v.map((x,i)=>i%3===0?x:-x),t]:[v,t])-1
  }
  Object.assign(p,{mesh:indices[k],size:data.size,label,angle:[0,angle,0],
   source:'Transfer · WCP-'+sku,material:sku==='0914'?'Aluminum':'Steel'})
  p.pos=[p.pos[0],y,p.pos[2]]
  return p
 }
 fit('fold_jack','jack','0914',0,'Fold jackshaft · 27.77 in rounded hex',-chainAxis)
 // The original retained spindle proxies were solidly inside the shaft.
 M.parts=M.parts.filter(p=>!/^[lr]\.ram$/.test(p.id))
 for(const s of [-1,1]){
  const k=s>0?'l.':'r.'
  fit(k+'root.stub','root','0914',s*13.104,'Pickup spindle · 3/8 in outboard journal')
  fit(k+'root.ret','thrust','0523',s*13.636875,'Pickup thrust washer · bored 0.379 in')
  const sleeve=fit(k+'root.cap','sleeve','0914',s*13.769,'Fold sprocket sleeve · 0.379 in bore',-chainAxis-Math.PI/18)
  delete sleeve.spin
  for(const end of ['input','output']){
   const drive=end==='input',y=drive?13.885:13.888
   const washer=fit(k+end+'.washer','retainer','0523',s*(y+.015625),'Shaft retainer · 5/8 in OD')
   const bolt=fit(k+end+'.nut','button','0034',s*(y-.125),'Ultra-low head screw · #10-32 × 3/8 in')
   if(!drive)washer.spin=bolt.spin='pickup'
  }
 }
 let plates=0,pins=0,sprockets=0
 const bushes=[]
 function install(p,key,label,source,x,y,z,angle){
  Object.assign(p,{mesh:indices[key],size:stock[key].size,label,source,
   pos:[x,y,z],angle:[0,angle,0],material:key==='output'?'Aluminum':'Steel'})
 }
 for(const p of M.parts){
  const side=Math.sign(p.pos[1])
  const gear=/^[lr]\.(input|output)\.sprocket$/.exec(p.id)
  if(gear){
   const key=gear[1],driver=key==='input'
   assert(Math.abs(p.pos[0]-(driver?8.770965:12))<1e-6)
   assert(Math.abs(p.pos[2]-(driver?7.37:9))<1e-6)
   // Vendor tooth seats lie on 30° multiples (12T) and 10° + 20°n (18T).
   // The common chain plane sits between the original two retainers.
   install(p,key,driver?'12T jackshaft sprocket · faced':'18T fold sprocket · faced',
    driver?'WCP-0576 · 12T':'WCP-0559 · 18T',p.pos[0],side*13.81,p.pos[2],
    -chainAxis-(driver?0:Math.PI/18))
   sprockets++
   continue
  }
  const match=/^[lr]\.(link|pin)(\d+)(?:\.(-?1))?$/.exec(p.id)
  if(!match)continue
  const i=+match[2],link=links[i],source='WCP-0764 · #25 roller chain'
  p.motion='chain';p.pitchIndex=i
  if(match[1]==='link'){
   const outer=i%2,offset=outer?.1095:.0775
   p.plate=true
   install(p,outer?'outer':'inner',outer?'#25 outer plate':'#25 inner plate',source,
    link.cx,side*(13.81+offset*Number(match[3])),link.cz,link.angle)
   plates++
  }else{
   install(p,'pin','#25 chain pin',source,link.x,side*13.81,link.z,link.angle)
   const bush={...p,id:p.id+'.bush',color:'#adb5ba'}
   install(bush,'bush','#25 chain bushing',source,link.x,side*13.81,link.z,link.angle)
   bushes.push(bush);pins++
  }
 }
 assert.deepEqual([plates,pins,sprockets],[176,88,4])
 M.parts.push(...bushes)
 return M
}
