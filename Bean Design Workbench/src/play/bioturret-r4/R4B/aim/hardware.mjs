// REV 3336 nominal 6 V shaft ratings in the R4B project, motor droop with stall-limited braking.
// Treat 90% as a transmission estimate. Current excludes controller quiescent loss.
export const rev={stall:.549,stallA:2.9,free:24.35,V:6,eff:.9}
export const gear=i=>i<2?2:6
export const rollerRadius=.0381
export const ratio=.15875/.0381
export const feed=(i,v,t,hold,target)=>rev.stall*rev.eff/gear(i)*Math.min(1,Math.max(0,1-Math.sign(target-v)*v/(rev.free*rollerRadius*gear(i))))
export const yaw=w=>ratio*rev.stall*rev.eff*Math.max(0,1-Math.abs(w)*ratio/rev.free)
export function amps(t){return Math.abs(t)*rev.stallA/rev.stall}
export const settings={beltz:.492,entry:.043,r:.103,inertiaU:.00015,inertiaL:.000055}

