(function(root){
 const B=typeof module!=='undefined'?require('./model.js'):root.Strata;
 const names={cad:'Assembly',gem:'Top cone',jewel:'Center placement',intake:'Rear slapdown',handoff:'Belt handoff',low:'Cave · L1',high:'Cave · L2',slot:'Classifier',climb:'Cave Exit',linkage:'Arm linkage',grip:'Disc release'}
 const length={cad:0,gem:5.4,jewel:3.4,intake:2.6,handoff:3.2,low:3.4,high:4.4,slot:2.4,climb:4.5,linkage:5.6,grip:3.6}
 const target={gem:61.3,jewel:29,intake:-31.5,handoff:-31.5,low:30,high:53,slot:32,climb:9.49,linkage:53,grip:30}
 const levels={low:19.125,high:32.125}
 const clamp=x=>Math.min(1,Math.max(0,x))
 function sample(mode,t,opt={}){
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
   const crown=(opt.rung??47.945)+.75
   q.dx=-5*(1-s(.26,.405));q.lift=opt.fault?0:(crown-45.15)*s(.59,.96)
   q.hook=19+30.77*s(0,.26)-(49.77-crown)*s(.41,.56)-q.lift
   q.status=u<.405?'Raise the two hooks and enter':u<.59?'Seat and verify both hooks':opt.fault?'Inhibited · missing hook signal':'Wind the two drums together'
  }
  return q
 }
 const api={sample,names,length,target,levels}
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
