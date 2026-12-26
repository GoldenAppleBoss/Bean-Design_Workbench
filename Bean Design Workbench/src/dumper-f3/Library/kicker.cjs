'use strict'
// Folding, counter-rotating infeed stage. All axes are +Y. Inches, radians.
// The stock parts below are actual supplier meshes. The two profiled gears
// in each cheek are custom cut, as is the recessed splash plate.
const K=require('../kernel.cjs'),lib=require('./kicker.json'),wcp=require('./transfer.json')
const [P,J,L,H,Q]=lib.layout,pi=Math.PI
const {strict:assert}=require('node:assert')
const C=['#a7b4be','#42494d','#192123','#82909a']
function gear(P,J,driver){
 const N=34,rp=N/40,root=rp-1.25/20,tip=rp+1/20,base=rp*Math.cos(pi/9)
 const inv=t=>Math.tan(t)-t
 const half=r=>pi/(2*N)+inv(pi/9)-inv(Math.acos(base/r))-.0015/rp
 const center=Math.atan2(P[1]-J[1],P[0]-J[0])+(driver?pi:pi/N)
 const points=[]
 const radial=(a,r)=>points.push([r*Math.cos(a),r*Math.sin(a)])
 for(let k=0;k<N;k++){
   const q=center+2*pi*k/N
   radial(q-half(base)-.004,root)
   for(let j=0;j<=8;j++){
     const r=base+(tip-base)*j/8
     radial(q-half(r),r)
   }
   for(let j=8;j>=0;j--){
     const r=base+(tip-base)*j/8
     radial(q+half(r),r)
   }
   radial(q+half(base)+.004,root)
 }
 const bore=K.circle(0,0,.503/Math.sqrt(3),6)
 if(!driver)for(const a of bore)[a[0],a[1]]=[-a[1],a[0]]
 const cutouts=[bore]
 for(let i=0;i<6;i++)cutouts.push(K.circle(.517*Math.cos(i*pi/3),.517*Math.sin(i*pi/3),.145,24))
 return K.plate('kick.gear.'+K.parts.length,'','Collector','y',0,.25,points,cutouts,C[0],{origin:[0,0]})
}
module.exports=function kicker(M){
 const ids=new Map(M.parts.map(p=>[p.id,p])),mesh=new Map()
 function assign(id,label,pos,part,source,spin,material='Aluminum',color=C[0],review=null){
   let p=ids.get(id)
   if(!p){p={id};ids.set(id,p);M.parts.push(p)}
   for(const a of ['spin','source','review','catalog','sourcing'])delete p[a]
   Object.assign(p,part,{label,pos,color,group:'Collector',angle:[0,0,0],motion:'arm',material})
   if(source)p.source=source
   if(review)p.review=review
   if(spin)p.spin=spin
   return p
 }
 function geom(key,reverse=false){
   const k=key+(reverse?'r':'l')
   if(!mesh.has(k)){
    const d=key==='innerSeat'?lib.inside:key==='inside'?wcp.inside:lib[key]||wcp[key], [v,t]=d.mesh
    const shell=reverse?[v.map((x,i)=>i%3===1?-x:x),t.map((x,i)=>i%3===0?t[i+1]:i%3===1?t[i-1]:x)]:d.mesh
    mesh.set(k,{size:d.size.slice(),mesh:M.mesh.push(shell)-1})
   }
   return mesh.get(k)
 }
 const machine=p=>({size:p.size.slice(),mesh:M.mesh.push(K.mesh[p.mesh])-1})
 const drive=machine(gear(P,J,true)),follower=machine(gear(P,J,false))
 const src=n=>'Transfer · WCP-'+n
 const made=n=>'Kicker · '+n
 const at=([x,z],y)=>[x,y,z]
 const gearSpec='Matched 34T, 20 DP, 20 degree involute pair. Custom 1/4 in blanks with phased .503 AF broaches. Inspect profile, backlash and hub fit.'
 const surface='Cut segmented pickup tread for a 2.000 in contact OD over the 1.25 in aluminum tube. Verify its durometer, bond and running balance.'
 assign('pickup_tube','Pickup roller · 1.25 × 1.125 × 24.77 in',at(P,0),geom('noseTube'),made('round'),'pickup')
 const run=24.75/12
 for(let i=0;i<12;i++)for(const edge of [0,1]){
   if(edge&&i===11)continue
   const id=edge?'pickup.spacer'+i:i?'pickup.'+i:'pickup',width=edge?.024:run-.024
   const key='tread'+edge
   if(!mesh.has(key)){
     const d=K.ring('kick.tread.'+K.parts.length,'','Collector',[0,0,0],edge?1.92:2,1.252,width,'y',C[2],{n:72})
     mesh.set(key,machine(d))
   }
   assign(id,edge?'Pickup tread separator':'Traction tread · 2 in OD · '+(i+1),at(P,(i+.5+.5*edge-6)*run),mesh.get(key),null,'pickup','Urethane',edge?C[1]:C[2],surface)
 }
 for(const [name,axis] of [['kicker',H],['kicker.low',L]]){
   const label=axis===H?'Lift':'Ground'
   assign(name,label+' kicker · 1 × .875 × '+(axis===H?'23.5625':'22.4375')+' in',at(axis,0),geom(axis===H?'tube':'lowTube'),made('round'),'kicker')
   assign(name+'.grip',label+' kicker · continuous 45A wrap',at(axis,0),geom(axis===H?'skin':'lowSkin'),made('1263'),'kicker','Silicone',C[1])
 }
 // Tabs are trapped between the two machined cheeks in four blind pockets.
 // Both faces remain smooth. No screw can protrude into the pickup throat.
 const edge=[[11.17,3.83],[11.17,4.15],[13.28,4.15],[13.28,4.60],[11.17,4.60],[11.17,5.22],[13.28,5.22],[13.28,5.67],[11.17,5.67],[11.17,6.68]]
 const plate=K.plate('kick.guard.'+K.parts.length,'','Collector','x',17.24,.125,edge.concat(edge.map(([y,z])=>[-y,z]).reverse()),[],C[0])
 assign('kicker.guard','Bumper bridge · four captured tabs',plate.pos,machine(plate),null,null,'Aluminum',C[0],
  'Mill a 1/8 in bare 6061-T6 bridge, break the long edges and capture the tabs in the two 0.15 in-deep cheek seats. Verify flex and corner clearance with compressed fuel.')
 const belt=require('./belts.cjs').fitter(M,ids)
 for(const s of [1,-1]){
   const a=s>0?'l':'r',n=a+'.kick.',flip=s<0
   function put(id,label,axis,y,key,source,spin='kicker',rev=flip,mat='Aluminum',color=C[0]){
    return assign(id,label,at(axis,y*s),typeof key==='object'?key:geom(key,rev),source,spin,mat,color)
   }
   function support(tag,axis,y,rev){
     put(tag,'13.75 mm bearing · 7/8 in OD',axis,y,'bearing',src('2057'),null,rev,'Steel',C[3])
   }
   function cap(tag,axis,y,sign,legacy){
     put(tag+'.washer','Flanged screw washer · WCP-0523',axis,y+sign*.015625,'retainer',src('0523'),'kicker',sign*s<0,'Steel',C[3])
     put(legacy||tag+'.screw','End screw · #10-32 × 3/8 in',axis,y-sign*.125,'button',src('0034'),'kicker',sign*s<0,'Steel',C[1])
   }
   function pulley(id,axis,y=12.1875){
     put(id,'15T HTD 5M · 1/2 in hex',axis,y,'teeth',src('1420'),'kicker',flip,'Aluminum',C[1])
     for(const [sfx,t] of [['inside',-1],['outside',1]])put(id+'.'+sfx,'Guide flange · 15T',axis,y+t*.229137,sfx,src('1420'),'kicker',flip,'Steel',C[3])
   }
   function sleeve(id,axis,key,y){
     put(id,'Rounded hex spacer · '+geom(key).size[1]+' in',axis,y,key,made('1142')).angle[1]=pi/6
   }
   put(a+'_cheek','Kicker cheek · machined bearing seats',[17.55,8.345],13.025,'cheek',made('1317'),null)
   put(a+'.nose.stub','Pickup shaft · 1.655 in rounded hex',P,12.8475,'nose',made('0914'),'pickup')
   ids.get(a+'.pickup.plug').pos=at(P,s*12.26)
   for(const [id,axis,p,spin] of [['drive',P,drive,'pickup'],['reverse',J,follower,'kicker']])
     assign(n+id,'34T · 20 DP reversing gear · '+id,at(axis,s*12.635),p,null,spin,'7075-T6 aluminum',C[0],gearSpec)
   put(n+'bridge','Countershaft bearing bridge · 1/4 in 6061-T6',J,11.6,'bridge',made('1317'),null)
   for(const d of [-1,1]){
     const axis=[J[0]+(d<0?-.82:.74),J[1]+.985]
     put(n+'post'+d,'Countershaft standoff · 1.175 in',axis,12.3125,'post',made('0230'),null)
     put(n+'inner'+d,'Bridge screw · #10-32 × 3/8 in',axis,11.475+.15625,'button',src('0034'),null,!flip,'Steel',C[1])
     put(n+'outer'+d,'Cheek screw · #10-32 × 3/8 in',axis,13.15-.15625,'button',src('0034'),null,flip,'Steel',C[1])
   }
   support(n+'inboard',J,11.5906,!flip)
   support(n+'outboard',J,12.9044,!flip)
   put(n+'jack','Reversing shaft · 1.595 in rounded hex',J,12.2475,'jack',made('0914'))
   sleeve(n+'input',J,'innerSeat',11.818725)
   pulley(n+'pulley',J)
   sleeve(n+'mid',J,'middle',12.489375)
   sleeve(n+'output',J,'outer',12.7619)
   cap(n+'jackIn',J,11.45,-1);cap(n+'jackOut',J,13.045,1)
   const loop=(id,driver,axis,y,teeth)=>{
     const dx=driver[0]-axis[0],dz=driver[1]-axis[1]
     assert(Math.abs(Math.hypot(dx,dz)-(teeth-15)*2.5/25.4)<1e-6)
     const p=put(id,'HTD 5M',[(axis[0]+driver[0])/2,(axis[1]+driver[1])/2],y,{size:[0,9/25.4,0]},null,null)
     belt(id,'PrimerFinal',dx,dz,.464,.062,9/25.4,'Kicker · HTD '+teeth*5+'-5M-09 · '+teeth+'T')
     p.source=made('belt')
   }
   support('kicker.'+a+'.bearing',H,12.9044,!flip)
   put('kicker.'+a+'.shaft','Upper roller stub · 1.640 in rounded hex',H,12.225,'end',made('0914'))
   put('kicker.plug'+s,'Roller hub · 7/8 in insert',H,11.65625,'hub',src('1239'))
   cap('kicker.'+a,H,13.045,1,a+'_stub2')
   if(!flip){
     pulley('kicker.l.drive',H)
     sleeve('kicker.l.sleeve',H,'short',12.616275)
     loop(n+'belt',J,H,12.1875,70)
   }else sleeve('kicker.r.sleeve',H,'long',12.335025)
   support(n+'concentric',Q,12.9781,!flip)
   support(n+'outerHinge',Q,13.2593,flip)
   if(flip){
     put(n+'through','Live trunnion · 2.05615 in rounded hex',Q,12.371825,'hinge',made('0914'))
     cap(n+'hubIn',Q,11.34375,-1);cap(n+'hubOut',Q,13.3999,1)
     sleeve(n+'heel',Q,'heel',12.653125)
     pulley(n+'coax',Q)
     pulley(n+'contra',Q,11.625)
     loop(n+'belt',J,Q,12.1875,61)
   }else{
     put(n+'idle','Hinge trunnion · .5624 in rounded hex',Q,13.1187,'idle',made('0914'),null)
     cap(n+'hubIn',Q,12.8375,-1);cap(n+'hubOut',Q,13.3999,1)
     for(const p of M.parts)if(p.id.startsWith(n+'hub'))delete p.spin
   }
   // Short inboard screws leave the two tapped blind pilots separate.
   if(!flip)for(const end of ['hubIn','hubOut']){
     const p=ids.get(n+end+'.screw'),[v,t]=M.mesh[p.mesh]
     const r=end==='hubIn'?-1:1
     p.mesh=M.mesh.push([v.map((x,i)=>i%3===1&&r*x<156.25?r*(156.25+(r*x-156.25)*2/3):x),t])-1
     p.label='Trunnion screw · #10-32 trimmed to 1/4 in'
     p.sourcing='Machined hardware'
     p.size=[.333,.3125,.333]
   }
   for(const [tag,axis] of [['hub',H],['jackShoulder',J]]){
     const r=K.ring('kick.register.'+K.parts.length,'','Collector',[0,0,0],.955,.881,.0737,'y',C[0],{n:72})
     const p=put(n+tag+'Seat','Bearing seat ring · .0737 in',axis,12.86315,machine(r),null,null)
     p.review='A turned spacer between the 7/8 in bearing flange and outside plate. Verify the axial seat and running clearance on assembly.'
   }
   const A=[12.64,7.64988],B=[18.422211725197315,8.181933017377496]
   const plate=put(a+'_tower','Pivot tower · tapped link anchor',[10.805,8.145],12.78,'tower',made('1317'),null)
   plate.motion='';plate.group='Pivot'
   const path=[[12.43,7.68],[12.5,7.47],[12.76,7.365],[13.57,6.91],[14.4,6.93],[18.52,7.977],
     [18.65,8.085],[18.64,8.29],[18.52,8.412],[18.29,8.41],[14.35,7.352],
     [13.67,7.33],[12.81,7.89],[12.55,7.88]]
   const link=K.plate('kick.link.'+K.parts.length,'','Collector','y',s*13.41875,.0625,path,
      [[...A,.1265,40],[...B,.1265,40]],C[0])
   const arm=assign(n+'link','Shoe link · 5.80664 in shaft spacing',link.pos,machine(link),null,null,'7075-T6 aluminum',C[3],
     'Cut the link from .0625 in bare 7075 sheet. Ream both eyes to .253 and verify free rotation under the retaining heads.')
   arm.fourbar=true;arm.motion=''
   function bushing(name,axis,lo,hi,od,bore,desc,material,why){
     const r=K.ring('kick.pin.'+K.parts.length,'','Collector',[0,0,0],od,bore,hi-lo,'y',C[0],{n:40})
     const p=put(name,desc,axis,(lo+hi)/2,machine(r),null,null,false,material,material==='Elastomer'?C[2]:C[1])
     if(axis===A){p.motion='';p.group='Pivot'}else p.shoe=true
     p.review=why
     return p
   }
   bushing(a+'.stop0',A,12.9,13.144,.43,.252,'Pivot stop · concentric anchor','Elastomer','Bore the urethane bumper for the steel anchor pilot. Check the deployed stop load.')
   for(const [axis,base,lo] of [[A,12.9,12.67],[B,13.3375,13.16]]){
     const id=n+(axis===A?'fixed':'moving')
     const spec='Matched #10-32 flat pin and turned .250 OD shoulder sleeve. Check anti-loosening and bearing clearance under load.'
     const pin=put(id+'.pin','Slotted link pin · #10-32',axis,(lo+13.495)/2,axis===A?'fixedPin':'movingPin',null,null,flip,'Steel',C[1])
     pin.review=spec
     if(axis===A){pin.motion='';pin.group='Pivot'}else pin.shoe=true
     bushing(id+'.pilot',axis,base,13.451,.25,.192,'Link pivot · ground shoulder','Steel',spec)
     bushing(id+'.seat',axis,axis===A?13.144:13.3375,13.386,.329,.252,'Link pivot · thrust collar','Acetal',spec)
   }
   const g='kicker.low.'+a
   put(g+'.toe','Hinged intake shoe · relieved 3/16 in',Q,13.2475,'toe',made('1316'),null)
   support(g+'.race',L,13.2594,flip)
   put(g+'.shaft','Ground roller stub · 2.5575 in rounded hex',L,12.12125,'ground',made('0914'))
   put(g+'.hub','Ground roller hub · 7/8 in insert',L,11.09375,'hub',src('1239'))
   cap(g,L,13.4,1)
   if(flip){
     pulley(g+'.drive',L,11.625)
     sleeve(g+'.spacer',L,'groundLive',12.512525)
     loop(g+'.loop',Q,L,11.625,49)
   }else sleeve(g+'.spacer',L,'groundFree',12.231275)
 }
 for(const p of M.parts)if(/^kicker\.(low|guard)/.test(p.id))p.shoe=true
 const pickup=M.drives.find(d=>d.function==='Pickup')
 pickup.bodies.push('kicker','kicker.low')
 pickup.packaging='Twin X60s run the pickup on 24T:24T drives. Each 34T:34T reversal feeds 15T:15T timing drives. The 49T belt is on the hinged shoe. Right feeds the ground roller, left feeds the lift roller.'
 return M
}
