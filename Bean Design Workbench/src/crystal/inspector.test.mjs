import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {gunzipSync} from 'node:zlib'
import {buildOnyxInspector} from './inspector.mjs'

test('manual Onyx seeks keep the world camera still and resume tracking from that pose',()=>{
 const html=buildOnyxInspector(readFileSync(new URL('./Onyx-27.html',import.meta.url),'utf8'))
 const js=gunzipSync(Buffer.from(html.match(/id="asset-play">([^<]+)/)[1],'base64')).toString()
 const playback=js.slice(js.indexOf('function drawFrame23()'),js.indexOf('function step23('))
 const live={x:15,follow20:15,syncVisuals(){}}
 const tape23={frames:[{x:2},{x:4},{x:15}],index:2}
 const context={f:live,tape23,M:true,aC:false,pg:false,g85:null,F:null,G(){},B(){},kA(){},camera:30}
 // The follow controller applies the difference between successive targets.
 runInNewContext(playback+`
 function NA(){
  if(f.follow20!=null)camera+=f.x-f.follow20
  f.follow20=f.x
 }`,context)
 context.seek23(0)
 assert.equal(context.camera,30)
 assert.equal(live.follow20,2)
 tape23.index=1
 context.drawFrame23()
 assert.equal(context.camera,32)
 context.seek23(2)
 assert.equal(context.camera,32)
 assert.equal(live.follow20,15)
})

test('Onyx starts in Inspect and honors each Workbench simulation link',()=>{
 const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
 const html=buildOnyxInspector(read('./Onyx-27.html'))
 const js=gunzipSync(Buffer.from(html.match(/id="asset-play">([^<]+)/)[1],'base64')).toString()
 const runs=[...read('../cad-projects.js').matchAll(/Onyx-27\.html\?run=(\w+)/g)].map(m=>({id:m[1]}))
 assert.equal(runs.length,7)
 // Exercise the page's actual query parser, tab handlers and startup dispatch.
 const params=html.match(/window\.__beanParams = [\s\S]+?\n};/)[0]
 const lookup=js.match(/const requestedOnyxRun = [^;]+;/)[0]
 const tabs=js.match(/function tab\(run\)\{[\s\S]+?cad\.onclick=[^\n]+/)[0]
 const start=js.match(/zA = requestedOnyxRun;\s+return zA && NI\(zA\)/)[0]
 for(const search of ['', '?inspect=strata','?field=1','?run=','?run=missing',...runs.map(r=>'?run='+r.id+'&field=1')]){
  const button=()=>({setAttribute(k,v){this[k]=String(v)},getAttribute(k){return this[k]}})
  const review={},inspect={},cad=button(),sim=button(),started=[]
  const context={window:{},location:{search},URLSearchParams,i:{runs},panel:{},review,inspect,cad,sim,M:null,sI(){},NI:r=>started.push(r.id)}
  runInNewContext(params+'\nconst l=window.__beanParams();\n'+lookup+'\n'+tabs+'\n(()=>{let '+start+'})()',context)
  const requested=runs.find(r=>search.startsWith('?run='+r.id+'&'))
  assert.deepEqual(started,requested?[requested.id]:[],search)
  assert.equal(cad['aria-pressed'],String(!requested),search)
  assert.equal(review.hidden,!requested,search)
  assert.equal(inspect.hidden,!!requested,search)
  sim.onclick()
  assert.equal(review.hidden,false)
  cad.onclick()
  assert.equal(inspect.hidden,false)
 }
})
