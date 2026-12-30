// Isolated driving exercise on the actual Before Core floor plan.
import field from '../../../r4/bio-layout.json' with {type:'json'}
import calibration from './calibration.json' with {type:'json'}
import {advance,goals,wrap} from '../../../r4/trajectory.mjs'
import {mount,accept,update,stepShot,shotTimeStep as dt} from '../../../r4/launcher.mjs'
const {PI,sin,cos,min,max,abs,hypot}=Math,cap=(x,r)=>max(-r,min(r,x))
const radius=.57
const walls=field.perimeter.map(([x,y])=>[x*.001,y*.001])
export const silos=field.silos.map(f=>({x:f.center[0]*.001,y:f.center[1]*.001,w:f.size[0]*.001,h:f.size[1]*.001}))
export {goals,field,walls,dt}
export function allowed(x,y){
 for(let i=0;i<walls.length;i++){
  const [ax,ay]=walls[i],[bx,by]=walls[(i+1)%walls.length]
  const dx=bx-ax,dy=by-ay
  if(dx*(y-ay)-dy*(x-ax)<radius*hypot(dx,dy))return false
 }
 for(const q of silos)if(hypot(max(0,abs(x-q.x)-.5*q.w),max(0,abs(y-q.y)-.5*q.h))<radius)return false
 if(abs(x)>7.707-radius&&abs(y)<1.93+radius)return false
 return true
}
export function reset({mass=.17,manual=false,preload=true}={}){
 // Leave room to reach half speed before the Silo crossing.
 const b={x:-1.2,y:0,a:-PI/2,vx:0,vy:0,ax:0,ay:0,alpha:0,omega:0,age:1/60}
 const h=mount(b,{mass,manual})
 // Reuse the calibrated terminal state of a centered lower feed. Pass the
 // local coordinates through the same inertial handoff as a field pickup.
 const line=calibration.init[Math.round(mass*1000)+'-1']
 if(!line||!accept(h,b,{
  fieldId:'preload',mass,x:line[1],y:0,z:line[2],vx:line[3],vy:0,vz:line[4],
  rollRate:line[5],omega:0,yaw:0,east:line[16],west:line[17],
  ctrl:{prev:line[22],next:line[22],vobs:0,I:-.04,req:line[23]}
 }))throw Error('Single-Seed receiver unavailable')
 // Seat the single preloaded game piece before the driver takes control.
 // Integrate every step of the jaw motion and retain the live grip state.
 if(preload)for(let n=0;n<Math.round(h.s.dur/dt);n++)update(h,b,goals[3],{prime:false,trigger:false})
 return {b,h,g:goals[3],time:0,prime:false,flight:null,result:null,tail:[],path:[],mass,manual}
}
export function control(w,{x=0,y=0,yaw=0,prime=false,trigger=false,accel=4.2,fast=false}={}){
 const b=w.b,h=w.h
 const top=fast?4.35:2.175,l=max(1,hypot(x,y))
 const dx=top*x/l-b.vx,dy=top*y/l-b.vy
 const gain=min(1/dt,accel/max(1e-8,hypot(dx,dy)))
 b.ax=gain*dx;b.ay=gain*dy
 b.alpha=cap((1.2*yaw-b.omega)/dt,3)
 const next=advance(b,dt)
 next.a=wrap(next.a+.5*b.alpha*dt*dt);next.omega+=b.alpha*dt
 const wall=!allowed(next.x,next.y)
 if(!w.flight&&!w.result){
  if(wall&&h.phase!=='Fault'){h.phase='Fault';h.reason='Chassis impact · reset'}
  else {
   if(!h.fire){
    if(trigger)w.requestAt??=w.time
    else w.requestAt=null
   }
   const flight=update(h,b,w.g,{prime,trigger})
   if(flight){
    w.flight=flight
    w.rtDelay=w.time+dt-flight.remaining-w.requestAt
    h.reason='In flight'
   }
  }
 }
 if(wall){b.vx=b.vy=b.ax=b.ay=0}else Object.assign(b,next)
 w.time+=dt
 if(!w.path.length||hypot(b.x-w.path.at(-1)[0],b.y-w.path.at(-1)[1])>.03){
  w.path.push([b.x,b.y]);if(w.path.length>96)w.path.shift()
 }
 if(w.flight&&!w.result){
  const f=w.flight
  w.tail.push([f.x,f.y,f.z])
  // Only the unspent portion of the exit tick belongs to free flight.
  const elapsed=f.remaining??dt
  delete f.remaining
  const status=elapsed>0?stepShot(f,elapsed):'flight'
  if(status!=='flight'){w.result=status;h.reason=status==='hit'?'Scored':'Miss';h.ready=false}
 }
}

