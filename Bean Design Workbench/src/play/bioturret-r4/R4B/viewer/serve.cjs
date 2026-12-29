'use strict'
const path=require('node:path'), http=require('node:http'),fs=require('node:fs')
const {spawn}=require('node:child_process')
const local=path.resolve(__dirname,'../../../../../dist/play/bioturret-r4')
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.wasm':'application/wasm','.csv':'text/csv','.gz':'application/gzip'}
const absolute=(root,rel)=>{
 const target=path.resolve(root,rel)
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target))return null
 if(!fs.realpathSync(target).startsWith(fs.realpathSync(root)+path.sep)||!fs.statSync(target).isFile())return null
 return target
}
// The page shares the Workbench font, two folders up in dist.
function resolve(rel){return /^inter-[a-f0-9]+\.woff2$/.test(rel)?absolute(path.resolve(local,'../..'),rel):absolute(local,rel)}
function create(){
 return http.createServer((req,res)=>{
  let f
  try{
   if(!['GET','HEAD'].includes(req.method)||!/^127\.0\.0\.1(:[0-9]+)?$/.test(req.headers.host))throw Error()
   const u=new URL(req.url,'http://127.0.0.1')
   let rel=decodeURIComponent(u.pathname.slice(1))
   if(/[\\:\x00]/.test(rel)||rel.split('/').some(s=>s==='.'||s==='..'))throw Error()
   if(!rel||rel.endsWith('/'))rel+='index.html'
   f=resolve(rel)
   if(!f)throw Error()
   res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':fs.statSync(f).size,'X-Content-Type-Options':'nosniff'})
   if(req.method==='HEAD')res.end()
   else fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(404).end()}
 })
}
module.exports=create
