import fs from 'node:fs'
import {packOnyx} from './pack-onyx.mjs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import {createRequire} from 'node:module'
import {buildOnyxInspector} from './inspector.mjs'
const read=f=>fs.readFileSync('src/crystal/'+f,'utf8').replaceAll('\r\n','\n')
const out='dist/assets/robots/'
fs.copyFileSync('src/cad-finish.js',out+'cad-finish.js')
const model=createRequire(import.meta.url)('./model.js')
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,12)
const guide=fs.readFileSync('src/onyx.md','utf8').replaceAll('\r\n','\n')
fs.writeFileSync(out+'strata-design.md',guide)
fs.copyFileSync('src/strata-d.md',out+'strata-d.md')
fs.copyFileSync('src/keystone.md',out+'keystone.md')
fs.copyFileSync('src/sounder.md',out+'sounder.md')
fs.copyFileSync('src/onyx-v2.md',out+'onyx-v2.md')
fs.copyFileSync('src/onyx-v1.md',out+'onyx-v1.md')
const {transformSync}=createRequire(import.meta.url)('../play/node_modules/esbuild')
for(const [rev,name] of [['onyx-v2','onyx-v2'],['onyx-v1','onyx-v1'],['rev-d','strata-d'],['keystone','keystone'],['sounder','sounder']]){
let archive=read(rev+'/view.html').replace('<script src="strata-model.js">','<script src="cad-finish.js"></script><script src="strata-model.js">')
for(const n of ['model','motion','step','view']){
 const f=rev+'-'+n+'.js'
 archive=archive.replace('strata-'+n+'.js',f)
 fs.writeFileSync(out+f,transformSync(read(rev+'/'+n+'.js'),{minify:true,target:'es2020'}).code)
}
fs.writeFileSync(out+'cad-'+name+'.html',archive)
}
fs.copyFileSync('src/strata-c.md',out+'strata-c.md')
fs.copyFileSync('src/crystal/elements.gz',out+'strata-field.gz')
fs.writeFileSync(out+'strata-parts.json.gz',gzipSync(JSON.stringify(model.make())))
for(const f of ['onyx-r9.bin','r9-parts.csv','r9-power.csv','r9.js'])fs.copyFileSync('src/crystal/'+f,out+f)
packOnyx(out)
let html=read('view.html')
for(const n of ['model','motion','step','view']){
 const f='strata-'+n+'.js',src=transformSync(read(n+'.js'),{minify:true,target:'es2020'}).code
 new Script(src)
 fs.writeFileSync(out+f,src);html=html.replace(f+'"',f+'?v='+hash(src)+'"')
}
fs.writeFileSync(out+'cad-strata.html',html)
// Playground's stock packed CAD format. SI positions, signed millimetre triangle records and sRGB.
const cad=createRequire(import.meta.url)('./step.js'),pose=model.base(),records=[]
for(const part of model.make()){
 const {verts,faces}=cad.surface({...part,size:model.size(part,pose),angle:model.orient(part,pose)},model.transform(part,pose))
 const rgb=part.color.slice(1).match(/../g).map(s=>parseInt(s,16))
 for(const f of faces)for(let j=2;j<f.length;j++){
  for(const k of [f[0],f[j-1],f[j]])for(const v of verts[k])records.push(Math.round(v*25.4))
  records.push(...rgb)
 }
}
fs.writeFileSync('dist/play/strata.bin',gzipSync(new Int16Array(records),{level:9}))
const inline=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(((?:#tree\/[\w%:./-]+|#image=[a-f0-9]+))\)/g,'<a href="$2">$1</a>').replace(/`([^`]+)`/g,'<code>$1</code>')
export const record=guide.split(/^## /m).slice(1).map((section,i)=>{
 const [heading,...blocks]=section.trim().split(/\n\n+/);
 const content=blocks.map(b=>{
  if(b.startsWith('|'))return '<div class="strata-table"><table>'+b.split('\n').filter(row=>!row.startsWith('| ---')).map((row,i)=>'<tr>'+row.split('|').slice(1,-1).map(cell=>i?'<td>'+inline(cell)+'</td>':'<th>'+inline(cell)+'</th>').join('')+'</tr>').join('')+'</table></div>'
  if(b.startsWith('- '))return '<ul>'+b.split(/\n- /).map(s=>'<li>'+inline(s.replace(/^- /,''))+'</li>').join('')+'</ul>'
  return '<p>'+inline(b)+'</p>'
 }).join('')
 return '<details'+(i===0?' open':'')+'><summary>'+inline(heading)+'</summary>'+content+'</details>'
}).join('')

// Keep the distributed inspector self-contained, including the offline physics engine.
fs.writeFileSync('dist/play/Onyx-27.html',buildOnyxInspector(read('Onyx-27.html')))
fs.copyFileSync('src/crystal/strata.jpg',out+'strata.jpg')

fs.copyFileSync('src/crystal/onyx-stowed.json','dist/step/onyx-stowed.json')
