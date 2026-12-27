// Carrier nested about live meter. All hinge locations are shop inches.
// Trim the original fixed bridge mount to a meter support and add the
// retracting nose guard. Both plates are cut and drilled in their work pose.
module.exports=function(m){
 const mm=v=>+(v*25.4).toFixed(6),rad=Math.PI/180
 const at=id=>m.parts.find(p=>p.id===id)
 const [cx,cz]=m.transport.meter,F=64.8
 const c=Math.cos(F*rad),s=Math.sin(F*rad)
 const folded=(x,z)=>[cx+(x-cx)*c+(z-cz)*s,cz+(z-cz)*c-(x-cx)*s]
 for(const b of m.parts.filter(b=>/^(kick|bridge|K-|B-P1|B-belt)/.test(b.id))){
  const [x,y,z]=b.center.map(v=>v/25.4)
  if(b.pivot){
   const [u,v,a]=b.pivot,[X,Z]=folded(u,v)
   b.center=[x+X-u,y,z+Z-v].map(mm)
   b.pivot=[X,Z,a+F]
   b.outerPivot=[cx,cz,-F]
  }else{
   b.work_center=b.center;b.work_angles=b.angles
   const [X,Z]=folded(x,z)
   b.center=[X,y,Z].map(mm)
   b.angles=[0,b.angles[1]+F,0]
   b.pivot=[cx,cz,-F]
  }
 }
 for(const side of [-1,1]){
  const mouth=at(side===1?'Q67':'Q4')
  mouth.holesY=mouth.holesY.map(([u,v,d])=>[u,v+mouth.center[2]/25.4-14.8,d])
  mouth.center[2]=mm(14.8);mouth.size[2]=mm(1.1)
  const mount=at('B-post'+side)
  mount.web.splice(3,5,[11.84-mount.center[0]/25.4,1.155])
  mount.holesY=mount.holesY.filter(([x])=>x+mount.center[0]/25.4<12)
  mount.kg*=.52;mount.label='Stationary meter support'
 }
 // Move both telescoping guides inboard. Retain 0.025 per-side
 // running clearance on 0.27 rails in 0.36 wide guide stock.
 for(const [n,w]of [[13,.36],[14,.27],[15,.31],[16,.26]])for(const i of [n,n+13]){
  const g=at('J'+i)
  g.center[1]=mm(Math.sign(g.center[1])*8.54);g.size[1]=mm(w)
 }
 at('J31').size[1]=mm(17.38)
 const axle=at('Q14')
 axle.center[1]=mm(.30);axle.size[1]=mm(18.96)
 const pivot=[10.999,9.65,103.5]
 function bar(id,label,x,y,z,size,kg,extra={}){
  const [px,pz,d]=pivot,c=Math.cos(d*rad),s=Math.sin(d*rad)
  m.parts.push({id:'Guard-'+id,label,role:'intake',shape:'box',kg,
   center:[px+(x-px)*c-(z-pz)*s,y,pz+(z-pz)*c+(x-px)*s].map(mm),
   angles:[0,-d,0],pivot,work_center:[x,y,z].map(mm),work_angles:[0,0,0],
   color:'#b2bec8',material:'6061-T6',size:size.map(mm),...extra})
 }
 const H=11.6275,W=25.78
 // Ream the torque tie for flush, tapped end plugs. End plug joints
 // are bonded in the assembly study. Bond and tube strength require test.
 const brace=at('brace'),[bx,,bz]=brace.work_center.map(v=>v/25.4)
 brace.size[1]=mm(2*H);brace.bore=.640;brace.label='Torque bridge · .710 × .035 tube'
 brace.kg=Math.PI/4*(.71**2-.64**2)*2*H*.04424
 const wallY=.063,area=1.25-(1.25-2*wallY)*(1-2*wallY)
 bar('tube','Bash tube · 1.25 × 1 × .063',W,0,8.23,[1.25,H*2,1],.04424*area*H*2,{wallY})
 for(const t of [-1,1]){
  bar('lug'+t,'Bash tube tapped end plug',W,t*(H-.25),8.23,[1.120,.50,.870],.0205,{web:[[-.560,-.435],[.560,-.435],[.560,.435],[-.560,.435]],holesY:[[-.35,0,.159],[.35,0,.159]]})
  const rotation=[[1,0,0],[0,0,t],[0,-t,0]]
  bar('tiePlug'+t,'Torque tie end plug',bx,t*(H-.25),bz,[.637,.50,.637],.0066,{shape:'roller',bore:.159})
  bar('tieBolt'+t,'#10-32 x .5 in · torque tie',bx,t*(H+.156496),bz,[.312,.69,.312],.003,{shape:'roller',vendor:'bolt',rotation})
  bar('tieWasher'+t,'Torque tie washer',bx,t*(H+.140748),bz,[.375,.031496,.375],.0006,{shape:'roller',vendor:'washer',rotation})
  for(const h of [-1,1]){
   const x=W+h*.35
   bar('bolt'+t+'_'+h,'#10-32 x .5 in · guard',x,t*(H+.156496),8.23,[.312,.69,.312],.003,{shape:'roller',vendor:'bolt',rotation})
   bar('washer'+t+'_'+h,'Guard washer',x,t*(H+.140748),8.23,[.375,.031496,.375],.0006,{shape:'roller',vendor:'washer',rotation})
  }
 }
}
