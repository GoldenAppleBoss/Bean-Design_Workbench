// Run next to intake.py outputs with an absolute Workbench directory as argument.
const fs=require('fs'),z=require('zlib'),crypto=require('crypto'),cp=require('child_process'),p=process.argv[2]
const read=k=>cp.execFileSync('git',['show','3de4c5b:Bean Design Workbench/'+k],{cwd:p,maxBuffer:120000000})
const put=(k,b)=>fs.writeFileSync(p+'/'+k,b),zip=x=>z.gzipSync(JSON.stringify(x)),sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const rows=JSON.parse(fs.readFileSync('new.json')),file='src/crystal/onyx-r9.bin',match='src/play/onyx-match.bin',step='dist/step/Onyx-27',csv='src/crystal/r9-parts.csv'
const d=JSON.parse(z.gunzipSync(read(file))),lite=JSON.parse(z.gunzipSync(read(match))),meta=JSON.parse(read(step+'.json'))
const raw=z.gunzipSync(read(step+'.delta.bin')),edits=[],lists=[csv,step+'.csv'].map(k=>read(k).toString().trimEnd().split(/\r?\n/))
const angle=Math.PI/2-.08,axis=d.links.Tray.center,ang=[0,angle,0]
const pos=([x,y,h])=>[axis[0]-Math.cos(angle)*x+Math.sin(angle)*h,y,axis[2]+Math.sin(angle)*x+Math.cos(angle)*h]
const quote=s=>'"'+s+'"',fmt=n=>n.toFixed(12)
function point(v){return [fmt(-25.4*v[1]),fmt(25.4*(v[0]-2.55)),fmt(25.4*v[2])].join(',')}
let last=meta.highestEntity,extra=''
function emit(s){extra+='#'+(++last)+' = '+s+';\n';return last}
function find(s){const i=raw.lastIndexOf(s);if(i<0)throw Error(s);return i}
function replace(i,j,s){edits.push([i,j,Buffer.from(s)])}
const poses=JSON.parse(read('src/crystal/onyx-stowed.json')),axes=[]
const drop=/^TR-RIB|^V20-(?:WEAR|TURNBACK|SHIELD|CHEEK-[RL]|DRUM-[RL]1|INBR|DRIVEPIN|LOCKD|[WG][01]-\d+$|SKID|TOE|LAND|EDGE|CARRY|SLACK|TURNTOE|(?:DRUM|BUSH|AXLE|HEAD|NUT|WASH)-[RL]2)/
const order=new Map(),removed=new Set(),products=new Set(),refs={}
for(let i=0;i<d.items.length;i++){
 const [id,name,k,m,c,loc,rot]=d.items[i]
 if(id==="S1949")refs.Elbow=[loc,rot,poses.find(a=>a[0]===i)]
 if(!drop.test(id)){order.set(i,order.size);continue}
 if(/^V20-W[01]-0$/.test(id))refs[k]=[loc,rot,poses.find(a=>a[0]===i)]
 removed.add(id);delete d.partReview[id]
 const u=find("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+id+"',"),s=raw.subarray(u,u+650).toString()
 const pd=+s.match(/,#23854825,#(\d+)/)[1];products.add(pd)
 const end=raw.indexOf(';',raw.indexOf('CONTEXT_DEPENDENT_SHAPE_REPRESENTATION',u))+1
 replace(raw.lastIndexOf('\n',u)+1,end,'')
}
const table=raw.subarray(find("NEXT_ASSEMBLY_USAGE_OCCURRENCE('S1902',")-1000).toString()
for(const [,id,pd] of table.matchAll(/NEXT_ASSEMBLY_USAGE_OCCURRENCE\('([^']+)',[^\n]*?,#23854825,#(\d+),/g))if(!removed.has(id))products.delete(+pd)
for(const pd of products){
 const a=find('\n#'+(pd-2)+' = PRODUCT(')+1,b=find('\n#'+(pd+3)+' = PRODUCT_RELATED_PRODUCT_CATEGORY')+1
 replace(a,raw.indexOf(';',b)+1,'')
}
for(const model of [d,lite]){
 model.items=model.items.filter((_,i)=>order.has(i))
 for(const [name,center] of Object.entries(JSON.parse(fs.readFileSync('axes.json')))){
  model.links[name]={parent:'Tray',axis:[0,1,0],type:'hinge',center:pos(center)}
 }
}
const stowed=poses.filter(a=>order.has(a[0])).map(([i,x,r])=>[order.get(i),x,r])
for(const [j,list] of lists.entries())lists[j]=list.filter(s=>!removed.has(s.split('"')[1]))
const colors={'Green urethane':'#478638','6061-T6':'#BCC5CE','Steel':'#84929D','Bronze':'#BD9551'}
for(const [key,label,material,places,mesh] of rows){
 const local=fs.readFileSync(key+'.step','utf8').replaceAll('\r','').split('DATA;')[1].split('ENDSEC;')[0],off=last,m=d.mesh.length
 extra+=local.replace(/Open CASCADE STEP translator [^']+/g,label).replace(/#(\d+)/g,(_,x)=>{last=Math.max(last,off+Number(x));return '#'+(off+Number(x))})
 const box=[]
 for(let k=0;k<3;k++){const a=mesh[0].filter((_,i)=>i%3===k),l=Math.min(...a),u=Math.max(...a);box[k]=(l+u)/2;box[k+3]=(u-l)/2}
 d.mesh[m]=lite.mesh[m]=mesh;d.lod22[m]=null;d.contact21[m]=box
 if(['WEB','ARMOR'].includes(key)||key.startsWith('LOOP')){
  const boxes=[],v=mesh[0],h=box[5]
  for(let x=Math.floor(box[0]-box[3]);x<box[0]+box[3];x+=90){
   const end=Math.min(x+90,box[0]+box[3]),ys=[]
   for(let j=0;j<mesh[1].length;j+=3)for(let k=0;k<3;k++){
    const i=mesh[1][j+k]*3,l=mesh[1][j+(k+1)%3]*3
    if(v[i]>=x&&v[i]<=end)ys.push(v[i+1])
    for(let b of [x,end])if((v[i]-b)*(v[l]-b)<0)ys.push(v[i+1]+(v[l+1]-v[i+1])*(b-v[i])/(v[l]-v[i]))
   }
   const lo=Math.min(...ys),hi=Math.max(...ys)
   if(ys.length)boxes.push((x+end)/2,(hi+lo)/2,0,(end-x)/2,(hi-lo)/2,h)
  }
  d.contact21[m]=boxes
 }
 for(const [j,[link,y,x,h]] of places.entries()){
  const id='DR-'+key+'-'+j,n=d.items.length,ref=refs[link],color=colors[material]||'#1C232B'
  const xyz=link==='Frame'?[x,y,h]:ref?[ref[0][0],y,ref[0][2]]:pos([x,y,h]),rot=link==='Frame'?[Math.PI/2,0,0]:ref?ref[1]:[Math.PI/2,angle,0]
  let at=xyz,r=rot
  if(ref){at=[ref[2][1][0],y,ref[2][1][2]];r=ref[2][2];stowed.push([n,at,r])}
  d.items[n]=lite.items[n]=[id,label,link,m,color,xyz,rot,material,'A09']
  d.partReview[id]=[material+' / '+label,'','',link]
  lists[0].push([id,label,'A09',link,material,m,...xyz,...rot,color].map(quote).join(','))
  lists[1].push([id,label,'A09',m,'Onyx 27 / '+key+'.step'].map(quote).join(','))
  const pt=emit("CARTESIAN_POINT('',("+point(at)+"))")
  const dir=v=>emit("DIRECTION('',("+v.map(fmt).join(',')+"))")
  const [a,b,g]=r,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g)
  const Z=dir([cg*sa-sg*sb*ca,cg*sb*ca+sg*sa,cb*ca]),X=dir([-sg*cb,cg*cb,-sb])
  const ax=emit("AXIS2_PLACEMENT_3D('',#"+pt+",#"+Z+",#"+X+")");axes.push('#'+ax)
  const use=emit("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+id+"','"+id+' '+label+"','',#23854825,#"+(off+5)+",$)")
  const ps=emit("PRODUCT_DEFINITION_SHAPE('','',#"+use+")"),tr=emit("ITEM_DEFINED_TRANSFORMATION('','',#"+(off+11)+",#"+ax+")")
  const rr=emit("(REPRESENTATION_RELATIONSHIP('','',#"+(off+10)+",#23854822)REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#"+tr+")SHAPE_REPRESENTATION_RELATIONSHIP())")
  emit("CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#"+rr+",#"+ps+")")
 }
}
const anchor="#23854822 = SHAPE_REPRESENTATION('',(#11,",at=find(anchor)+anchor.length
replace(at,at,axes.join(',')+',\n')
for(const k of ['parts','analytic','custom'])meta[k]+=axes.length-removed.size
meta.definitions+=rows.length-products.size;meta.solids+=rows.length
for(const path of ['src/crystal','dist/step'])put(path+'/onyx-stowed.json',JSON.stringify(stowed))
console.log(removed.size,products.size,axes.length,d.items.length)
const end=find('ENDSEC;');replace(end,end,extra)
let cursor=0,buffers=[]
for(const [a,b,s] of edits.sort((a,b)=>a[0]-b[0])){
 if(a<cursor||b<a)throw Error([a,b,cursor,s.toString().slice(0,96)])
 buffers.push(raw.subarray(cursor,a),s);cursor=b
}
const updated=Buffer.concat([...buffers,raw.subarray(cursor)]),delta=z.gzipSync(updated)
const cad=zip(d),html='src/crystal/Onyx-27.html',s=read(html).toString(),ix=s.indexOf('id="asset-onyx-r9">')+'id="asset-onyx-r9">'.length
if(!s.includes(meta.sha)||s.slice(ix,ix+4)!=='H4sI')throw Error('wrong inspector')
const page=(s.slice(0,ix)+cad.toString('base64')+s.slice(s.indexOf('<',ix))).replace(meta.sha,sha(cad))
put(file,cad);put(match,zip(lite));put(html,page)
put(csv,lists[0].join('\n')+'\n');put(step+'.csv',lists[1].join('\n')+'\n')
meta.sha=sha(cad);meta.length+=updated.length-raw.length;meta.highestEntity=last;meta.compressed=delta.length
put(step+'.delta.bin',delta);put(step+'.json',JSON.stringify(meta))
