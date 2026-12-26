(function(root){
 const B=typeof module!=='undefined'?require('./model.js'):root.Strata;
 const names={cad:'Assembly',gem:'Top cone',jewel:'Center placement',intake:'Rear slapdown',handoff:'Belt handoff',low:'Cave · L1',high:'Cave · L2',slot:'Classifier',climb:'Cave Exit · Low',traverse:'Cave Exit · Low to High',summit:'Cave Exit · Full traversal',linkage:'Arm linkage',grip:'Disc release'}
 const length={cad:0,gem:5.4,jewel:3.4,intake:2.6,handoff:3.2,low:3.4,high:4.4,slot:2.4,climb:1.95,traverse:6.04,summit:11.68,linkage:5.6,grip:3.6}
 const target={gem:61.3,jewel:29,intake:-31.5,handoff:-31.5,low:30,high:53,slot:32,climb:-.5,linkage:53,grip:30}
 const levels={low:19.125,high:32.125}
 const clamp=x=>Math.min(1,Math.max(0,x))
 const times={lowTest:1.11,highTest:3.28,firstShift:3.42,highSeat:4.98,topTest:8.84,secondShift:8.98,topSeat:10.58}
 const phases=[
  [0,'Aim beside Low'],[.20,'Extend blue beside Low'],[.76,'Swing blue over Low'],[.94,'Seat both blue hooks'],
  [1.11,'Verify both seats'],[1.17,'Pull up on Low'],[2.06,'Extend green beside High'],
  [2.93,'Swing green over High'],[3.1,'Seat both green hooks'],[3.28,'Verify High before transfer'],
  [3.42,'Low to High'],[4.98,'Take the load on green'],[5.05,'Lift blue clear · 1.35 in'],
  [5.22,'Pivot blue off Low'],[5.40,'Reel in blue'],[6.03,'Swing blue under High'],
  [6.89,'Pull up on High'],[7.77,'Extend beside Traversal'],[8.50,'Swing blue over Traversal'],
  [8.67,'Seat both blue hooks'],[8.84,'Verify top seats'],[8.98,'High to Traversal'],
  [10.58,'Take the load on blue'],[10.65,'Lift green clear · 1.35 in'],[10.82,'Pivot green off High'],
  [11,'Reel in green'],[11.68,'Traversal · brakes set']
 ]
 // A and B lengths run from the common pivot to the captured bar center.
 // Side clearance is created by rotating the rigid pocket, never by
 // retracting through a rung. On a missed catch, keep the last support.
 function exitPose(mode,seconds,opt){
  const {atan2,hypot,asin,min}=Math,onlyLow=mode==='climb',full=mode==='summit'
  const low=opt.rung??47.945,high=opt.upper??(low===47.4?55.5:55.68),top=opt.end??(low===47.4?70.4:70.63)
  const span=opt.span??24.56,pitch=opt.pitch??20.96
  const stop=opt.fault?.94:!onlyLow&&opt.highFault?3.1:full&&opt.topFault?8.67:Infinity
  const t=min(seconds,stop,mode==='traverse'?6.03:length[mode])
  const E=(a,b)=>{const s=clamp((t-a)/(b-a));return s*s*(3-2*s)}
  const dx=span*E(3.42,4.98)+pitch*E(8.98,10.58),base=B.pivotZ
  const rise1=low-base-22.35,rise2=high-base-16.7
  const lift=onlyLow?4*E(1.17,1.77):rise1*E(1.17,2.06)+(rise2-rise1)*E(6.89,7.77)
  const z=base+lift
  const [L,H,T]=[[0,low],[span,high],[span+pitch,top]].map(([x,h])=>{
   const r=hypot(x-dx,h-z)
   return {r,a:atan2(x-dx,h-z),b:asin(3/r)}
  })
  let a={r:24+(L.r+1.35-24)*E(.15,.76)-1.35*E(.94,1.11),a:L.a-L.b*(E(0,.2)-E(.76,.94))}
  let b={r:16.7+(H.r+1.35-16.7)*E(2.02,2.93)-1.35*E(3.1,3.28),a:onlyLow?0:(H.a-H.b)*E(1.46,2.12)+H.b*E(2.93,3.1)}
  if(t>=4.98)a={r:L.r+1.35*E(5.05,5.22)-(L.r+1.35-22.35)*E(5.4,6.03),a:L.a-L.b*E(5.22,5.4)}
  if(t>=6.03){
   const start=-atan2(span,22.35)-asin(3/hypot(span,22.35))
   a={r:22.35+(T.r+1.35-22.35)*E(7.76,8.5)-1.35*E(8.67,8.84),a:start+(T.a-T.b-start)*E(6.03,6.89)+T.b*E(8.5,8.67)}
  }
  if(t>=10.58)b={r:H.r+1.35*E(10.65,10.82)-(H.r+1.35-16.7)*E(11,11.68),a:H.a-H.b*E(10.82,11)}
  let status=phases[0][1]
  for(const [time,label] of phases)if(t>=time)status=label
  if(seconds>=stop)status=stop<1?'Inhibited · check Low seats':stop<4?'High unconfirmed · hold Low':'Top unconfirmed · hold High'
  else if(onlyLow&&t>=1.77)status='Low · brakes set'
  else if(!full&&t>=6.03)status='High · brakes set'
  // Tip the slapdown out only after the wheels leave the floor. Move
  // the tray with it. The second arm needs more room during its release.
  const deploy=.15*(E(3.66,4.4)-E(6.4,6.85))+.27*E(9.2,9.94)
  return {...B.base(),deploy,belt:0,cone:null,ring:null,status,dx,lift,hook:base+a.r,lean:a.a,reach:base+b.r,tilt:b.a,
   seated:t>=1.11,onLow:t>=1.11&&t<=5.05,onHigh:t>=3.28&&t<=10.65,onTop:t>=8.84}
 }
 function sample(mode,t,opt={}){
  if(['climb','traverse','summit'].includes(mode))return exitPose(mode,t,opt)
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
   // The v24 rail offset requires a higher wrist to stay inside the arm limits.
   // The four spindle stages still lower the cone to the same 2 in base.
   const height=pick?48.04:23
   const Z=baseZ+(height-baseZ)*(pick?Math.min(1,f*1.39):f)
   let X=baseX+(x0+dx-baseX)*f
   let grip
   for(let n=0;n<(pick?4:10);n++){
    apply(B.solve(X,Z))
    grip=(height-z0-5.35+dx*Math.sin(q.pitch))/Math.cos(q.pitch)
    X=baseX+(x0+dx*Math.cos(q.pitch)+grip*Math.sin(q.pitch)-baseX)*f
   }
   q.drop=grip*down
   q.gap=5.4-3.16*closed
   q.cone=loaded?[q.x-dx*Math.cos(q.pitch)-q.drop*Math.sin(q.pitch),0,q.z+dx*Math.sin(q.pitch)-q.drop*Math.cos(q.pitch)-5.35]:[x0,0,z0]
   q.status=pick?(u<.37?'Clear the poles':u<.53?'Close on the taper':u<.68?'Raise the cone':'Carry upright'):(u<.30?'Extend toward center':u<.49?'Lower onto the base':'Release and retract')
  }
  return q
 }
 const api={times,sample,names,length,target,levels}
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
