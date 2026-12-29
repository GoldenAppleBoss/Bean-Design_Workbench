import {bank} from './barrel-test.mjs'
export const setup={variant:'drive',layout:{...bank,beltz:.492,r:.103,entry:.043},dur:.50,on:.12,
 motor:(i,v,t,g,target)=>{let n=i<2?2:6;return .549*.90/n*Math.min(1,Math.max(0,1-Math.sign(target-v)*v/(24.35*.0381*n)))},
 ref:.398,seconds:1.1,draw:.001,span:.155,low:1.6,high:4.8,inertiaL:.000055,inertiaU:.00015,rpm:1800}
