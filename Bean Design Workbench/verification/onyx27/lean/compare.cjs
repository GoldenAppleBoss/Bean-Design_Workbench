const fs=require('node:fs'),{createHash}=require('node:crypto')
const {execFileSync}=require('node:child_process'), {gunzipSync}=require('node:zlib'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f)
const sha=b=>createHash('sha256').update(b).digest('hex')
const unpack=b=>JSON.parse(gunzipSync(b))
const plan=JSON.parse(read(process.argv[2]+'/plan.json'))
const revised=new Set(plan.edits.map(x=>x.id)),removed=new Set(plan.removed)
const stock=new Set(plan.edits.filter(x=>x.stockOnly||x.nativeOnly).map(x=>x.id))
assert.equal(revised.size,771)
assert.equal(stock.size,404)
const adapted=new Set(["H0879","DR-MOUNTL-0", "DR-FOOTL-0", "DR-MOUNTR-0", "DR-FOOTR-0", "H0814", "H0802", "DR-BUSHL-0", "DR-LINKL-0", "DR-BUSHR-0", "DR-LINKR-0", "DR-PINL-0", "DR-LUGL-0", "DR-COLLARL-0", "DR-PINR-0", "DR-LUGR-0", "DR-CAPR-0", "DR-COLLARR-0", "H0878", "DR-GEAR0-0", "DR-GEAR1-0", "DR-GEAR2-0", "DR-PIN0-0", "DR-PIN1-0", "H0880", "T0335", "T0078", "T0343"])

for (const [f,g] of [['src/play/onyx-match.bin','dist/play/onyx-match.bin'],['src/crystal/onyx-r9.bin','dist/assets/robots/onyx-r9.bin']]){
 const b=read(f)
 assert.equal(sha(b),sha(read(g)))
 const before=unpack(execFileSync('git',['show','2f1e7cf:./'+f],{maxBuffer:80e6}))
 const now=unpack(b)
 assert.equal(now.items.length,3597)
 const mapped=new Map(now.items.map(row=>[row[0],row]))
 assert.equal(mapped.size,now.items.length)
 for(const joint of ['Spring0684','Spring0755','Spring0919','Spring0990']){
   assert(!now.links[joint]&&!now.followers[joint])
   delete before.followers[joint]
 }
 for(const id of removed)assert(!mapped.has(id),id)
 for(const id of mapped.keys())assert(!/^(BOX|BOND)-S/.test(id))
 for(const id of ['S0615','S0850','S0686','S0921'])assert(revised.has(id))
 assert.equal([...mapped.keys()].filter(k=>k.startsWith('V29-TAKE-')).length,22)
 for(const prop of ['home','followers','chain25','motion21','tube27','wrist26'])assert.deepEqual(now[prop],before[prop],prop)
 let same=0,citrus=0
 const checked=new Set
 for(let i=0;i<before.items.length;i++){
   const r=before.items[i],id=r[0],m=r[3]
   if(r[8]==='A09'||r[8]==='A10'){
     if(['H0447','H0448','DR-DOWELL-0','DR-DOWELR-0','T0342','H0046','H0048','H0877'].includes(id)){assert(removed.has(id));continue}
     assert(!removed.has(id),id)
     if(adapted.has(id))continue
     assert(!revised.has(id)||stock.has(id),id);citrus++
   }
   if(stock.has(id)){
     for(const j of [0,2,3,4,5,6,8])assert.deepEqual(mapped.get(id)[j],r[j],id+' field '+j)
   }else{
     if(revised.has(id)||removed.has(id))continue
     same++
     assert.deepEqual(mapped.get(id),r,id)
   }
   if(checked.has(m))continue
   checked.add(m)
   for(const field of ['mesh','contact21','lod22'])if(before[field]){
     assert(sha(JSON.stringify(now[field][m]))===sha(JSON.stringify(before[field][m])),id+' '+field)
   }
 }
 for(const key of ['Tray','Arm','Carriage','Roll0','Roll1','Roll2','Return','Mast1','Mast2'])assert.deepEqual(now.links[key],before.links[key],key)
 // Retired hanger, tie, two welded dowels and the superseded reducer boss, input barrel and two thin bridges.
 assert.equal(citrus,595)
 assert.equal(now.items.filter(row=>['A09','A10'].includes(row[8])).length,citrus+adapted.size+67)
 console.log(f,'unchanged',same,'intake and transfer',citrus,'changed and added',revised.size,'removed',removed.size)
}
const inspector=read('dist/play/Onyx-27.html')
const shaCAD=sha(read('src/crystal/onyx-r9.bin'))
assert(inspector.toString().includes(shaCAD))
assert.equal(shaCAD,JSON.parse(read('dist/step/Onyx-27.json')).sha)
assert.equal(shaCAD,sha(Buffer.from(inspector.toString().split('id="asset-onyx-r9">')[1].split('<')[0],'base64')))
assert.equal(sha(inspector),sha(read('src/crystal/Onyx-27.html')))
console.log('Inspector SHA',sha(inspector),'CAD',shaCAD)

const meta=JSON.parse(read('verification/onyx27/load-inputs.json'))
assert.equal(shaCAD,meta.sha256.bin)
assert.equal(meta.sha256.html,sha(inspector))
