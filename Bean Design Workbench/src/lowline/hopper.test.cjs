// Hopper cutting and service checks. Run from the Workbench root with
// node src/lowline/hopper.test.cjs dist/assets/lowline/summit-h.json
'use strict'
const assert=require('node:assert/strict')
const {surface}=require('./hopper.cjs')
const U=25.4,deg=Math.PI/180,inch=d=>d/U
const edge=(o,i,s)=>inch(o.center[i]+s*o.size[i]/2)
function near(a,b,name){assert(Math.abs(a-b)<.00001,name+' '+a+' vs '+b)}
function seated(m){
 const by=new Map(m.parts.map(p=>[p.id,p]))
 const get=id=>{assert(by.has(id),'missing '+id);return by.get(id)}
 assert(!m.parts.some(p=>p.material==='Woven restraint'||p.id==='B-tie'||(/^J\d+$/.test(p.id)&&+p.id.slice(1)>3)))
 const lid=get('H-roof')
 assert.equal(lid.material,'Polycarbonate')
 assert.equal(lid.holesZ.length,6)
 near(inch(lid.size[0]),11.5,'length')
 near(inch(lid.size[1]),15.75,'width')
 near(inch(lid.size[2]),.125,'gauge')
 const holes=[]
 for(let i=0;i<3;i++)for(const side of ['R','L']){
  const cross=get('H-cross'+i),base=get(side==='L'?'Q64':'Q1')
  const p=key=>get('H-'+i+side+'-'+key)
  const screw=p('screw'),x=inch(screw.center[0]),y=inch(screw.center[1])
  near(x,[-1.2,3.525,8.25][i],'drill X')
  near(y,(side==='L'?1:-1)*7.575,'drill Y')
  near(cross.wallY,.0625,'wall')
  function check(q,d){
   const h=q.holesZ.find(([a,b])=>Math.hypot(x-inch(q.center[0])-a,y-inch(q.center[1])-b)<1e-5)
   assert(h,'hole absent at '+q.id)
   near(h[2],d,q.id+' drill')
   assert([0,1].every(k=>Math.abs(h[k])+h[2]/2+0.0625<=inch(q.size[k])/2+1e-5),q.id+' edge')
  }
  check(base,13/64);check(lid,i===1?7/32:1/4);check(cross,21/64)
  holes.push([(x-edge(lid,0,-1))*U,(y-edge(lid,1,-1))*U,(i===1?7/32:1/4)*U])
  for(const id of ['riser','sleeve','washer','nut','head']){
   const f=p(id)
   near(inch(f.center[0]),x,f.id+' X');near(inch(f.center[1]),y,f.id+' Y')
   if(id!=='head')assert(f.bore>=inch(screw.size[0])-1e-6 && f.bore<.21,f.id+' annulus')
  }
  near(edge(p('sleeve'),2,-1),edge(cross,2,-1),'sleeve entry')
  near(edge(p('sleeve'),2,1),edge(cross,2,1),'sleeve exit')
  near(edge(screw,2,-1),edge(base,2,-1),'head datum')
  const stack=[p('head'),base,p('riser'),lid,cross,p('washer')]
  for(let j=1;j<stack.length;j++)near(edge(stack[j-1],2,1),edge(stack[j],2,-1),stack[j].id+' seat')
  const nut=p('nut')
  assert.equal(nut.rotation[2][1],1,'lock nut extrusion axis')
  near(edge(p('washer'),2,1),inch(nut.center[2]-nut.size[1]/2),'nut seat')
  assert(edge(screw,2,1)-inch(nut.center[2]+nut.size[1]/2)>=2/32,'thread projection')
 }
 const height=Math.min(...['t233','t235','t279','t281'].map(id=>edge(lid,2,-1)-edge(get(id),2,1)))
 assert(height>7.1)
 const mouth=edge(get('Q13'),0,-1)-edge(lid,0,1)
 assert(mouth>0&&mouth<6.9)
 for(const leaf of ['Z1','Z87']){
   assert(edge(lid,0,-1)<edge(get(leaf),0,1)&&edge(lid,2,-1)>edge(get(leaf),2,1))
   assert(edge(get(leaf),0,1)<edge(get(leaf==='Z1'?'H-0R-riser':'H-0L-riser'),0,-1))
 }
 return {heightIn:height,gapAtMeterIn:mouth,drillMM:holes}
}
function sweep(m){
 const fixed=m.parts.filter(p=>p.id.startsWith('H-'))
 let foldGap=Infinity,liftGap=Infinity
 for(const q of m.parts){
  if(!q.pivot&&!(q.stage||q.hinge||q.face||q.line||q.tape))continue
  for(const p of fixed){
   // Assembly motion about Y and lift travel in XZ do not change the
   // lateral extents. The rotating nut is bounded by its across-corners OD.
   const lateral=inch(Math.abs(p.center[1]-q.center[1])-(Math.max(p.size[1],p.hex?p.size[0]:0)+q.size[1])/2)
   if(!q.pivot){liftGap=Math.min(liftGap,lateral);continue}
   if(lateral>0){foldGap=Math.min(foldGap,lateral);continue}
   const [u,v,a]=q.pivot,dx=inch(q.center[0])-u,dz=inch(q.center[2])-v
   const r=inch(Math.hypot(q.size[0],q.size[2])/2)
   for(let j=0;j<=600;j++){
     const angle=j/600*a*deg
     const x=u+dx*Math.cos(angle)+dz*Math.sin(angle)
     const z=v+dz*Math.cos(angle)-dx*Math.sin(angle)
     const ax=Math.max(0,Math.abs(x-inch(p.center[0]))-inch(p.size[0])/2)
     const az=Math.max(0,Math.abs(z-inch(p.center[2]))-inch(p.size[2])/2)
     const gap=Math.hypot(ax,az)-r
     assert(gap>0,p.id+' and '+q.id+' at '+j)
     foldGap=Math.min(foldGap,gap)
   }
  }
 }
 assert(liftGap>0&&foldGap>0)
 return {poses:601,foldEnvelopeGapMM:foldGap*U,liftLateralGapMM:liftGap*U}
}
function pickup(m,options={},delta=0,challenge=false){
 const lid=m.parts.find(p=>p.id==='H-roof')
 let roof=surface(m)
 if(delta){
   const moved=structuredClone(lid)
   moved.center[2]+=delta*U
   roof=surface({parts:[moved]})
 }
 const deployment={...m.deployment,contact:{...m.deployment.contact,roof}}
 const radius=(options.diameter||7)/2
 const rails=m.parts.filter(p=>['Q1','Q64','Q6','Q69'].includes(p.id))
 const stack=m.parts.filter(p=>/^H-\d[RL]-(head|riser)$/.test(p.id))
 let gap=Infinity,oldGap=Infinity,maxForce=0,maxDepth=0,samples=0
 function trace(h,t,b){
  if(b.x<-6.5||b.x>16.5||b.z<12||b.z>20)return
  for(const row of b.contacts)if(row[0]==='roof'){
   samples++;maxForce=Math.max(maxForce,row[1]);maxDepth=Math.max(maxDepth,row[2])
  }
  // Evaluate both the actual flange and its previous .43 in projection.
  for(const p of rails){
    const dx=Math.max(0,Math.abs(b.x-inch(p.center[0]))-inch(p.size[0])/2)
    const dz=Math.max(0,Math.abs(b.z-inch(p.center[2]))-inch(p.size[2])/2)
    const dy=Math.max(0,Math.abs(b.y-inch(p.center[1]))-inch(p.size[1])/2)
    gap=Math.min(gap,Math.hypot(dx,dy,dz)-radius)
    oldGap=Math.min(oldGap,Math.hypot(dx,Math.max(0,dy-.43),dz)-radius)
  }
  for(const p of stack){
    const dr=Math.hypot(b.x-inch(p.center[0]),b.y-inch(p.center[1]))-inch(p.size[0])/2
    const dz=Math.abs(b.z-inch(p.center[2]))-inch(p.size[2])/2
    gap=Math.min(gap,Math.hypot(Math.max(0,dr),Math.max(0,dz))-radius)
  }
 }
 const {metrics:r}=globalThis.LowFeed.run({...options,trace,deployment})
 if(!delta&&!challenge){
  assert(r.taken===6&&gap>0,'entry delivery / rail clearance '+JSON.stringify({options,gap,taken:r.taken}))
  assert(r.hits===(options.mode==='retain'?0:6))
  if(options.mode==='retain')assert.equal(r.exits,0)
 }
 return {options,deltaZin:delta,taken:r.taken,exits:r.exits,hits:r.hits,oldRailGapMM:oldGap*U,
  railAndPostGapMM:gap*U,samples,maxRoofN:maxForce,maxDepthMM:maxDepth}
}
// One closed outer wire plus six circular drill centers. Units are mm.
// The lower left corner is the aft/starboard corner, looking down.
function drawing(m,fit){
 const [, , , ,z,Z]=surface(m)
 near((Z-z)*U,3.175,'lid gauge')
 const [x,X,y,Y]=surface(m)
 const f=v=>+v.toFixed(6)
 const out=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,
  0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',5,'10',330,'0',100,'AcDbSymbolTable',70,2]
 for(const [name,color,h] of [['OUTLINE',7,'11'],['DRILL',3,'12']])out.push(0,'LAYER',5,h,330,'10',100,'AcDbSymbolTableRecord',100,'AcDbLayerTableRecord',2,name,70,0,62,color,6,'CONTINUOUS')
 out.push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES',0,'LWPOLYLINE',100,'AcDbEntity',8,'OUTLINE',
  100,'AcDbPolyline',90,4,70,1)
 for(const [u,v] of [[x,y],[X,y],[X,Y],[x,Y]])out.push(10,f((u-x)*U),20,f((v-y)*U))
 for(const [u,v,d] of fit.drillMM)out.push(0,'CIRCLE',100,'AcDbEntity',8,'DRILL',100,'AcDbCircle',10,f(u),20,f(v),30,0,40,f(d/2))
 return out.concat(0,'ENDSEC',0,'EOF','').join('\n')
}
function run(m){
 require('./transport.js')
 assert.deepEqual(m.deployment.contact.roof,surface(m),'roof contact is stale')
 const fit=seated(m),clearance=sweep(m)
 for(const [id,mutate] of [['Q1',p=>p.holesZ.pop()],['H-0R-riser',p=>p.center[2]++],
 ['H-cross2',p=>p.center[1]++],['H-1L-screw',p=>p.size[2]-=20]]){
   const trial=structuredClone(m)
   mutate(trial.parts.find(p=>p.id===id))
   assert.throws(()=>seated(trial),assert.AssertionError,id)
 }
 const trials=[{}, {diameter:7.1},{drive:3.5},{offset:.75},{offset:-.75},{mode:'retain'}].map(o=>pickup(m,o))
 const oversized=[-1,1].map(side=>({
   adverse:pickup(m,{diameter:7.1,offset:side*.75},0,true),
   realigned:pickup(m,{diameter:7.1,offset:side*.50})
 }))
 const lower=pickup(m,{},-.75)
 assert(trials[0].oldRailGapMM<0&&trials[0].maxRoofN>0&&lower.maxRoofN>trials[0].maxRoofN)
 return {fit,clearance,trials,oversized,lower}
}
module.exports=run
module.exports.dxf=m=>drawing(m,seated(m))
if(require.main===module){
 const model=require(require('node:path').resolve(process.argv[2]||__dirname+'/../../dist/assets/lowline/summit-h.json'))
 const fs=require('node:fs'),file=__dirname+'/hopper-lid.dxf',cad=module.exports.dxf(model)
 if(process.argv.includes('--write-dxf'))fs.writeFileSync(file,cad)
 assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r',''),cad,'Cut list changed since CAD update')
 console.log(JSON.stringify(run(model),(k,v)=>typeof v==='number'?+v.toFixed(6):v,2))
}
