// Winch. Keep chain centerline and pitch centers fixed. All layout numbers
// here are inches. The model stores centers, overall extents and CG in mm.
module.exports = function gearbox(model) {
  const p=model.parts
  const index=new Map(p.map(b=>[b.id,b]))
  const mm=v=>v*25.4
  const xyz=a=>a.map(mm)
  const lb=.45359237
  const x=-6.48, z=5.6
  const local=[[0,-1,0],[0,0,1],[-1,0,0]]
  const set=(id,label,pos,dims,options={})=>{
    let b=index.get(id)
    if(!b){
      b={id,role:'climb',tasks:['hang'],angles:[0,0,0],color:'#b2bec8',
        material:'6061-T6',shape:'box',kg:0}
      p.push(b)
      index.set(id,b)
    }
    Object.assign(b,{label,center:xyz(pos),size:xyz(dims)},options)
    delete b.cg
    return b
  }
  const supplier=(id,label,vendor,y,kg)=>{
    const b=set(id,label,[x,y,z],[2,.75,2.5],{vendor,rotation:local,kg,
      shape:'box',material:'Supplier model',color:'#59636c'})
    b.cg=b.center.slice()
  }
  const motor=index.get('Z174')
  Object.assign(motor,{center:xyz([x,1.80,z]),rotation:local,vendor:'X60winch'})
  supplier('Z175','PlanetaryX 16:1 · input and SplineXS coupler','pxIn',2.175,.506*lb*.42)
  supplier('PX-first','PlanetaryX first 4:1 cartridge','px4',2.925,.360*lb)
  supplier('PX-second','PlanetaryX second 4:1 cartridge','px4',3.675,.360*lb)
  supplier('PX-output','PlanetaryX · bearing carrier and female hex','pxOut',4.425,.506*lb*.58)
  // The input flange is 2.975 mm thick at the two 2-inch-circle mounts.
  // Capture 6.55 mm of the blind motor thread with a 1/8 inch grip spacer.
  for(const side of [-1,1]){
    const face=1.8+2.975/25.4
    set('PX-pilot'+side,'#10 motor spacer',[x,face+.0625,z+side],
      [.310,.125,.310],{shape:'roller',bore:.201,kg:.00025})
    set('PX-motor'+side,'#10-32 x .50 input to X60',[x,face+.125,z+side],
      [.312,.69,.312],{vendor:'bolt',rotation:[[1,0,0],[0,0,1],[0,-1,0]],
      color:'#272e35',material:'Supplier model',kg:.003})
  }

  // First 0.48 inch seats in the half-inch output socket. The sprocket
  // center and chain plane remain at 5.24 inches from the robot center.
  const shaftLength=1.325
  const angle=97.2, rad=angle*Math.PI/180, c=Math.cos(rad), s=Math.sin(rad)
  set('Z176','WCP-2144 output shaft',[x,4.31+shaftLength/2,z],
    [.50,shaftLength,.50],{vendor:'hex',rotation:[[c,-s,0],[0,0,1],[-s,-c,0]],material:'Supplier model',kg:.51*lb*shaftLength/36})
  const sprocket=index.get('Z177')
  delete sprocket.bore
  Object.assign(sprocket,{hexBore:.502,angles:[0,angle,0]})

  // A front strap joins the output housing directly to the pedestal. The
  // axial pair and the two outer diagonals clear the chain's inboard spans.
  const plate=set('PX-bracket','PlanetaryX upright',[x,4.8625,z],[1.92,.125,2.84],
    {holesY:[[0,0,1.34]],kg:.023})
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const dx=sx>0?0:-Math.SQRT1_2, dz=sz*(sx>0?1:Math.SQRT1_2)
    plate.holesY.push([dx,dz,.201])
    // WCP-1483 two-stage bolts sit against the reverse side of the input
    // block and run through both cartridges into the tapped output housing.
    set('PX-stack'+sx+'-'+sz,'WCP-0269 · two-stage tie screw',
      [x+sx*.84375,4.425-53.775/25.4,z+sz*1.09375],
      [.312,2.19,.312],{vendor:'pxBolt',rotation:[[1,0,0],[0,0,-1],[0,1,0]],
        color:'#272e35',material:'Supplier model',kg:.00810})
    set('PX-face'+sx+'-'+sz,'#10-32 x .50 face screw',[x+dx,4.925,z+dz],
      [.31,.65,.31],{vendor:'bolt',rotation:[[1,0,0],[0,0,1],[0,-1,0]],
        color:'#272e35',material:'Supplier model',kg:.003})
  }
  set('Z181','PlanetaryX saddle',[x,4.0625,4.265],[1.83,1.475,.17],{kg:.021})
  set('Z182','Powertrain support',[x,4.16,3.08],[1.64,1.53,2.2])
  const drive=model.drives.find(d=>d.function.includes('synchronized'))
  drive.packaging='WCP-1476 half-inch hex output, two WCP-1474 stages, chain at Y 5.24 in'
}
