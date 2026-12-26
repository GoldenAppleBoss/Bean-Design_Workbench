import {assembly} from '../../dist/step/biobean.mjs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
const file=new URL('../../dist/play/BioBean-v3.step.json',import.meta.url)
globalThis.fetch=async url=>new Response(await readFile(url))
const result=await assembly(file)
const hash=createHash('sha256')
for await(const chunk of result.stream())hash.update(chunk)
assert.equal(hash.digest('hex'),JSON.parse(await readFile(file)).sha256)
console.log(result.size,'bytes, assembly digest verified')
