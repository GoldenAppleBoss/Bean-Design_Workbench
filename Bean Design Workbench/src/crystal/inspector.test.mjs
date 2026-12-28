import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {gunzipSync} from 'node:zlib'
import {buildOnyxInspector} from './inspector.mjs'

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
