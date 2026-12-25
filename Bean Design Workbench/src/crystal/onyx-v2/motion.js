(function(root){
 const B=typeof module!=='undefined'?require('./model.js'):root.Strata;
 const names={cad:'Assembly',gem:'Top cone',jewel:'Center placement',intake:'Rear slapdown',handoff:'Belt handoff',low:'Cave · L1',high:'Cave · L2',slot:'Classifier',climb:'Cave Exit · Low',traverse:'Cave Exit · Low to High',summit:'Cave Exit · Full traversal',linkage:'Arm linkage',grip:'Disc release'}
 const length={cad:0,gem:5.4,jewel:3.4,intake:2.6,handoff:3.2,low:3.4,high:4.4,slot:2.4,climb:2.6,traverse:6.1,summit:11.6,linkage:5.6,grip:3.6}
 const target={gem:61.3,jewel:29,intake:-31.5,handoff:-31.5,low:30,high:53,slot:32,climb:-.5,linkage:53,grip:30}
 const levels={low:19.125,high:32.125}
 const clamp=x=>Math.min(1,Math.max(0,x))
 // Both hook heads stay radial to the common pivot. The bar bears on
 // the two inner corners of the closed dogs, separated by .08 inches.
 const seat=Math.sqrt(.75**2-.04**2)
 function openDog(delta){
  const dz=delta-.19
  const contact=Math.atan2(-dz,1.41)+Math.asin(.94/Math.hypot(1.41,dz))
  return Math.max(0,Math.min(1.34,contact))*clamp((dz+2.63)/.29)
 }
 // The first two pairs of bars are symmetric. The last pitch is shorter.
 const times={highTest:3.05,firstShift:3.34,highSeat:4.9,topTest:8.54,secondShift:8.86,topSeat:10.46}
 function traverse(t,opt={},full=false){
  const low=opt.rung??47.945,upper=opt.upper??(low===47.4?55.5:55.68)
  const end=opt.end??(low===47.4?70.4:70.63),span=opt.span??24.56,pitch=opt.pitch??20.96
  const ease=(a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
  const q=sample('climb',Math.min(t/1.13,1)*1.664,opt)
  if(t<1.13||opt.fault)return q
  q.seated=true
  const Z=B.pivotZ,press=2.58-seat,miss=!!opt.highFault
  const first=(low+seat-39.45)*ease(1.13,2.02)
  q.lift=first
  q.dx=miss?0:span*ease(times.firstShift,times.highSeat)
  const h=low-Z-q.lift,H=upper-Z-q.lift
  const L=Math.hypot(q.dx,h),U=Math.hypot(span-q.dx,H)
  q.lean=Math.atan2(-q.dx,h)
  q.tilt+=(Math.atan2(span-q.dx,H)-q.tilt)*ease(1.85,2.24)
  q.hook=39.45+(Z+L+seat+(miss?0:press*ease(4.91,5.1))-39.45)*(1-ease(5.27,5.91))
  q.gate=miss?0:1.34*(ease(5.10,5.26)-ease(5.75,5.91))
  q.reach=33.8+(Z+U+2.58-33.8)*ease(2.18,times.highTest)-(miss?0:press*ease(3.14,3.33))
  q.latch=t>=times.highTest?0:openDog(Z+U-q.reach)
  q.onHigh=!miss&&t>=3.33
  q.onLow=t<=4.91||miss
  q.status=t<2.02?'Pull up on Low':t<3.05?'Reach for High':miss?'High unconfirmed · hold Low':t<3.34?'Verify High':t<4.91?'Low to High':t<5.92?'Release and retract blue forks':'High · brakes set'
  if(miss||!full||t<5.92)return q
  // Retract fully before indexing the blue pair UNDER the occupied bar.
  // Pull up on green only after the blue tips clear the far side.
  const lost=!!opt.topFault
  q.lift+=(upper+seat-33.8-first)*ease(6.78,7.63)
  const offset=lost?0:pitch*ease(times.secondShift,times.topSeat)
  q.dx=span+offset
  const highRise=upper-Z-q.lift,topRise=end-Z-q.lift
  const D=Math.hypot(offset,highRise),R=Math.hypot(pitch-offset,topRise)
  q.lean+=(Math.atan2(pitch-offset,topRise)-q.lean)*ease(5.92,6.78)
  q.tilt=Math.atan2(-offset,highRise)
  q.reach=33.8+(Z+D+seat+(lost?0:press*ease(10.47,10.66))-33.8)*(1-ease(10.85,11.48))
  q.latch=lost?0:1.34*(ease(10.66,10.83)-ease(11.31,11.48))
  q.hook=39.45+(Z+R+2.58-39.45)*ease(7.62,times.topTest)-(lost?0:press*ease(8.65,8.85))
  q.gate=t>=times.topTest?0:openDog(Z+R-q.hook)
  q.onHigh=lost||t<=10.47
  q.onTop=!lost&&t>=8.85
  q.status=t<6.78?'Index blue forks under High':t<7.63?'Pull up on High':t<8.54?'Reach for Traversal':lost?'Top unconfirmed · hold High':t<8.86?'Verify both top catches':t<10.47?'High to Traversal':t<11.48?'Release and retract green forks':'Traversal · brakes set'
  return q
 }
 function sample(mode,t,opt={}){
  if(mode==='traverse'||mode==='summit')return traverse(t,opt,mode==='summit')
  if(mode==='linkage'||mode==='grip'){
   const far=mode==='linkage',k=far?'high':'low',f=clamp(t/length[mode])
   const q=sample(k,length[k]*(far?f:.385+.34*f),opt)
   q.status=far?'Carriage · arm '+(q.a/B.D).toFixed(1)+'° · linked pitch '+(q.pitch/B.D).toFixed(1)+'°':q.status
   return q
  }
  const u=clamp(t/length[mode]||0),s=(a,b)=>{const x=clamp((u-a)/(b-a));return x*x*(3-2*x)}
  const q={...B.base(),belt:0,cone:null,ring:null,status:'Travel lock'}
  const apply=p=>Object.assign(q,p)
  if(mode==='cad'){
   q.deploy=opt.pivot??0
   if(opt.height!=null||opt.swing!=null){
    const a=(opt.swing??q.a/B.D)*B.D
    const h=opt.height??q.h
    apply(B.pose(Math.max(h,h+11-B.pose(h,a).z),a));q.angle=q.pitch
    q.status=q.h>h+.01?'Lift limited for transfer clearance':'Pitch follows the arm'
   }
  }else if(mode==='intake'||mode==='handoff'){
   const hold=!!opt.transferFault&&u>=.707
   q.deploy=s(0,.218)-(hold?0:s(.81,1))
   q.spin=-35*s(.14,.875)
   // Center of a flat torus. The front edge rides up the ramp first.
   const track=[[0,-31.5,1,0],[.215,-31.5,1,0],[.294,-27.9,1,0],[.366,-24.75,2.46,.32],[.439,-21.92,4.22,.587],[.497,-19.15,6.21,.628],[.56,-16.55,8.03,.625],[.62,-13.92,9.948,.436],[.67,-11.3,11,.179],[.707,-8.5,11,0],[.775,-1.8,11,0],[.852,4.7,11,0],[.91,6.65,11,0],[1,6.65,11,0]]
   const f=hold?.707:u
   let i=1;while(i<track.length-1&&track[i][0]<f)i++
   const a=track[i-1],b=track[i],k=clamp((f-a[0])/(b[0]-a[0])),at=j=>a[j]+k*(b[j]-a[j])
   const start=opt.reach??31.5,side=opt.lateral??(mode==='handoff'?6:0)
   q.ring=[at(1)+(31.5-start)*(1-s(.216,.294)),side*(1-s(.33,.765)),at(2)]
   q.angle=-at(3);q.belt=25*s(.54,.91)
   // Angles sampled from the disc sweep. The joints share the pulley
   // axes so each drive span remains constant. Ease the unloaded return.
   const profile=[[0,0,0],[.278,0,0],[.292,0,.012],[.3,0,.039],[.31,0,.085],[.32,0,.121],[.33,0,.15],[.34,0,.174],[.35,0,.191],[.37,0,.213],[.39,0,.229],[.41,0,.229],[.43,0,.212],[.44,.014,.176],[.45,.032,.141],[.47,.045,.116],[.485,.052,.084],[.51,.053,.014],[.53,.05,0],[.56,.047,0],[.57,.057,0],[.59,.092,0],[.61,.148,0],[.62,.183,0],[.63,.211,0],[.642,.223,0],[.67,.176,0],[.712,.021,0],[.73,0,0],[1,0,0]]
   const h=profile.findIndex(v=>v[0]>=f)||1,l=profile[h-1],r=profile[h],blend=(f-l[0])/(r[0]-l[0])
   q.shoulder=l[1]+blend*(r[1]-l[1]);q.elbow=l[2]+blend*(r[2]-l[2])
   q.gap=5.4+.66*(s(.3,.7)-s(.85,.91))
   q.status=u<.218?'Deploy below the bumper line':u<.39?'Pull the rim in with the tread':u<.66?'Roll over the bumper':hold?'Hold · receiver blocked':u<.86?'Index between the belts':'Seat in scoring rollers'
  }else if(mode==='high'||mode==='low'){
   const high=mode==='high',tip=high?42:29,x=target[mode],clear=tip+2.4
   const f=s(0,.41)-s(.672,1),down=s(.41,.505)-s(.594,.672)
   // Ease up ahead of the first pole. The chain determines pitch everywhere.
   const k=high?.83:.68
   const rise=f<k-.08?f/k:f>k+.08?1:1-(k+.08-f)**2/(.32*k)
   apply(B.solve(6.65+(x-6.65)*f,11+(clear-11)*rise-3.25*down))
   q.angle=q.pitch*(1-s(.535,.62))
   q.gap=5.4+1.12*(s(.506,.536)-s(.69,.92))
   const elapsed=Math.max(0,t-length[mode]*.535),floor=levels[mode]+1+2*(opt.stack??0)
   q.ring=u<.535?[q.x,0,q.z]:[x,0,Math.max(floor,tip-.85-193.045*elapsed*elapsed)]
   q.status=u<.41?(high?'Run the carriage through both stages':'Raise inside the posts'):u<.506?'Lower the bore around the pole':u<.594?'Release after engagement':u<.672?'Lift the open hand clear':'Return along the mast'
  }else if(mode==='slot'){
   const f=s(0,.432)-s(.59,1)
   apply(B.solve(6.65+18.05*f,11+17.6*f))
   q.angle=q.pitch;q.belt=Math.max(0,u-.447)*138;q.ring=u>.55?null:[q.x+q.belt,0,q.z]
   q.status=u<.432?'Align with the lower opening':u<.55?'Run the side rollers':'Retract and lower'
  }else if(mode==='gem'||mode==='jewel'){
   // Telescoping roller spindles pinch the cone 5.35 inches above its base.
   // Solve the chain-defined hand pitch with that lateral jaw closure.
   const pick=mode==='gem',loaded=pick?u>=.53:u<.49
   const f=pick?s(0,.37)-s(.68,1):s(0,.30)-s(.72,1)
   const closed=pick?s(.46,.53):1-s(.49,.56)
   const baseX=loaded?10.6:6.65,baseZ=loaded?18.3:11
   const gap=2.24,dx=6.65-Math.sqrt(6.65**2-(gap+1.06-5.32)**2)
   const down=pick?s(.37,.46)-s(.54,.67):s(.30,.46)-s(.58,.72)
   const z0=pick?32.125:2,x0=target[mode]
   const height=pick?48.04:20.65
   const Z=baseZ+(height-baseZ)*(pick?Math.min(1,f*1.39):f)
   let X=baseX+(x0+dx-baseX)*f
   let grip
   for(let n=0;n<4;n++){
    apply(B.solve(X,Z))
    grip=(height-z0-5.35+dx*Math.sin(q.pitch))/Math.cos(q.pitch)
    X=baseX+(x0+dx*Math.cos(q.pitch)+grip*Math.sin(q.pitch)-baseX)*f
   }
   q.drop=grip*down
   q.gap=5.4-3.16*closed
   q.cone=loaded?[q.x-dx*Math.cos(q.pitch)-q.drop*Math.sin(q.pitch),0,q.z+dx*Math.sin(q.pitch)-q.drop*Math.cos(q.pitch)-5.35]:[x0,0,z0]
   q.status=pick?(u<.37?'Clear the poles':u<.53?'Close on the taper':u<.68?'Raise the cone':'Carry upright'):(u<.30?'Extend toward center':u<.49?'Lower onto the base':'Release and retract')
  }else if(mode==='climb'){
   const bar=opt.rung??47.945,crown=bar+Math.sqrt(.75**2-.04**2)
   const verified=!opt.fault&&u>=.48
   q.lift=verified?4*s(.64,.955):0
   q.hook=39.45+(bar+2.58-39.45)*s(0,.44)-(verified?(bar+2.58-crown)*s(.49,.64):0)-q.lift
   // Contact with the top face of the dog opens it. The return spring
   // follows the cylinder past tangent, then closes against the stop.
   q.gate=u>=.44?0:openDog(bar-q.hook)
   q.seated=verified&&u>=.64
   q.status=u<.44?'Pay out · spring extension':u<.48?'Check both capture switches':opt.fault?'Inhibited · missing hook signal':u<.64?'Take up slack':u<.955?'Lift on the common shaft':'Brake set · four inches clear'
  }
  return q
 }
 const api={times,sample,names,length,target,levels}
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
