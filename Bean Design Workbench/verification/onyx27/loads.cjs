// Run from the Workbench root with Node 22. The output directory is scratch space.
// Example: node verification/onyx27/loads.cjs tmp/onyx-loads
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {gunzipSync}=require('node:zlib')
const {createHash}=require('node:crypto')
assert(process.argv.length===3,'Specify an output directory')
const out=path.resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const save=(name,value)=>writeFileSync(path.join(out,name+'.json'),JSON.stringify(value))
const html=readFileSync('src/crystal/Onyx-27.html','utf8')
const bin=readFileSync('src/crystal/onyx-r9.bin')
const d=JSON.parse(gunzipSync(bin))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const {sin,cos,hypot,abs}=Math
// Estimate the installed home mass from each part's signed triangle volume and
// first moment. Densities (kg/m³) are assumptions for unspecified materials.
// Motor overrides follow src/bio/v5.4/drives.py. Assume 70 g per complete servo.
// Omit separate electrical inserts already included in the motor allowances.
const onCarriage=k=>!k||k==='Frame'?false:k==='Carriage'||onCarriage(d.links[k]?.parent)
const group=k=>k==='Carriage'||k==='Arm'||k==='Wrist'?k:group(d.links[k].parent)
const bodyItems=d.items.filter(t=>onCarriage(t[2]))

function density(name,mat) {
 if(/718/i.test(mat))return 8190
 if(/Copper winding/i.test(mat))return 8960
 if(/NdFeB/i.test(mat))return 7600
 if(/steel|4140|A574/i.test(mat))return 7850
 if(/7075/.test(mat))return 2810
 if(/6061/.test(mat))return 2700
 if(/bronze/i.test(name))return 8400
 if(/foam/i.test(name))return 500
 if(/UHMWPE/.test(mat))return 950
 if(/PTFE/.test(mat))return 2200
 if(/G10/.test(mat))return 1860
 if(/rubber|wheel|grip tread|belt/i.test(name))return 1200
 if(/journal|shaft|spindle|screw|axle|key|chain pin|drive quill|jam nut|thrust|retainer|bearing|pinion|planet|sun|head|stud|standoff|case shoulder|gearbox|ring$/i.test(name))return 7850
 if(/chain run/i.test(name))return 3800
 return 2700
}
function measure(t) {
 const [id,name,j,num,color,pos,rot,mat]=t
 const [v,f]=d.mesh[num]
 const points=[]
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(a=>-a)
 for(let i=0;i<v.length;i+=3){
  let p=[v[i]*.001,v[i+1]*.001,v[i+2]*.001]
  for(let k=0;k<3;k++){
   const b=(k+1)%3,c=(k+2)%3,a=rot[k],u=p[b],w=p[c]
   p[b]=u*cos(a)-w*sin(a);p[c]=u*sin(a)+w*cos(a)
  }
  for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  points.push(p)
 }
 let q=0,s=[0,0,0]
 for(let i=0;i<f.length;i+=3){
   const [a,b,c]=[points[f[i]],points[f[i+1]],points[f[i+2]]]
   const dv=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])
   q+=dv
   for(let k=0;k<3;k++)s[k]+=dv*(a[k]+b[k]+c[k])/4
 }
 const vol=abs(q/6),rho=/6061|7075/.test(d.partReview[id]?.[0])||/gearbox bridge|jaw pinion|feed bearing ear|fixed .* sprocket/i.test(name)?2700:density(name,mat)
 let m=vol*rho*.0254**3
 if (/^Kraken X60 arm motor/.test(name))m=.54431
 if (/^Kraken X44/.test(name))m=.34019
 if (/^REV SRS/.test(name))m=.070
 if (/^V26-END-|^V26-SHAFT-/.test(id))m=0
 const P=pos.map((a,k)=>a+(q?s[k]/q:0))
 return {id,name,j,num,mat,pos,P,m,vol,rho,grp:group(j),size:lo.map((a,k)=>hi[k]-a)}
}
const items=bodyItems.map(measure)

save('masses',items)
const groups={}
for (const g of ['Carriage','Arm','Wrist']) {
 const group=items.filter(t=>t.grp===g)
 const kg=group.reduce((s,r)=>s+r.m,0)
 const comIn=[0,1,2].map(k=>group.reduce((s,r)=>s+r.m*r.P[k],0)/kg)
 groups[g]={count:group.length,kg,comIn}
}
const R=.085/Math.PI, C=1/hypot(1,.65), S=.65*C
const all=[],runs=[]
function collect(k,rows) {
 for(let j=0;j<rows.length;j++){
  const z=rows[j],q=rows[j-1]||{bx:0,by:0}
  // 60 Hz translational chassis acceleration in local axes. The planar
  // estimate omits yaw terms and rotation about the vertical chassis axis.
  const ax=60*((z.bx-q.bx)*cos(z.ba)+(z.by-q.by)*sin(z.ba))
  const ay=60*((z.by-q.by)*cos(z.ba)-(z.bx-q.bx)*sin(z.ba))
  assert(z.hoist.length===4&&z.arm.length===4)
  for(let i=0;i<4;i++){
   const [h,dh,ddh,Ih,Th]=z.hoist[i], [a,w,alpha,Ia,Ta]=z.arm[i]
   const V=dh*R,A=ddh*R,x=h*R*C/.0254
   // Robot-local required support accelerations in m/s², including gravity.
   // Apply the opposite sign for the load exerted by the moving assembly.
   const pivotAx=ax+A*C,pivotAz=9.81+A*S
   const wx=.21336*(-alpha*sin(a)-w*w*cos(a))+A*C+ax
   const wz=.21336*(alpha*cos(a)-w*w*sin(a))+A*S+9.81
   const p=d.home.pitch-(a-d.home.a)/22,pd=-w/22,pdd=-alpha/22
   // Nominal held center from drive21, not a measurement of foam forces.
   const rx=(6.65*cos(p)-3.35*sin(p))*.0254,rz=(-6.65*sin(p)-3.35*cos(p))*.0254
   const ringAx=wx+pdd*rz-pd*pd*rx,ringAz=wz-pdd*rx-pd*pd*rz
   const ringX=rx+.21336*cos(a),ringZ=rz+.21336*sin(a)
   all.push({k,t:z.t-(3-i)/240,pivotAx,pivotAz,ringAx,ringAz,ringX,ringZ,
     p,drop:z.drop,x,a,w,alpha,Ta,Ia,V,A,Ih,Th,load:Th/R,ax,ay,wx,wz,
     Pw:hypot(wx,wz,ay),F:hypot(pivotAx,pivotAz,ay),ring:z.ring})
  }
 }
}
// Same inspector extraction as mechanisms.cjs. Observe the four motor
// substeps per controller tick immediately after integration. Do not
// override commands, gains, inertia, currents, motor state or collisions.
globalThis.self=globalThis
globalThis.window=globalThis
globalThis.location=new URL('http://localhost/')
globalThis.onyxData=d
globalThis.collectLoads=(name,rows,f)=>{
 assert(f.done&&!f.self21.blocked&&!f.peak21.skips,'Unfinished or blocked '+name)
 collect(name,rows)
 runs.push({name,time:f.time,phase:f.phase,pieceKg:f.ringBody?.mass()??f.gemBody?.mass()})
}
let s=gunzipSync(Buffer.from(html.split('id="asset-play">')[1].split('<')[0],'base64')).toString()
s=s.slice(0,s.indexOf('function dF('))+s.slice(s.indexOf('var aQ = $e(Fh()'),s.indexOf('function l3({'))
s=s.replaceAll('import.meta.url','"file:///test.mjs"')
const mark='m.amp=current;m.tau=tau;m.peak=Math.max(m.peak,Math.abs(current))'
assert.equal(s.split(mark).length,2,'Expected one motor update')
s=s.replace(mark,mark+"; if(id==='hoist'||id==='arm') (f.sample[id]??=[]).push([m.x,m.v,(m.v-old)*4/dt,current,tau])")
const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor
new AsyncFunction(s+`
await j9()
for(let mode of ['low','high','slot','gem'])for(let fieldEnabled22 of [true,false]){
 const f=new sS({fieldEnabled22,mode,scene:{},root:{},b:{m:Dg.strata}})
 f.syncVisuals=()=>{}
 f.reset()
 f.ready=true
 const rows=[]
 while(!f.done&&rows.length<600){
  const row=f.sample={}
  f.step(1/60)
  rows.push({...row,t:f.time,drop:f.pose.drop,ring:f.ringState.mode,bx:f.bot.vx,by:f.bot.vy,ba:f.bot.a})
 }
 globalThis.collectLoads(mode+(fieldEnabled22?'':'-floor'),rows,f)
 f.world.free()
}`)().then(()=>{
 const near=all.filter(r=>r.x>=-.5&&r.x<=3.5)
 save('loads',near)
 save('whole',all)
 const peaks=rows=>({
  wristMS2:Math.max(...rows.map(r=>r.Pw)),
  armNm:Math.max(...rows.map(r=>abs(r.Ta))),
  beltN:Math.max(...rows.map(r=>abs(r.load)))
 })
 const critical=near.filter(r=>r.x>=0&&r.x<=3)
 const summary={sha256:{html:digest(html),bin:digest(bin)},groups,runs,
   samples:all.length,nearSamples:near.length,critical:peaks(critical),
   heldCritical:peaks(critical.filter(r=>r.ring==='held')),full:peaks(all)}
 save('summary',summary)
 console.log(JSON.stringify(summary,null,2))
}).catch(e=>{console.error(String(e.stack).slice(0,850));process.exitCode=1})
