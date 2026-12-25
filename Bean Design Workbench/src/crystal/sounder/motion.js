(function(root){
 const B=typeof module!=='undefined'?require('./model.js'):root.Strata;
 const names={cad:'Assembly',intake:'Rear slapdown',handoff:'Belt handoff',low:'Cave · L1',high:'Cave · L2',slot:'Classifier',gem:'Gemstone pickup',jewel:'Jewelry placement',climb:'Cave Exit'}
 const length={cad:0,intake:2.6,handoff:3.2,low:3.4,high:4.4,slot:2.4,gem:6.2,jewel:3,climb:4.5}
 const target={intake:-33,handoff:-33,low:30,high:53,slot:32,climb:0,gem:61.3,jewel:36}
 const levels={low:19.125,high:32.125}
 const clamp=x=>Math.min(1,Math.max(0,x))
 function sample(mode,t,opt={}){
  const u=clamp(t/length[mode]||0),s=(a,b)=>{const x=clamp((u-a)/(b-a));return x*x*(3-2*x)}
  const q={...B.base(),belt:0,cone:null,ring:null,status:'Travel lock'}
  const apply=p=>Object.assign(q,p)
  function cone(){return [q.x-1.875*Math.sin(q.pitch),0,q.z-1.875*Math.cos(q.pitch)]}
  // Travel through the open center, above the shoulder instead of swinging down
  // into L1. The wrist belt cancels arm angle and adds commanded cone pitch.
  function over(f,carry,z,down){
   const home=carry?B.solve(8,13,false,B.D*18):B.base()
   const dest=B.solve(mode==='gem'?61.3:53,z,true)
   if(f<=0){apply(home);return}
   if(f>=.9999999){apply(B.solve(dest.x,z-down,true));return}
   const mix=(x,y,t)=>x+(y-x)*t
   const a=mix(home.a,dest.a,f)
   const g=clamp((.86-f)/.30),pitch=home.pitch*g*g*(3-2*g)
   // Round the two changes in slope so the rails do not reverse instantaneously.
   function height(r){
    if(r>=-Math.PI)return mix(home.h,38,(r-home.a)/(-Math.PI-home.a))
    const t=clamp((-r/Math.PI-1)*2),g=clamp((-r-1.5*Math.PI)/(-dest.a-1.5*Math.PI))
    return 38+9*(1-(1-t)**2)+(dest.wz-47)*g*g*(3-2*g)-B.L*Math.sin(r)
   }
   const blend=Math.max(0,.15-Math.abs(a+Math.PI))
   apply(B.pose((height(a-blend)+2*height(a)+height(a+blend))/4,a,pitch))
  }
  if(mode==='cad'){
   q.deploy=opt.pivot??0
   if(opt.height!=null||opt.swing!=null||opt.pitch){
    const a=(opt.swing??q.a/B.D)*B.D,p=(opt.pitch||0)*B.D
    const raw=B.pose(opt.height??q.h,a,p)
    // Guard the carpet, index deck, stowed collector and the upper frame limits.
    const lo=Math.max(24,raw.h+11-raw.z,raw.h+(-7.6-raw.wx)/B.slope)
    const hi=Math.min(51.5,raw.h+52.45-raw.wz,raw.h+52.45-raw.z,raw.h+(61.25-raw.x)/B.slope)
    apply(B.pose(Math.max(lo,Math.min(raw.h,hi)),a,p))
    q.status=Math.abs(q.h-raw.h)>.01?'Lift limited for clearance':'Manual pose'
   }
  }else if(mode==='intake'||mode==='handoff'){
   const hold=!!opt.transferFault&&u>=.707
   q.deploy=s(0,.218)-(hold?0:s(.81,1))
   q.spin=-49*s(.14,.875)
   // Center of a flat torus. The front edge rides up the ramp first.
   const track=[[0,-33,1,0],[.215,-33,1,0],[.294,-29.4,1,0],[.366,-26.25,2.46,.32],[.439,-23.42,4.22,.587],[.497,-20.65,6.21,.628],[.56,-18.05,8.03,.625],[.62,-15.42,9.948,.436],[.67,-12.8,11,.179],[.707,-10,11,0],[.775,-3.3,11,0],[.852,5,11,0],[.91,8,11,0],[1,8,11,0]]
   const f=hold?.707:u
   let i=1;while(i<track.length-1&&track[i][0]<f)i++
   const a=track[i-1],b=track[i],k=clamp((f-a[0])/(b[0]-a[0])),at=j=>a[j]+k*(b[j]-a[j])
   const start=opt.reach??33,side=opt.lateral??(mode==='handoff'?6:0)
   q.ring=[at(1)+(33-start)*(1-s(.216,.294)),side*(1-s(.33,.765)),at(2)]
   q.angle=-at(3);q.belt=25*s(.54,.91)
   // Side projection of the torus on each independently floating shaft.
   const [x,y,z]=q.ring,c=Math.cos(q.angle),sn=-Math.sin(q.angle)
   q.float=B.rows.map(([rx,rz],i)=>{
    if(i===3||q.deploy<.995)return 0
    const r=1+1.565-.19
    const along=Math.max(-4.5,Math.min(4.5,(rx-x+r*sn)/c))
    const h=rx-x-along*c
    return Math.abs(h)>=r?0:Math.max(0,z+along*sn+Math.sqrt(r*r-h*h)-rz)
   })
   q.gap=5.4+.48*(s(.3,.7)-s(.85,.91))
   q.status=u<.218?'Deploy below the bumper line':u<.39?'Pull the rim in with the tread':u<.66?'Roll over the bumper':hold?'Hold · receiver blocked':u<.86?'Index between the belts':'Seat in scoring rollers'
  }else if(mode==='high'||mode==='low'){
   const high=mode==='high',tip=high?42:29,x=target[mode],clear=high?44.4:30.65
   const f=s(0,.41)-s(.672,1),down=s(.41,.505)-s(.594,.672)
   if(high)over(f,false,clear,down*(clear-tip+.85))
   else {
    const rise=f<=.64?f/.72:f>=.8?1:1-(.8-f)**2/.2304
    apply(B.solve(8+15*rise+7*(f-.72*rise)/.28,11+(clear-11)*rise-down*(clear-tip+.85)))
   }
   q.gap=5.4+1.12*(s(.506,.536)-s(.69,.92))
   const elapsed=Math.max(0,t-length[mode]*.535),floor=levels[mode]+1+2*(opt.stack??0)
   q.ring=u<.535?[q.x,0,q.z]:[x,0,Math.max(floor,tip-.85-193.045*elapsed*elapsed)]
   q.status=u<.41?(high?'Roll over the shoulder · hold level':'Raise inside the posts'):u<.506?'Lower the bore around the pole':u<.594?'Release after engagement':u<.672?'Lift the open hand clear':'Fold back through the mast'
  }else if(mode==='slot'){
   const f=s(0,.432)-s(.59,1)
   apply(B.solve(8+16.7*f,11+17.6*f))
   q.belt=Math.max(0,u-.447)*138;q.ring=u>.55?null:[q.x+q.belt,0,q.z]
   q.status=u<.432?'Align with the lower opening':u<.55?'Run the side rollers':'Retract and lower'
  }else if(mode==='gem'){
   const loaded=u>=.53,f=s(0,.38)-s(.66,1)
   over(f,loaded,44.15,10.15*(s(.38,.47)-s(.55,.66)))
   q.gap=5.4-2.02*s(.06,.34)-.47*s(.47,.53)
   q.cone=loaded?cone():[61.3,0,32.125]
   q.status=u<.38?'Rotate over the shoulder between clear posts':u<.53?'Seat the curved rollers on the taper':u<.66?'Clear the center pin vertically':'Pitch the cone into the travel pocket'
  }else if(mode==='jewel'){
   const f=s(0,.27)-s(.74,1),d=s(.27,.46)-s(.58,.74)
   q.gap=2.91+2.49*s(.49,.58)
   apply(B.solve(8+28*f,13+3*f-12.125*d,false,18*B.D*(1-s(0,.25))))
   q.cone=u<.49?cone():[36,0,2]
   if(u>=.74)apply(B.solve(8+28*f,11+5*f))
   q.status=u<.27?'Rotate upright above the circle':u<.49?'Lower onto the base':u<.58?'Open on support':'Clear the cone and fold'
  }else if(mode==='climb'){
   const crown=(opt.rung??47.945)+.75
   q.dx=-5*(1-s(.26,.405));q.lift=opt.fault?0:(crown-45.15)*s(.59,.96)
   q.hook=40.55+9.22*s(0,.26)-(49.77-crown)*s(.41,.56)-q.lift
   q.status=u<.405?'Raise the two hooks and enter':u<.59?'Seat and verify both hooks':opt.fault?'Inhibited · missing hook signal':'Wind the two drums together'
  }
  return q
 }
 const api={sample,names,length,target,levels}
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
