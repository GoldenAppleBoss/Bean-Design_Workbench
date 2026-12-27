// Offline simulator bundle. This step never needs a vendor account or external CDN.
const fs=require('node:fs'),p=require('node:path')
const read=file=>fs.readFileSync(p.join(__dirname,file),'utf8'),out='../../dist/assets/lowline/'
const write=(file,text)=>fs.writeFileSync(p.join(__dirname,file),text)
const inline=(s,k,v)=>s.replace(k,()=>v.replaceAll('</script','<\\/script'))
let html=read('index.html')
html=inline(html,'/*VIEW*/',read('view.js'))
html=inline(html,'/*ENGINE*/',read('transport.js')+'\n'+read('climb.js'))
html=inline(html,'/*MODEL*/',read(out+'summit-d.json'))
write(out+'summit-d.html',html)
if(process.argv.includes('--standalone')){
 const local=process.argv.find(v=>v.startsWith('--out='))?.slice(6)||process.cwd()
 fs.mkdirSync(local,{recursive:true})
 html=inline(html,'src="low-fabricated-d.js">','>'+read(out+'low-fabricated-d.js'))
 html=inline(html,'src="low-vendor.js">','>'+read(out+'low-vendor.js'))
 html=inline(html,'src="../robots/three-a396e8a64a3c.js">','>'+read(out+'../robots/three-a396e8a64a3c.js'))
 html=html.replace('href="Lowline-review-d.md"','href="data:text/markdown;charset=utf-8,'+encodeURIComponent(read(out+'Lowline-review-d.md'))+'"').replace('" download>Engineering review','" download="Lowline-review-d.md">Engineering review')
 html=html.replace(/<a id="step"[^>]*>STEP.gz<\/a>/,'<small>STEP supplied separately</small>')
 fs.writeFileSync(p.join(local,'Lowline-Summit-D.html'),html)
}
