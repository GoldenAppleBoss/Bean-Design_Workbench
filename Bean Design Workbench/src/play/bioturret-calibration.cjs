// Pass the installed R2 export directory, including its occurrence ledgers.
// The chassis solver uses a planar inertia about the center of the frame.
// Approximate each body as a uniformly filled box at its own mounted datum.
// The 1.300 kg harness, controls and hardware allowance is distributed over
// the electronics bay. This is a mass-property estimate, not a scale result.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.argv[2]
const read=file=>fs.readFileSync(path.resolve(base,file),'utf8')
const json=file=>JSON.parse(read(file))
const lines=file=>read(file).trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const host=json('host/active.json'),all=json('totals.json')
const masses=new Map(lines('charge.csv').map(l=>[+l[0],+l.at(-1)]))
const mod=lines('components.csv').map(l=>({g:masses.get(+l[0]),group:l[1],lo:l.slice(-7,-4).map(Number),hi:l.slice(-4,-1).map(Number)}))
assert.equal(host.length,1772)
const out={}
for(const fixed of [false,true]){
 const parts=host.map(p=>({...p,g:p.info.g,group:p.info.link})).concat(
   mod.filter(p=>['base','yaw','feed',...(fixed?['lock']:['lower','lowerDrive','drive','driveYaw'])].includes(p.group)),
   [{g:1300,lo:[-280,-270,53],hi:[280,270,233]}])
 const samples=[],rise=[],arm={yaw:[0,0],feed:[0,0]}
 let empty=0
 for(let k=0;k<=10;k++){
  const a=(10-k)*10.15*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  let I=0,H=0;empty=0
  for(const {g,group,lo,hi} of parts){
   const m=g*.001
   let [x,y,z]=lo.map((v,i)=>(v+hi[i])*.0005)
   let [w,d,h]=lo.map((v,i)=>(hi[i]-v)*.001)
   if(group==='input'){
    const dx=x-.20744,dz=z-.223826751
    x=.20744+c*dx-s*dz
    z=.223826751+s*dx+c*dz
    w=Math.hypot(w*c,h*s)
   }
   if(k===0&&arm[group]){
    arm[group][0]+=m*(x+.184)
    arm[group][1]+=m*y
   }
   I+=m*(x*x+y*y+(w*w+d*d)/12)
   H+=m*z;empty+=m
  }
  samples.push(+I.toFixed(6));rise.push(+(H/empty).toFixed(6))
 }
 assert(Math.abs(empty-all[fixed?'fixed':'aim'].gross_kg)<.001)
 out[fixed?'bioturret-fixed':'bioturret']={empty:+empty.toFixed(6),samples,rise,arm}
}
fs.writeFileSync(path.join(__dirname,'bioturret-drive.json'),JSON.stringify(out,null,2)+'\n')
