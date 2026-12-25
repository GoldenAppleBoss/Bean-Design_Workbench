import {channels,cargoPos} from './mechanisms.mjs'
import {summitInterval,exitSpeed,requiredRPM} from './summit-fire.mjs'
const ramp=(t,start,d)=>Math.min(1,Math.max(0,(t-start)/d))
const phase=(title,duration,note)=>({title,duration,note})
// Absolute-time evaluation keeps reverse scrubbing and the hold/eject
// controls consistent with the six independent cargo records in the match.
export function summitReview(b,reset){
 const tracks=channels({...b,type:'bubble'})
 return [true,false].map(pair=>{
  const count=pair?2:1,interval=summitInterval,first=2.8,last=first+(6/count-1)*interval
  const rpm=requiredRPM(exitSpeed(2310,1),count),speed=exitSpeed(rpm,count)
  const stroke=1.78*(tracks[0].length-tracks[0].stage)/speed
  const fire=(i,j)=>first+interval*(pair?j:j*2+i)
  return {id:pair?'bubble':'oblique',title:pair?'Drum · pairs':'Alternating',steps:[
   phase('Deploy',.56,'Open the inlet and lower the collector.'),
   phase('Collect',1.24,'Fill both lanes from the front stops back.'),
   phase('Hold bubbles',1-stroke-.18,'Six staged. The drums spin up to the estimated setpoint.'),
   phase(pair?'Feed pairs':'Feed singles',.18+stroke+last-first,pair?'Both gates open together for verified 90%+ shots.':'Below 90% or untested, aim and feed one lane at a time.'),
   phase('Reset',.92,'Close the gates, coast down and stow.')],
   sample(t){
    reset(b);b.type='bubble'
    b.deploy=ramp(t,0,.56)-ramp(t,last+.2,.72)
    b.inletGate=ramp(t,.28,.22)-ramp(t,1.58,.22)
    b.roller=68*ramp(t,.56,1.24)
    b.belt=54*ramp(t,.56,1.24)
    const up=ramp(t,1.8,.58),down=ramp(t,last+.08,.5)
    b.rpm=rpm*(up-down)
    let turns=rpm*(up*up*.29+Math.max(0,t-2.38)-down*down*.25-Math.max(0,t-last-.58))
    for(let k=0;k<6/count;k++){
     const age=Math.max(0,t-first-interval*k),drop=rpm*.08*count,duration=drop/5080
     if(age>0){
      const f=Math.min(1,age/duration)
      b.rpm-=drop*(1-f);turns-=drop*duration*(f-f*f/2)
     }
     b.belt+=6*ramp(t,first+interval*k-stroke,stroke+.10)
    }
    b.rotor=turns*Math.PI/30
    const pieces=[]
    b.gates=tracks.map((lane,i)=>{
     let open=0
     for(let j=0;j<3;j++){
      const arrival=.56+.236*j+.07*i,release=fire(i,j),dt=t-release
      open=Math.max(open,ramp(t,release-stroke-.18,.18)-ramp(t,release,.18))
      if(t<arrival||dt>.145)continue
      let d=lane.s[lane.s.indexOf(lane.stage)-j]
      for(let k=0;k<j;k++)d+=.18034*ramp(t,fire(i,k),.10)
      const u=ramp(t,release-stroke,stroke)
      const pos=cargoPos(b,{lane:i,s:Math.min(d,1.83*(t-arrival))+(lane.length-lane.stage)*(.22*u+.78*u*u)})
      if(dt>0){pos[0]-=dt*speed*Math.cos(lane.pitch);pos[2]+=dt*speed*Math.sin(lane.pitch)-4.905*dt*dt}
      pieces.push({type:'bubble',held:t>=arrival+.57&&dt<0,pos})
     }
     return pair?ramp(t,first-stroke-.18,.18)-ramp(t,last,.18):open
    })
    return pieces
   }}
 })
}
