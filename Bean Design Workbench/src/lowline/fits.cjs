// Lowline Summit B • X2i bottom-mount datum and actual electrical envelopes.
// All inch values refer to the top of the carpet. Factory STEP is unchanged.
module.exports=function fitCorners(model){
 const mm=x=>Math.round(x*25400000)/1e6
 const byId=new Map(model.parts.map(p=>[p.id,p]))
 const set=(p,pos,dims)=>{
   if(typeof p==='string')p=byId.get(p)
   p.center=pos.map(mm)
   if(dims)p.size=dims.map(mm)
   return p
 }
 const add=(id,label,pos,dims,role='frame',material='6061-T6',color='#b2bec8')=>{
   const p={id,label,role,shape:'box',angles:[0,0,0],kg:+(dims.reduce((a,b)=>a*b,1)*.04424).toFixed(5),material,color}
   if(byId.has(id))throw new Error('Duplicate Lowline support '+id)
   model.parts.push(set(p,pos,dims))
 }
 for(const b of model.parts.slice()){
   const [x,y,z]=b.center.map(q=>q/25.4),sx=Math.sign(x),sy=Math.sign(y)
   if(b.vendor==='moduleBolt'){
     // WCP-1702 lower plate has three shouldered clearance holes per rail
     // and two intervening unshouldered holes. Seat the 2.25 in screw on
     // the shoulder, leaving 0.1275 in thread engagement in the upper plate.
     set(b,[x,y,1.6275],[.361,.361,2.351])
   }
   if(/Harness trough/.test(b.label))set(b,[0,sy*10.63,2.43],[9.2,.68,.9])
   if(/sill return/.test(b.label)){
     // Route inboard of the inverted motor, then turn out to the riser.
     set(b,[sx*5.1,sy*10.095,3.375],[.6,3.56,.55])
     b.kg=.05197
     add(b.id+'tab','Riser to inboard sill',[sx*5.77,sy*8.52,3.375],[.74,.41,.55])
   }
   if(/frame foot |carrier leg /.test(b.label)){
     // Both feet bear on the actual 3.75 inch rail top. Preserve upper
     // actuator locations while clearing the inboard X2i motor and its cover.
     const leg=b.label.includes('carrier leg')
     b.center[1]=mm(Math.abs(y)>5.5?sy*5.24:y)
     b.center[2]=mm(z-(leg?.125:.25))
     if(leg)b.size[2]+=mm(.25)
   }
   if(/frame riser/.test(b.label)){
     b.center[2]=mm(4.99)
     b.size[2]=mm(6.02)
   }
 }
 // Supplier envelopes. Position the actual base plane on the electronics wings.
 set('c086',[-.35,6.28,2.76125],[8.875,4.375,1.5625])
 set('c087',[.9,-6.84,2.663249],[5.754,5.637,1.366512])
 set('c088',[-4.35,-5.75,2.613859],[2.047244,4.779528,1.267716])
 set('c089',[5.86,6.42,2.809705],[1.9,2.901686,1.65941])
 set('c090',[5.68,3.60,2.555])
 set('c091',[-5.63,0,2.42])
 // MK ES17-12 upright, terminals to +Y. Drop the tray below the side wings
 // instead of sinking the battery into the tray to clear the belt cheeks.
 set('tray',[0,0,1.56])
 set('battery',[0,0,4.905],[7.13,2.99,6.57])
 for(const sign of [-1,1]){
   const left=sign>0
   set(left?'p082':'p078',[sign*3.78,0,2.27])
   // Strap lands on the top case and clears both terminal wells.
   const id=left?'p083':'p079'
   const strap=set(id,[sign*.99,0,8.235],[.70,3.14,.09])
   strap.material='Retention webbing'
   strap.color='#2c3641'
   for(const s of [-1,1]){
     const tail=id+(s>0?'L':'R')
     add(tail,'Battery strap return',[sign*.99,s*1.57,4.905],[.7,.08,6.57],'power','Retention webbing','#2c3641')
     byId.set(tail,model.parts.at(-1))
     byId.get(tail).kg=.007
   }
   const boot=set(left?'p085':'p081',[sign*2.80,1.018,8.113071],[.84,.70,.10])
   boot.material='Terminal insulation'
   boot.color=left?'#b82529':'#252b31'
   for(const s of [-1,1]){
     // Folded tabs underneath the tray join it to each side wing. The four
     // original pin markers have no mating holes. Replace them with returns.
     const key=left?(s>0?'p075':'p071'):(s>0?'p074':'p070')
     const lug=set(key,[s*3.6,sign*3.72,1.45],[.58,1.0,.10])
     Object.assign(lug,{role:'frame',label:'Drop tray lower mounting tab',material:'6061-T6',shape:'box',kg:.00257})
     add(key+'up','Tray return to electrical wing',[s*3.6,sign*4.12,1.68],[.58,.20,.36])
   }
 }
 // The single live drum carries two wide straps and two short central
 // takeoff belts in different axial tracks. Their tangential speeds match.
 const remove=new Set()
 const rot=(s,deg=0)=>{
   const c=Math.cos(deg*Math.PI/180),d=Math.sin(deg*Math.PI/180)
   return [[c,-d,0],[0,0,s],[-s*d,-s*c,0]]
 }
 const make=(id,label,pos,dims,kg,key,R,spin)=>{
   let p=byId.get(id)
   if(!p){p={id,role:'transfer',angles:[0,0,0]};byId.set(id,p);model.parts.push(p)}
   set(p,pos,dims)
   Object.assign(p,{label,shape:key?'roller':'box',color:'#aab3bc',kg,material:key?'Supplier model':'6061-T6'})
   if(key)Object.assign(p,{vendor:key,rotation:R})
   if(spin)p.spin=spin
   return p
 }
 for(const s of [-1,1]){
   const L=s>0, tag=L?'L':'R',j=L?'left':'right',Y=s*4.25
   const rad=.6245, thick=.0705, offset=rad+thick/2
   for(const p of model.parts.filter(p=>p.role==='transfer'&&s*p.center[1]>0)){
     const [x,y,z]=p.center.map(n=>n/25.4),inner=Math.sign(y-Y)
     if(/idler tracking|takeoff roller|nose plate|tracking bearing/.test(p.label))remove.add(p.id)
     if(/belt cheek/.test(p.label)){
       // Datum (0,0,0) in X-Z makes bore positions explicit in plate space.
       set(p,[0,y,0],[19.28,.14,2.55])
       p.web=[[-9.18,10.02],[-7.23,8.66],[10.10,8.66],[10.10,10.57],[-6.82,10.57],[-8.05,11.21],[-9.18,11.21]]
       p.holesY=[[9.52,9.64,.875],[-6.89,9.64,.875],[-8.49,10.564,.875]]
       p.kg=.196
     }
     if(/belt carrying|belt return/.test(p.label)){
       const top=p.label.includes('carrying')
       set(p,[1.315,y,9.64+(top?offset:-offset)],[16.41,1.8,thick]);p.kg=.028
     }
     if(/pitch belt span/.test(p.label)){
       const side=z>10?1:-1,len=Math.hypot(1.6,.924)
       set(p,[-7.69+side*.924*offset/len,Y+inner*.47,10.102+side*1.60*offset/len],[len,.78,thick])
       p.kg=.0025
     }
   }
   const phi=2.625
   for(const [name,x,z,index] of [['idler',9.52,9.64,L?'t271':'t225'],['drive',-6.89,9.64,L?'t275':'t229'],['tip',-8.49,10.564,'Ramp'+j]]){
     const amp=name==='drive',clock=amp?phi:0,axis=rot(-s,clock),basis=tag+name
     const shaftLength=amp?9.26:8.06
     make(index,tag+' '+name+' rounded hex',[x,Y+(amp?s*.60:0),z],[.5,shaftLength,.5],shaftLength*.0077,'hex',axis,j)
     make(basis,tag+' '+name+' roller tube',[x,Y,z],[1.249,6.75,1.249],.068,'tube',axis,j)
     for(const n of [-1,1]){
       const at=r=>[x,Y+n*r,z],dir=n===s?-clock:clock
       make(basis+n+'hub',tag+' '+name+' roller hub',at(3.25),[1.25,.5,1.25],.01542,'hub',rot(n,dir),j)
       make(basis+n+'bearing',tag+' '+name+' flange bearing',at(3.8119),[.965,.2812,.965],.00998,'bearing',rot(n))
       const shim=make(basis+n+'spacer',tag+' '+name+' bearing shim',at(3.585),[.614,.17,.614],.001)
       Object.assign(shim,{shape:'roller',bore:.55,spin:j})
     }
   }
   // Positive local Z of both gear models points into the robot at each side.
   // The pinion's spline fits the motor at 12 degrees. Its nonstandard
   // profile uses the catalog 10+32 centre distance even though it has 8 teeth.
   const gx=-6.89, mx=gx+1.05, mz=9.64
   set(tag+'belt',[mx,s*9.78,mz],[1.732,2.938,1.866])
   make(tag+'pinion',tag+' 8T SplineXS pinion',[mx,s*8.88,mz],[.579,.75,.579],.014,'pinion8',rot(-s,12),j).spinRatio=-4
   make(tag+'spur',tag+' 32T aluminum spur',[gx,s*8.88,mz],[1.7,.498,1.7],.0313,'spur32',rot(-s,phi),j)
   make(tag+'retainer',tag+' output collar',[gx,s*9.28,mz],[1,.25,1],.00862,'collar',rot(-s,phi),j)
   const face=make(tag+'reduction',tag+' X44 bearing plate',[mx,s*9.7175,mz],[2.55,.125,1.94],.033)
   face.web=[[-1.99,-.95],[.82,-.95],[1.08,-.64],[1.08,.64],[.82,.95],[-1.99,.95]]
   face.holesY=[[0,0,.83],[0,-.6875,.196],[0,.6875,.196]]
   for(const jx of [-1.89,.7])for(const jz of [-.8,.8]){
     make(tag+'post'+jx+'-'+jz,tag+' motor plate standoff',[mx+jx,s*8.8975,mz+jz],[.16,1.515,.16],.002)
   }
   for(const sign of [-1,1]){
     for(const [type,d,w,k,off] of [['washer',.375,.0315,.0006,.01575],['bolt',.312,.69,.003,.0315]]){
       make(tag+'motor'+type+sign,tag+' reduction motor '+type,[mx,s*(9.655-off),mz+sign*.6875],[d,w,d],k,type,rot(-s))
     }
   }
 }
 for(let i=model.parts.length-1;i>=0;i--)if(remove.has(model.parts[i].id))model.parts.splice(i,1)
}
