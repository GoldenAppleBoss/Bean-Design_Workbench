// R4 upper bench with an independently rotating receiver. No position change is applied to the Seed.
import {axial} from './barrel-test.mjs'
import fs from 'node:fs'
const {PI,sin,cos,max,min,abs,hypot}=Math,clamp=(x,cap)=>max(-cap,min(cap,x))
const R=.0381
function bench({variant='alt',ref=.401,layout,inertiaU=.00011,inertiaL=.00014,dur=.12,on=.12,pairs=0,recvK=.65,early=false,motor=null,guide=.127,wallMu=.30,tipK=2500,creep=.12,prep=null,trace=null,m=.170,layer=1,delta=0,deg=0,draw=0,span=.115,seconds=.6,dt=1/2400,wait=.2,low=1.55,high=3.50,mu=1,rpm=1600,ratio=1.2}){
 const file=fs.readFileSync(new URL('./capture-'+variant+'-nominal-'+Math.round(m*1000)+'-'+layer+'.csv',import.meta.url),'utf8').trim().split('\n').slice(1)
 const line=(early?file.find(l=>Number(l.split(',')[2])>.318):file.at(-1)).split(',').map(Number)
 const s={layout,pairs,early,scale:layer===1?1/7:.5,shaftImpulse:[0,0],bankSpeed:[line[10],line[13]],guide,wallMu,creep,tipK,peakTip:0,tipP:0,tipWork:0,turretYaw:-PI,headRate:0,mu,peak:0,peakLoad:0,transportLoad:0,b:.07366,mass:m,stiffness:2500,motors:[ratio,1,1].map(()=>({w:0,force:0})),M:[line[16],line[17],0,0].map(v=>({v,force:0})),time:0,events:[],state:'hold',priming:true,recvK}
 let p={x:-.194+delta,y:-(line[1]+.194),z:line[2],vx:0,vy:-line[3],vz:line[4],rollRate:line[5],omega:0,spin:0,axial:true,yaw:0,pitch:0,contactBits:0,theta:0,peak:0}
 let zobs=line[22],prev=zobs,next=zobs,vobs=0,I=-.04,req=line[23],free=0,unguided=0,hold,holdZ=[1,0],maxYaw=0,maxLoad=0,maxOff=0,maxTilt=0,lost=false
 const motorTrace=[0,1,2,3].map(()=>({work:0,torque:0,speed:0,peakWatts:0,load:0}));const start=early?.5:0,a=deg*PI/180,T=seconds+wait+start
 for(let n=0;n<(T+.8)/dt;n++){
  const t=n*dt,u=clamp(max(0,t-start)/seconds,1)
  s.time=t;s.turretYaw=-PI+.5*a*(1-cos(PI*u));s.headRate=.5*a*PI*sin(PI*u)/seconds
  s.gripOnly=t<T;s.state=s.gripOnly?'hold':'fire';s.reaction=0;s.upperReaction=0
  if(s.gripOnly){
   if(!(n%Math.round(.005/dt))){
    zobs=next;next=Math.round(p.z*2000)/2000
    const err=ref-(t>=T-span?draw:0)-zobs;vobs+=(zobs-prev-.005*vobs)/.017;prev=zobs
    if(abs(err)<.009)I=clamp(I+20*err*.005,.04)
    req=clamp(48*err+I-.32*vobs,1)
   }
   holdZ=[min(holdZ[0],p.z),max(holdZ[1],p.z)]
   maxOff=max(maxOff,hypot(p.x+.194,p.y));maxTilt=max(maxTilt,abs(p.pitch))
   maxYaw=max(maxYaw,abs(p.yaw-s.turretYaw-PI))
  }else if(!hold){
   hold={x:p.x+.194,y:p.y,z:p.z,angleError:p.yaw-a,omega:p.omega,spin:p.spin,tilt:p.pitch,wheels:s.motors.map(o=>o.w),v:s.M.map(o=>o.v)}
  }
  const travel=.146-guide, age=early?t-on:t,frac=max(0,min(1,age/dur))
  s.open=guide+travel*.5*(1+cos(PI*frac))
  s.closeSpeed=travel*.5*PI*sin(PI*frac)/dur
  p.mask=0;axial(s,p,dt,{})
  if(prep&&s.gripOnly&&(n+1)%4===0)prep.push([t+dt,p.x+.194,p.z,p.pitch,p.spin,p.vx,p.vz,p.mask,p.bore,p.peak,p.y,p.yaw])
  if(trace&&!s.gripOnly&&n%4===0){
   let ca=cos(a),sa=sin(a)
   trace.push([t-T,(p.x+.194)*ca+p.y*sa,p.z,p.pitch,p.spin,p.vx*ca+p.vy*sa,p.vz,p.mask,p.bore,p.peak,p.y*ca-(p.x+.194)*sa,p.yaw-a])
  }
  if(t>start&&s.gripOnly&&!(p.mask&8))lost=true
  if(s.early)for(let i=0;i<2;i++){
   const eff=[4.6,5.2][i],v=s.bankSpeed[i]
   s.bankSpeed[i]+=dt*clamp((1-v)/.008,55/eff)-s.shaftImpulse[i]/eff;s.shaftImpulse[i]=0
  }
  maxLoad=max(maxLoad,abs(s.reaction))
  s.M.forEach((b,i)=>{
   const inertia=i<2?inertiaL:inertiaU
   const target=i<2?(s.gripOnly?req:low):high
   const lim=motor?motor(i,b.v,t,s.gripOnly,target):.85
   const tau=clamp(inertia*(target-b.v)/((i<2?.0032:.008)*R),lim)
   const a=motorTrace[i]
   a.work+=dt*max(0,tau*b.v/R);a.peakWatts=max(a.peakWatts,tau*b.v/R)
   a.torque=max(a.torque,abs(tau));a.speed=max(a.speed,abs(b.v));a.load=max(a.load,abs(b.force)*R)
   const drag=.008*clamp(b.v/.03,1)
   b.v+=dt*(tau-drag-b.force*R)*R/inertia;b.force=0
  })
  s.motors.forEach((m,i)=>{const tar=rpm*(i?1:ratio)*PI/30;m.w+=dt*(clamp(.08*(tar-m.w),.48)-m.force*.0508-.00005*m.w)/.000240225;m.force=0})
  free=p.mask?0:free+dt;unguided=max(unguided,free)
  if(p.out||p.z<(t<start?.300:.33)||p.z>.88||hypot(p.x+.194,p.y)>.50)break
 }
 const forward=p.vx*cos(a)+p.vy*sin(a)
 return {motorTrace,peakTip:s.peakTip,tipP:s.tipP,tipWork:s.tipWork,y:p.y,vy:p.vy,omega:p.omega,rollRate:p.rollRate,yaw:p.yaw,x:p.x+.194,z:p.z,vx:p.vx,m,deg,draw,span,layer,delta,seconds,low,high,mu,lost,holdZ,maxOff,maxTilt,maxYaw,maxLoad,hold,t:s.time-T,unguided,bore:p.bore,contactBits:p.contactBits,v:forward,vz:p.vz,side:-p.vx*sin(a)+p.vy*cos(a),pitch:p.pitch,spin:p.spin,peak:p.peak,exit:!!(hold&&!lost&&p.out&&p.contactBits===7&&p.bore>0&&forward>0)}
}
export {bench}
if(process.argv[1]?.endsWith('rotate.mjs')){
 const rows=[]
 for(const m of [.17,.2])for(const layer of [1,5])for(const deg of [0,30,-30,60,-60,90,-90]){
  rows.push(bench({m,layer,deg}))
 }
 console.log(rows.filter(t=>t.exit).length,rows.length)
 for(const i of [0,5,14,19]){
 const r=rows[i]
 console.log(r.m,r.deg,r.maxYaw,r.hold?.angleError,r.hold?.z,r.t,r.v,r.bore,r.maxOff,r.peak)
 }
 fs.writeFileSync('feed/rotation.json',JSON.stringify(rows,null,1))
}
