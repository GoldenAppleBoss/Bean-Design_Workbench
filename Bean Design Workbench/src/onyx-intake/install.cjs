// Run next to intake.py outputs with an absolute Workbench directory as argument.
const fs=require('fs'),z=require('zlib'),crypto=require('crypto'),cp=require('child_process'),p=process.argv[2]
const read=k=>cp.execFileSync('git',['show','815e633:Bean Design Workbench/'+k],{cwd:p,maxBuffer:120000000})
const put=(k,b)=>fs.writeFileSync(p+'/'+k,b),zip=x=>z.gzipSync(JSON.stringify(x)),sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const [rows,wheelParts]=JSON.parse(fs.readFileSync('parts.json')),file='src/crystal/onyx-r9.bin',match='src/play/onyx-match.bin',step='dist/step/Onyx-27',csv='src/crystal/r9-parts.csv'
const d=JSON.parse(z.gunzipSync(read(file))),lite=JSON.parse(z.gunzipSync(read(match))),meta=JSON.parse(read(step+'.json'))
const raw=z.gunzipSync(read(step+'.delta.bin')),edits=[],lists=[csv,step+'.csv'].map(k=>read(k).toString().trimEnd().split(/\r?\n/))
const angle=Math.PI/2-.08,axis=d.links.Tray.center,ang=[0,angle,0]
const pos=([x,y,h])=>[axis[0]-Math.cos(angle)*x+Math.sin(angle)*h,y,axis[2]+Math.sin(angle)*x+Math.cos(angle)*h]
const quote=s=>'"'+s+'"',fmt=n=>n.toFixed(12)
function point(v){return [fmt(-25.4*v[1]),fmt(25.4*(v[0]-2.55)),fmt(25.4*v[2])].join(',')}
const used=new Set();let last=meta.highestEntity,extra=''
function emit(s){extra+='#'+(++last)+' = '+s+';\n';return last}
function find(s){const i=raw.lastIndexOf(s);if(i<0)throw Error(s);return i}
function replace(i,j,s){edits.push([i,j,Buffer.from(s)])}
for(const [old,id,label,stock,color,center,mesh] of rows){
 const n=old?d.items.findIndex(x=>x[0]===old):d.items.length
 const m=d.items[n][3]
 if(old&&(d.items.filter(t=>t[3]===m).length!==1||d.items[n][2]!=='Tray'))throw Error(old)
 const box=[]
 for(let k=0;k<3;k++){const a=mesh[0].filter((_,i)=>i%3===k),l=Math.min(...a),u=Math.max(...a);box[k]=(l+u)/2;box[k+3]=(u-l)/2}
 d.mesh[m]=lite.mesh[m]=mesh;d.lod22[m]=null
 d.contact21[m]=id==='V20-SKID'?[-320,0,0,7300,3480,62.5,...[-1,1].flatMap(s=>[-320,s*6910,0,7300,2660,62.5]),[-6050,0,0,1500,9550,62.5]].flat():box
 const local=fs.readFileSync(id+'.step','utf8').replaceAll('\r','').split('DATA;')[1].split('ENDSEC;')[0]
 const off=last
 const shift=s=>s.replace(/#(\d+)/g,(_,x)=>{const num=off+Number(x);last=Math.max(last,num);return '#'+num})
 if(old){
  const u=find("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+old+"',")
  const text=raw.subarray(u,u+460).toString()
  const rep=Number(text.match(/,#(\d+),#23854822/)[1]),ax=Number(text.match(/,#11,#(\d+)\);/)[1])
  const ri=find('\n#'+rep+' = ADVANCED_BREP_SHAPE_REPRESENTATION')+1
  const first=raw.subarray(ri,ri+125).toString().match(/#11,#(\d+)/)[1]
  const start=find('\n#'+first+' = MANIFOLD_SOLID_BREP')+1
  const stop=find('\n#'+(rep+2)+' = PRODUCT_DEFINITION_FORMATION')+1
  const geom=local.slice(local.indexOf('#15 = '),local.indexOf('#'+local.match(/#11,#15\),#(\d+)/)[1]+' = '))
  if(!geom.endsWith('\n')||geom.length<500||start>=ri)throw Error(id+' geometry span')
  const name='1833-26o-'+(id.startsWith('TR-RIB')?(id.includes('-C')?'Center tie':'Outer tie'):label)
  if(!used.has(rep))replace(start,stop,shift(geom)+'#'+rep+" = ADVANCED_BREP_SHAPE_REPRESENTATION('',(#11,#"+(off+15)+"),#20000009);\n#"+(rep+1)+" = PRODUCT('"+name+"','"+name+"','',(#20000003));\n")
  used.add(rep);const ai=find('\n#'+(ax-3)+' = CARTESIAN_POINT')+1
  replace(ai,raw.indexOf(';',ai)+1,'#'+(ax-3)+" = CARTESIAN_POINT('',("+point(pos(center))+"));")
  replace(u,raw.indexOf(",'',#23854825",u),"NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+id+"','"+id+" "+label+"'")
  delete d.partReview[old]
 }
 {
  const key=id,xyz=pos(center),part=[key,label,'Tray',m,color,xyz,ang,stock,'A09']
  d.items[n]=lite.items[n]=part
  d.partReview[key]=[stock+' / '+label,'','','Tray']
  for(const [k,list] of lists.entries()){
   const idx=old?list.findIndex(s=>s.startsWith(quote(old)+',')):list.length
   if(idx<0)throw Error('CSV '+old)
   list[idx]=(k?[key,label,'A09',m,'Onyx 27 / '+id+'.step']:[key,label,'A09','Tray',stock,m,...xyz,...ang,color]).map(quote).join(',')
  }
 }
}
const poses=JSON.parse(read('src/crystal/onyx-stowed.json'))
const stations=[-9,-7.75,-6.5,-5.25,-4,-3,-2,-1,0,1,2,3,4,5.25,6.5,7.75,9]
function addMesh([,key,label,mat,color,,mesh]){
 const m=d.mesh.length
 d.mesh[m]=lite.mesh[m]=mesh;d.lod22[m]=null
 d.contact21[m]=key==='AM225'?[0,0,0,1125,1125,500]:[0,0,0,318,318,125]
 const src=fs.readFileSync(key+'.step','utf8').replaceAll('\r','').split('DATA;')[1]
 const off=last,geom=src.slice(src.indexOf('#15 = '),src.indexOf('#'+src.match(/#11,#15\),#(\d+)/)[1]+' = '))
 extra+=geom.replace(/#(\d+)/g,(_,x)=>{last=Math.max(last,off+Number(x));return '#'+(off+Number(x))})
 const rep=emit("ADVANCED_BREP_SHAPE_REPRESENTATION('',(#11,#"+(off+15)+"),#20000009)")
 return {label,mat,color,m,rep}
}
const wheel=addMesh(wheelParts[0]),gap=addMesh(wheelParts[1]),changed=new Set()
for(let row=0;row<2;row++){
 const prefix='V20-W'+row+'-',gi='V20-G'+row+'-',ref=d.items.findIndex(a=>a[0]===prefix+'0')
 const st=poses.find(a=>a[0]===ref)
 let drive,dirs
 for(let i=0;i<25;i++){
  const old=i<13?prefix+i:gi+(i-13),isWheel=i<17,key=isWheel?prefix+i:old
  const y=isWheel?stations[i]:[-8.375,-7.125,-5.875,-4.625,4.625,5.875,7.125,8.375][i-17]
  const {label,mat,color,m,rep}=isWheel?wheel:gap
  const n=d.items.findIndex(a=>a[0]===old),a=d.items[n],xyz=a[5].slice(),rot=isWheel?d.items[ref][6]:a[6]
  xyz[1]=y
  const pose=poses.find(a=>a[0]===n);pose[1][1]=y;if(isWheel)pose[2]=st[2]
  const u=find("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+old+"',"),snippet=raw.subarray(u,u+455).toString()
  const pd=+snippet.match(/,#23854825,#(\d+)/)[1],ax=+snippet.match(/,#11,#(\d+)\);/)[1]
  const ai=find('\n#'+(ax-3)+' = CARTESIAN_POINT')+1,stop=find('\n#'+ax+' = AXIS2_PLACEMENT_3D')+1
  if(!i){drive=pd;dirs=raw.subarray(raw.indexOf(';',ai)+2,stop).toString().replace(/#\d+ = /g,'@')}
  const target=isWheel?drive:pd
  if(!changed.has(target)){
   const pi=find('\n#'+(target-2)+' = PRODUCT(')+1,ri=find('\n#'+(target+2)+' = SHAPE_DEFINITION_REPRESENTATION')+1
   replace(pi,raw.indexOf(';',pi)+1,'#'+(target-2)+" = PRODUCT('"+label+"','"+label+"','',(#20000003));")
   replace(ri,raw.indexOf(';',ri)+1,'#'+(target+2)+' = SHAPE_DEFINITION_REPRESENTATION(#'+(target+1)+',#'+rep+');')
   changed.add(target)
  }
  replace(ai,raw.indexOf(';',ai)+1,'#'+(ax-3)+" = CARTESIAN_POINT('',("+point(pose[1])+"));")
  if(isWheel&&i>=13)replace(raw.indexOf(';',ai)+2,stop,dirs.replace('@','#'+(ax-2)+' = ').replace('@','#'+(ax-1)+' = '))
  replace(u,raw.indexOf(';',u)+1,"NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+key+"','"+key+' '+label+"','',#23854825,#"+target+",$);")
  const r=find('\n#'+(+snippet.match(/#(\d+) = ITEM_DEFINED/)[1]+1)+' = (REPRESENTATION_RELATIONSHIP(')+1
  replace(r,raw.indexOf(';',r)+1,raw.subarray(r,raw.indexOf(';',r)+1).toString().replace(/,#\d+,#23854822/,',#'+rep+',#23854822'))
  d.items[n]=lite.items[n]=[key,label,a[2],m,color,xyz,rot,mat,'A09']
  delete d.partReview[old];d.partReview[key]=[mat+' / '+label,'','',a[2]]
  for(const [k,list] of lists.entries()){
   const idx=list.findIndex(s=>s.startsWith(quote(old)+','))
   if(idx<0)throw Error(old)
   list[idx]=(k?[key,label,'A09',m,'Onyx 27 / '+(isWheel?'AM225':'AM-GAP')+'.step']:[key,label,'A09',a[2],mat,m,...xyz,...rot,color]).map(quote).join(',')
  }
 }
}
for(let path of ['src/crystal','dist/step'])put(path+'/onyx-stowed.json',JSON.stringify(poses))
meta.solids+=2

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
put(file,cad);put(match,zip(lite));const start=page.indexOf('id="asset-play">')+'id="asset-play">'.length,endCode=page.indexOf('<',start)
const solver=z.gunzipSync(Buffer.from(page.slice(start,endCode),'base64')).toString()
.replaceAll('/Straight Flex/', '/Straight Flex|Compliant Wheel/')
.replace('Math.round(p[1]/1.5)+6',JSON.stringify(stations)+'.indexOf(p[1])')
.replace("key==='Roll0'?1.5:1","key==='Roll2'?1:1.125")
.replace('Array.from({length:13},(_,i)=>(i-6)*1.5)',JSON.stringify(stations))
.replace('(j?1:1.5)*hI','(j===2?1:1.125)*hI')
put(html,page.slice(0,start)+z.gzipSync(solver).toString('base64')+page.slice(endCode))
put('src/crystal/r9.js',read('src/crystal/r9.js').toString().replace('/Straight Flex/','/Straight Flex|Compliant Wheel/').replace("row[2]==='Roll0'?1.50","row[2]!=='Roll2'?1.125"))

put(csv,lists[0].join('\n')+'\n');put(step+'.csv',lists[1].join('\n')+'\n')
meta.sha=sha(cad);meta.length+=updated.length-raw.length;meta.highestEntity=last;meta.compressed=delta.length
put(step+'.delta.bin',delta);put(step+'.json',JSON.stringify(meta))
console.log(meta.parts,meta.length,meta.sha)
