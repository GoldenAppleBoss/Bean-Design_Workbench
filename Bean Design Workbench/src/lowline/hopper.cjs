// Fixed removable two-lane keeper. Layout in inches, register in mm.
// Machine from flat sheet, square tube and round bar. The inlet meter
// and existing throat leaves close the front and rear ends respectively.
'use strict'
const inch=25.4
const mm=v=>v.map(t=>t*inch)
const stock={length:11.50,width:15.75,thickness:.125,postHeight:1.25,
 cross:[-1.20,3.525,8.25],railY:7.575,clearance:13/64}
module.exports=function hopper(m){
 // Remove the two hems, both retractable slides, spool, bow, all strips
 // and the old pinion return. The lane splitter and local bridge remain.
 m.parts=m.parts.filter(p=>p.id!=='B-tie'&&!(/^J\d+$/.test(p.id)&&Number(p.id.slice(1))>=5))
 const find=id=>m.parts.find(p=>p.id===id)
 // Leave the original outer edge on the roof returns at |Y|=7.94.
 // Removing .43 at the lane side clears the rides over a seven-inch ball.
 for(const id of ['Q1','Q64','Q6','Q69']){
   const flange=find(id)
   flange.center[1]=Math.sign(flange.center[1])*(7.94+7.25)*inch/2
   flange.size[1]=(7.94-7.25)*inch
   delete flange.cg
 }
 const rail=find('Q64'),z0=(rail.center[2]+rail.size[2]/2)/inch
 const {length,width,thickness:T,cross,railY,clearance,postHeight}=stock
 const center=3.05,low=z0+postHeight,top=low+T
 const aluminum='6061-T6',steel='Steel'
 const add=(id,label,pos,size,more={})=>{
   const p={id:'H-'+id,label,role:'hopper',tasks:['meter','acquire'],center:mm(pos),size:mm(size),
    angles:[0,0,0],shape:'box',material:aluminum,color:'#a3b3bd',kg:.01,...more}
   m.parts.push(p)
   return p
 }
 const lid=add('roof','Removable keeper · 1/8 in clear polycarbonate',[center,0,low+T/2],
  [length,width,T],{material:'Polycarbonate',color:'#a6cdd8',holesZ:[]})
 for(const [n,x] of cross.entries()){
   const tube=add('cross'+n,'Keeper rib · 1/2 square × 1/16 wall',[x,0,top+.25],[.5,width,.5],
    {wallY:.0625,holesZ:[]})
   for(const sign of [-1,1]){
     const y=railY*sign,side=sign>0?'L':'R',prefix=n+side+'-',base=find(sign>0?'Q64':'Q1')
     const bottom=(base.center[2]-base.size[2]/2)/inch
     // The center row locates the sheet. End rows accommodate growth.
     lid.holesZ.push([x-center,y,n===1?7/32:1/4])
     tube.holesZ.push([0,y,21/64])
     ;(base.holesZ??=[]).push([x-base.center[0]/inch,y-base.center[1]/inch,clearance])
     delete base.cg
     const post=(id,desc,diam,start,height,opts)=>add(prefix+id,desc,[x,y,start+height/2],
       [diam,diam,height],{shape:'post',bore:0,...opts})
     post('riser','Keeper standoff · 1/2 round',.5,z0,postHeight,{bore:clearance})
     post('sleeve','Keeper rib crush sleeve · 5/16 round',.3125,top,.5,{bore:clearance})
     const dark={material:steel,color:'#38444b'}
     // Standard #10-32 flat washer, button screw and 3/8 AF lock nut.
     // Shank and head describe the same purchased item.
     const item=prefix+'button'
     post('screw','#10-32 × 2-1/2 · shank',.19,bottom,2.5,{...dark,item})
     post('head','#10-32 button · head',.347,bottom-.101,.101,{...dark,item,hexBore:.125})
     post('washer','Keeper washer · 7/16 OD',.4375,top+.5,.032,{bore:clearance,material:steel})
     // Extrude the hex around local Y then turn it upright. The tapped
     // body and screw use the major diameter as their common interface.
     add(prefix+'nut','#10-32 lock nut · 3/8 AF',[x,y,top+.532+.125],[.433013,.25,.433013],
      {...dark,shape:'roller',hex:.375,bore:.19,rotation:[[1,0,0],[0,0,-1],[0,1,0]]})
   }
 }
 m.hopper={lid:lid.id,fasteners:6,ribs:cross.map((_,i)=>'H-cross'+i),
  construction:'Clear polycarbonate sheet. Three tubular ribs through-bolted at six stations to Q1 and Q64. Drill the plate and sleeve holes from the cut list.'}
}
module.exports.surface=function surface(m){
 const b=m.parts.find(p=>p.id==='H-roof')
 if(!b||b.angles.some(v=>v!==0)||b.rotation||b.pivot||b.size.some(v=>!Number.isFinite(v)||v<=0))
   throw Error('Expected fixed, horizontal H-roof sheet')
 return b.center.flatMap((v,k)=>[-1,1].map(s=>(v+s*b.size[k]/2)/inch))
}
