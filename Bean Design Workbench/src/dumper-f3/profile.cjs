'use strict'
// Reduce the 960 Hz bench to a pickup and a primer/hood trajectory for the
// 120 Hz match model. Keep the other teams' generated paths unchanged.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
require('./motion.js');require('./contact.js');require('./fuel.js')
module.exports=function updateProfile(m){
 const sim=new globalThis.Fuel(m),b=sim.balls[0],frames=[b.p.slice()]
 for(let i=0;i<960&&!b.launched;i++){
  sim.step(1/960)
  frames.push(b.p.slice())
 }
 const event=name=>sim.log.find(e=>e.phase===name),tick=name=>Math.round(event(name).time*960)
 assert(b.launched&&b.primerWork>0&&b.lower&&b.upper&&!b.bumperContact,'Incomplete fuel path')
 const start=tick('Intake contact'),handoff=tick('Captured'),infeed=tick('Primer engaged'),nip=tick('Drum contact')
 const line=[],samples=(a,b,n)=>{for(let i=0;i<n;i++)line.push(frames[Math.round(a+(b-a)*i/n)])}
 samples(start,handoff,7)
 samples(handoff,infeed,5)
 samples(infeed,nip,3)
 samples(nip,frames.findIndex((p,i)=>i>nip&&p[2]>=14.96),2)
 // Sample the remaining drum contacts and the free trajectory. This
 // reduction only serves unattended season projections.
 const mid=frames.findIndex((p,i)=>i>nip&&p[2]>=14.96)
 samples(mid,tick('Released'),5)
 line.push(frames.at(-1))
 while(b.p[2]<24&&sim.time<1)sim.step(1/960)
 line.push(b.p.slice())
 assert.equal(line.length,24)
 m.route=line
 const file=path.resolve(__dirname,'../play/paths.mjs')
 const lines=fs.readFileSync(file,'utf8').trimEnd().split(/\r?\n/)
 const data=lines.slice(1).map(l=>JSON.parse(l.slice(l.indexOf('=')+1)))
 const metres=v=>v.map(n=>+(n*.0254).toFixed(9))
 data[0].dumper=[line.map(metres)]
 data[0].fuel=require('./motion.js').load.map(metres).sort((a,b)=>a[2]-b[2])
 const c=data[1].compactor
 c.handoff={time:(handoff-start)/960,v:metres(event('Captured').v),feed:(tick('Released')-infeed)/960}
 for(const [key,part,od,length] of [['pickup','pickup',2,24.75],['kicker','kicker.grip',1.125,23.5],
    ['ground','kicker.low.grip',1.125,22.4],['guard','kicker.guard'],['primer','primer',2.25,24]]){
   const p=m.parts.find(p=>p.id===part)
   assert(p,part)
   c.parts[key]={at:metres([p.pos[0],0,p.pos[2]]),size:metres(od?[od,length,od]:p.size),angle:p.angle[1],cylinder:!!od}
 }
 const text=lines[0]+'\nexport const cadPaths='+JSON.stringify(data[0])+'\nexport const rigData='+JSON.stringify(data[1])+'\n'
 fs.writeFileSync(file,text)
}
