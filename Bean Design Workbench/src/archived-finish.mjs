// The early viewers only exist as delivered HTML documents. Upgrade their
// display code without reserializing the embedded models or changing URLs.
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {Script} from 'node:vm'
import {createHash} from 'node:crypto'

const asset = name => new URL('../dist/assets/robots/'+name,import.meta.url)
const finish = fs.readFileSync(new URL('./cad-finish.js',import.meta.url),'utf8').replaceAll('\r\n','\n')
new Script(finish)
fs.writeFileSync(asset('cad-finish.js'),finish)
const names = [
  ...['h2','park','capture','climb','hopper','relay','lowline','reference','summit','biobean'].map(id=>'cad-'+id+'.html'),
  'h2-climb.html','h2-shot.html','hopper-shot.html','park.html','summit-climb.html','summit-shot.html',
  ...Array.from('ABCDEF',id=>'bio-'+id+'.gz')
]

function patchViewer(source,bio) {
  function replace(from,to) {
    if(!source.includes(from)||source.indexOf(from)!==source.lastIndexOf(from)) {
      throw Error('Expected one occurrence of '+from)
    }
    source=source.replace(from,()=>to)
  }
  if(bio) {
    // The visibility controls rebuild the visible index and face-to-part
    // table. Refine display prototypes *before* batching, never cache a
    // second copy of the changing batch index. DATA is the original CAD.
    replace('g.computeVertexNormals();let edge=new T.EdgesGeometry(g,27);',`
  const patch=globalThis.BeanFinish.arcs(g.attributes.position.array,g.index.array)
  if(patch){g.setAttribute('position',new T.BufferAttribute(patch.positions,3));g.setIndex(patch.indices)}
  g.computeVertexNormals()
  const edge=renderer.capabilities.isWebGL2
    ? new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([],3))
    : new T.EdgesGeometry(g,27)
  `)
    replace('createModel();balls=[','createModel();globalThis.BeanFinish.apply(robot,{edges:true,limit:0});balls=[')
    replace('item.line.visible=!playing','item.line.visible=!renderer.capabilities.isWebGL2&&!playing')
    if(source.includes('quickMat')) {
      replace('quickMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),','')
      replace("item.o.material=playing&&!el('slice').checked?quickMat:item.still","item.o.material=item.still")
    }
    replace('grid.material.opacity=.39','grid.material.opacity=.14')
    replace('Math.min(1.5,devicePixelRatio||1)','Math.min(2,devicePixelRatio||1)')
    replace('renderer.render(scene,cam)','globalThis.BeanFinish.draw(T,renderer,scene,cam,true)')
  } else {
    // Cylinders here are parametric. Generate the finer wall and end caps
    // directly. Preserve item ordering, motion parents and child slots.
    replace('CylinderGeometry(d/2,d/2,l,44)','CylinderGeometry(d/2,d/2,l,160)')
    replace('const balls=new T.Group()',`edge.visible=!ren.capabilities.isWebGL2
for(const solid of items)globalThis.BeanFinish.apply(solid,{edges:true,limit:0})
const balls=new T.Group()`)
    replace('ren.setClearColor(0xeef2f5)','ren.setClearColor(0xfafbfd)')
    replace('ren.render(scene,cam)','globalThis.BeanFinish.draw(T,ren,scene,cam,true)')
  }
  return source
}

function finishPage(name,html,inline,bio) {
  // Archive downloads open in a blob URL without a stable base path. Update
  // the inline helper on every build. Normal pages share the external file.
  const tag=inline ? '<script data-bean-finish>'+finish.replace(/<\/script/gi,'<\\/script')+'</script>'
    : '<script data-bean-finish src="cad-finish.js"></script>'
  const marker=html.indexOf('<script data-bean-finish')
  const view=html.lastIndexOf('<script>')
  const start=view+'<script>'.length, end=html.indexOf('</script>',start)
  if(view<0||end<start||marker>view)throw Error('Unexpected archive structure in '+name)
  let code=html.slice(start,end)
  if(marker<0)code=patchViewer(code,bio)
  if(!bio)code=code.replace('CylinderGeometry(d/2,d/2,l,96)','CylinderGeometry(d/2,d/2,l,160)')
  if(!code.includes('globalThis.BeanFinish.draw('))throw Error('Missing CAD render pass in '+name)
  new Script(code,{filename:name})
  return html.slice(0,marker<0?view:marker)+tag+'<script>'+code+html.slice(end)
}

// The garage verifies the uncompressed document before allowing it to run.
// Generate the manifest before packaging the garage, including on partial rebuilds.
const historyFile=new URL('./bio/history.json',import.meta.url)
const history=JSON.parse(fs.readFileSync(historyFile,'utf8'))
for(const name of names) {
  const zipped=name.endsWith('.gz'), path=asset(name)
  const file=fs.readFileSync(path), html=(zipped?gunzipSync(file):file).toString('utf8')
  const next=finishPage(name,html,zipped,zipped||name==='cad-biobean.html')
  if(next!==html)fs.writeFileSync(path,zipped?gzipSync(next,{level:9}):next)
  if(zipped){
    const row=history.find(v=>v.id+'.gz'===name)
    if(!row)throw Error('Missing history entry '+name)
    row.sha256=createHash('sha256').update(next).digest('hex')
    row.src='assets/robots/covers/'+row.id+'.png'
  }
}
fs.writeFileSync(historyFile,JSON.stringify(history,null,1)+'\n')

// Downloadable studies are immutable, content-addressed offline documents.
// A revised helper produces a new URL and byte count. Preserve old URLs for
// saved links and keep each manifest's non-viewer entries byte-identical.
for(const registry of ['climb','secure','relay-assets','lowline']) {
  const manifest=new URL(registry+'.json',import.meta.url)
  const original=fs.readFileSync(manifest,'utf8')
  let json=original
  for(const {url,size} of Object.values(JSON.parse(original).files)) {
    if(!url?.endsWith('.html'))continue
    if(!/^assets\/(climb|secure|relay|lowline)\/\w+-[a-f0-9]{12}\.html$/.test(url))throw Error('Bad CAD path '+url)
    const resolve=file=>new URL('../dist/'+file,import.meta.url)
    const html=finishPage(url,fs.readFileSync(resolve(url),'utf8'),true,false).replace(/[ \t]+$/gm,'')
    const digest=createHash('sha256').update(html).digest('hex').slice(0,12)
    const key=url.replace(/[a-f0-9]{12}\.html$/,digest+'.html')
    const bytes=Buffer.byteLength(html)
    if(key!==url)fs.writeFileSync(resolve(key),html)
    const i=json.indexOf(url)
    const entry=json.slice(i,json.indexOf('}',i))
    const changed=entry.replace(url,key).replace(/("size"\s*:\s*)\d+/,(_,label)=>label+bytes)
    if(!changed.includes(String(bytes)))throw Error('Missing CAD size for '+url+' ('+size+')')
    json=json.replace(entry,()=>changed)
  }
  if(json!==original)fs.writeFileSync(manifest,json)
}
