'use strict'
// Drive #4 from the right and #5 from the left. Carry each roller shaft
// through both pulley planes so the three short belts carry its neighbours.
const assert=require('node:assert/strict')
const stock=require('./bankdrive.json'),parts=require('./transfer.json')
module.exports=function installBankDrive(M){
 const index=new Map(M.parts.map(p=>[p.id,p])),defs=new Map()
 const fitBelt=require('./belts.cjs').fitter(M,index)
 const add=(from,id)=>{
  assert(!index.has(id),id)
  const p={...from,id}
  delete p.spin
  index.set(id,p);M.parts.push(p)
  return p
 }
 function fit(p,key,sku,label,material,pos,spin,turn=0){
  const {mesh:[v,t],size}=stock[key]||parts[key]
  const flip=pos[1]<0&&['driver','driven','button'].includes(key)
  const k=key+(flip?'R':'L')
  if(!defs.has(k))defs.set(k,M.mesh.push([flip?v.map((x,i)=>i%3===0?x:-x):v,t])-1)
  Object.assign(p,{mesh:defs.get(k),size:[...size],pos,angle:[0,turn,0],label,material,
    source:(sku==='1142'?'WCP hardware':'Transfer')+' · WCP-'+sku})
  if(spin)p.spin=spin
  return p
 }
 for(const [s,roller,spin,teeth] of [[-1,4,'bank1',43],[1,5,'bank2',38]]){
  const side=s<0?'r':'l',id=side+'_bank_',axle='floor_'+roller+'.'+s
  const input=index.get(id+'input'),output=index.get(id+'output')
  const [X,,Z]=output.pos,x=input.pos[0],y=13.1,end=13.38125
  // A 1:1 drive has one pulley circumference and two equal straight spans.
  // Offset the reducer output relative to its motor, keeping the 15T pair.
  const C=(teeth-15)*5/50.8,z=Z-Math.sqrt(C*C-(X-x)**2)
  assert(Math.abs(z-input.pos[2])<.05)
  assert(index.get(axle+'.axle').spin===spin)
  const locate=(Y,lower=false)=>[lower?x:X,s*Y,lower?z:Z]
  fit(index.get(side+'_floor_stub'),'driver','0914','Floor drive · tapped rounded hex','Aluminum',locate((12.23+end)/2,true),spin)
  fit(index.get(axle+'.axle'),'driven','0914','Through shaft · twin 15T pulleys','Aluminum',locate((11.28625+end)/2),spin)
  fit(index.get(id+'stub'),'rollerSpacer','1142','Intermediate hex sleeve','Aluminum',locate(12.7375),spin,Math.PI/6)
  fit(add(input,id+'sleeve'),'motorSpacer','1142','Reducer hex sleeve','Aluminum',locate(12.524375,true),spin,Math.PI/6)
  const bar=index.get(side+'_stanchion')
  for(const i of [0,1])fit(i?add(bar,bar.id+'.outer'):bar,'plate','1317','Floor support · 1/4 in 6061-T6','Aluminum',[5.88,s*(12.355+i*.25),5.95])
  for(const lower of [true,false]){
   const p=lower?input:output
   fit(p,'teeth','1420','15T bank '+(lower?'driver':'driven')+' · 9 mm 5M','Aluminum',locate(y,lower),spin)
   for(const [d,key] of [[-1,'inside'],[1,'outside']]){
    const rim=add(p,p.id+'.'+key)
    fit(rim,key,'1420','15T guide flange · '+key,'Steel',[lower?x:X,s*y+d*.229137,lower?z:Z],spin)
    rim.color='#b2bbc4'
   }
   const washer=lower?add(p,p.id+'.washer'):index.get(side+'.collar'+(roller-1))
   const screw=lower?add(p,p.id+'.screw'):index.get(axle+'.screw')
   fit(washer,'retainer','0523','5/8 in OD shaft washer','Steel',locate(end+.015625,lower),spin)
   fit(screw,'button','0034','Ultra-low #10-32 × 3/8 in','Steel',locate(end-.125,lower),spin)
  }
  const belt=add(input,id+'drive')
  belt.pos=[(X+x)/2,s*y,(Z+z)/2]
  belt.size=[0,9/25.4,0];belt.bankDrive=spin
  fitBelt(belt.id,'PrimerFinal',X-x,Z-z,.464,.062,9/25.4,'Floor drive · '+teeth+'T × 9 mm HTD 5M backing')
 }
 return M
}
