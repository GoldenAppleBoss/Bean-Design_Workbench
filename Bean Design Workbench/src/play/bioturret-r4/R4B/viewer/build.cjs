const path=require('node:path'), fs=require('node:fs')
const root=path.join(__dirname,'../../../node_modules')
const out=path.join(__dirname,'../../../../../dist/play/bioturret-r4')
fs.mkdirSync(out,{recursive:true})
const dir=path.join(__dirname,'../feed')
const hash=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir,file))).digest('hex')
const lower='capture-drive-nominal-170-1.csv',upper='trigger-replay.json'
const rows=fs.readFileSync(path.join(dir,lower),'utf8').trim().split(/\r?\n/)
const fields=rows.shift().split(',')
if(fields.slice(0,3).join(',')!=='t_s,x_m,z_m')throw Error('Unexpected capture schema')
const capture=rows.map(row=>row.split(',').slice(0,3).map(Number))
const cut=capture.at(-1)[0]
const q=JSON.parse(fs.readFileSync(path.join(dir,upper),'utf8'))
if(q.deg!==0||q.delta!==0||q.m!==.17||!q.exit||q.lost||q.contactBits!==7)throw Error('Missing centered release')
const draw=q.draw
// Lower CSV x is distance along chassis +X. From the change of model,
// x in the upper file is distance along +Y at the -194 mm bore center.
const load=capture.map(([t,x,z])=>[t,x,0,z,0])
const upperPoint=([t,y,z,pitch],dt=0)=>[t+dt,-.194,y,z,pitch]
for(const row of q.prep)load.push(upperPoint(row,cut))
const feed=q.trace.map(row=>upperPoint(row))
if(q.t>feed.at(-1)[0])feed.push(upperPoint([q.t,q.x,q.z,q.pitch]))
for(const seq of [load,feed])if(seq.some((r,i)=>!r.every(Number.isFinite)||i&&r[0]<=seq[i-1][0]))throw Error('Invalid trace')
fs.writeFileSync(path.join(out,'traces.json'),JSON.stringify({load,feed,cut,draw,transition:capture.length,speed:Math.hypot(q.vx,q.vz),source:{[lower]:hash(lower),[upper]:hash(upper)}}))
const source=path.join(__dirname,'../../../..')
fs.copyFileSync(path.join(__dirname,'index.html'),path.join(out,'index.html'))
fs.writeFileSync(path.join(out,'review.css'),fs.readFileSync(path.join(source,'tokens.css'),'utf8')+fs.readFileSync(path.join(__dirname,'review.css'),'utf8'))
require(path.join(root,'esbuild')).buildSync({
  entryPoints:[path.join(__dirname,'review.mjs')],outfile:path.join(out,'review.js'),
  bundle:true,platform:'browser',format:'esm',nodePaths:[root],target:'es2022',minify:true,legalComments:'eof'
})
console.log('Viewer compiled to',out)

