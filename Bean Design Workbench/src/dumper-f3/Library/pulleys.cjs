// FRCDesignLib WCP HTD 5 mm, 9 mm belt, 0.502 AF hex bore. Belt pitch
// planes stay exactly at +/-12.78 and +/-13.34 in on the original shafts.
'use strict'
const data=require('./pulleys.json')
module.exports=function installPulleys(M){
  const index=new Map()
  function add(p,key,mirror=false){
    const id=key+(mirror?'R':'L')
    if(!index.has(id)){
      const [v,t]=data[key]
      const mesh=mirror?[v.map((x,i)=>i%3===1?-x:x),t.map((x,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:x)]:[v,t]
      index.set(id,M.mesh.push(mesh)-1)
    }
    p.mesh=index.get(id)
  }
  const resized=new Map()
  function clearJournal(p){
    // A 24-sided 0.500 bore is narrower than the round 0.499 journal
    // between vertices. Use a display bore that clears its full sweep.
    const key=p.mesh+'/journal'
    if(!resized.has(key)){
      const [v,t]=M.mesh[p.mesh],out=v.slice()
      for(let i=0;i<v.length;i+=3)if(Math.abs(Math.hypot(v[i],v[i+2])-250)<.01){
        out[i]*=1.008
        out[i+2]*=1.008
      }
      resized.set(key,M.mesh.push([out,t])-1)
    }
    p.mesh=resized.get(key)
  }
  function width(p,w){
    const key=p.mesh+'/'+w
    if(!resized.has(key)){
      const [v,t]=M.mesh[p.mesh]
      resized.set(key,M.mesh.push([v.map((x,i)=>i%3===1?+(x*w/p.size[1]).toFixed(4):x),t])-1)
    }
    p.mesh=resized.get(key);p.size=[p.size[0],w,p.size[2]]
  }
  const omit=/^[lr]\.(?:(?:nose|root)\.rim|idler_flange)-?1$/
  let n20=0,n24=0,removed=0
  const parts=[]
  for(const p of M.parts){
    if(omit.test(p.id)){removed++;continue}
    const id=p.id,s=Math.sign(p.pos[1]),right=s<0
    const at=y=>{p.pos=[p.pos[0],s*y,p.pos[2]]}
    const feed=/^[lr](?:_primer_20T|\.primerInput)$/.test(id)
    const pickup=/^[lr]\.(?:nose|root)\./.test(id)
    if(feed||(pickup&&id.endsWith('.pulley'))){
      if(Math.abs(Math.abs(p.pos[1])-(feed?12.78:13.34))>1e-5)throw Error('Check belt datum '+id)
      const teeth=feed?20:24,d=feed?36/25.4:42/25.4
      add(p,'P'+teeth)
      p.label='WCP '+teeth+'T · HTD 5 mm · 9 mm belt · 1/2 in hex'
      p.source='FRCDesignLib · HTD 5mm Pulley - 1/2" Hex Bore (WCP)'
      p.size=[d,.5625,d];p.color=feed?'#d9a246':'#15988e'
      p.angle=[0,0,0];p.material='Aluminum'
      p.spin=feed?'primer':'pickup'
      if(feed)n20++;else n24++
    } else if(/^[lr]_cheek$/.test(id)){
      add(p,'cheek',right)
      p.label='Pickup cheek · relieved for pulley flanges'
    } else if(/^[lr]_reducer$/.test(id)){
      add(p,'reducer')
      p.label='Pickup reducer · through-bored'
    } else if(/^[lr]\.pickup\.plug$/.test(id)){
      clearJournal(p)
    } else if(pickup&&/\.race\d$/.test(id)){
      // 0.150-inch land remains under each 0.100-inch recess.
      at(12.975);width(p,id.endsWith('1')?.134:.146)
      if(id.endsWith('2'))clearJournal(p)
    } else if((pickup&&id.endsWith('.stub'))||/^[lr]_primer_stub$/.test(id)){
      const from=pickup?12.32:12.23,to=pickup?13.62125:13.06125
      add(p,pickup?'pickup':'primer',right)
      at((from+to)*.5)
      p.size=[.57735,+(to-from).toFixed(6),.5]
      p.material='Steel';p.label='Shouldered 1/2 in hex spindle'
      p.spin=pickup?'pickup':'primer'
    } else if(pickup&&id.endsWith('.ret'))at(13.65525)
    else if(pickup&&id.endsWith('.cap'))at(13.71175)
    parts.push(p)
  }
  if(n20!==4||n24!==4||removed!==12)throw Error('Unexpected F3 pulley count or flange layout')
  M.parts.splice(0,M.parts.length,...parts)
  return M
}
