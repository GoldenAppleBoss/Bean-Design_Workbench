// FRCDesignLib 4 and 195. Preserve all shaft / tire datums and the
// existing primer spin channel. One shared definition serves all 13 wheels.
'use strict'
const data=require('./primer.json')
module.exports=function installPrimer(M){
  const mesh={}
  for(const [key,g] of Object.entries(data))mesh[key]=M.mesh.push(g)-1
  const added=[]
  let wheels=0,bearings=0,shafts=0
  for(const p of M.parts){
    const wheel=/^(?:primer|flex_-?\d+)$/.test(p.id)
    const bearing=/^[lr]_primer_bearing$/.test(p.id)
    if(!wheel&&!bearing&&p.id!=='primer_hex')continue
    if(Math.abs(p.pos[0]+6.66)>.00001||Math.abs(p.pos[2]-9.612247)>.00001||p.angle.some(a=>Math.abs(a)>.00001))
      throw Error('Unexpected primer shaft datum '+p.id)
    if(wheel){
      const i=Math.round(p.pos[1]/1.88)
      if(Math.abs(i)>6||Math.abs(p.pos[1]-1.88*i)>.00001)throw Error('Check primer wheel spacing')
      Object.assign(p,{mesh:mesh.wheel,size:[2.25,1,2.25],label:'AM 2.25 in compliant wheel · 35A · '+(i+7),
        source:'FRCDesignLib · Compliant Wheel (AM)',material:'35A elastomer',color:'#59af31',spin:'primer'})
      wheels++
    }else if(bearing){
      // The support plate has a 1.120 bore. Keep the 1.110 outer ring
      // fixed in that seat while only the hex inner ring follows the shaft.
      Object.assign(p,{mesh:mesh.outer,label:'Primer bearing · outer race',size:[1.11,.18,1.11],material:'Steel'})
      delete p.spin
      added.push({...p,id:p.id+'.seal',mesh:mesh.seal,label:'Primer bearing · seal',color:'#24313c',
        material:'Elastomer',size:[.948,.17,.948]})
      added.push({...p,id:p.id+'.inner',mesh:mesh.inner,label:'Primer bearing · hex inner race',
        color:'#98a8b4',size:[.706,.18,.706],spin:'primer'})
      bearings++
    }else{
      Object.assign(p,{mesh:mesh.shaft,label:'WCP rounded hex · 1/2 in AF × 26.92 in',
        source:'FRCDesignLib · Hex Shaft (WCP)',size:[13.75/25.4,26.92,.5],
        color:'#c9d0d5',material:'Aluminum',spin:'primer'})
      shafts++
    }
  }
  if(wheels!==13||shafts!==1||bearings!==2)throw Error('Unexpected F3 primer layout')
  M.parts.push(...added)
  return M
}
