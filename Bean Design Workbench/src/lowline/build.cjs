// Offline simulator bundle. This step never needs a vendor account or external CDN.
const fs=require('node:fs'),p=require('node:path')
const read=file=>fs.readFileSync(p.join(__dirname,file),'utf8').replaceAll('\r\n','\n'),out='../../dist/assets/lowline/'
const write=(file,text)=>fs.writeFileSync(p.join(__dirname,file),text)
const inline=(s,k,v)=>s.replace(k,()=>v.replaceAll('</script','<\\/script'))
let html=read('index.html')
html=inline(html,'/*VIEW*/',[require('../viewer-bundle.cjs'),...['../cad-finish.js','../crystal/stickers.js','../sponsor-panels.js','../sponsor-lowline.js','../intake-2910.js','view.js'].map(read)].join('\n;\n'))
html=inline(html,'/*ENGINE*/',read('transport-2910.js')+'\n'+read('climb.js'))
html=inline(html,'/*MODEL*/',read(out+'summit-h.json'))
write(out+'summit-h.html',html)
if(process.argv.includes('--standalone')){
 const local=process.argv.find(v=>v.startsWith('--out='))?.slice(6)||process.cwd()
 fs.mkdirSync(local,{recursive:true})
 const mesh=fs.readFileSync(p.join(__dirname,'../../dist/play/2910/lowline.bin'))
 html=inline(html,'id="intake-data" type="text/plain">','id="intake-data" type="text/plain">'+mesh.toString('base64'))
 html=inline(html,'src="low-fabricated-h.js">','>'+read(out+'low-fabricated-h.js'))
 html=inline(html,'src="low-vendor-h.js">','>'+read(out+'low-vendor-h.js'))
 html=inline(html,'src="../robots/three-a396e8a64a3c.js">','>'+read(out+'../robots/three-a396e8a64a3c.js'))
 html=html.replace('href="../../play/2910/REVIEW.md"','href="data:text/markdown;charset=utf-8,'+encodeURIComponent(read(out+'../../play/2910/REVIEW.md'))+'"').replace('" download>Integration review','" download="REVIEW.md">Integration review')
 html=html.replace(/<a id="step"[^>]*>Intake STEP.gz<\/a>/,'<small>STEP supplied separately</small>')
 fs.writeFileSync(p.join(local,'Lowline-Summit-H.html'),html)
}
