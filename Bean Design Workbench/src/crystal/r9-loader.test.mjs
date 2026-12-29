import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import './r9.js'

const dir=new URL('../../dist/assets/robots/',import.meta.url)
const asset=name=>readFileSync(new URL(name,dir))
const file='onyx-r9.bin', parts='onyx-r9-parts/'
const manifest=JSON.parse(asset(parts+'index.json'))
const sum=b=>createHash('sha256').update(b).digest('hex')
const name=i=>String(i).padStart(3,'0')+'.bin'

test('published parts rebuild the exact source binary in order',()=>{
 const buffers=manifest.parts.map(({size,sha256},i)=>{
  const data=asset(parts+name(i))
  assert.equal(data.length,size)
  assert.ok(size<=2*1024*1024)
  assert.equal(sum(data),sha256)
  return data
 })
 const joined=Buffer.concat(buffers)
 assert.equal(joined.length,manifest.size)
 assert.equal(sum(joined),sum(asset(file)))
 assert.equal(sum(joined),sum(readFileSync(new URL('./'+file,import.meta.url))))
})

test('full file blocked, one 502, a truncated part and corrupted bytes',async t=>{
 const calls=new Map()
 t.mock.method(globalThis,'fetch',async url=>{
  const key=url.split('?')[0]
  const n=(calls.get(key)||0)+1
  calls.set(key,n)
  if(key===file||key===parts+name(0)&&n===1)return new Response('',{status:502})
  const b=asset(key)
  if(key===parts+name(1)&&n===1)return new Response(b.subarray(10))
  if(key===parts+name(2)&&n===1)b[0]^=1
  return new Response(b)
 })
 const url=file+'?v=test'
 const [model,second]=await Promise.all([BeanR9.load(url),BeanR9.load(url)])
 assert.equal(model,second)
 assert.equal(model.items.length,3697)
 assert.equal(calls.has(file),false)
 for(const i of manifest.parts.keys())assert.equal(calls.get(parts+name(i)),i<3?2:1)
})

test('missing manifest uses the original file and a failed load can be retried',async t=>{
 let broken=true
 const tiny=new TextEncoder().encode(JSON.stringify({items:Array(3697).fill(0)}))
 t.mock.method(globalThis,'fetch',async url=>url.startsWith(file)&&!broken?
  new Response(tiny):new Response('',{status:404}))
 const url=file+'?v=legacy'
 await assert.rejects(BeanR9.load(url),/404/)
 broken=false
 assert.equal((await BeanR9.load(url)).items.length,3697)
})
