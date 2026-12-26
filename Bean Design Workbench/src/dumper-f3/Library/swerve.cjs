// Corner order agrees with the Playground driveline. Units are inches.
'use strict'
const display=require('./swerve_display.json')
const corners=[['AR',-1,-1],['AL',-1,1],['FR',1,-1],['FL',1,1]]
const n=x=>+x.toFixed(7),PI=Math.PI
function rotateXY([x,y,z],angle){
  return [n(x*Math.cos(angle)-y*Math.sin(angle)),n(x*Math.sin(angle)+y*Math.cos(angle)),z]
}
function fit(M,mode='Y',testOnly=false){
  const defs=(testOnly||mode==='I'||process.env.SDS_EXACT==='1')?require('./swerve.json'):display
  const mesh=new Map(),drives=[]
  const sourceMesh=(key,m)=>{
    if(!mesh.has(key))mesh.set(key,M.mesh.push(m)-1)
    return mesh.get(key)
  }
  const parts=M.parts.filter(p=>p.group!=='Swerve')
  if(!testOnly)mounts(M,parts,sourceMesh)
  const driveMesh=(k,shaft)=>{
    const key=k+(shaft?'shaft':'case')
    if(mesh.has(key))return mesh.get(key)
    const src=require('./motors_'+k+'.json')[shaft?'shaft':'case']
    return sourceMesh(key,src)
  }
  for(const [module,[tag,a,s]] of corners.entries()){
    const origin=[a*13.5,s*14,0],prefix='sw'+tag+'_'
    const type=typeof mode==='string'?mode:mode[module]
    const longY=type==='Y'||(type==='I'&&a*s===1)
    const hand=type==='I'?'I':a*s*(longY?-1:1)>0?'A':'B'
    const d=defs[hand],series=hand==='I'?'MK5i':'MK5n'
    const yaw=longY?s*PI/2:a<0?PI:0
    const at=q=>rotateXY(q,yaw).map((v,k)=>n(v+origin[k]))
    const axle=at(d.wheel.center)
    const common={module,axle,group:'Swerve'}
    const originTag='SDS · '+series
    const labels={wheel:'Wheel',steer:'Azimuth assembly',body:'Gearcase',plate:'Lower mount',screw:'Mounting screw',spacer:'Corner spacer'}
    const colors={wheel:'#202933',steer:'#596d7e',body:'#354350',plate:'#a4b3bd',screw:'#8a98a6',spacer:'#9aabb6'}
    for(const name of ['wheel','steer','body','plate','screw0','screw1','screw2','screw3','screw4','spacer']){
      const key=name.startsWith('screw')?'screw':name
      const moving=key==='wheel'||key==='steer'
      const p={...common,id:prefix+(name==='wheel'?'tire':name),label:'SDS '+series+' · '+labels[key],
        source:originTag,pos:at(d[name].center),size:d[name].size,angle:[0,0,moving&&longY?0:yaw],
        material:key==='wheel'?'Tread and wheel':key==='screw'?'Steel':'Aluminum',color:colors[key],
        mesh:sourceMesh(hand+key,d[key].mesh)}
      if(moving)p.joint=key
      parts.push(p)
    }
    const axes=type==='I'?[[-6.25,2.225],[-2.225,6.25]]:d.motors
    for(let j=0;j<2;j++){
      const k=j?'X44':'X60',role=j?'steer':'drive',id=prefix+role+'_'
      const side=hand==='A'?-1:1
      const clock=side*(j?97:130)*PI/180
      const pos=at([...axes[j],4.59375-(j?0:.19)]),angle=[0,0,yaw+clock]
      for(const shaft of [false,true]){
        const p={...common,id:id+(shaft?'pin':'can'),source:'FRCDesignLib · Kraken '+k,
          label:'Kraken '+k+' · '+role+(shaft?' spline':' motor'),mesh:driveMesh(k,shaft),pos,angle,
          size:shaft?[.3128,.3128,j?.17987:.24987]:j?[1.866142,1.732284,3.15763]:[2.593483,2.366836,3.158832],
          material:shaft?'Steel':'Motor assembly',color:shaft?'#b7c5d0':'#273440'}
        if(shaft)p.spin=role
        else drives.push(p.id)
        parts.push(p)
      }
      if(!j){
        const spacer=require('./swerve_support.json').x60Spacer
        parts.push({...common,id:id+'seat',label:'X60 clocking spacer · 0.190 in',pos:[pos[0],pos[1],4.49875],
          angle,mesh:sourceMesh('driveSeat',spacer.mesh),size:spacer.size,material:'Aluminum',color:'#7f929e'})
      }
    }
  }
  M.parts.splice(0,M.parts.length,...parts)
  Object.assign(M.drives.find(d=>d.function==='Drive'),{bodies:drives,motor:'Four X60 drive, four X44 steering',packaging:'Inverted SDS modules. Verify connector service space and module fastener preload.'})
  return M
}
function mounts(M,parts,add){
  const f=require('./swerve_support.json')
  const assign=(p,key,mx=1,my=1)=>{
    const d=f[key],[v,t]=d.mesh
    const points=v.map((x,i)=>x*[mx,my,1][i%3]),tri=mx*my<0?t.map((x,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:x):t
    p.mesh=add([key,mx,my].join('/'),[points,tri])
    p.size=d.size.slice()
    if(d.center)p.pos=d.center.map((x,i)=>n(x*[mx,my,1][i]))
    p.angle=[0,0,0]
    return p
  }
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i],{id}=p,s=Math.sign(p.pos[1]),a=Math.sign(p.pos[0])
    if(/^fr[RL][AF](plug|angle|key)|^[rl]\.base[012]\.|^[rl]t\.(?:hold|ferrule|id\d|fastener[01]|bridge[01])/.test(id)){
      parts.splice(i,1);continue
    }
    if(/^frX?[LR]$/.test(id)){
      const cross=id.startsWith('frX')
      const yaw=p.angle[2]
      assign(p,cross?'cross':'side')
      p.angle[2]=yaw;p.pos[2]=2.75
      p.label=(cross?'19.30 in cross rail':'18.30 in side rail')+' · WCP full pattern'
    }else if(/^fr[RL][AF](clip|lock|pin|loop)[xy]$/.test(id)){
      if(id.endsWith('x'))p.pos[1]=s*6.75
      else p.pos[0]=a*6.25
      p.pos[2]=n(p.pos[2]+.15)
      if(id.includes('lock')){
        const x=id.endsWith('x')
        assign(p,'latch')
        p.pos=x?[a*13.285,s*6.75,1.69]:[a*6.25,s*13.785,1.69]
        p.angle=[0,0,x?(a>0?0:PI):s*PI/2]
      }
    }else if(/^rt\.fastener[234]\./.test(id)){
      p.pos[1]=-parts.find(q=>q.id==='l'+id.slice(1)).pos[1]
    }else if(/^panAngle/.test(id)){
      const [v,t]=M.mesh[p.mesh]
      const vec=v.map((v,j)=>j%3===0?Math.sign(v)*7070:j%3===1?(v*s>300?v-200*s:v+200*s):v>200?v+75:v-75)
      p.mesh=add(id,[vec,t]);p.size=[14.14,.64,.59];p.pos=[0,s*12.94,1.455]
    }else if(/^(?:panNut|railNut)/.test(id)){
      p.pos[0]=n((Number(id.at(-1))-3)*2.30)
    }else if(/^[rl]_(?:sill|saddle)$/.test(id)){
      const [v,t]=M.mesh[p.mesh],sill=id.endsWith('sill')
      const vec=v.map((v,j)=>j%3===0&&sill?Math.sign(v)*1865:j%3===2?v-.075e3*Math.sign(v):v)
      p.mesh=add(id,[vec,t]);p.pos=[sill?5.175:p.pos[0],p.pos[1],n(p.pos[2]+.075)]
      p.size=[sill?3.73:p.size[0],p.size[1],n(p.size[2]-.15)]
    }else if(/^[rl]_tower$/.test(id))assign(p,'front',1,s)
    else if(/^[rl]t\.truss$/.test(id))assign(p,'rear',1,s)
    else if(/^[rl]_mount_foot$|^[rl]t\.foot$/.test(id)){
      const front=id.endsWith('_foot'),sx=front?1:-1
      assign(p,front?'frontSeat':'rearSeat',sx,s);p.label='Raised SDS mount bridge'
      for(const x of [9.17,12.60]){
        const screw=assign({id:id+'.anchor'+x,label:'Bridge shoulder screw',color:'#a3b3c2',group:p.group,material:'Steel'},'mountScrew',1,s)
        screw.pos=[sx*x,n(s*((front?12.66:12.8175)+.285)),6.48]
        parts.push(screw)
      }
    }
  }
}
module.exports=fit
