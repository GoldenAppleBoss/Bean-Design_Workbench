(function(root){
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const names={cad:'Assembly',intake:'Slapdown intake',handoff:'Handoff · slow motion',low:'Cave · L1',high:'Cave · L2',slot:'Classifier',gem:'Gemstone pickup',jewel:'Jewelry placement',climb:'Cave Exit'};
 const length={cad:0,intake:1.8,handoff:2.4,low:4,high:6.4,slot:4.8,gem:11.8,jewel:4.8,climb:5.4};
 const target={intake:4,handoff:4,low:30,high:53,slot:32,climb:0,gem:61.3,jewel:27.5};
 const levels={low:19.125,high:32.125};
 const D=Math.PI/180,B=typeof module!=='undefined'?require('./model.js'):root.Strata;
 const home=B.base(),travel=B.pose(home.h+.52,home.a);
 const path=[[0,39,1,0],[.235,39,1,0],[.383,31.2,1,0],[.4,30.3,1.43,4.5],[.446,27.3,2.68,20.5],[.485,24.3,3.82,37.3],[.49,23.8,4,40],[.535,19.3,7.75,40],[.545,18.42,8.45,32],[.552,17.8,8.78,25],[.57,15.41,9.75,22],[.577,14.475,10.17,20],[.585,13.41,10.67,10],[.59,12.75,10.87,6],[.61,10.75,11,0],[.72,1.5,11,0],[.8,-4,11,0],[1,-4,11,0]];
 function pickup(k){
  let i=1;while(i<path.length-1&&path[i][0]<k)i++;
  const v=path[i-1],w=path[i],f=clamp((k-v[0])/(w[0]-v[0])),lerp=j=>v[j]+f*(w[j]-v[j]);
  const x=lerp(1),z=lerp(2),a=lerp(3)*D,c=Math.cos(a),s=Math.sin(a);
  const offset=[[25.8,3.35,1.475],[20.7,8.49,1.305],[16.25,12.10,.75]].map(([rx,rz,r])=>{
   const d=1+r-.2,u=Math.max(-4.5,Math.min(4.5,(rx-x-d*s)/c)),h=rx-x-u*c;
   return Math.abs(h)<d?Math.max(0,z-u*s+Math.sqrt(d*d-h*h)-rz):0
  });
  return {x,z,a,offset}
 }
 function sample(mode,t,opt={}){
  const u=t/length[mode]||0,s=(a,b)=>ease((u-a)/(b-a));
  const drive=(start,stop)=>{
   const f=clamp((u-start)/(stop-start))
   return f<.5?2*f*f:1-2*(1-f)**2
  };
  let q={...home,dx:0,belt:0,spin:0,angle:0,status:'Starting configuration',ring:null,cone:null};
  const apply=p=>Object.assign(q,p),held=()=>[q.dx+q.x,0,q.z];
  function sweep(end,f,arch){
   // Under-swing only for deep or forward targets. Blend the lower wrist limit into the lift command.
   const a=travel.a+(end.a-travel.a)*f;
   const h=travel.h+(end.h-travel.h)*f+arch*Math.sin(Math.PI*f);
   const floor=travel.z+B.depth-B.length*Math.sin(a);
   const soft=Math.max(0,.8-Math.abs(h-floor));
   apply(B.pose(Math.max(h,floor)+soft*soft/3.2*ease(f/.1),a))
  }
  if(mode==='cad'){
   apply(B.pose(opt.height??home.h,(opt.swing??home.a/D)*D));
   q.pivot=opt.pivot??118;
   if(q.pivot!==118||Math.abs(q.a-home.a)>.001||Math.abs(q.h-home.h)>.01)q.status='Manual pose · clearances unchecked';
   return q
  }
  if(mode==='intake'||mode==='handoff'){
   const a=mode==='handoff'?.46+.4*u:u;
   const e=(m,n)=>ease((a-m)/(n-m)),hold=opt.transferFault&&a>=.67;
   const k=hold?.67:a,p=pickup(k);
   q.pivot=118*(1-e(0,.29)+(hold?0:e(.805,1)));
   apply(B.pose(home.h+.52*(hold?0:e(.806,.939)),home.a));
   q.dx=6*(1-e(.12,.47));
   q.open=.84*(e(.1,.3)-(hold?0:e(.595,.674)));
   q.float=p.offset;
   for(let i=1;i<=10;i++){
    const prev=pickup(k-.0025*i).offset;
    q.float=q.float.map((n,j)=>Math.max(n,prev[j]*(1-i/11)))
   }
   q.angle=-p.a;q.ring=k>=.8?held():[q.dx-p.x,0,p.z];
   q.spin=25*ease((k-.26)/.49);q.belt=12*ease((k-.58)/.22);
   q.status=hold?'Hold low · receiving sensor missing':a<.29?'Deploy while approaching':a<.383?'Match ground speed':a<.49?'Float over the leading rim':a<.56?'Roll up the ramp':a<.645?'Drive through the open mast':a<.737?'Overlap the belts · verify receipt':a<.805?'Center in the hand':'Fold as the hand leaves the bridge'
  }else if(mode==='high'||mode==='low'){
   const high=mode==='high',x=target[mode],z=high?44.15:31.15;
   const f=s(0,.245)-s(.755,1),g=drive(.245,.4)-drive(.6,.755);
   const dock=B.solve(x,z-3.15*(s(.413,.477)-s(.522,.587)),!high);
   if(high)sweep(dock,f,3.5);
   else apply(B.pose(travel.h+f*(dock.h-travel.h),travel.a+f*(dock.a-travel.a)));
   q.dx=-(high?13:7)*(1-g);
   q.open=1.12*(s(.477,.514)-s(.68,.744));
   q.ring=held();
   if(u>=.505){
    const end=levels[mode]+1+2*(opt.stack??2),drop=z-3.15-end;
    const tau=t-.505*length[mode],hit=Math.sqrt(2*drop/386.09);
    q.ring=[x,0,tau<hit?z-3.15-193.045*tau*tau:end+Math.max(0,.17*(1-(tau-hit)*12))*Math.sin((tau-hit)*12*Math.PI)]
   }
   q.status=u<.245?high?'Swing through with the hand level':'Raise on the folded link':u<.4?'Finish the approach above the pole':u<.477?'Thread the pole vertically':u<.522?'Release once engaged':u<.587?'Lift clear':u<.755?'Back out above the tip':'Return low while driving'
  }else if(mode==='slot'){
   q.dx=-19*(1-s(.273,.47)+s(.56,.757));sweep(B.solve(24.8,28.6,false),s(0,.273)-s(.757,1),10);
   const tau=t-.5*length.slot,dist=clamp((tau+.05942)/.05942);
   q.belt=tau<0?4.1*dist*dist:4.1+138*tau;
   q.ring=tau>.105?null:[q.dx+q.x+q.belt,0,q.z-193.045*Math.max(0,tau)**2];
   q.status=u<.273?'Swing clear of the wall':u<.48?'Set lower slot height':u<.56?'Feed through the Classifier':'Retract and reset'
  }else if(mode==='gem'){
   const down=s(.355,.468)-s(.53,.665);
   const dock=B.solve(57.2,44.15-10.625*down,false);
   sweep(dock,s(0,.205)-s(.805,1),3);
   q.dx=-32*(1-drive(.205,.355)+drive(.665,.805));q.open=-2.2*s(.468,.53);
   q.cone=u<.53?[61.3,0,32.125]:[q.dx+q.x+4.1,0,q.z-1.4];
   q.status=u<.205?'Swing away from the Cave':u<.355?'Approach above two bare poles':u<.468?'Lower the fixed fork outside the poles':u<.53?'Grip the cone':u<.665?'Lift vertically clear':u<.805?'Back away above the tips':'Fold to travel'
  }else if(mode==='jewel'){
   const f=s(0,.32)-s(.748,1);
   const dock=B.solve(target.jewel-4.1,15-11.6*(s(.32,.48)-s(.592,.748)));
   apply(B.pose(travel.h+(dock.h-travel.h)*f,travel.a+(dock.a-travel.a)*f));
   q.dx=-32*(1-f);q.open=-2.2*(1-s(.49,.572))||0;
   q.cone=u<.49?[q.dx+q.x+4.1,0,q.z-1.4]:[target.jewel,0,2];
   q.status=u<.32?'Center over the 12 in circle':u<.48?'Lower with the arm and elevator':u<.59?'Open on base support':u<.748?'Lift vertically away':'Fold and withdraw'
  }else if(mode==='climb'){
   const crown=(opt.rung??47.945)+.75;
   q.dx=-6*(1-s(.24,.45));q.hook=37.8+11.9*s(.01,.24)-(49.7-crown)*s(.45,.55);
   if(!opt.fault){q.lift=(crown-45.15)*s(.59,.91);q.hook-=q.lift}
   q.status=u<.24?'Raise both hooks clear':u<.45?'Drive under the brown rung':u<.55?'Seat both crowns':opt.fault?'Hold · missing hook confirmation':u<.59?'Verify both contacts':u<.91?'Winch the frame up':'Off carpet · ratchets hold'
  }
  return q
 }
 const api={sample,names,length,target,levels};
 if(typeof module!=='undefined')module.exports=api;else root.CrystalMotion=api
})(this)
