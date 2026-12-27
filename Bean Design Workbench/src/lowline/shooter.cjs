// Lowline, opposed banks. Shop dimensions and bearing stations are inches.
// The X60's origin is the motor flange, not the center of the can. Its
// output points along -s * Y. Body and connectors stay in the supplier CAD.
module.exports = function shooter(model) {
  const mm = x => +(x*25.4).toFixed(6), dim=a=>a.map(mm)
  const pick=id=>model.parts.find(b=>b.id===id)
  const remove=id=>{const i=model.parts.findIndex(b=>b.id===id);if(i<0)throw Error(id);model.parts.splice(i,1)}
  const along=s=>[[1,0,0],[0,0,s],[0,-s,0]]
  // Datum chain in inches, positive toward the motor side. The non-drive
  // bearing remains in the original cheek. The other moves into a pocket.
  const support=8.519, t=.1875, inside=support-t/2, seat=support+t/2,
        pocket=6.350, carrier=.5125, flange=pocket+carrier, face=flange+t,
        guard=10.080, end=guard+.125, opening=2.830, thread=.340
  const shank=8.990, inset=seat-pocket, depth=1.215, shaftAF=.499
  const hull=groups=>{
    // Tangents around machined bosses. Preserve a single closed outline.
    const pts=groups.flatMap(([x,z,r=0])=>r?Array.from({length:32},(_,i)=>{
      const a=i*Math.PI/16
      return [x+r*Math.cos(a),z+r*Math.sin(a)]
    }):[[x,z]]).sort(([a,b],[c,d])=>a-c||b-d)
    const half=list=>{
      const q=[]
      for(const p of list){
        while(q.length>=2){
          const [x,z]=q.at(-2),[u,v]=q.at(-1)
          if((u-x)*(p[1]-z)-(v-z)*(p[0]-x)>1e-8)break
          q.pop()
        }
        q.push(p)
      }
      return q.slice(0,-1)
    }
    return [...half(pts),...half(pts.reverse())]
  }
  const extent=(web,h)=>[2*Math.max(...web.map(a=>Math.abs(a[0]))),h,2*Math.max(...web.map(a=>Math.abs(a[1])))]
  const coupling = s=>{
    // Measured WCP-0940H section at z=16 mm from the mounting face.
    // 15 lobes. Sampled flanks, relieved roots, 0.0016" radial allowance.
    // Local +Y of the native shaft maps to s*Z on the installed motor.
    const tooth=[[-5.1133,.15638],[-3.2453,.148728],[-1.5581,.140661],[-.0298,.131803],
      [3.3152,.127328],[6.7103,.13174],[8.2552,.140661],[9.9424,.148728],[11.8104,.15638],[15.3486,.15638]]
    const xz=[]
    for(let i=0;i<15;i++)for(const [deg,r] of tooth){
      const a=(i*24+deg)*Math.PI/180
      xz.push([(r+.0016)*Math.cos(a),s*(r+.0016)*Math.sin(a)])
    }
    return {end:s,depth,xz}
  }
  for(const s of [-1,1]){
    const name=s>0?'Upper':'Lower', bank=name+'drum', spin=name.toLowerCase(),
          motor=pick(name+'motor'), stem='launch-'+s+'-', x=motor.center[0]/25.4,z=motor.center[2]/25.4
    if(motor.vendor!=='X60')throw Error('Requalify new shooter motor')
    const add=(key,label,xyz,sz,extra={})=>{
      const [dx,y,dz]=xyz
      const b={id:stem+key,role:'score',label:name+' '+label,center:dim([x+dx,s*y,z+dz]),
          size:dim(sz),angles:[0,0,0],shape:'box',material:'6061-T6',color:'#b2bec8',
          kg:sz.reduce((a,v)=>a*v,.04424),tasks:['score','deny'],...extra}
      model.parts.push(b);return b
    }
    const old=pick(bank+'-couple')
    remove(old.id)
    const shaft=pick(bank)
    delete shaft.vendor
    delete shaft.rotation
    Object.assign(shaft,{label:name+' 7075 half hex · internal 15-lobe SplineXS socket',center:dim([x,-s*inset/2,z]),size:dim([shaftAF,2*shank-inset,shaftAF]),
      material:'7075-T6',color:'#7e8a94',hex:shaftAF,turnedOD:.537,splineSocket:coupling(s),kg:.176})
    motor.center[1]=mm(s*face)
    motor.size=dim([2.367,2.9377016,2.630])
    for(const side of [-1,1]){
      const bearing=(side===s?pocket:seat)-.0781,front=bearing+.1406,back=bearing-.1406
      pick(bank+'-B'+side).center[1]=mm(side*bearing)
      const clamp=pick(bank+'-C'+(-s))
      const b=side===s?{...clamp,id:bank+'-C'+s}:clamp
      if(side===s)model.parts.push(b)
      // Collar seats on the rotating race via a small OD shim.
      b.center=dim([x,side*(front+.022+.125),z])
      b.rotation=along(side);b.size=dim([1.014,.25,1.014])
      add('shim'+side,'inner-race shim',[0,s*side*(front+.011),0],[.615,.022,.615],
        {material:'Steel',shape:'roller',hexBore:.502,spin})
      const last=Math.max(...model.transport.wheels[spin])+.5
      add('pack'+side,'acetal flywheel keeper',[0,s*side*(last+back)/2,0],[.615,back-last-.008,.615],
          {material:'Acetal',color:'#394757',spin,shape:'roller',hexBore:.502})
    }
    // Three stays surround the X60 and leave the ball-facing quadrant
    // completely open. Rotate the whole pattern 180 degrees for the upper.
    const posts=[[-1.33,-1], [1.58,-.49], [-.69,1.51]].map(([a,b])=>[-s*a,-s*b])
    const ears=posts.map(([u,v])=>[u,v,.225])
    const drill=d=>posts.map(([u,v])=>[u,v,d])
    const saddle=hull([[0,0,.84],...ears])
    const profile=hull([[-1,0,.275],[1,0,.275],[0,0,.89],...ears])
    const bracket=(id,title,web,y,h,holesY,extra={})=>
      add(id,title,[0,y,0],extent(web,h),{web,holesY,...extra})
    // One 3/8-in tapped yoke carries the WCP-2057. The flanged race
    // seats on the outboard face, with the shaft retained by its collar.
    bracket('saddle','recessed bearing yoke · tapped #10-32',saddle,pocket-.1875,.375,
      [[0,0,.875],...drill(.196)])
    bracket('carrier','motor head relief and bearing bridge',profile,pocket+carrier/2,carrier,
      [[0,0,1.205],[-1,0,.42],[1,0,.42],...drill(.201)])
    const plate=pick(s>0?'s355':'s336')
    delete plate.bore
    Object.assign(plate,{center:dim([x,s*(flange+t/2),z]),size:dim(extent(profile,t)),web:profile,
      holesY:[[0,0,.754],[-1,0,.201],[1,0,.201],...drill(.201)],
      label:name+' X60 piloted three-ear plate',color:'#adbcc7'})
    remove(s>0?'s356':'s337');remove(s>0?'s357':'s338')
    for(const direction of [-1,1])for(const kind of ['washer','bolt']){
      const item=pick(stem+direction+kind)
      item.center[1]=mm(s*(flange-(kind==='washer'?.015748:.031496)))
    }

    // The entire fixed backbone is profiled around the can pass-through,
    // far bearing and the welded seat on the existing 0.62-inch upper beam.
    const spine=pick(s>0?'bankL':'bankR')
    const far=pick(s>0?'Lowerdrum':'Upperdrum')
    const dx=far.center[0]/25.4-x, dz=far.center[2]/25.4-z
    const web=hull([[0,0,1.555],...ears,[dx,dz,1.02],[-11.9-x,8.37-z],[-10.49-x,8.37-z]])
    const holesY=[[0,0,opening],...drill(.201),[dx,dz,.875]]
    for(const [fraction,d] of [[.30,1.30],[.50,1.45],[.70,1.30]])holesY.push([dx*fraction,dz*fraction,d])
    Object.assign(spine,{center:dim([x,s*support,z]),size:dim(extent(web,t)),web,holesY,
      label:(s>0?'L':'R')+' deep launcher spar · welded to upper beam'})
    // Open tripod at the lead end, with three narrow stand-offs in the
    // direct strike paths. No surrounding shell or solid end panel.
    const rays=[]
    const ordered=posts.slice().sort(([a,b],[c,d])=>Math.atan2(b,a)-Math.atan2(d,c))
    for(let j=0;j<3;j++){
      const [u,v]=ordered[j],a=Math.atan2(v,u),[r,q]=ordered[(j+1)%3]
      const delta=(Math.atan2(q,r)-a+Math.PI*2)%(Math.PI*2)
      for(let k=-4;k<=4;k++){
        const t=a+k*Math.PI/8
        rays.push([u+.216*Math.cos(t),v+.216*Math.sin(t)])
      }
      for(let k=-2;k<=2;k++){
        const t=a+delta/2+k*.105
        rays.push([.685*Math.cos(t),.685*Math.sin(t)])
      }
    }
    bracket('guard','open strike spider · 1/8 in',rays,(guard+end)/2,end-guard,[[0,0,.885],...drill(.201)])
    posts.forEach(([u,v],i)=>{
      for(const [id,desc,y0,y1] of [['leg','inboard motor stay',face,inside],['rail','outboard strike stay',seat,guard]]){
        add(id+i,desc,[u,(y0+y1)/2,v],[.325,y1-y0,.325],{shape:'roller',bore:.201})
      }
      const length=end-pocket+thread
      add('tie'+i,'#10-32 tie · .34 in thread engagement',[u,end-length/2,v],[.19,length,.19],
          {shape:'roller',bore:0,material:'Steel',color:'#515e66'})
      add('cap'+i,'tie screw socket head',[u,end+.0775,v],[.312,.155,.312],
          {shape:'roller',hexBore:.154,material:'Steel',color:'#414d53'})
    })
  }
  const drive=model.drives.find(d=>d.bodies?.includes('Uppermotor'))
  drive.packaging='Recessed WCP-0940 direct drive with 15-lobe sockets and open three-point strike rails.'
  model.shooter={mountFaceIn:face,guardOutsideIn:end+.155,backboneSeatIn:seat,driveBearingSeatIn:pocket,
    shaftEndIn:shank-inset,oppositeShaftEndIn:shank,canApertureIn:opening,socketDepthIn:depth,
    driveRatio:1,service:'Support the drum and saddle before releasing three ties. Remove the open spider, retain the spacers, disconnect leads and unbolt the motor plate. Validate connector bend, tie preload and weld distortion before fabrication.'}
}
