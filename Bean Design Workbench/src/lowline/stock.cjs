// Summit C. Dimensions in the exchange model are mm, masses are kg.
// Supplier CAD and released component masses are independent. In particular
// the X2i STEP has two motors, but WCP's comparison omits both and the support.
module.exports = function stock(model) {
  const parts = model.parts, inch = 25.4, lb = .45359237
  require('./gearbox.cjs')(model)
  const ids = new Map(parts.map(p => [p.id,p]))
  const I = [[1,0,0],[0,1,0],[0,0,1]]
  const mount = (id,vendor,label,center,size,kg,rotation=I) => {
    const p = ids.get(id)
    if (!p) throw new Error('Missing component '+id)
    Object.assign(p,{label,vendor,center,size,kg,rotation,angles:[0,0,0],
      material:'Supplier model',shape:'box',color:'#272e35'})
  }
  // https://docs.wcproducts.com/welcome/gearboxes/wcp-swerve-x2/overview-and-features/general-specs
  // The bottom-mount variant has WCP-1706 beneath the corner kit. WCP-1705
  // is the corner kit's own bottom plate, not another mounting accessory.
  const moduleLb = 3.398 + .295 + 1.2 + .75
  const weight = {swerve:moduleLb*lb, X60:1.2*lb, X44:.75*lb,
    flex2:.039*lb, flex3:.188*lb, gateServo:.060}
  for (const p of parts) {
    if (Object.hasOwn(weight,p.vendor)) p.kg=weight[p.vendor]
    if (p.vendor==='hex') p.kg=.510*lb*Math.max(...p.size)/(36*inch)
    if (p.vendor==='swerve') p.label=p.label.split(' · ')[0]+' · aluminum ratio gears, bottom support, X60 drive, X44 steer'
    if (p.vendor==='flex2') p.size[1]=.5*inch
  }

  Object.assign(model.drives.find(d=>d.function==='Steering'),
    {motor:'Kraken X44',packaging:'WCP X2i factory 1.375-inch bolt circle'})
  const surface = id => ids.get(id).center[2]+ids.get(id).size[2]/2
  mount('c091','pigeon','CTRE Pigeon 2',[-143.002,0,surface('f069')+6.477],
    [44.958,46.863,12.954],.035)
  const hub = {...ids.get('c091'),id:'control-servo-hub',tasks:['meter','score','deny']}
  ids.set(hub.id,hub)
  parts.push(hub)
  mount(hub.id,'servoHub','REV-11-1855 · CAN servo hub, 7.4 V',
    [5.15*inch,-5.95*inch,surface('f068')+9.1086],[47.625,87.9371,18.2172],.044)

  // LL4 STEP already includes the lens. Its optical axis is source +Y.
  const lens = parts.indexOf(ids.get('c360'))
  if (lens>=0) parts.splice(lens,1)
  mount('vision','camera','Limelight 4 · vision',
    [-10.71*inch,10.30*inch,surface('s358')+24.0527],[32.61,80.1054,48.1054],
    .30*lb,[[0,-1,0],[1,0,0],[0,0,1]])

  // Both REV-31-1505 sensors use address 0x52. Allocate independent buses.
  // Extend each guide downward, preserving the top lip and rivet positions,
  // to carry a 32 mm mounting pattern with a separate optical port.
  for (const [s,id,guideId,bus] of [[-1,'Q21','Q4','onboard'],[1,'Q78','Q67','MXP']]) {
    const guide=ids.get(guideId)
    const h=.45
    guide.center[2]-=h*inch/2
    guide.size[2]+=h*inch
    guide.kg+=h*.1*2.45*.04424
    for (const hole of guide.holesY) hole[1]+=h/2
    // Keep a 0.26-inch lower edge distance to the 1/8-inch rivets. Clear
    // the sensor's connector, which projects beyond the guide's outside face.
    const post=ids.get('B-post'+s)
    const oldFloor=Math.min(...post.web.map(([,v])=>v))
    const newFloor=14.38-post.center[2]/inch
    for(const vertex of post.web) if(vertex[1]===oldFloor) vertex[1]=newFloor
    const x=11.82*inch,z=14.02*inch
    for(const dx of [-16,0,16])
      guide.holesY.push([(x+dx-guide.center[0])/inch,(z-guide.center[2])/inch,(dx?3.4:10)/inch])
    const y=guide.center[1]+s*(guide.size[1]/2+8.3)
    mount(id,'tof','REV-31-1505 · '+bus+' distance sensor',[x,y,z],
      [39.4,16.6,15],.008,[[-s,0,0],[0,-s,0],[0,0,1]])
  }
  model.stockNotes={
    module:'WCP-1702 inverted corner, WCP aluminum ratio set assumed, WCP-1706 bottom support, X60 drive and X44 steer. STEP shows vendor assembly profile. Steel gears add 0.768 lb per corner.',
    shafts:'WCP-2144 7075-T6 hollow rounded hex. No #10 tapped end retention in this 0.314-inch bore.',
    wheels:'WCP-1284 stretch wheels modeled with an installed 1/2-inch bore. WCP-1299 solid core on the shooter.',
    controls:'REV-11-1855 feeds four REV-41-3336 servos. Simultaneous stall 14.8 A versus 15 A combined hub rating. Separate I2C buses for identical REV sensor addresses.',
    estimates:'Pigeon, flight sensors, mounting hardware and cabling remain mass allowances.'
  }
}
