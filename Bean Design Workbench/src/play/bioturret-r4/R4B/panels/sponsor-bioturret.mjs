// World millimeters. Keep both sheets bound to their positively retained Barn carriers.
export const outline=[[-204,235],[204,235],[210,241],[210,377],[78,503],[-190,503],[-210,483],[-210,241]]
export const fields=[[-202,243,404,126],[-182,375,258,120]]
export const mounts=[
 [-158,267],[-79,267],[0,267],[79,267],[158,267],
 [-150,320],[-138,380],[-119,443],[-108,488],
 [145,320],[81,380],[32,430],[-12,475],
 [-127,417],[-145,350],[110,350],[4,458]
]
export const sheet=25.4/16,seat=355,bond=1.1,print=.040
const row=(...a)=>['row',...a],col=(...a)=>['col',...a]
const patterns=[
 [row(col(1,9),col(row(3,col(row(7,8),col(5,10))),row(4,11))),col(row(0,6),2)],
 [col(row(3,row(col(4,5),7)),row(2,col(10,col(8,11)))),col(0,row(1,col(6,9)))]
]
const areas={Platinum:9700,Gold:6510,Silver:3350,Bronze:2530,Supporter:2040}
export function panels(stickers){
 return [-1,1].map((side,n)=>{
  const source=stickers.onyx(side),gap=5.35
  function build(tree){
   if(typeof tree==='number'){
    const mark=source[tree],ratio=Math.abs(mark.w/mark.h),a=areas[mark.tier]
    return {mark,w:Math.sqrt(a*ratio),h:Math.sqrt(a/ratio)}
   }
   const [kind,...kids]=tree,row=kind==='row'
   const items=kids.map(build),u=row?'w':'h',v=row?'h':'w'
   return {items,row,[u]:items.reduce((s,i)=>s+i[u],gap*(items.length-1)),[v]:Math.max(...items.map(i=>i[v]))}
  }
  const blocks=patterns[n].map(build)
  const scale=Math.min(...blocks.map((a,i)=>Math.min(fields[i][2]/a.w,fields[i][3]/a.h)))
  const marks=[]
  function emit(a,x,z,w,h){
   if(a.mark){
    const u=a.w*scale,v=a.h*scale
    marks.push({...a.mark,x:x-side*(w-u)/2,z:z-(h-v)/2,w:-side*u,h:-v,aspect:Math.abs(a.mark.w/a.mark.h)})
    return
   }
   const axis=a.row?'w':'h',blank=(a.items.length-1)*gap,s=((a.row?w:h)-blank*scale)/(a[axis]-blank)
   for(const b of a.items){
    const len=b[axis]*s
    emit(b,x,z,a.row?len:w,a.row?h:len)
    if(a.row)x-=side*(len+gap*scale)
    else z-=len+gap*scale
   }
  }
  blocks.forEach((a,i)=>{const [x,z,w,h]=fields[i];emit(a,side>0?x+w:x,z+h,w,h)})
  return {side,hand:side<0?'R':'L',outline,holes:[],fields,mounts,skin:sheet,link:side>0?'TruckL':'TruckR',
   carrier:side>0?'7615':'7248',from:side* (seat+bond)-(side<0?sheet:0),to:side* (seat+bond)+(side>0?sheet:0),
   print,marks,pads:mounts.map(([x,z])=>({c:[x,side*(seat+bond/2),z],size:[16,bond,18]}))}
 })
}
// For a STEP or BTR2 host which already includes the 36 SP parts.
// Call once after loading the shared crystal/stickers.js and sponsor-panels.js.
export function installSponsorArt(THREE,groupForLink,unit=.001,stickers=globalThis.BeanStickers,graphics=globalThis.BeanPanels.graphics){
 return panels(stickers).map(p=>{
  const parent=groupForLink(p.link)
  if(!parent)throw Error('Missing Barn transform '+p.link)
  const geometry=graphics(THREE,p.marks,(p.side<0?p.from:p.to)+p.print*p.side)
  geometry.scale(unit,unit,unit)
  const t=geometry.index.array,u=geometry.attributes.position
  for(let k=0;k<t.length;k+=3){
   const a=t[k],b=t[k+1],c=t[k+2]
   const y=(u.getZ(b)-u.getZ(a))*(u.getX(c)-u.getX(a))-(u.getX(b)-u.getX(a))*(u.getZ(c)-u.getZ(a))
   if(p.side*y<0){t[k+1]=c;t[k+2]=b}
  }
  const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false}))
  m.name='BioTurret sponsor graphics '+p.hand
  m.raycast=()=>{}
  m.userData={decal:true,link:p.link,carrier:p.carrier,skin:'SP-'+p.hand+'-01'}
  parent.add(m)
  return m
 })
}
