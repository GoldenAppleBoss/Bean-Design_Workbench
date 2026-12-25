(function(root){
 const B=typeof module!=='undefined'?require('./model.js'):root.Strata;
 const names={cad:'Assembly',intake:'Rear slapdown',handoff:'Belt handoff',low:'Cave · L1',high:'Cave · L2',slot:'Classifier',gem:'Gemstone pickup',jewel:'Jewelry placement',climb:'Cave Exit'}
 const length={cad:0,intake:2.6,handoff:3.2,low:3.4,high:4.4,slot:2.4,gem:6.2,jewel:3,climb:4.5}
 const target={intake:-33,handoff:-33,low:30,high:53,slot:32,climb:0,gem:61.3,jewel:27.5}
 const levels={low:19.125,high:32.125}
 const clamp=x=>Math.min(1,Math.max(0,x))
 function sample(mode,t,opt={}){
  const u=clamp(t/length[mode]||0),s=(a,b)=>{const x=clamp((u-a)/(b-a));return x*x*(3-2*x)}
  const q={...B.base(),belt:0,cone:null,ring:null,status:'Travel lock'}
  if(mode==='cad'){
   q.x=opt.swing??8;q.z=opt.height??11;q.deploy=opt.pivot??0
   if(q.x<21&&q.z<10){q.z=10;q.status='Bumper guard · extend first'}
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
   const tip=mode==='high'?42:29,x=target[mode]
   q.z=11+(tip+2.4-11)*(s(0,.215)-s(.81,1))-3.25*(s(.41,.505)-s(.594,.672))
   q.x=8+(x-8)*(s(.215,.41)-s(.672,.81))
   q.gap=5.4+1.12*(s(.506,.578)-s(.81,.95))
   const elapsed=Math.max(0,t-length[mode]*.535),floor=levels[mode]+1+2*(opt.stack??0)
   q.ring=u<.535?[q.x,0,q.z]:[x,0,Math.max(floor,tip-.85-193.045*elapsed*elapsed)]
   q.status=u<.215?'Raise inside the frame':u<.41?'Extend above the pole tips':u<.506?'Lower the bore around the pole':u<.594?'Release after engagement':u<.672?'Lift the open fingers clear':u<.81?'Withdraw at full height':'Return to travel height'
  }else if(mode==='slot'){
   q.x=8+16.7*(s(.23,.432)-s(.59,.79));q.z=11+17.6*(s(0,.23)-s(.79,1))
   q.belt=Math.max(0,u-.447)*138;q.ring=u>.55?null:[q.x+q.belt,0,q.z]
   q.status=u<.432?'Align with the lower opening':u<.55?'Run the side rollers':'Retract and lower'
  }else if(mode==='gem'){
   q.z=11+33.4*(s(0,.2)-s(.82,1))-10.4*(s(.38,.47)-s(.55,.66))
   q.x=8+53.3*(s(.2,.38)-s(.66,.82));q.gap=5.4-1.91*s(.47,.53)
   q.cone=u<.53?[61.3,0,32.125]:[q.x,0,q.z-1.875]
   q.status=u<.38?'Approach above the upper poles':u<.53?'Grip the cone near its base':'Lift clear and return upright'
  }else if(mode==='jewel'){
   q.gap=3.49+1.91*s(.49,.58)
   q.x=8+19.5*(s(0,.22)-s(.795,1));q.z=11-7.125*(s(.22,.46)-s(.58,.795))
   q.cone=u<.49?[q.x,0,q.z-1.875]:[27.5,0,2]
   q.status=u<.49?'Lower into the circle':'Release on support and withdraw'
  }else if(mode==='climb'){
   const crown=(opt.rung??47.945)+.75
   q.dx=-5*(1-s(.26,.405));q.lift=opt.fault?0:(crown-45.15)*s(.59,.96)
   q.hook=37.92+11.85*s(0,.26)-(49.77-crown)*s(.41,.56)-q.lift
   q.status=u<.405?'Raise the two hooks and enter':u<.59?'Seat and verify both hooks':opt.fault?'Inhibited · missing hook signal':'Wind the two drums together'
  }
  return q
 }
 const api={sample,names,length,target,levels}
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
