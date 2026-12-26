// Regression checks on the installed geometry. Units are inches unless noted.
'use strict'
const assert=require('node:assert/strict')
const {readModel}=require('../play/pack-dumper-f3.cjs')
const M=readModel(),{pose}=require('./motion.js')
const parts=new Map(M.parts.map((p,i)=>[p.id,{...p,i}]))
function get(id){
  const p=parts.get(id)
  assert(p,'Missing component '+id)
  return p
}
function near(a,b,t=.0001){
  assert(Math.abs(a-b)<t,a+' differs from '+b)
}
function coax(...ids){
  const p=get(ids[0])
  for(const id of ids.slice(1)){
    const q=get(id)
    near(p.pos[0],q.pos[0]);near(p.pos[2],q.pos[2])
  }
}
function points(p){
  assert(p.angle.every(v=>!v),p.id)
  const v=M.mesh[p.mesh][0],out=[]
  for(let j=0;j<v.length;j+=3)out.push([p.pos[0]+v[j]/1000,p.pos[1]+v[j+1]/1000,p.pos[2]+v[j+2]/1000])
  return out
}
const extremes=(id,s)=>{const v=points(get(id)).map(a=>s*a[1]);return [Math.min(...v),Math.max(...v)]}
const length=(id1,id2)=>{const [a,,b]=get(id1).pos,[c,,d]=get(id2).pos;return Math.hypot(a-c,b-d)}
const metals={Steel:.283,Aluminum:.09754}
function lb(p){
  const [v,t]=M.mesh[p.mesh]
  let vol=0
  for(let i=0;i<t.length;i+=3){
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
    for(let j=0;j<3;j++)vol+=v[a+j]*(v[b+(j+1)%3]*v[c+(j+2)%3]-v[b+(j+2)%3]*v[c+(j+1)%3])
  }
  return Math.abs(vol)*metals[p.material]/6e9
}
const armor=M.parts.filter(p=>p.id.includes('.armor.'))
assert.equal(armor.length,32)
const mass=armor.reduce((v,p)=>v+lb(p),0)
near(mass,.84048,.003)
console.log('Guard sets with threaded posts and screws',mass.toFixed(4),'lb')
assert(!M.parts.some(p=>/_(gearbox|reducer)$/.test(p.id)))
coax('fold_motor.spline','fold.px9','fold.pxFirst','fold.pxLast','fold.px1','fold_driver')
assert.equal(get('fold.px1474').catalog,'drivefit1474')
assert.equal(get('fold.px1475').catalog,'drivefit1475')
for(const suffix of ['','2']){
  const d='fold_driver'+suffix+'.teeth',j='fold_idler'+suffix+'.teeth',b='fold_belt'+suffix
  coax('fold_driver',d);coax('fold_jack',j)
  near(get(d).pos[1],get(j).pos[1]);near(get(d).pos[1],get(b).pos[1])
  near(2*length(d,j)*25.4+15*5,150)
  near(get(b).size[1]*25.4,9)
}
for(const s of [-1,1]){
  const k=s<0?'r':'l',q=k+'.',h=q+'armor.'
  const e=id=>extremes(id,s)
  coax(k+'_x60.spline',q+'pivot.ground',q+'root.stub',q+'root.race0',q+'root.pulley',q+'output.sprocket',q+'output.washer',q+'output.nut')
  coax('pickup',q+'nose.pulley',q+'nose.race0',q+'nose.cap',q+'nose.ret',q+'nose.stub')
  coax(k+'_backer_motor.spline',q+'primerInput',q+'primerInput.screw')
  coax(k+'_floor_motor.spline',k+'_bank_input')
  coax('primer_hex',k+'_primer_20T',k+'_primer_ret.bolt')
  const bolts=M.parts.filter(p=>p.id.startsWith(q+'fold.bolt'))
  assert.equal(bolts.length,9)
  for(const bolt of bolts){
    near(length(bolt.id,q+'output.sprocket'),.516)
    assert.equal(bolt.motion,'arm')
    assert.equal(bolt.catalog,'coupling2355')
  }
  for(const i of [0,1]){
    const track=k+'_track_1_'
    for(const [f,r] of [['fixed_pin','mid'],['pin','tip']]){
      const stud=get(track+f+i),rail=get(track+r)
      const [a,b]=e(stud.id),[c,d]=e(rail.id)
      assert(a<c&&b>d+.02)
      for(const delta of [0,-11.6]){
        // The tip plate now has an integral leading return. Check the slot center, not its asymmetric bounding box.
        const offset=stud.pos[0]-(r==='tip'?(13.873+24.427)/2:rail.pos[0])+delta*((stud.slide||0)-rail.slide)
        assert(Math.abs(offset)+.067<5.35,stud.id+' outside slot')
      }
    }
  }
  for(const roller of ['Upper_20T','Lower_20T'])coax(roller,roller+'_axle',roller+'_axle'+s+'.bolt')
  for(const j of [0,1]){
    const u=k.toUpperCase()+j
    coax(u+'X60.spline',u+'spindle',u+'36T')
    near(length(u+'36T',k.toUpperCase()+'60T'),(80+48)/40,.001)
  }
  const drive=get(q+'root.pulley'),nose=get(q+'nose.pulley')
  near(drive.pos[1],nose.pos[1])
  near(2*length(drive.id,nose.id)*25.4+24*5,675)
  const belt=get(q+'pickup.loop')
  near(belt.size[1]*25.4,6)
  const [inside,outside]=e(h+'cover')
  const [leafIn,leafOut]=e(q+'wall.leaf')
  assert(leafIn-outside>.047&&leafOut<=14)
  const fixed=points(get(k+'_flank')),leaf=points(get(q+'wall.leaf'))
  const lap=Math.max(...fixed.map(p=>p[0]))-Math.min(...leaf.map(p=>p[0]))
  near(lap,.58)
  near(get(q+'wall.leaf').slide,1)
  near(inside,13.825);near(outside,13.91875)
  for(const id of [drive.id,nose.id,belt.id,q+'nose.cap',q+'output.nut']){
    assert(inside-e(id)[1]>=.0349,'Running clearance '+id)
  }
  for(let i=0;i<4;i++){
    const post=h+'post'+i,rear=h+'inside'+i,front=h+'outside'+i
    coax(post,rear,front)
    const [a,b]=e(post),[c,d]=e(rear),[f,g]=e(front)
    near(a,13.15);near(b,inside)
    assert(c>=12.9&&g<=outside&&d-a>.19&&b-f>.30&&f-d>.13,post)
  }
  for(let i=0;i<3;i++){
    const [a,b]=e(h+'shoe'+i)
    near(a,13.15+i*.225);near(b,a+.225)
  }
  // Circle bound over the entire arm stroke, independent of the sweep increment.
  const radial=Math.max(...armor.filter(p=>p.id.startsWith(h)).flatMap(p=>points(p).map(([x,,z])=>Math.hypot(x-12,z-9))))
  const low=Math.min(...M.parts.filter(p=>/^glide-?1_21\.04_/.test(p.id)).map(p=>p.pos[2]-p.size[2]/2))
  console.log(k,'minimum overhead gap bound',(low-9-radial).toFixed(4),'in')
  assert(low>9+radial+.03,'Nose can reach hopper rail')
}
coax('sync','R10T','L10T','sync.pos.bolt','sync.neg.bolt','trim.output')
coax('hood_motor.spline','trim.input','trim.inRet.bolt')
for(const fold of [0,12,48,90,108]){
  const r=pose(M,{fold,pitch:fold/10.8,spin:.31})
  const change=id=>r[get(id).i].angle[1]-get(id).angle[1]
  near(change('fold_motor.spline'),20*change('fold_jack'))
  near(change('fold_jack'),1.5*change('l_cheek'))
  near(change('fold.px1'),change('fold_driver'))
  near(change('fold.px9'),change('fold_motor.spline'))
  near(change('sync'),change('R10T'))
  near(change('sync'),change('L10T'))
  for(const k of ['r','l']){
    near(change(k+'_x60.spline'),change(k+'.nose.pulley'))
    near(change(k+'.armor.cover'),change(k+'_cheek'))
    near(change(k+'.output.sprocket'),change(k+'_cheek'))
    near(change(k+'_floor_motor.spline'),change(k+'_bank_output'))
    near(change(k+'_backer_motor.spline'),change(k+'_primer_20T'))
  }
}
console.log('Installed drive axes, retainers, guards and shaft motion passed')
