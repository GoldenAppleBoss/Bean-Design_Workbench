// Electromagnetic lock sequence. All distances in inches and time in seconds.
// Qualification uses actual servo positions, separately from the inverse kinematic target.
function lock27(f,p,dt){
 const d=globalThis.onyxData,b=f.prevPose
 const lock=f.lock27??={quiet:0,time:0,armed:false,verified:false}
 const slide=(p.sx-d.home.sx)*Math.hypot(1,.65)
 const arm=p.a-.024749218953
 const error=Math.max(Math.abs((slide-18.45)/2-23.285887416),Math.abs(arm)*1.285)
 const rate=Math.max(Math.abs(p.sx-b.sx)*.597,Math.abs(p.a-b.a)*1.285)/dt
 const parked=Math.hypot(f.bot.vx,f.bot.vy)<.01&&Math.abs(f.bot.omega)<.01
 const lowering=f.stage==='lower'||f.stage==='lower_clamp'
 const lifting=f.stage==='lift'||f.stage==='raise'
 const aligned=error<.0003&&rate<.01
 const ready=aligned&&parked&&!f.grab?.active
 lock.quiet=ready?lock.quiet+dt:0
 if(lowering&&lock.quiet>=.04)lock.armed=true
 // Motors still support gravity. Allow time to unload before pulsing the dogs out.
 if((lifting&&p.drop<3.0)||!(lowering||lifting))lock.armed=false
 if(lock.time>0&&!aligned)throw Error('Lift moved with a dog inserted')
 if(lock.armed&&!ready&&lock.time===0)lock.armed=false
 lock.time=pC(lock.time+(lock.armed?dt:-dt),0,.075)
 // 15 ms per bank, followed by 30 ms for confirmation on insertion.
 for(let i=0;i<3;i++)p['dogs'+i]=pC((lock.time-.015*i)/.015,0,1)
 lock.verified=lock.time>=.075
 lock.release=lock.time>0?.03:Math.max(0,(lock.release||0)-dt)
 lock.clear=lock.time===0&&!lock.release
 f.peak21.locked=(f.peak21.locked||0)+(lock.verified?dt:0)
 if(lock.time>0)f.peak21.pinError=Math.max(error,f.peak21.pinError||0)
}
