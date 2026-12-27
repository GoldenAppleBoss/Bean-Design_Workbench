// Recover the full-width roller solver from the preceding public release.
const fs=require('fs'),z=require('zlib'),cp=require('child_process'),p=process.argv[2]
const file=p+'/src/crystal/Onyx-27.html',page=fs.readFileSync(file,'utf8')
const marker='id="asset-play">',start=page.indexOf(marker)+marker.length
const prior=cp.execFileSync('git',['show','82e7958:Bean Design Workbench/src/crystal/Onyx-27.html'],{cwd:p,maxBuffer:80000000}).toString()
const code=z.gunzipSync(Buffer.from(prior.split(marker)[1].split('<')[0],'base64')).toString()
function patch(s){
 // Drum rad/s, conveyor in/s and approach m/s. Hold the original motor and current limits.
 const cfg={drum:155,feed:85,push:2.7}
 // The barrel and inserts are fully enclosed by the single live kicker collider.
 return s.replace('c=null;const ax=new Gg.Matrix4()', 'if(/^DR-(SPINE|PLUG)-/.test(id))desc.setCollisionGroups(0);c=null;const ax=new Gg.Matrix4()')
 .replace('a > 1.2 ? 3.7 : 2.05','a > 1.2 ? 3.7 : 3.25')
 .replace('n+18+Math.min','n+14+Math.min')
 // Choose steering gain once on approach. Avoid switching gains as lateral error falls.
 .replace('if (e.z < 0.055 && !C.hitGround', `if(i.deploy<=.949&&this.time<.45&&C.xIn>-50){
   const offset=Math.abs(C.yIn)
   C.alignGain??=offset>6.5?13:offset>6?12.2:offset>5?11.75:12.01
   const strafe=pC(C.yIn*hI*C.alignGain,-1,1)
   I.requestX=-strafe*vC(I.a)
   I.requestY=strafe*ci(I.a)
 }
 if (e.z < 0.055 && !C.hitGround`)
 .replace('run?103:0','run?'+cfg.drum+':0')
 .replaceAll('goal*.627','goal*(r.xIn>-9?85:'+cfg.feed+')/'+cfg.drum)
 .replaceAll('C.xIn< -25?-1.76','C.xIn< -18?-'+cfg.push)
.replace("E['RampRoll'+side+'1']=E['RampRoll'+side+'2']=drive/.460","E['RampRoll'+side+'1']=E['RampRoll'+side+'2']=drive/.460;E.Bridge1=E.Bridge2=E.Relay=drive/.460")
.replaceAll("id.startsWith('DR-KICK')","/^DR-(KICK|MID|ROOT)-/.test(id)")
.replace('9.54*hI,.46*hI','ext[2],ext[0]')
.replace('/^DR-(CARRY|NOSE|KICK)|^V20-TURNBACK/','/^DR-(KICK|MID|ROOT)-/')
.replace("ramp?'Kicker'","ramp?'Intake contact'")
.replace('const loads=this.wheelLoad27',`const tractionLimit=cols=>{
  let impulse=0
  for(const col of cols)this.world.contactPairsWith(col,other=>{
   if(other.parent()?.handle!==this.ringBody.handle)return
   this.world.contactPair(col,other,m=>{
    for(let k=0;k<m.numContacts();k++)impulse+=Math.abs(m.contactImpulse(k))
   })
  })
  return .8*impulse/A
 }
 const loads=this.wheelLoad27`)
.replace(/ if\(ramp&&this.internal.carry.some[\s\S]+?\n if\(row>=0 &&/,` if(ramp&&this.speed!==0){
 // No applied transport force. Rotating surfaces supply traction.
 let shear=0
 for(const col of this.internal.carry)this.world.contactPairsWith(col,other=>{
   if(other.parent()?.handle!==this.ringBody.handle)return
   this.world.contactPair(col,other,m=>{
    for(let i=0;i<m.numContacts();i++)shear+=Math.hypot(m.contactTangentImpulseX(i),m.contactTangentImpulseY(i))*col.radius()
   })
 })
 this.drag21.index=shear/A
 }
 if(row>=0 &&`)
.replace('let friction=/^DR-', 'let friction=/^DR-(KICK|MID|ROOT)-/.test(id)?.8:/^DR-')
.replace('const F=pC((this.beltSpeed-w*hI)*64,-76,76);this.drag21.index=F*.01;',`const cap=Math.min(76,tractionLimit(this.internal.belts)+tractionLimit(this.internal.cleats));const F=pC((this.beltSpeed-w*hI)*64,-cap,cap);this.drag21.index=(this.drag21.index||0)+F*.01;`)
}

const out=patch(code).replaceAll('3794 parts','3841 parts')
if(!out.includes('Bridge')||!out.includes('tractionLimit')||out.includes('this.beltSpeed-loss'))throw Error('Unexpected solver version')
fs.writeFileSync(file,page.slice(0,start)+z.gzipSync(out).toString('base64')+page.slice(page.indexOf('<',start)))
