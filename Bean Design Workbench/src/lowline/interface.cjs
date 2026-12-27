// Summit D pivot shafts. All machine callouts are inches unless marked mm.
// Registers and clocks came from the local WCP-0941, 1118 and 0563 B-reps.
module.exports=function interfaces(m) {
 const arr=a=>a.map(x=>x*25.4), get=id=>m.parts.find(a=>a.id===id)
 const x=10.999,z=9.65,face=11.22,seat=face+.21875,pitch=12.24
 const c=Math.cos(Math.PI/30),s=Math.sin(Math.PI/30)
 const main=[x,z,103.5],apron=[12.39,8.94,115]
 function add(id,label,center,d,h,other) {
   const a={id,label,role:'intake',shape:'roller',size:arr([d,h,d]),center:arr(center),angles:[0,0,0],
    kg:.005,material:'7075-T6',color:'#b2bec8',tasks:['acquire'],...other}
   m.parts.push(a)
   return a
 }
 function position(part,pivot) {
   part.pivot=pivot
   part.work_center=part.center.slice()
   part.work_angles=[0,pivot[2]+part.angles[1],0]
   delete part.cg
 }
 for(const side of [-1,1]){
   const L=side>0,tag=L?'L':'R',plate=get(L?'i188':'i163'),motor=get(L?'fold':'pickup')
   const prior=Math.abs(motor.center[1])/25.4
   motor.center[1]=25.4*side*face; plate.center[1]=25.4*side*(face+.109375)
   delete motor.cg; delete plate.cg
   // Shift inboard as a unit, preserving both mounting post lands. Keep the
   // inboard edge of the journal clear of the rear terminal housing.
   const journal=get(L?'i185':'i160')
   journal.center[1]=side*8.155*25.4
   plate.holesY[0][2]=.753
   for(const end of [-1,1]){
     const pillar=get(tag+'motor-pillar'+end)
     pillar.center[1]-=side*(prior-face)*25.4/2
     pillar.size[1]-=(prior-face)*25.4
     plate.holesY.push([end*.6875,0,.201])
     add('pivot-screw-'+tag+end,'X44 mount · #10-32 low head, thread root model',
       [x+end*.6875,side*seat,z],.315,.495,
       {material:'Steel',interfaceCAD:'screw',side,color:'#4a535e'})
   }
   // Each unscaled 1 inch adapter has a spline axis along supplier X.
   // Shaft flats on the 18T pulley and axle align after a +6 degree clock.
   const ad=add('pivot-adapter-'+tag,'WCP-1118 · SplineXS to 1/2 in rounded hex',
     [x,side*(L?12.03:12.086),z],.540,1,{
       material:'Steel',interfaceCAD:'1118',sku:'WCP-1118',
       sourceHash:'9fbba8fd697f14fbba9002e17864c9a635a8bd4c7cf9ae788aca2a9af97841f1',
       rotation:[[0,s,c],[side,0,0],[0,side*c,-side*s]],color:'#7e8791',...(L?{}:{spin:'grip'})})
   position(ad,main)
   const driver=get(L?'i095':'i113')
   driver.center=arr([x,side*pitch,z])
   position(driver,main)
   // Custom 6061 sleeve on the stationary plate, clear of the moving arm.
   add('pivot-guide-'+tag,tag+' inboard pivot guide · 6061 annulus',
     [x,side*(seat+11.935)/2,z],.841,11.935-seat,{bore:.640,material:'6061-T6'})
   // Bonded locating collars retain each pulley on both sides of its hub.
   const half=L?.18:.28125
   for(const edge of [-1,1]){
     const off=.060
     const shim=add('pivot-collar-'+tag+edge,tag+' pulley locating ring · bonded',
       [x,side*(pitch+edge*(half+off/2)),z],.614,off,
       {hexBore:.502,angles:[0,side*6,0],...(L?{}:{spin:'grip'})})
     position(shim,main)
   }
   if(!L) driver.rotation=[[c,-s,0],[0,0,-1],[s,c,0]]
 }
 // Same 10:9 effective ratio as the former pair. GT2 design envelope only.
 // A 30T and 27T pair allows a full hex wall without the old 9T profile.
 for(const [id,N,flange] of [['i095',30,.856],['i096',27,.786]]) {
   let b=get(id)
   b.label='Apron '+N+'T · 2 mm pitch × 6 mm belt'
   b.size=arr([flange,.360,flange])
   b.material='7075-T6'; b.interfaceCAD='apron'; b.teeth=N
   b.pitchMM=2; b.faceMM=7.2
   b.contactRadiusMM=N/Math.PI-.254
   b.color='#8c98a3'
   if(N===30) {delete b.bore;b.hexBore=.502;b.angles=[0,6,0];position(b,main)}
   else position(b,apron)
 }
 position(get('tie'),apron)
 get('tie').label='Apron torque shaft · bonded to driven pulley and apron'
 m.intakeInterfaces={
  adapter:'Two WCP-1118 adapters. Spline phase +6° in motor coordinates. Stock 1 inch, steel density allowance pending material verification.',
  apron:'30:27, pitch 2 mm, 6 mm belt. Custom pitch and tooth envelope. Confirm belt selection, tension and hob tooling.',
  release:'Validate retaining compound, adapter axial restraint, guide bearing fit and deployment torque. The specified reduction is not modeled by these interfaces.'}
}
