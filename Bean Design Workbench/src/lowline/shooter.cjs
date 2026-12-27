// Lowline, opposed banks. Shop dimensions and bearing stations are inches.
// The X60's origin is the motor flange, not the center of the can. Its
// output points along -s * Y. Body and connectors stay in the supplier CAD.
module.exports = function shooter(model) {
  const mm = x => +(x*25.4).toFixed(6), dim=a=>a.map(mm)
  const pick=id=>model.parts.find(b=>b.id===id)
  const remove=id=>{const i=model.parts.findIndex(b=>b.id===id);if(i<0)throw Error(id);model.parts.splice(i,1)}
  const along=s=>[[1,0,0],[0,0,s],[0,-s,0]]
  const support=8.519, t=.1875, inside=support-t/2, seat=support+t/2,
        carrier=.5125, flange=seat+carrier, face=flange+t, cap=12.515, end=cap+.095
  const radius=1.485, height=1.565, wall=.090
  // WCP-2057: flange underside at +.0781 from the BREP datum.
  const bearing=seat-.0781, front=bearing+.1406, back=bearing-.1406
  const shank=8.990, depth=1.215, shaftAF=.499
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
    Object.assign(shaft,{label:name+' 7075 half hex · internal 15-lobe SplineXS socket',size:dim([shaftAF,2*shank,shaftAF]),
      material:'7075-T6',color:'#7e8a94',hex:shaftAF,turnedOD:.537,splineSocket:coupling(s),kg:.176})
    motor.center[1]=mm(s*face)
    motor.size=dim([2.367,2.9377016,2.630])
    for(const side of [-1,1]){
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
    // Carrier clamps the 3/16 backbone to the two existing diagonal holes.
    // Recess the two X60 screw heads within the carrier, on the 2-in BCD.
    const posts=[]
    for(const dx of [-1.21,1.21])for(const dz of [-1.28,1.28])posts.push([dx,dz,.201])
    const frameHoles=[[-.51,.83,.196],[.51,-.83,.196]]
    const plate=pick(s>0?'s355':'s336')
    Object.assign(plate,{center:dim([x,s*(flange+t/2),z]),size:dim([2*radius,t,2*height]),bore:.754,
       holesY:[[-1,0,.201],[1,0,.201],...posts],label:name+' X60 piloted 3/16 plate',color:'#adbcc7'})
    remove(s>0?'s356':'s337');remove(s>0?'s357':'s338')
    add('carrier','bearing bridge · tapped 10-32',[0,seat+carrier/2,0],[2*radius,carrier,2*height],
        {bore:1.205,holesY:[...frameHoles,[-1,0,.42],[1,0,.42],...posts]})
    for(const direction of [-1,1]){
      for(const kind of ['washer','bolt']){
        const item=pick(stem+direction+kind)
        const off=kind==='washer'?.015748:.031496
        item.center[1]=mm(s*(flange-off))
        const dx=.51*direction
        model.parts.push({...item,id:stem+'anchor'+direction+kind,label:name+' backbone '+kind,
          center:dim([x+dx,s*(inside-off),z-.83*direction])})
      }
    }
    // The shell is clamped on its ends by four tie screws. The stand-offs
    // seat the cover without transferring side loads to the Kraken case.
    // Down/up service holes and a vented outer plate leave cable access.
    add('wall','3-sided impact coverage + roof · hollow extrusion',[0,(face+cap)/2,0],
       [2*radius,cap-face,2*height],{wallY:wall,holesZ:[[0,s*.96,.78]],color:'#536b80'})
    const vent=[]
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(u*u+v*v<=5)vent.push([u*.355,v*.355,.20])
    add('lid','removable ventilated end shield',[0,(cap+end)/2,0],[2*radius,end-cap,2*height],
       {holesY:[...posts,...vent],color:'#8498ab'})
    posts.forEach(([u,v],i)=>{
      add('post'+i,'shield compression post',[u,(face+cap)/2,v],[.32,cap-face,.32],
          {shape:'roller',bore:.201})
      const length=end-flange+.35
      add('tie'+i,'#10-32 cover tie · .35 in engagement',[u,end-length/2,v],[.19,length,.19],
          {shape:'roller',bore:0,material:'Steel',color:'#515e66'})
      add('cap'+i,'tie screw drive head',[u,end+.0775,v],[.312,.155,.312],
          {shape:'roller',hexBore:.154,material:'Steel',color:'#414d53'})
    })
  }
  const drive=model.drives.find(d=>d.bodies?.includes('Uppermotor'))
  drive.packaging='WCP-0940 direct drive, 15-lobe socket in 7075 hex. Both X60s inside removable 6061 guards.'
  model.shooter={mountFaceIn:face,guardOutsideIn:end+.155,backboneSeatIn:seat,shaftEndIn:shank,
    socketDepthIn:depth,driveRatio:1,service:'Remove four cover screws, shell and posts. Unbolt backbone anchors to withdraw motor and carrier together. Verify cable bend and socket fit on hardware.'}
}
