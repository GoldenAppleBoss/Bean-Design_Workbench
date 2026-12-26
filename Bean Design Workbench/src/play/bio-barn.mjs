import {barnTrack} from './bio-motion.mjs'

// Sample the measured-coordinate climb at the requested time. Crawler
// motion is along the inclined contact patch, not the horizontal travel
// of the frame. At full deployment the tread is 80 mm below the datum.
// The last term is the extra travel of that patch as the chassis tips.
const rad=Math.PI/180
const travel=[0]
for(let i=1;i<barnTrack.length;i++){
 const a=barnTrack[i-1],b=barnTrack[i],pitch=(a[3]+b[3])*rad/2
 const run=(a[1]-b[1])*Math.cos(pitch)+(b[2]-a[2])*Math.sin(pitch)
 travel.push(travel[i-1]+.001*(run+80*(b[3]-a[3])*rad))
}
export const climbDuration=barnTrack.at(-1)[0]
export function barnPose(seconds){
 const t=Math.min(climbDuration,Math.max(0,seconds))
 const i=Math.min(barnTrack.length-1,Math.floor(100*t+1e-8))
 const a=barnTrack[i],b=barnTrack[i+1]||a,u=Math.max(0,t*100-i)
 const at=j=>a[j]+(b[j]-a[j])*u
 const x=at(1)
 return {offset:x*.001,forward:(x-barnTrack[0][1])*.001,rise:at(2)*.001,pitch:at(3)*rad,
  leg:at(4),step:a[5],done:t===climbDuration,
  tread:travel[i]+((travel[i+1]??travel[i])-travel[i])*u}
}
