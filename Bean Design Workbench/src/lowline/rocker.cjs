// K mechanism. Recalculate the packed pose from the transport datum and
// 18T HTD-5 pitch circles. Frame coordinates in inches. Body dimensions in mm.
module.exports=function rocker(m){
 const mm=x=>+(x*25.4).toFixed(6),rad=Math.PI/180
 const [kx,kz]=m.transport.kicker
 const count=123, pitch=5/25.4, teeth=18
 const length=(count-teeth)*pitch/2
 const [bx,bz]=m.transport.bridge,dx=bx-kx,dz=bz-kz,D=Math.hypot(dx,dz)
 const pitchCenters=63/20,u=(length**2+D**2-pitchCenters**2)/(2*D),v=Math.sqrt(length**2-u*u)
 const x=kx+(u*dx+v*dz)/D,z=kz+(u*dz-v*dx)/D,A=103.5*7/4
 const pivot=[x,z,A],C=Math.cos(rad*A),S=Math.sin(rad*A)
 const stowed=[x+C*(kx-x)-S*(kz-z),z+S*(kx-x)+C*(kz-z)]
 const center=[x,z],R=teeth*pitch/(2*Math.PI)+.034
 const alongY=s=>[[1,0,0],[0,0,s],[0,-s,0]]
 m.parts=m.parts.filter(b=>!b.id.startsWith('K-')&&b.id!=='kick-C-1')
 const at=(id)=>m.parts.find(b=>b.id===id)
 function add(id,label,pos,size,kg,opts={}){
  const b={id:'K-'+id,label,role:'intake',shape:'box',kg,center:pos.map(mm),size:size.map(mm),angles:[0,0,0],material:'6061-T6',color:'#b2bec8',...opts}
  if(b.vendor){b.material='Supplier model';b.rotation=b.rotation||alongY(1)}
  m.parts.push(b);return b
 }
 function axle(id,label,[X,Z],y,width,diameter,kg,opts){
  return add(id,label,[X,y,Z],[diameter,width,diameter],kg,{shape:'roller',...opts})
 }
 function arm(id,label,p,q,y,w,h,kg,opts={},off=0){
  const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)
  return add(id,label,[(p[0]+q[0])/2-off*dz/L,y,(p[1]+q[1])/2+off*dx/L],[L,w,h],kg,{angles:[0,-Math.atan2(dz,dx)/rad,0],...opts})
 }
 for(const b of m.parts.filter(b=>/^kick($|-)/.test(b.id))){
  if(b.spin){b.spin='meter';b.spinRatio=-1}
  b.center[0]=mm(stowed[0]); b.center[2]=mm(stowed[1]); b.pivot=pivot
 }
 at('kick').size[1]=mm(23.0)
 const bridge=[bx,bz],plane=9.875,pulleyY=11.164,gearY=-10.285
 Object.assign(at('bridge'),{center:[mm(bx),0,mm(bz)],size:[mm(.5),mm(20.95),mm(.5)]})
 const spin={spin:'meter',spinRatio:-1}
 for(const s of [-1,1]){
  const c=s*10.61
  arm('rocker'+s,'Counter roller · link',center,stowed,c,.17,1.18,.091,{pivot,eye:'both'})
  at('kick-B'+s).center[1]=mm(c+.011*s)
  axle('pivot'+s,'Rocker pivot bearing',center,c+.011*s,.2812,.965,.014,{vendor:'bearing',rotation:alongY(s)})
  // Stationary plate tied back into bridge at two fasteners. The two live
  // axes set the gear spacing independently of the rocker sweep.
  const pts=[[12.83,15.75],[13.67,15.18],[x-.57,z-.34],[x-.25,z-.61],
   [x+.34,z-.56],[x+.63,z-.22],[x+.63,z+.28],[bx+.55,bz+.23],
   [bx+.30,bz+.57],[bx-.25,bz+.57],[12.83,16.40]]
  const mx=(12.83+x+.63)/2,mz=(z-.61+bz+.57)/2
  const holes=[[bx-mx,bz-mz,.875],[x-mx,z-mz,.875]]
  const plate=at('B-post'+s)
  for(const [j,[X,Z]]of [[13.1,16.00],[13.58,15.78]].entries()){
   holes.push([X-mx,Z-mz,.201])
   ;(plate.holesY??=[]).push([X-plate.center[0]/25.4,Z-plate.center[2]/25.4,.201])
   const y0=plate.center[1]*s/25.4+plate.size[1]/50.8,y1=plane-.08
   axle('stay'+s+'-'+j,'Bridge cheek spacer',[X,Z],s*(y0+y1)/2,y1-y0,.337,.006,{bore:.159})
   for(const side of [-1,1]){
    const y=side===1?y1+.16:y0-.16,rot=alongY(s*side),tag=[s,j,side].join('_')
    axle('washer'+tag,'Bridge cheek washer',[X,Z],s*(y+side*.015748),.031496,.375,.0006,{vendor:'washer',rotation:rot})
    axle('bolt'+tag,'#10-32 x .5 in · cheek to tapped spacer',[X,Z],s*(y+side*.031496),.69,.312,.003,{vendor:'bolt',rotation:rot})
   }
  }
  add('post'+s,'Counter-roller gearbox cheek',[mx,s*plane,mz],[x+.63-12.83,.16,bz+.57-z+.61],.051,{web:pts.map(([X,Z])=>[X-mx,Z-mz]),holesY:holes})
  for(const [k,P]of [['B',bridge],['K',center]])
   axle('truss'+k+s,'Cheek bearing',P,s*(plane+.006),.2812,.965,.014,{vendor:'bearing',rotation:alongY(s)})
  const l=s<0?1.93:1.36
  axle('shaft'+s,'Rocker input stub · live hex',center,s*(9.56+l/2),l,.5,.011,{vendor:'hex',rotation:alongY(s),...(s<0?spin:{})})
 }
 const involute=require('./bridge.cjs').involute
 const phase=Math.atan2(z-bz,x-bx)
 for(const [j,P]of [bridge,center].entries()){
  axle('reverse'+j,'Counter roller · 63T 20DP spur',P,gearY,.1875,3.25,.061,{spin:'meter',spinRatio:j?-1:1,teeth:63,dp:20,hexBore:.502,web:involute(63,!!j,20,phase+j*Math.PI)})
 }
 for(const [i,P]of [center,stowed].entries()){
  axle('P'+i,'K · 18T pulley',P,-pulleyY,.5625,1.26,.019,{vendor:'pulley18',pivot,...spin})
 }
 for(const s of [-1,1]){
  arm('belt'+s,'K · 123T × 9 mm pitch run',center,stowed,-pulleyY,9/25.4,.068,.007,{pivot,color:'#273342',material:'Transmission'},s*R)
 }
 for(const b of m.parts.filter(b=>b.pivot===pivot)){
  const [X,Y,Z]=b.center.map(u=>u/25.4)
  b.work_center=[x+(X-x)*C+(Z-z)*S,Y,z+(Z-z)*C-(X-x)*S].map(mm)
  b.work_angles=[0,b.angles[1]+A,0]
 }
 m.drives=m.drives.filter(d=>d.function!=='Counter roller')
 const drive=m.drives.find(d=>d.bodies.includes('Q13'))
 drive.bodies.push('K-reverse0','K-reverse1','K-P0','K-P1','kick')
 drive.packaging+=' • 63:63 reversing spurs, 18T HTD 5 mm pulleys, 123T pitch target. 7:4 auxiliary deployment coupling open.'
 return m
}
