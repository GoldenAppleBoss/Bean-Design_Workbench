// Shared display solids from Onshape AP242 surfaces. Geometry in thousandths
// of an inch. Each motor origin is the mounting face at the spindle axis.
'use strict'
const PI=Math.PI
const T=require('../three.js')
const circle=(x,y,r,n=32)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*PI/n),y+r*Math.sin(i*2*PI/n)])
function extrusion(M,profiles,h,axis){
  const loops=profiles.map((loop,i)=>{
    const pts=loop.map(([x,y])=>new T.Vector2(x,y))
    if(T.ShapeUtils.isClockWise(pts)!==!!i)pts.reverse()
    return pts
  })
  const cap=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),v=[],t=[]
  const flat=loops.flat(),n=flat.length
  for(let d of [-1,1])for(const p of flat)v.push(+(1000*p.x).toFixed(4),+(1000*p.y).toFixed(4),500*h*d)
  for(const [a,b,c] of cap)t.push(a,c,b,n+a,n+b,n+c)
  let k=0
  for(const loop of loops){
    for(let i=0;i<loop.length;i++){
      const a=k+i,b=k+(i+1)%loop.length
      t.push(a,b,n+b,a,n+b,n+a)
    }
    k+=loop.length
  }
  return shape(M,[v,t],axis)
}
function cover(M,s){
  // Move the drive opening forward with the motor to clear the fold jack.
  const outer=[],holes=[]
  for(let i=0;i<4;i++){
    const x=[1,-1,-1,1][i],y=[1,1,-1,-1][i]
    for(let j=0;j<4;j++){
      const a=(i+j/3)*PI/2
      outer.push([2.05*x+.24*Math.cos(a),2.045*y+.24*Math.sin(a)])
    }
    holes.push(circle(x*1.968,y*1.82,.136,24))
  }
  return extrusion(M,[outer,...holes,circle(-.12,s*.815,.31),circle(.97,-s*.815,.31)],.192,'z')
}
function shape(M,m,axis){
  const [vertices,indices]=m
  const v=[],lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n)
  for(let i=0;i<vertices.length;i+=3){
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
    const point=axis==='y'?[x,z,-y]:[x,-y,-z]
    for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],point[j]);hi[j]=Math.max(hi[j],point[j]);v.push(point[j])}
  }
  return {mesh:M.mesh.push([v,indices])-1,size:hi.map((x,j)=>+(0.001*(x-lo[j])).toFixed(6))}
}
function definition(M,data,axis){
  return {body:shape(M,data.case,axis),shaft:shape(M,data.shaft,axis)}
}
function mechanisms(M){
  const x60=definition(M,require('./motors_X60.json'),'y')
  const flange=h=>extrusion(M,[circle(0,0,1.135),circle(0,0,.44),circle(0,1,.101,16),circle(0,-1,.101,16)],h,'y')
  const adapter=flange(.47),collectorAdapter=flange(.53)
  const mounted=new Map(M.parts.filter(p=>p.motor&&p.group!=='Swerve'&&p.label.includes('X60')).map(p=>[p.id,p]))
  if(mounted.size!==12)throw Error('Expected twelve Kraken mechanism locations, got '+mounted.size)
  const parts=[]
  for(const p of M.parts){
    if(p.id==='pivot_sleeve'){
      // Recut this tie to clear the deeper X60 electronics at both ends.
      const [v,t]=M.mesh[p.mesh],length=17.76
      p.mesh=M.mesh.push([v.map((x,i)=>i%3===1?x*length/p.size[1]:x),t])-1
      p.size=[p.size[0],length,p.size[2]]
    }
    if(!mounted.has(p.id)){
      if(!mounted.has(p.id.split('.')[0]))parts.push(p)
      continue
    }
    // The spline tip ends at the input face rather than overlapping the
    // reducer or the separate downstream spindle. A 180° Z rotation mirrors
    // the pair while preserving the Y-axis signs used by the roller animation.
    const [x,y,z]=p.pos,s=Math.sign(y)||1
    let spin,tip,roll=0
    if(p.group==='Collector'){spin='pickup';tip=12.32}
    else if(p.group==='Shooter'){spin='motor';tip=12.16;if(p.id.includes('1X60'))roll=PI/2}
    else if(p.group==='Floor'){spin=s<0?'bank1':'bank2';tip=12.03}
    else if(p.group==='Primer'){spin='primer';tip=12.03}
    else if(p.group==='Hood'){spin='trim';tip=12.055}
    else if(p.group==='Pivot'){spin='fold';tip=1.72}
    else throw Error('Unknown motor '+p.id)
    const pos=[x,+((tip-.47)*s).toFixed(5),z],angle=[0,roll,s<0?PI:0]
    const common={group:p.group,pos,angle,source:'FRCDesignLib · Kraken X60'}
    parts.push({...p,...common,...x60.body,color:'#323b46',label:'Kraken X60 · '+p.label.split(' · ').at(-1),motor:true,material:'Motor assembly'})
    parts.push({...common,...x60.shaft,id:p.id+'.spline',label:'Kraken X60 · trimmed output spline',material:'Steel',color:'#b5c0c8',spin})
    const spacer=p.group==='Collector'?collectorAdapter:adapter
    parts.push({group:p.group,...spacer,id:p.id+'.adapter',pos:[x,(tip-.47+spacer.size[1]*.5)*s,z],angle,label:'Motor pilot adapter',material:'Aluminum',color:'#8195a8'})
  }
  M.parts.splice(0,M.parts.length,...parts)
}
function swerve(M){
  const drive=definition(M,require('./motors_X44.json'),'z')
  const adapter=extrusion(M,[circle(0,0,.847),circle(0,0,.44),circle(0,.6875,.101,16),circle(0,-.6875,.101,16)],.2,'z')
  const parts=[],ids=[]
  for(const p of M.parts){
    if(/^swF[RL]_lid$/.test(p.id))Object.assign(p,cover(M,Math.sign(p.pos[1])))
    if(p.group!=='Swerve'||!/^sw[AF][RL]_(drive|steer)_/.test(p.id)){parts.push(p);continue}
    if(!p.id.endsWith('_can'))continue
    const [,y]=p.pos,dir=p.id.includes('drive')?-1:1
    const x=p.id.startsWith('swF')&&dir<0?10.03:p.pos[0]
    // Retain the protected harness route. Clock each connection toward its
    // last fixed bend and reterminate the final length at the new housing.
    const a=Math.sign(x),s=Math.sign(y),prefix=p.id.slice(0,5)
    const elbow=[a*(10.15+(dir<0?-2.205:2.185)),s*(10+(dir<0?-.34:-.315)),dir<0?6.26:6.18]
    const clock=Math.atan2(elbow[1]-y,elbow[0]-x),angle=[0,0,clock]
    const terminal=[x+1.0002*Math.cos(clock),y+1.0002*Math.sin(clock),elbow[2]]
    const tail=M.parts.find(q=>q.id===prefix+'tail'+(dir<0?0:6))
    if(tail){
      const delta=new T.Vector3(...terminal).sub(new T.Vector3(...elbow))
      const length=delta.length()
      const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),delta.normalize()))
      const [points,faces]=M.mesh[tail.mesh]
      tail.mesh=M.mesh.push([points.map((v,i)=>i%3===2?+(v*length/tail.size[2]).toFixed(4):v),faces])-1
      tail.pos=elbow.map((v,i)=>(v+terminal[i])/2)
      tail.angle=[e.x,e.y,e.z]
      tail.size=[tail.size[0],tail.size[1],+length.toFixed(6)]
    }
    const pos=[x,y,4.77],source='FRCDesignLib · Kraken X44',spin=dir<0?'drive':'steer'
    parts.push({...p,...drive.body,source,pos,angle,label:'Kraken X44 · '+p.label,color:'#323b46',material:'Motor assembly'})
    parts.push({...drive.shaft,source,pos,angle,id:p.id.slice(0,-3)+'pin',label:'Kraken X44 · trimmed output spline',group:p.group,material:'Steel',color:'#b5c0c8',spin})
    parts.push({...adapter,id:p.id.slice(0,-3)+'low',pos:[x,y,4.67],angle,label:'X44 pilot adapter',group:p.group,material:'Aluminum',color:'#8195a8'})
    ids.push(p.id)
  }
  if(ids.length!==8)throw Error('Expected eight swerve motors')
  Object.assign(M.drives.find(d=>d.function==='Drive'),{bodies:ids,motor:'Kraken X44 (FOC)',packaging:'Two upright X44 motors per custom module, with trimmed shafts. Verify adapters and steering clearance.'})
  M.parts.splice(0,M.parts.length,...parts)
}
module.exports=function installMotors(M){
  mechanisms(M)
  swerve(M)
  return M
}
