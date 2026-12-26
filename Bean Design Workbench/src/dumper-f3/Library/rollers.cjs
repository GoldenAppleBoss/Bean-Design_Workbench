// WCP 1-1/4 x 1-1/8 round stock, cut at actual span. The fuel-contact
// surfaces are the original 2.75 pickup, 1.25 kicker and 1.50 live hood.
'use strict'
const data=require('./rollers.json')
module.exports=function installRollers(M){
  const meshes=new Map()
  function use(p,key,mirror=false){
    const id=key+(mirror?'-':'+')
    if(!meshes.has(id)){
      const [v,t]=data[key]
      const local=mirror?[v.map((x,i)=>i%3===1?-x:x),t.map((x,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:x)]:[v,t]
      meshes.set(id,M.mesh.push(local)-1)
    }
    p.mesh=meshes.get(id)
  }
  const spans={pickup_tube:25.4,kicker:25.8,hood_1:25.64,hood_2:25.64}
  const names={pickup_tube:'Pickup tube',kicker:'Passive kicker',hood_1:'Lower live hood tube',hood_2:'Upper live hood tube'}
  let count=0,skins=0,plugs=0,screws=0
  const inserts=[]
  for(const p of M.parts){
    const id=p.id
    if(Object.hasOwn(spans,id)){
      if(Math.abs(p.size[1]-spans[id])>.00001||p.pos[1]!==0)throw Error('Check roller span '+id)
      use(p,id==='hood_1'?'hood_2':id)
      p.size=[1.25,spans[id],1.25]
      p.material='Aluminum';p.source='FRCDesignLib · Aluminum Round Tube (WCP)'
      p.label=names[id]+' · WCP 1.25 × 1.125 · '+spans[id]+' in'
      if(id==='kicker'){
        for(const s of [-1,1]){
          const insert={id:'kicker.plug'+s,label:'Kicker end bushing',material:'Acetal',group:p.group,
            motion:p.motion,pos:[p.pos[0],12.65*s,p.pos[2]],angle:[0,0,0],size:[1.122,.5,1.122],color:'#48586b'}
          use(insert,'kickerPlug');inserts.push(insert)
        }
      }
      count++
    }else if(/^pickup(?:\.(?:spacer)?\d+)?$/.test(id)||/^hood_[12]\.skin(?:\.(?:spacer)?\d+)?$/.test(id)){
      const pickup=id.startsWith('pickup'),spacer=id.includes('spacer')
      const od=(pickup?2.75:1.5)*(spacer?.95:1)
      if(Math.abs(p.size[0]-od)>.00001||Math.abs(p.size[2]-od)>.00001)throw Error('Check contact diameter '+id)
      use(p,(pickup?'pickup':'hood')+(spacer?'Spacer':'Skin'))
      skins++
    }else if(/^[lr]\.pickup\.plug$/.test(id)||/^hood_[12]\.core-?1$/.test(id)){
      const pickup=id.includes('pickup')
      use(p,pickup?'pickupPlug':'hoodPlug')
      p.size=[1.122,p.size[1],1.122]
      p.label=pickup?'Pickup plug · 1.122 OD':'Upper roller insert · 1.122 OD'
      plugs++
    }else if(/^[rl]_stub2$/.test(id)){
      const s=Math.sign(p.pos[1])
      use(p,'kickerScrew',s<0)
      p.pos=[p.pos[0],s*12.805,p.pos[2]]
      p.size=[.322,.81,.322];p.label='Kicker shoulder screw · 3/4 in';p.material='Steel'
      screws++
    }
  }
  if(count!==4||skins!==53||plugs!==6||screws!==2)throw Error('Unexpected F3 roller geometry')
  M.parts.push(...inserts)
  return M
}
