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
  // Swing the stopped intake clear before the carriage leaves home.
  // Reserve the same travel at the end without changing the release cues.
  const clearance=.08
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
   // Flat pickup inspector trace retimed to the preview's deploy, fault and seat cues.
   // Phase, ring x/z, pitch, shoulder, elbow, lower travel, upper spin.
   const track=[[0,-31.5,1,0,0,0,0,0],
    [0.215,-31.5,0.9854,0.0001,0,0,31.3959,-56.4768],
    [0.2642,-30.0035,2.2982,0.134,0,0,35.6459,-64.2268],
    [0.3134,-28.4924,2.6237,0.0581,0.0071,0.0334,39.8959,-71.9768],
    [0.3626,-27.6036,2.3153,0.1609,0.0004,0.0101,44.1459,-79.7268],
    [0.4118,-26.7994,2.2973,0.3471,0,0.0029,48.3959,-87.4768],
    [0.461,-21.7544,4.4352,0.5848,0.0725,0.0655,52.6459,-95.1736],
    [0.5102,-17.8738,6.9227,0.6642,0.087,0.0199,56.8959,-102.8824],
    [0.5594,-14.7613,10.1663,0.6637,0.1528,0.0056,61.1459,-110.4819],
    [0.6086,-12.2213,10.2055,0.2433,0.0724,0.0016,65.3959,-118.2288],
    [0.6578,-10.2006,11.2579,-0.129,0.2748,0.0004,69.6467,-125.8537],
    [0.707,-8.904,11.4857,-0.2057,0.3735,0.0001,73.8961,-133.5949],
    [0.740833,-7.6705,11.1267,-0.0891,0.4574,0,78.1019,-141.2535],
    [0.774667,-5.684,10.7967,0.0027,0.4827,0,82.3197,-148.7327],
    [0.8085,-2.4001,10.7761,-0.0008,0.4879,0,86.568,-156.356],
    [0.842333,0.3457,10.9035,-0.0121,0.2156,0,90.8065,-164.1049],
    [0.876167,3.1585,11.0225,0.01,0.0478,0,95.0177,-171.8549],
    [0.91,5.2078,11.008,-0.0249,0.0012,0,99.2031,-179.5128],
    [0.925,5.2078,11.008,-0.0257,0.0012,0,102.6794,-185.881],
    [0.94,5.2078,11.008,-0.0306,0.0012,0,105.2135,-190.5911],
    [0.955,5.2078,11.008,-0.0644,0.0012,0,106.8046,-193.6431],
    [0.97,5.2078,11.008,-0.0413,0.0012,0,107.4526,-195.0369],
    [0.985,5.2078,11.008,-0.0332,0.0012,0,107.4854,-195.1632],
    [1.0,6.65,11,0,0,0,107.4857,-195.1639]]
   const f=hold?.707:u
   let i=1;while(i<track.length-1&&track[i][0]<f)i++
   const a=track[i-1],b=track[i],k=clamp((f-a[0])/(b[0]-a[0])),at=j=>a[j]+k*(b[j]-a[j])
   const start=opt.reach??31.5,side=opt.lateral??(mode==='handoff'?6:0)
   q.ring=[at(1)+(31.5-start)*(1-s(.216,.294)),side*(1-s(.33,.765)),at(2)]
   q.angle=-at(3);q.shoulder=at(4);q.elbow=at(5);q.belt=at(6);q.spin=at(7)
   q.gap=5.4+.66*(s(.3,.7)-s(.85,.91))
   q.status=u<.218?'Deploy below the bumper line':u<.39?'Pull the rim in with the tread':u<.66?'Roll over the bumper':hold?'Hold · receiver blocked':u<.86?'Feed the receiver':'Seat in scoring rollers'
  }else if(mode==='high'||mode==='low'){
   const high=mode==='high',tip=high?42:29,x=target[mode],clear=tip+2.4
   const f=s(clearance,.41)-s(.672,1-clearance),down=s(.41,.505)-s(.594,.672)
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
   const f=s(clearance,.432)-s(.59,1-clearance)
   apply(B.solve(6.65+18.05*f,11+17.6*f))
   q.angle=q.pitch;q.belt=Math.max(0,u-.447)*138;q.ring=u>.55?null:[q.x+q.belt,0,q.z]
   q.status=u<.432?'Align with the lower opening':u<.55?'Run the side rollers':'Retract and lower'
  }else if(mode==='gem'||mode==='jewel'){
   // Telescoping roller spindles pinch the cone 5.35 inches above its base.
   // Solve the chain-defined hand pitch with that lateral jaw closure.
   const pick=mode==='gem',loaded=pick?u>=.53:u<.49
   const f=pick?s(clearance,.37)-s(.68,1):s(0,.30)-s(.72,1-clearance)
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
  if(['low','high','slot','gem','jewel'].includes(mode)){
   // Gem carry is beyond the interference zone at the gem/jewel transition.
   q.deploy=(.12/2.43)*(s(0,clearance)-s(1-clearance,1))
  }
  return q
 }
 const api={times,sample,names,length,target,levels}
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
