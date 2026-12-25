// CAD is packed from the STEP by src/bio/pack.py. World frame is +Z up.
// Draw calls are per joint. Reuse vertex buffers across all three seats of each color.
import * as T from 'three'
import {pivot,stroke} from './bio-pick.mjs'
import source from '../bio/joints.json' with {type:'json'}
let data
const rigs=new Map()
// Shaft centerlines are in the STEP's zero pose. A reversing gear on the
// mouth drives the opposing grippy roller. Motor cases and seats stay fixed.
const shafts=[
 ['Pickup lead',134.8,627.45,1,/^(DLeadTube|D[LR]Lead(Axle|Plug))$/],
 ['Handoff',169.6,445.8,1,/^(DTurnTube|D[LR]Turn(Axle|Plug)|DRBelt(Pulley|Flange)1.*|DLBelt(Pulley|Flange)0.*)$/],
 ['Input pulley',329.05,333.55,1,/^DRBelt(Pulley|Flange)0/],
 ['Reversing spur',280.8,647.15,1,/^DL(Reverse(Shaft|Spur)|Belt(Pulley|Flange)1)/],
 ['Opposed tire',297.3,676.9,-1,/^(DLift(Tube|Grip)|D[LR]Lift(Axle|Plug|Spur))/],
 ['Upper stage',-173.6,384.35,1,/^StageTop(Shell|Stub|Spider|Retain|FreeHub)$/],
 ['Lower stage',-187.9,178.85,-1,/^StageBase(Shell|Stub|Spider|Retain|FreeHub)$/],
 ['Upper stage return',-23.9,373.9,1,/^StageTopTail(Drum|Axle|[LR](Hub|Ring))$/],
 ['Lower stage return',-38.3,168.4,-1,/^StageBaseTail(Drum|Axle|[LR](Hub|Ring))$/],
 ['Upper flywheel',-266.95,412.95,1,/^HighTop(Shell|Tread|Stub|Spider|Retain|FreeHub|[LR](Band|Stripe|Highlight))$/],
 ['Lower flywheel',-284.35,163.55,-1,/^HighBase(Shell|Tread|Stub|Spider|Retain|FreeHub|[LR](Band|Stripe|Highlight))$/]
]
export async function beanRobot(b,bin,skin,colors,inspect=false){
 const pack=await(data??=bin('biobean').then(x=>JSON.parse(new TextDecoder().decode(x))))
 const {parts,transforms}=pack
 if(source.sha256!==pack.source||source.parts.length!==parts.length)throw Error('BioBean STEP revision mismatch')
 const key=b.team+'-'+inspect
 if(!rigs.has(key)){
  const buckets=new Map()
  for(const [index,[joint,color,pos,faces]] of parts.entries()){
   const id=source.parts[index][0],drive=shafts.find(row=>row[4].test(id))
   const name=inspect?id:joint+' '+(drive?.[0]||'')
   if(!buckets.has(name))buckets.set(name,{joint,drive,id,p:[],c:[],i:[]})
   const {p,c,i}=buckets.get(name),base=p.length/3
   const rgb=new T.Color(['#D52D45','#A92741','#7E263A'].includes(color)?colors[b.team]:color)
   const x=drive?drive[1]*.001:0,z=drive?drive[2]*.001:0
   for(let j=0;j<pos.length;j+=3){
    const a=pos[j]*.0001-x,h=pos[j+2]*.0001-z
    p.push(a,pos[j+1]*.0001,h)
    // A narrow witness mark shows direction without extra bodies.
    if(drive&&a>0&&Math.abs(h/a)<.15)c.push(.85,.69,.35)
    else c.push(rgb.r,rgb.g,rgb.b)
   }
   for(const k of faces)i.push(base+k)
  }
  rigs.set(key,Array.from(buckets.values(),({p,c,i,joint,drive,id})=>{
   const g=new T.BufferGeometry()
   g.setIndex(i);g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
   return {joint,drive,id,g}
  }))
 }
 const root=new T.Group(),rollers=[],m=new T.Vector3(),q=new T.Quaternion()
 const joints=new Map(),spindles=new Map()
 for(const {joint,drive,id,g} of rigs.get(key)){
  if(!joints.has(joint)){
   const pivotFrame=new T.Group(),basis=new T.Group()
   root.add(pivotFrame);pivotFrame.add(basis)
   pivotFrame.name=joint==='Pitch'?'Shooter':joint==='Mouth'?'Pickup':joint||'Chassis'
   if(joint==='Pitch'){
    pivotFrame.position.fromArray(pivot)
    basis.position.fromArray(pivot).negate()
    rollers.push(bot=>{pivotFrame.rotation.y=(bot.deploy||0)*stroke})
   }else if(transforms[joint]){
    const rows=transforms[joint]
    rollers.push(bot=>{
     const f=(joint==='Mouth'?bot.mouth||0:bot.leg||0)*(rows.length-1),j=Math.min(rows.length-2,Math.floor(f)),u=f-j
     pivotFrame.position.fromArray(rows[j]).lerp(m.fromArray(rows[j+1]),u).multiplyScalar(.001)
     pivotFrame.quaternion.fromArray(rows[j],3).slerp(q.fromArray(rows[j+1],3),u)
    })
   }
   joints.set(joint,basis)
  }
  let parent=joints.get(joint)
  if(drive){
   const [name,x,z,sign]=drive
   if(!spindles.has(name)){
    const axle=new T.Group()
    axle.name=name;axle.position.set(x*.001,0,z*.001)
    parent.add(axle);spindles.set(name,axle)
    rollers.push(bot=>{axle.rotation.y=sign*((joint==='Mouth'?bot.rollerAngle:bot.flyAngle)||0)})
   }
   parent=spindles.get(name)
  }
  const mesh=new T.Mesh(g,skin)
  mesh.name=inspect?id.replace(/([a-z])([A-Z])/g,'$1 $2'):drive?.[0]||joint
  parent.add(mesh)
 }
 root.tick=bot=>{for(const update of rollers)update(bot)}
 root.tick(b)
 return root
}
import {staged} from './cavern.mjs'
export async function beanField(bin,skin,id='beforecore'){
 const {parts}=JSON.parse(new TextDecoder().decode(await bin(id))),group=new T.Group(),batches=new Map()
 const floors=[]
 for(const {name,color,positions,indices,opacity=1} of parts){
  if(id==='crystal'&&staged.includes(Number(name.slice(5))))continue
  const floor=name.match(/^silo-(north|south)-floor-(red|blue)-/)
  if(floor){
   const g=new T.BufferGeometry()
   g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.scale(.001,.001,.001);g.computeVertexNormals()
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
   group.add(mesh)
   floors.push({mesh,team:+(floor[2]==='blue'),side:floor[1]==='north'?1:-1})
   continue
  }
  if(!batches.has(opacity))batches.set(opacity,{p:[],c:[],i:[]})
  const {p,c,i}=batches.get(opacity),base=p.length/3,rgb=new T.Color(color)
  for(let j=0;j<positions.length;j+=3){
   p.push(positions[j]/1000,positions[j+1]/1000,positions[j+2]/1000)
   c.push(rgb.r,rgb.g,rgb.b)
  }
  for(const k of indices)i.push(base+k)
 }
 for(const [opacity,{p,c,i}] of batches){
  const g=new T.BufferGeometry();g.setIndex(i)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  const mat=skin.clone()
  if(opacity<1){mat.transparent=true;mat.opacity=opacity;mat.depthWrite=false}
  group.add(new T.Mesh(g,mat))
 }
 if(!floors.length)return group
 group.tick=sim=>{
  for(const {mesh,team,side} of floors){
   const p=sim.goals.find(g=>g.team===team&&g.side===side),age=sim.t-(p.released??-5)
   const open=Math.max(0,Math.min(1,age/.24,(2.24-age)/.42))
   const angle=p.axis[1]*p.openDegrees*Math.PI/180*open
   const {x,z}=p.hinge
   mesh.rotation.y=angle
   mesh.position.set(x-x*Math.cos(angle)-z*Math.sin(angle),0,z+x*Math.sin(angle)-z*Math.cos(angle))
  }
 }
 return group
}
export function football(){
 const edge=[]
 for(let i=-10;i<=10;i++)edge.push(new T.Vector2(.07366*Math.pow(Math.max(0,1-(i/10)**2),.68),.0127*i))
 return new T.LatheGeometry(edge,16)
}
