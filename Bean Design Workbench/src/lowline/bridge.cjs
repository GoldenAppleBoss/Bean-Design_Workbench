// Summit B cross-feed supports. All drafting dimensions below are inches.
// One laser-cut cheek per side carries BOTH shafts. No stacked diagonal plates.
module.exports=function bridge(model){
 const mm=n=>+(25.4*n).toFixed(6)
 const arr=p=>p.map(mm), role='capture', rotate=s=>[[1,0,0],[0,0,s],[0,-s,0]]
 const pick=id=>model.parts.find(p=>p.id===id)
 const add=(id,label,center,size,kg,extra={})=>{
   let b={id,label,center:arr(center),size:arr(size),kg,shape:'box',role,angles:[0,0,0],color:'#b2bec8',material:'6061-T6',...extra}
   model.parts.push(b);return b
 }
 const stock=(b,key,s)=>Object.assign(b,{vendor:key,material:'Supplier model',rotation:rotate(s)})
 const M=pick('Q13').center,B=pick('bridge').center,
       [x,z]=[M[0]/25.4,M[2]/25.4], [u,v]=[B[0]/25.4,B[2]/25.4]
 const plane=8.215, t=.16, bearing=plane+t/2-.074
 const dp=20, pitch=28/dp, angle=Math.PI+Math.asin(.030/pitch)
 const hx=x+pitch*Math.cos(angle),hz=z+pitch*Math.sin(angle)
 for(let i=model.parts.length-1;i>=0;i--){
   const id=model.parts[i].id
   if(/^B-foot/.test(id)||['Q15','Q74','Q20'].includes(id))model.parts.splice(i,1)
 }
 for(const s of [-1,1]){
   const left=s>0, plate=pick('B-post'+s), guide=pick(left?'Q67':'Q4')
   const top=z+.63
   let profile=[[10.05,14.0],[11.84,14.0],[11.84,14.95],[u+.40,v-.49],[u+.64,v-.18],
    [u+.64,v+.36],[u+.34,v+.59],[12.90,17.23],[11.71,17.28],[11.48,top],
    [left?10.05:hx-.55,top],...left?[]:[[hx-.55,hz-.48],[10.05,16.86]]]
   const cx=((left?10.05:hx-.55)+u+.64)/2, cz=(14+top)/2
   const rel=(a,h,d)=>[a-cx,h-cz,d]
   const holes=[rel(x,z,.875),rel(u,v,.875)]
   if(!left)holes.push(rel(hx,hz,.76))
   guide.holesY=[]
   for(const [j,px] of [10.55,11.48].entries()){
     const pz=14.64
     holes.push(rel(px,pz,.129))
     guide.holesY.push([px-guide.center[0]/25.4,pz-guide.center[2]/25.4,.129])
     add('B-rivet'+s+'-'+j,'Mouth strap rivet blank',[px,s*8.158,pz],[.125,.28,.125],.001,{shape:'roller'})
     add('B-head'+s+'-'+j,'Rivet head',[px,s*8.318,pz],[.245,.04,.245],.001,{shape:'roller'})
   }
   Object.assign(plate,{center:arr([cx,s*plane,cz]),size:arr([u+.64-(left?10.05:hx-.55),t,top-14]),
    angles:[0,0,0],label:'Twin bearing bridge cheek',web:profile.map(([a,h])=>[a-cx,h-cz]),holesY:holes,kg:left?.079:.096})
   delete plate.eye
   const seat=pick(left?'Q75':'Q16')
   stock(Object.assign(seat,{center:arr([x,s*bearing,z]),size:arr([.965,.2812,.965]),shape:'roller',kg:.014}),'bearing',s)
   delete seat.bore
   pick('bridge-B'+s).center[1]=mm(s*bearing)
   for(const [name,xx,zz] of [['meter',x,z],['bridge',u,v]]){
     let band=s*8.494
     if(name==='bridge')pick('bridge-C'+s).center[1]=mm(band)
     else stock(add('B-clamp'+s,'Meter retention collar',[xx,band,zz],[1,.25,1],.017,{shape:'roller',spin:'meter'}),'collar',s)
   }
 }
 // Move the belt clear of the canopy slide and extend both live shafts to
 // carry the entire .5625 inch pulley. Equal tooth counts preserve speed.
 const beltY=9.39
 for(const b of model.parts.filter(p=>/^B-(P\d|belt)/.test(p.id)))b.center[1]=mm(beltY)
 for(const b of [pick('Q14'),pick('bridge')]){
   b.center[1]=mm(.53);b.size=arr([.5,18.50,.5]);stock(b,'hex',1)
 }
 const sleeve=pick('Q13')
 sleeve.hexBore=.502;delete sleeve.bore
 sleeve.size[1]=mm(14.26)
 // R motor output points toward +Y. Offset to leave its 1.471 inch shaft
 // separate from the live hex. Blank pinion bore still requires spline detail.
 pick('Q19').center=arr([hx,-(plane+t/2),hz])
 for(const teeth of [16,40]){
   const pin=teeth===16, od=(teeth+2)/dp
   const gear=add('B-gear'+teeth,teeth+'T 20 DP spur · profile study',
    [pin?hx:x,-7.4,pin?hz:z],[od,.32,od],pin?.014:.04,
    {shape:'roller',spin:'meter',teeth,dp,spinRatio:pin?-2.5:1,...(pin?{bore:.365}:{hexBore:.502})})
   gear.web=involute(teeth,pin,dp,angle)
 }
 // Recess the right-hand hem around the motor pinion. Return the final
 // cross tie to the next cord so neither end hangs over the rotating teeth.
 for(const id of ['J8','J33']){
   const a=pick(id)
   a.center[0]=mm(8.08);a.size[0]=mm(1.52)
 }
 pick('J10').center[0]=mm(8.70)
 const tie=pick('J101')
 tie.center[1]=mm(.55);tie.size[1]=mm(14.32)
 add('B-tie','Pinion relief web return',[8.77,-7.16,17.662],[.09,1.1,.032],
   .0005,{role:'hopper',material:'Woven restraint',color:'#273342'})
 // Preserve spool OD. Offset its hangers 0.09 in to clear the 40T gear.
 for(const id of ['J16','J29','J30'])pick(id).center[0]=mm(12.22)
 const drive=model.drives?.find(b=>b.bodies.includes('Q13'))
 if(drive)Object.assign(drive,{bodies:['Q13','Q14','Q19','B-gear16','B-gear40','B-P0','B-P1','bridge'],
   packaging:'X44 and 16:40 spur target, dual 18T bridge pulleys. Motor mount, spline, belt length and tension adjustment need confirmation.'})
}

function involute(teeth,pin=false,dp=20,phase=0){
   // 20 degree involute, modest tooth-thickness allowance. The machined
   // root fillet, spline and backlash remain a supplier selection check.
   const od=(teeth+2)/dp,pitch=teeth/(dp*2),base=pitch*Math.cos(Math.PI/9),outer=od/2,root=pitch-1.25/dp
   const inv=r=>{let a=Math.acos(Math.min(1,base/r));return Math.tan(a)-a}
   const flank=r=>Math.PI/(2*teeth)+inv(pitch)-inv(r)-.0008/pitch
   const points=[]
   for(let i=0;i<teeth;i++){
     const a=(i+(pin?.5:0))*2*Math.PI/teeth
     for(let side of [-1,1]){
       for(let j=-1;j<=5;j++){
         const k=side<0?j:4-j,lo=Math.max(root,base),r=k<0?root:lo+(outer-lo)*k/5
         if(k<0&&lo===root)continue
         const phi=a+side*flank(r)+phase
         points.push([r*Math.cos(phi),r*Math.sin(phi)])
       }
     }
   }
   return points
}
module.exports.involute=involute
