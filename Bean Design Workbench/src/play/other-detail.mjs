import {bioStep} from './bio-version.mjs'
import {hardware} from './hardware.mjs'
import {interviews} from './interviews.mjs'

const rules='https://wcproducts.com/pages/cadathon'
export const otherProof={
 chopshop:[interviews.chopshop.reveal,'Reconstructed from Team 254’s CADathon render and design packet. The intake swing, telescoping reach, roller compression and vacuum seal are modeled. No physical test video was located.'],
 captain:[rules,'Commander concept. The magazine, lift and gripper follow the simulated panel sizes and district insertion poses.'],
 hybrid:[rules,'Gadgeteer concept. The panel stage shares its base with a twin-lane bubble conveyor. Packaging and timing are estimates.'],
 mystic:[rules,'Mystic concept. A dedicated twin-lane feed follows the simulated bubble travel and shot tangent.'],
 strata:['https://www.youtube.com/watch?v=yemH1sbKSQ4','BEAN Onyx v27 engineering preview. Transmission load ratings remain unverified. The linked reveal is a packaging reference only. Open Ring pickup to inspect tread flex and tube tension.'],
 sounder:['https://www.youtube.com/watch?v=yemH1sbKSQ4','BEAN Sounder uses its own sloped lift, shoulder and wrist model. The linked video shows a related lift layout, not this concept.'],
 biobean:[bioStep,'See the bill of materials for individual part references and estimated masses. Pickup and flywheel axes use the CAD centers. The witness marks show simulated shaft rotation.']
}

// The three fictional WCP machines use the same panelLift carried by the live
// renderer. Only the inspector adds it here. No second lift in a match.
export function otherDetail(root,b,updates,kit){
 if(!['captain','hybrid','mystic'].includes(b.m.id))return
 const {chassis,shaft,shapes,colors,steel,panelLift}=kit
 const {group,attach,motor,truss,belt,hub}=hardware(root,updates,kit)
 const panels=b.m.id!=='mystic',bubbles=b.m.id!=='captain'
 const ink=0x192633,al=0xbecad4,black=0x131a21,sides=[-1,1]
 const accent={captain:0x127f85,hybrid:0x8847ae,mystic:0xe39828}[b.m.id]
 const X=b.hx,Y=b.hy,shell=group(root)
 shell.name='Drive modules and bumpers'
 const rod=(parent,...a)=>shaft(parent,updates,...a)
 attach(shell,(put,bar)=>{
  put(0,0,.072,2*X-.24,2*Y-.24,.007,ink)
  for(const s of sides){
   put(s*(X-.04),0,.113,.08,2*Y-.16,.127,colors[b.team])
   put(0,s*(Y-.04),.113,2*X,.08,.127,colors[b.team])
   put(s*(X-.095),0,.116,.027,2*Y-.185,.049,steel)
   put(0,s*(Y-.095),.116,2*X-.21,.027,.049,steel)
   for(const t of sides){
    const x=s*b.axleX,y=t*b.axleY
    put(x,y,.102,.118,.118,.019,al,0,shapes.post)
    put(x,y,.119,.098,.098,.017,ink,0,shapes.post)
    for(const d of sides){
     put(x*.89+d*.031,y*.9,.154,.054,.054,.086,black,0,shapes.post)
     put(x*.89+d*.031,y*.9,.2,.05,.05,.005,accent,0,shapes.post)
    }
   }
   put(-.043,.232*s,.097,.244,.084,.041,ink)
   for(let i=0;i<8;i++)put(-.134+i*.027,.241*s,.121,.016,.041,.012,i%4?al:accent)
   bar(-.198,.225*s,.116,-.146,.08*s,.119,.007,s===1?0xa02e3d:black)
  }
 }).userData.frame=true
 for(const s of sides)for(const t of sides)rod(shell,s*b.axleX,t*b.axleY,.05,.05,.041,'wheel',black)
 if(panels){
  const tower=group(root)
  tower.name='Panel lift and magazine'
  attach(tower,(put,bar)=>{
   for(const s of sides){
    const y=.34*s
    put(-.296,y,.762,.043,.034,1.24,ink)
    put(-.263,y,.761,.018,.029,1.21,steel)
    truss(put,-.298,y,.892,.27,.161,.038,.008,accent,11)
    belt(bar,-.296,y+s*.025,.214,-.296,1.326,.026)
    for(const z of [.214,1.326])hub(put,-.296,y+s*.025,z,.027,s,al)
    motor(put,-.296,.281*s,.224,s)
    for(const t of sides){
     put(.205*t,y,.345,.025,.022,.407,ink)
     put(.205*t,y,.555,.03,.031,.022,accent)
    }
    if(!bubbles)for(let i=0;i<3;i++){
     const z=.236+i*.092
     put(.01,.275*s,z,.258,.091,.009,al)
     bar(-.126,.334*s,z,.149,.334*s,z,.011,accent)
     for(const x of [-.093,.092])hub(put,x,.323*s,z+.013,.011,s,black)
    }
    for(let i=0;i<11;i++)put(-.297,.358*s,.34+.084*i,.006,.006,.006,al,0,shapes.roller)
   }
   put(-.296,0,1.367,.044,.717,.034,accent)
  })
  if(chassis.inspect){
   const lift=panelLift(b.team)
   lift.root.name='Panel carriage'
   root.add(lift.root)
   updates.push(q=>lift.set(.76*q.deploy,0,.254+.682*q.deploy,-.35*Math.sin(Math.PI*q.deploy)))
  }
 }
 if(!bubbles)return
 const pickup=group(root,.318,0,.238),feed=group(root),launch=group(root)
 pickup.name='Pivoting intake';feed.name='Twin bubble channels';launch.name='Bubble launcher'
 attach(pickup,(put,bar)=>{
  for(const s of sides){
   truss(put,0,.302*s,0,.272,-.001,.052,.009,accent,5)
   belt(bar,0,.314*s,0,.272,-.001,.021)
   for(const x of [0,.272])hub(put,x,.31*s,0,.024,s,al)
   motor(put,0,.249*s,0,s)
  }
 })
 rod(pickup,.272,0,-.001,.048,.58,'pickup',0x158073)
 updates.push(q=>pickup.rotation.y=-(1-q.deploy)*1.51-(q.skid||0)/.272)
 attach(feed,(put,bar)=>{
  for(const s of sides){
   truss(put,-.184,.251*s,.21,.216,.21,.062,.012,ink,7)
   truss(put,.216,.251*s,.21,.321,.145,.049,.012,accent,3)
   truss(put,-.218,.251*s,.219,-.221,.426,.047,.012,al,5)
   put(.091,.222*s,.36,.456,.014,.026,accent)
   bar(.318,.222*s,.368,.287,.222*s,.199,.015,steel)
   belt(bar,-.14,.266*s,.226,.22,.226,.019)
   for(let i=0;i<6;i++)hub(put,-.14+.072*i,.259*s,.226,.018,s,ink)
  }
  put(.063,0,.287,.417,.009,.121,al)
 })
 for(let i=0;i<6;i++)rod(feed,-.14+.072*i,0,.226,.031,.482,q=>-q.belt*.036/.031,i%2?ink:accent)
 rod(feed,.323,0,.173,.031,.48,'feed',ink)
 for(const s of sides){
  const x=-.225+.146*s/Math.SQRT2,z=.425+.146*s/Math.SQRT2
  rod(launch,x,0,z,.06,.46,q=>s*q.rotor,black)
  attach(launch,(put,bar)=>{
   for(const y of sides){
    truss(put,-.22,.246*y,.42,x,z,.062,.009,accent,3)
    hub(put,x,.254*y,z,.032,y,al)
    motor(put,x,.304*y,z,y)
    bar(-.332,.24*y,.164,-.22,.24*y,.42,.019,ink)
   }
  })
 }
}
