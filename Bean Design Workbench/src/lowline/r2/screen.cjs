const fs=require('fs'),list=JSON.parse(fs.readFileSync('meshlist.json'))
const mark=p=>/^R2-|^H-roof$|^H-2R-|forward blade/.test(p.id)
if(process.argv.includes('drive'))for(const p of list){
 if(/^Divider (through|traction|broached|upper|axial)/.test(p.label))p.group='divider'
 if(/^2910 · (168|171|174|178|187|192|194|198|222|226|238|239)$/.test(p.label)||p.label.startsWith('H '))p.group='roll'+p.id
}
const groups=[...new Set(['fixed',...list.map(p=>p.group)])]
fs.writeFileSync('flags.txt',list.map(p=>[groups.indexOf(p.group),+mark(p)].join(' ')).join('\n'))
if(process.argv[2]&&process.argv[2]!=='drive'){
 let report=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>{
  const [a,b,g,k,i,j,n]=line.split(' ').map(Number)
  return {a:list[a].id,b:list[b].id,g,k,i,j,n,relative:list[a].group!==list[b].group,changed:mark(list[a])||mark(list[b])}
 })
 fs.writeFileSync(process.argv[2]+'.json',JSON.stringify(report,null,1))
 console.log(report.length,report.filter(r=>r.relative&&r.n).length)
 for(let r of report.filter(r=>r.n&&r.relative).slice(0,40))console.log(r.a,r.b,r.i,r.j,r.g)
}
