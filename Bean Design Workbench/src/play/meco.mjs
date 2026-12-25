// Robot-local metres. Based on MECO 8324's published AdvantageScope assemblies.
// Each coordinate on the path is a ball centre, including roller compression.
const {sin,cos,min,max,hypot,PI}=Math,rad=PI/180
export const rackTilt=7.5*rad
export const remySafety=.13
export const notePivot=[.09651731,0,.3551707]
export function remyHood(b,p){
 // Encoder zero deflects the exit 16 degrees from vertical. Table in inches and turns.
 const d=p?hypot(p.x-b.x,p.y-b.y)/.0254:0
 const map=[[46.003,0],[123.24,.019],[144.6,.020],[210.47,.020],[236,.049]]
 for(let i=1;i<map.length;i++){
  let [x,a]=map[i-1],[y,v]=map[i]
  if(d<=y)return (a+(v-a)*max(0,(d-x)/(y-x)))*2*PI
 }
 return .049*2*PI
}
export function remyPath(q,y){
 const p=(x,z)=>[x,y,z]
 // Contact the rack, pass its kicker and travel rearwards across the live floor.
 // Follow the wrapped shooter from underneath to the hood at the rear of the drum.
 const path=[p(.68,.075),p(.608,.083),p(.567,.134),p(.523,.205),p(.489,.267),p(.452,.326),p(.405,.353),p(.345,.321),p(.261,.309),p(.149,.287),p(.048,.266),p(-.037,.255),p(-.106,.25),p(-.162,.26),p(-.197,.29),p(-.22,.346),p(-.226,.393)]
 for(let i=0;i<6;i++){
  let a=(16*rad+q)*i/5
  path.push(p(-.104-.121*cos(a),.425+.121*sin(a)))
 }
 const last=path.at(-1),a=16*rad+q
 path.push(p(last[0]+.087*sin(a),last[2]+.087*cos(a)))
 return path
}
// Narrow single-ball teaching robot. ±Y clearance follows the 222 mm indexer.
// The jackshaft is the swing pivot. The roller feeds beneath it into the backer.
export const notePath=[[.46,0,.075],[.388,0,.076],[.329,0,.113],[.255,0,.164],[.175,0,.222],[.1,0,.258],[.044,0,.282],[.014,0,.324],[.01,0,.396],[.016,0,.465],[.002,0,.511],[-.039,0,.574]]
export function rackAngle(b,p){
 const target=b.hoodTarget=remyHood(b,p)
 if(!b.feeding)b.hoodAngle+=max(-.029,min(.029,target-b.hoodAngle))
}
