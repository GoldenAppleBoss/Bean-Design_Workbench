// Re-evaluate every integer chassis angle on the moving Silo lane.
// Each pass uses the same driver-relative trajectory and physical yaw actuators.
import {trial} from './experiment.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const run=process.argv[2]
if(!run)throw new Error('Name an unused output folder.')
mkdirSync(run,{recursive:true})
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const src=['trajectory.mjs','launcher.mjs','hardware.mjs','lead.mjs','experiment.mjs','headings.mjs','calibration.json','contact.mjs','../../R4/play/bioturret-flight.mjs','../../R4/play/bio-layout.json']
const data=[['deg','mass_g','layer','port','outcome','feed_s','drive_m_s','exit_delay_s','bore_mm','rim_mm','pitch_rate_rad_s','coast_s','peak_A','yaw_head_Nm','yaw_grip_Nm','rpm','top_ratio','heading_deg','lead_deg','skew_rad','ring_load_Nm','head_rad','grip_rad','relative_rad','peak_motor_rad_s','peak_guide_N','peak_guide_W','min_upper_mm','min_lower_mm','yaw_abs_impulse_Nms','load_over_ms','longest_pulse_ms','excess_impulse_Nms','command_saturation_ms','feed_drift_rad']]
const metric={},count={}
for(let deg=-180;deg<=180;deg++)for(const mass of [.17,.2])for(const layer of [1,5]){
 const index=layer===1?0:3
 const q=trial({index,mass,layer,da:deg*Math.PI/180,d:2,e:-2,v:1.2})
 const p=q.feed?.pose
 const worst=k=>Math.max(...q.yawDuty.map(t=>t[k]))
 const row=[deg,mass*1e3,layer,index,q.outcome,q.feed?.feed,p?Math.hypot(p.vx,p.vy):null,q.delay,q.bore*1e3,q.end?.margin*1e3,q.exit?.spin,q.coast,q.peakA,...q.yawNm,q.feed?.rpm,q.feed?.ratio,q.feed?.heading*180/Math.PI,q.feed?.lead*180/Math.PI,q.skew,Math.max(...q.reactions),...q.twist,Math.max(...q.speeds),q.tipN,q.tipP,q.upperGap*1e3,q.lowerGap*1e3,Math.max(...q.impulse),worst('overload')*1e3,worst('longest')*1e3,worst('excess'),worst('commandLimited')*1e3,worst('drift')]
 count[q.outcome]=(count[q.outcome]||0)+1
 for(let i=5;i<row.length;i++){
  const key=data[0][i],v=row[i]
  if(!Number.isFinite(v))continue
  metric[key]??=[Infinity,-Infinity]
  metric[key][0]=Math.min(metric[key][0],v)
  metric[key][1]=Math.max(metric[key][1],v)
 }
 data.push(row.map(v=>typeof v==='number'&&isFinite(v)?+v.toPrecision(7):v))
}
const records=run+'/crossings.csv'
writeFileSync(records,data.map(r=>r.join(',')).join('\n')+'\n')
writeFileSync(run+'/crossings.json',JSON.stringify({count,metric,sha256:Object.fromEntries([...src,records].map(k=>[k,digest(k)]))},null,2))
console.log(count)
if(count.hit!==1444)process.exitCode=1
