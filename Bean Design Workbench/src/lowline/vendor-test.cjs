// Run from anywhere with Node 22. Validates the public mesh pack without the CAD cache.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const assets = path.join(__dirname,'../../dist/assets');
const T = require(path.join(assets,'robots',fs.readdirSync(path.join(assets,'robots')).find(n=>/^three-[a-f0-9]+\.js$/.test(n))));
const file = path.join(assets,'lowline/low-vendor-h.js');
const raw = fs.readFileSync(file,'utf8');
assert.doesNotMatch(raw,/Users[\\/]|OneDrive|vendor-source|\\+cache\\+|step-ID/);
require(file);
const {make,spec} = globalThis.LowVendor;
const bounds = part => new T.Box3().setFromObject(part,true);
const close = (a,b,tol=.00005) => assert.ok(Math.abs(a-b)<=tol, String(a)+' != '+String(b));
let total = 0;
for (const [key,meta] of Object.entries(spec)) {
  assert.match(meta.sha256,/^[0-9a-f]{64}$/);
  if(key.startsWith('mk5'))assert.match(meta.source,/^SDS[01]\.x_t$/)
  else assert.match(meta.source,/^https:\/\//);
  const R = new T.Matrix3().set(...meta.R.flat());
  close(R.determinant(),1);
  const model = make(T,key);
  const b = bounds(model);
  let triangles=0;
  model.traverse(o=>{
    if(!o.isMesh)return;
    assert.ok(o.geometry.index && o.geometry.attributes.position && o.geometry.attributes.normal);
    const idx = o.geometry.index;
    for (const n of idx.array) assert.ok(n < o.geometry.attributes.position.count);
    assert.equal(idx.count%3,0);
    triangles+=idx.count/3;
  });
  assert.equal(triangles,meta.triangles);
  total+=triangles;
  for(let i=0;i<3;++i) {
    close(b.min.getComponent(i),meta.bounds[0][i],.025);
    close(b.max.getComponent(i),meta.bounds[1][i],.025);
  }
}
for(const key of ['hex','rail','tube']){
  const b = bounds(make(T,key,13.625));
  close(b.max.z,13.625/2);
  close(b.min.z,-13.625/2);
  assert.throws(()=>make(T,key,0));
  assert.throws(()=>make(T,key,spec[key].stockInches+1));
}
assert.throws(()=>make(T,'unknown'));
assert.throws(()=>make(T,'flex3',.5));
for(const [key,r] of [['flex2',1],['flex3',1.5]]){
  const b=bounds(make(T,key));
  close(b.max.x,r,.003); close(b.min.x,-r,.003);
  const half=key==='flex2'?.25:.5;
  close(b.max.z,half); close(b.min.z,-half);
}
const servo=bounds(make(T,'gateServo'));
close(servo.max.z,0,.005);
close(servo.min.z,-43.55/25.4,.005);
assert.equal(spec.hex.sku,'WCP-2144');
assert.equal(spec.flex2.sku,'WCP-1284');
assert.equal(spec.pxIn.sku,'WCP-1476');
assert.equal(spec.pxOut.sku,'WCP-1476');
assert.equal(spec.px4.sku,'WCP-1474');
assert.equal(spec.pxBolt.sku,'WCP-0269');
assert.equal(spec.X60winch.sku,spec.X60.sku);
close(bounds(make(T,'pxBolt')).min.z,-2,.003);
close(bounds(make(T,'pxIn')).min.z,-.375,.003);
for(const hand of ['mk5nA','mk5nB']){
const sw = make(T,hand);
for(let i=0;i<6;i++) {
  sw.getObjectByName('steer').rotation.z=i*.3;
  sw.getObjectByName('wheelSpin').rotation.y=i*.7;
  close(bounds(sw).min.z,0,.013);
}
}
console.log('Tested '+Object.keys(spec).length+' supplier models, '+total+' unique rendered triangles, cut stock lengths and independent wheel pivots.');
