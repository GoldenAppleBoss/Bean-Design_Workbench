'use strict'
// Hybrid budget. Calculate revised assemblies from signed tetrahedra. Avoid
// counting motor splines twice. Unchanged subsystems retain design allowances.
const fs=require('node:fs'),{readModel}=require('../play/pack-dumper-f3.cjs')
const {pose,load}=require('./motion.js'),{axes}=require('./step.js')
const m=readModel(),ref=new Map()
const densities={'Aluminum':.0975,'6061-T6 aluminum':.0975,'7075-T6 aluminum':.1015,
 Steel:.283,Urethane:.039,Silicone:.041,'Reinforced belt':.043,'35A elastomer':.040,
 Plastic:.042,Polycarbonate:.0434,'Acrylic foam':.021,ABS:.038,'Nylon-sheathed bungee':.035,
 Elastomer:.041,Polymer:.04,Acetal:.051}
function moments(p){
 if(p.material==='Motor assembly')return [1.2,0,0,0]
 if(p.id.endsWith('.spline'))return [0,0,0,0]
 const rho=densities[p.material]
 if(!rho)throw Error(p.id+' density missing for '+p.material)
 if(!ref.has(p.mesh)){
  const [v,t]=m.mesh[p.mesh]
  let vol=0,x=0,y=0,z=0
  for(let i=0;i<t.length;i+=3){
   const a=3*t[i],b=3*t[i+1],c=3*t[i+2]
   const h=v[a]*(v[b+1]*v[c+2]-v[b+2]*v[c+1])+v[a+1]*(v[b+2]*v[c]-v[b]*v[c+2])+v[a+2]*(v[b]*v[c+1]-v[b+1]*v[c])
   vol+=h;x+=h*(v[a]+v[b]+v[c]);y+=h*(v[a+1]+v[b+1]+v[c+1]);z+=h*(v[a+2]+v[b+2]+v[c+2])
  }
  if(!vol)throw Error('Zero volume '+p.id)
  ref.set(p.mesh,[Math.abs(vol)/6e9,...[x,y,z].map(n=>n/(4000*vol))])
 }
 const [v,...center]=ref.get(p.mesh)
 return [rho*v,...center]
}
const groups=new Map()
for(const [i,p]of m.parts.entries()){
 const g=p.fourbar?'Kicker couplers':p.shoe?'Folding kicker shoe':p.motion==='arm'?'Collector and guards':
  p.group==='Hopper'?(p.slide?'Moving wall and slides':'Hopper and net'):
  p.group==='Floor'?'Split conveyor':p.group==='Primer'?'Tower primer':null
 if(!g)continue
 if(!groups.has(g))groups.set(g,[])
 groups.get(g).push([i,...moments(p)])
}
const csv=['Pose,Assembly,lb,X in,Y in,Z in,Tip g longitudinal,Tip g lateral']
const round=x=>+x.toFixed(7)
function check(fold,name='',pitch=0,full=false){
 const r=pose(m,{fold,pitch,crown:full?6.55:0}),hood=r[m.parts.findIndex(p=>p.id==='hood_1')].pos
 const mass=[['Frame and pan',9,0,0,2.7],['Swerve incl. eight motors',27,0,0,4.4],['Electronics and wiring',6,.4,-1.7,3.1],
 ['Pickup drive and pivot towers',6,10.4,0,7.5],['Drum drive and guard',13,-9.27,0,15.55],
 ['Hood trim motor',1.7,-10.65,10.4,9.33],['Hood',4,hood[0]-2.3,0,hood[2]],
 ['Misc. hardware',5,0,0,7],['Bumpers',16.4,0,0,3.8],['Battery',13.2,4.45,0,2.71]]
 let yaw=0,foldI=0,moving=0
 for(const [label,rows]of groups){
  let w=0,first=[0,0,0]
  for(const [i,lb,...center]of rows){
   const {pos,angle,scale}=r[i],basis=axes(angle)
   center[0]*=scale
   const xyz=pos.map((x,k)=>x+basis.reduce((sum,v,j)=>sum+v[k]*center[j],0))
   w+=lb
   for(let k=0;k<3;k++)first[k]+=lb*xyz[k]
   const [x,y,z]=xyz
   if(m.parts[i].motion==='arm'||m.parts[i].fourbar){
    foldI+=lb*((x-12)**2+(z-9)**2)
    moving+=lb
   }
   yaw+=lb*(x*x+y*y)*.45359237*.0254**2
  }
  mass.push([label,w,...first.map(x=>x/w)])
 }
 if(full)load.forEach((p,i)=>mass.push(['Payload '+(i+1),.5,...p]))
 const lb=mass.reduce((s,row)=>s+row[1],0)
 const [x,y,z]=[2,3,4].map(j=>mass.reduce((s,row)=>s+row[1]*row[j],0)/lb)
 if(name){
  for(const [label,...values]of mass)csv.push([name,label,...values.map(round),'',''].join(','))
  csv.push([name,'Combined',...[lb,x,y,z,(10.875-Math.abs(x))/z,(11.375-Math.abs(y))/z].map(round)].join(','))
  console.log(name,'ready lb',round(lb),'CG',...[x,y,z].map(round),'arm lb / centroid inertia',round(moving),round(foldI))
 }
 return {lb,z,yaw}
}
const start=check(108,'Start')
check(62,'Return');check(0,'Pickup');check(0,'Pass',10)
const full=check(0,'36-ball study',0,true)
fs.writeFileSync('Budget.csv',csv.join('\n')+'\n')
const curve=Array.from({length:21},(_,i)=>check(108*(1-i/20)))
const result={lb:round(start.lb),yawDelta:curve.map(p=>round(p.yaw-start.yaw)),height:curve.map(p=>round(p.z)),loadedRise:round(full.z-curve.at(-1).z)}
fs.writeFileSync('../play/dumper-balance.mjs','// From src/dumper-f3/budget.cjs. Pounds, kg m² and inches.\nexport const balance='+JSON.stringify(result)+'\n')
