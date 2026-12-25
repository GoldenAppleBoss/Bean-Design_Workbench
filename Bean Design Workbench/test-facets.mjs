import fs from 'node:fs'
import zlib from 'node:zlib'
import {facets} from './dist/step/facets.mjs'
const d=JSON.parse(zlib.gunzipSync(fs.readFileSync('dist/assets/robots/onyx-r9.bin')))
let bytes=0,refs=0
console.log(await facets(d,b=>{bytes+=b.length;refs+=(Buffer.from(b).toString().match(/NEXT_ASSEMBLY_USAGE_OCCURRENCE/g)||[]).length}))
console.log({bytes,refs})

if(refs!==2402)throw Error('Component count')
