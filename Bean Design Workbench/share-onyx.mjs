import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./dist/',import.meta.url))
const html=fs.readFileSync(root+'play/Onyx-26.html','utf8')
const cut=html.lastIndexOf('</body>')
if(cut<0)throw Error('Inspector is incomplete')
const inputs=['brotli_wasm_bg.wasm','onyx14.json',...JSON.parse(fs.readFileSync(root+'step/onyx14.json')).map(x=>x.name),'Onyx-26.json','Onyx-26.delta.bin']
const out=fs.openSync('Onyx-26.html','wx')
try{
 fs.writeSync(out,html.slice(0,cut))
 for(const name of inputs){
  if(!/^[a-z0-9_.-]+$/i.test(name))throw Error('Invalid asset path')
  fs.writeSync(out,'<script type="application/octet-stream" id="native26-'+name+'">'+fs.readFileSync(root+'step/'+name).toString('base64')+'</script>\n')
 }
 fs.writeSync(out,html.slice(cut))
}finally{fs.closeSync(out)}
console.log('Created Onyx-26.html')
