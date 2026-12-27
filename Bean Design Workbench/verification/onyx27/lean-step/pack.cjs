// Workbench and Playground consume the same occurrence IDs and mesh indices.
// Original source geometry stays addressable if another occurrence still uses it.
const fs = require('node:fs'), path = require('node:path')
const z = require('node:zlib'), crypto = require('node:crypto'), assert = require('node:assert/strict')
const root = process.argv[2]
const load = file => fs.readFileSync(path.join(root, file))
const json = file => JSON.parse(load(file))
const edits = json('edits.json'), changes = new Map(edits.map(e => [e.id,e]))
const sha = b => crypto.createHash('sha256').update(b).digest('hex')
const save = (name, bytes) => fs.writeFileSync(path.join(root,name),bytes)
const meshKey = x => x && x.shape
const write = (name, full) => {
  const src = load('base/'+name)
  if(full) assert.equal(sha(src),json('base/Onyx-27.json').sha)
  const d = JSON.parse(z.gunzipSync(src))
  const orig = new Map(d.items.map(row => [row[0],row]))
  // Parents precede children because all three viewer rigs walk in insertion order.
  // Coordinates are home-frame inches. Rotation strokes use radians.
  const pending = new Map()
  for(const e of edits){
    if(!e.linkDef)continue
    const {link:k,linkDef:def}=e
    assert(k && typeof k==='string' && !(k in d.links), 'Existing link '+k)
    assert(['hinge','slide'].includes(def.type), 'Invalid joint type '+k)
    assert([def.axis,def.center].every(a=>a?.length===3&&a.every(Number.isFinite)))
    assert(Math.abs(Math.hypot(...def.axis)-1)<1e-7, 'Axis must be a unit vector: '+k)
    assert(Number.isFinite(def.stroke)&&def.stroke>0, 'Nonpositive joint stroke: '+k)
    if(pending.has(k))assert.deepEqual(pending.get(k),def)
    pending.set(k,def)
  }
  while(pending.size){
    const count=pending.size
    for(const [k,def] of pending){
      if(!Object.hasOwn(d.links,def.parent))continue
      d.links[k]=def
      pending.delete(k)
    }
    assert(pending.size<count,'Missing parent or cycle in '+[...pending.keys()])
  }
  for(const joint of ['Spring0684','Spring0755','Spring0919','Spring0990']){
    const users=d.items.filter(row=>row[2]===joint)
    if(!users.length||!users.every(r=>changes.get(r[0])?.remove))continue
    assert(!Object.values(d.links).some(l=>l.parent===joint))
    delete d.links[joint]
    delete d.followers[joint]
  }
  const users = new Map(), claimed = new Set(), slot = new Map()
  for(const [id,,,m] of d.items){
    if(!users.has(m))users.set(m,[])
    users.get(m).push(id)
  }
  for(const e of edits) {
    assert.match(e.id,/^[a-zA-Z0-9_-]+$/)
    if(e.remove)assert(orig.has(e.id),'Unknown removal '+e.id)
    if(e.source){
      assert(orig.has(e.source),'Unknown source '+e.source)
      claimed.add(orig.get(e.source)[3])
    }
  }
  for(const [m,ids] of users){
    if(claimed.has(m))continue
    const key = meshKey(changes.get(ids[0]))
    if(key && ids.every(id=>meshKey(changes.get(id))===key) && !slot.has(key))slot.set(key,m)
  }
  // Hold onto the pre-edit geometry for comparisons against recorded scenarios.
  if(full){
    const prior = {}
    d.items.forEach((item,index)=>{
      if(!changes.has(item[0])||changes.get(item[0]).stockOnly||changes.get(item[0]).nativeOnly)return
      const m=item[3]
      prior[item[0]]={index,item,mesh:d.mesh[m],contact21:d.contact21[m],lod22:d.lod22[m]}
    })
    save('prior.json',JSON.stringify(prior))
  }
  const loaded = new Set(), records = []
  for(const e of edits){
    if(e.remove)continue
    const old = orig.get(e.id)
    const ref = e.source&&orig.get(e.source)
    if(e.stockOnly){
      assert(old===ref&&e.material,'Invalid stock substitution '+e.id)
    }
    const base = old || ref || []
    const item = [e.id, e.description??base[1], e.link??base[2], ref?.[3],
                  e.color??base[4], e.pos??base[5], e.rot??base[6],
                  e.material??base[7], e.subsystem??base[8]]
    if(e.nativeOnly){
      // S2354's retained viewer geometry is already in local Z. The
      // legacy solid had its length along X, missing both bearings.
      assert(e.id==='S2354'&&e.shape&&old&&users.get(old[3]).length===1)
      assert(!e.link&&!e.pos&&!e.rot&&!e.contacts)
      item[3]=old[3]
    }else if(e.shape){
      let m = slot.get(e.shape)
      if(m===undefined)slot.set(e.shape,m=d.mesh.length)
      item[3]=m
      if(!loaded.has(m)){
        const mesh = full ? json(e.shape+'.json').mesh : json(e.shape+'.lite.json')
        d.mesh[m] = mesh
        loaded.add(m)
        if(full){
          d.lod22[m] = null
          if(e.contacts){
            assert.equal(e.contacts.length%6,0)
            d.contact21[m] = e.contacts.map(n=>n*1000)
          }else if(e.keepContacts && old){
            assert.deepEqual(old[5],item[5])
            assert.deepEqual(old[6],item[6])
            d.contact21[m]=d.contact21[old[3]]
          }else{
            const a=[Infinity,Infinity,Infinity], b=a.map(()=>-Infinity)
            mesh[0].forEach((n,j)=>{let i=j%3;a[i]=Math.min(a[i],n);b[i]=Math.max(b[i],n)})
            d.contact21[m]=[...a.map((x,i)=>(x+b[i])/2),...a.map((x,i)=>(b[i]-x)/2)]
          }
        }
      }
    }
    assert(item.every(v=>v!==undefined&&v!==null),'Missing occurrence property '+e.id)
    assert(d.links[item[2]],'Unknown link '+item[2])
    if(e.linkCenter){assert.equal(e.linkCenter.length,3);d.links[item[2]].center=e.linkCenter}
    assert.match(item[8],/^A\d\d$/)
    if(old)assert.equal(item[8],old[8],'Cannot move subsystem in place '+e.id)
    assert.match(item[4],/^#[a-fA-F0-9]{6}$/)
    if(full){
      const review=e.review || (ref && d.partReview[e.source])
      d.partReview[e.id] = Array.isArray(review) ? [...review.slice(0,3),item[2]]
        : [review || (item[7]+' / '+item[1]),'','',item[2]]
    }
    records.push({...e,item,replace:!!old})
  }
  const rows = new Map(records.map(e=>[e.id,e.item]))
  // Retained original rows keep their indices when retiring old hardware.
  // Fill vacated positions with newly installed parts before appending.
  const additional = records.filter(e=>!e.replace).map(e=>e.item)
  d.items = d.items.map(r=>changes.get(r[0])?.remove ? additional.shift() : rows.get(r[0])||r)
  d.items = d.items.filter(Boolean).concat(additional)
  if(full)for(const e of edits)if(e.remove)delete d.partReview[e.id]
  if(edits.filter(e=>!e.remove && !orig.has(e.id)).length >= edits.filter(e=>e.remove).length){
    for(const [index,id] of [...orig.keys()].entries()){
      if(!changes.get(id)?.remove)assert.equal(d.items[index][0],id,'Unexpected occurrence reordering')
    }
  }
  const ids = d.items.map(r=>r[0])
  assert.equal(new Set(ids).size,ids.length)
  for(const c of d.chain25||[])assert(!changes.get(c.id)?.remove,'Removed chain occurrence '+c.id)
  if(!full){
    const triangles=d.items.reduce((total,row)=>total+d.mesh[row[3]][1].length/3,0)
    assert(triangles<300000,'Match mesh budget exceeded: '+triangles)
    console.log('Match triangles',triangles)
  }
  const output=z.gzipSync(JSON.stringify(d))
  save(name,output)
  console.log(name,d.items.length,'occurrences,',d.mesh.length,'meshes',sha(output))
  return {ids,edits:records,removed:edits.filter(e=>e.remove).map(e=>e.id),sha:sha(output)}
}
const full=write('onyx-r9.bin',true)
save('plan.json',JSON.stringify(full))
const lite=write('onyx-match.bin',false)
assert.deepEqual(full.ids,lite.ids)
assert.deepEqual(full.edits,lite.edits)
