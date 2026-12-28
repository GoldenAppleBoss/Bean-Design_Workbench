// Run with node src/dumper-f3/sponsor-check.cjs. Installed meshes in inches.
// This checks nominal rigid geometry and bond area, not adhesive strength,
// sheet bow or manufacturing tolerances. Do not place decals on the outer face.
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const DF=require('./motion.js')
require('../sponsor-dumper.js')
const m=JSON.parse(zlib.gunzipSync(fs.readFileSync(__dirname+'/model.json.gz')))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const rest=DF.pose(m,{fold:0})
const extents=new Map()
for(const [i,p] of m.parts.entries()){
  const {angle,pos,scale}=rest[i], [v]=m.mesh[p.mesh]
  const [a,b,c]=angle.map(Math.cos), [d,e,f]=angle.map(Math.sin)
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  let radius=0
  for(let j=0;j<v.length;j+=3){
    const x=v[j]*scale,y=v[j+1],z=v[j+2],u=x*c-y*f,w=x*f+y*c,h=z*b-u*e
    const q=[u*b+z*e,w*a-h*d,w*d+h*a]
    if(p.spin)radius=Math.max(radius,.001*Math.hypot(q[0],q[2]))
    for(let k=0;k<3;k++){
      const t=pos[k]+q[k]*.001
      lo[k]=Math.min(lo[k],t)
      hi[k]=Math.max(hi[k],t)
    }
  }
  extents.set(p.id,{p,lo,hi,radius})
}

// Clip the actual planar triangle faces to each tape footprint. Counting
// only triangles on the mating plane catches unsupported strips over slots.
function contactArea(part,y,{lo,hi}){
  assert.deepEqual(part.angle,[0,0,0])
  const [v,t]=m.mesh[part.mesh]
  let area=0
  for(let i=0;i<t.length;i+=3){
    let points=t.slice(i,i+3).map(j=>part.pos.map((x,k)=>x+v[j*3+k]*.001))
    if(points.some(q=>Math.abs(q[1]-y)>1e-6))continue
    for(const k of [0,2])for(const bound of [lo,hi]){
      const clipped=[],inside=p=>bound===lo?p[k]>=lo[k]:p[k]<=hi[k]
      points.forEach((p,i)=>{
        const q=points[(i+1)%points.length]
        if(inside(p))clipped.push(p)
        if(inside(p)!==inside(q)){
          const t=(bound[k]-p[k])/(q[k]-p[k])
          clipped.push(p.map((x,j)=>x+t*(q[j]-x)))
        }
      })
      points=clipped
    }
    for(let j=2;j<points.length;j++){
      const a=points[0],b=points[j-1],c=points[j]
      area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2
    }
  }
  return area
}

const stroke=DF.wallAt(m,0)-DF.wallAt(m,108)
near(stroke,11.60)
assert.equal(globalThis.BeanDumperPanels.length,2)
for(const {mountId,side,art,outline,from,to,slide} of globalThis.BeanDumperPanels){
  const hand=side>0?'l':'r'
  const leaf=extents.get(mountId),runner=extents.get(hand+'_track_1_tip')
  const inner=side>0?from:-to,outer=side>0?to:-from
  near(leaf.lo[1],from);near(leaf.hi[1],to);near(14-outer,.00375)
  assert.equal(leaf.p.material,'Polycarbonate')
  const [x,z,w,h]=art, [vertices]=m.mesh[leaf.p.mesh]
  for(const [i,[u,v]] of outline.entries()){
    near(u,leaf.p.pos[0]+vertices[i*3]/1000)
    near(v,leaf.p.pos[2]+vertices[i*3+2]/1000)
    const [U,V]=outline[(i+1)%outline.length]
    for(const X of [x,x+w])for(const Z of [z,z+h])assert.ok((U-u)*(Z-v)>(V-v)*(X-u))
  }
  const supports=['horizontal','vertical'].map(s=>extents.get(hand+'.wall.'+s))
  let area=0
  for(const tape of supports){
    const a=(tape.hi[0]-tape.lo[0])*(tape.hi[2]-tape.lo[2])
    near(contactArea(leaf.p,side*inner,tape),a)
    near(contactArea(runner.p,side*(inner-.025),tape),a)
    near(side>0?tape.lo[1]:-tape.hi[1],inner-.025)
    near(side>0?tape.hi[1]:-tape.lo[1],inner)
    assert.ok(x+w<tape.lo[0]||z+h<tape.lo[2])
    area+=a
  }
  for(const o of [leaf,runner,...supports])assert.equal(o.p.slide,slide)
  // Independent wall travel and both end poses of the intake.
  for(let i=0;i<=116;i++)for(const fold of [0,108]){
    const placement=DF.placement(m,{wall:24.94-i/10,fold})
    for(const {p} of [leaf,runner,...supports]){
      const {pos,angle}=placement(p)
      near(pos[0],p.pos[0]-i/10);near(pos[1],p.pos[1]);near(pos[2],p.pos[2])
      assert.deepEqual(angle,[0,0,0])
    }
  }

  // Conservative separation over the WHOLE swept interval. A turn about Y
  // leaves Y extents unchanged. Ignore X/Z on those parts, and bound the
  // sliding parts by their entire stroke even if they share the same parent.
  const limits={independent:Infinity,carriage:Infinity,intake:Infinity,belt:Infinity}
  for(const o of extents.values()){
    if(o===leaf||supports.includes(o))continue
    const {p,lo,hi}=o
    let gap=inner-(side>0?hi[1]:-lo[1])
    if(p.edge){
      // Net width is constant, irrespective of crown or fore/aft stroke.
      gap=inner-Math.max(...DF.netPoints().map(q=>Math.abs(q[1])))-DF.cord/2
    }else if(p.spin==='steer'||p.spin==='drive'){
      near(p.angle[0],0);near(p.angle[1],0)
      gap=leaf.lo[2]-hi[2]
    }else if((p.motion&&p.motion!=='slide')||p.fourbar||p.shoe){
      near(p.angle[0],0)
    }else if(p.spin){
      near(p.angle[0],0)
      const [cx,,cz]=p.pos
      gap=Math.max(gap,leaf.lo[0]-stroke-cx-o.radius,cx-o.radius-leaf.hi[0],leaf.lo[2]-cz-o.radius,cz-o.radius-leaf.hi[2])
    }else{
      gap=Math.max(gap,lo[2]-leaf.hi[2],leaf.lo[2]-hi[2])
      gap=Math.max(gap,leaf.lo[0]-stroke-hi[0],lo[0]-stroke*(p.slide||0)-leaf.hi[0])
    }
    assert.ok(gap>0,mountId+' vs '+p.id)
    const group=p.slide===1?'carriage':'independent'
    limits[group]=Math.min(limits[group],gap)
    if(p.motion==='arm')limits.intake=Math.min(limits.intake,gap)
    if(/belt/i.test(p.id))limits.belt=Math.min(limits.belt,gap)
  }
  assert.ok(limits.independent>.0167 && limits.carriage>.0037 && limits.intake>.0474)
  console.log(mountId,area.toFixed(4),'in² seated on each face of the bond. Separation lower bounds (in)',limits)
}
