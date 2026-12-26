// Supplier STEP parts retain the original inch datums. The flat belly spans
// z=1.04..1.16. Coordinates below refer to the board or case mounting face.
'use strict'
const data=require('./electronics.json')
const sheets=require('./electronics_plates.json')
const records=require('./electronics_sources.json')
const {PI}=Math,half=PI/2,round=x=>+x.toFixed(7)
const ink='#27323d',silver='#b3bec8',gold='#d99b3b',teal='#087678',gray='#576773',black='#181e26',red='#c83042'
const sources=Object.fromEntries(Object.values(records).map(r=>[Object.keys(r.stepSHA256)[0].slice(0,-5),r.match]))
function install(M){
  const byId=new Map(M.parts.map(p=>[p.id,p]))
  const replaced=/^(?:battery$|batface|batlabel|batid|pd(?:hcase|hline|hbus|-?1)|br(?:k|stud|lug|nut|button|reset)|rio(?:$|Fin|Lid|screw)|header|signal|ethernet|usb|radio|rjack|imu)/
  M.parts=M.parts.filter(p=>p.group!=='Electrical'||!replaced.test(p.id))
  const definitions=new Map()
  function put(k,i,id,label,base,turn,color,material='Electrical assembly'){
    const d=data[k][i],key=k+'.'+(d.definition??i),g=d.definition?data[k][d.definition]:d
    if(!definitions.has(key))definitions.set(key,M.mesh.push(g.mesh)-1)
    const [x,y,z]=d.center
    const [angle,r]={
      flat:[[0,0,0],[x,y,z]],
      side:[[PI,0,half],[-y,-x,-z]],
      ports:[[0,0,-half],[y,-x,z]],
      up:[[half,0,0],[x,-z,y]],
      hub:[[-half,0,PI],[-x,z,y]]
    }[turn]
    M.parts.push({id,group:'Electrical',label,source:sources[k],color,material,
      mesh:definitions.get(key),angle,pos:base.map((v,j)=>round(v+r[j])),size:g.size.slice(),
      // Retain the individual faces of the dense controller vent field in STEP.
      ...(id==='rio'?{keepFacets:true}:{})})
  }
  function plate(id,key,pos,label){
    const p=byId.get(id),d=sheets[key],def='sheet.'+key
    if(!definitions.has(def))definitions.set(def,M.mesh.push(d.mesh)-1)
    Object.assign(p,{pos:pos??p.pos,mesh:definitions.get(def),label:label??p.label,size:d.size.slice(),
      material:'6061-T6 aluminum',source:'Panel cut · WCP-'+d.sku})
  }
  plate('belly','belly')
  plate('cassette','cassette')
  for(const sign of [-1,1])plate('bat'+sign+'stop','stop')
  for(const side of [-1,1])for(const end of [-1,1]){
    const key='branch'+side+end
    plate(key+'pad','saddle')
    byId.get(key+'pad').angle=[0,0,side===1?0:PI]
    byId.get(key+'rivet').pos[1]=side*7.40
  }
  for(const side of ['l','r'])for(let i=0;i<3;i++){
    const id=side+'.bracket'+i,p=byId.get(id),[x,y,z]=p.pos
    plate(id,i?'wide':'short',[x,y,round(z+.001)],'Through-beam mounting block')
  }
  // Adapt only the wiring and strap envelopes. Never scale a supplier mesh.
  function fit(id,pos,size){
    const p=byId.get(id),[v,t]=M.mesh[p.mesh]
    if(size){
      p.mesh=M.mesh.push([v.map((x,i)=>round(x*size[i%3]/p.size[i%3])),t])-1
      p.size=size
    }
    p.pos=pos
    return p
  }
  function route(id,points){
    for(let i=0;i<points.length-1;i++){
      const key=id+'_'+i,p=byId.get(key),a=points[i],b=points[i+1]
      const [dx,dy,dz]=b.map((v,j)=>v-a[j]),length=Math.hypot(dx,dy,dz)
      fit(key,a.map((v,j)=>round((v+b[j])/2)),[p.size[0],p.size[1],length])
      p.angle=[Math.atan2(-dy,dz),Math.asin(dx/length),0]
    }
  }
  put('1492',0,'battery','MK ES17-12 · side mount',[4.312,0,2.651],'side',black)
  for(const s of [-1,1]){
    for(const part of ['web','pull','end-1','end1']){
      const p=byId.get('bat'+s+part)
      p.pos[2]=round(p.pos[2]-(part.startsWith('end')?.049:.108))
      if(part.startsWith('end'))fit(p.id,p.pos,[.72,.086,2.298])
    }
    fit('bat'+s+'wrap',[.933,s*2.86,4.315],[.34,.36,.338])
    route('batlead'+s,[[.933,s*2.86,4.484],[.933,s*2.86,5.03],[.86+s*.267,3.27,5.03],[.86+s*.267,3.84,4.12],[.86+s*.267,3.98,4.12]])
  }
  byId.get('sb').label='Battery quick disconnect · routing envelope'
  const hub=[-1.94,2.38,1.31]
  plate('pdhbase','pdhbase',[hub[0],hub[1],1.235])
  plate('rioBase','rioBase',[-2.45,-5.29,1.2375])
  function describe(i){
    if(i===0)return ['Cover',ink]
    if(i===1)return ['Lower shell',black]
    if(i===156||i===215)return ['Face plate',gray]
    if(i<=220)return ['Status display',teal]
    if(i<=240)return ['Board fastener',silver]
    if(i===241||i===253)return ['Circuit board',teal]
    if(i>=254&&i<=293)return ['Output terminal',gray]
    if(i>=294&&i<=297)return ['Supply terminal',i===294?black:red]
    if(i===252||[325,326].includes(Number(data.PDH[i].definition??i)))return ['Status indicator',teal]
    if(i>=319)return ['Breaker socket',gold]
    return ['Auxiliary connector',gray]
  }
  for(const i of Object.keys(data.PDH).map(Number)){
    const [name,c]=describe(i)
    put('PDH',i,i===0?'pdhcase':'pdh.'+i,'REV PDH · '+name,hub,'hub',c)
  }
  // Socket centers read from the two opposed rows of the REV assembly.
  const socketRows=[319,347,350,353,356,364,387,390,393,396,322,335,338,341,344,361,375,378,381,384]
  for(const [j,index] of socketRows.entries()){
    const [x,,z]=data.PDH[index].center,s=Math.sign(x)
    const seat=[hub[0]-s*.59625,hub[1]+z-s*.06,hub[2]+.71]
    for(let n=0;n<4;n++){
      const id='pd'+(-s)+'fuse'+(j%10)
      put('REV-11-1863',n,n===3?id:id+'.'+n,'ATO · '+['Blade','Blade','Base','Breaker'][n],seat,s>0?'hub':'up',n===3?'#789764':n===2?ink:silver)
    }
  }
  const main=[2.34,6.46,1.35]
  for(const i of Object.keys(data['am-0282']).map(Number)){
    put('am-0282',i,i===13?'brk':'brk.'+i,'Bussmann 120 A · '+(i===13?'Case':i?'Hardware':'Reset'),
      main,'up',i===13?black:i?silver:red)
  }
  route('brin',[[1.127,5.44,4.12],[1.127,5.72,4.12],[3.465,5.91,3.12],[3.465,5.91,2.05]])
  route('brout',[[1.215,7.01,2.05],[1.215,7.01,2.85],[-1.237,7.47,2.85],[-1.237,6.92,2.25]])
  route('return',[[.593,5.44,4.12],[.593,5.74,4.12],[-3.23,7.47,3.31],[-3.23,6.92,2.25]])
  for(const i of [0,1,2])put('am-3000a',i,i?'rio.'+i:'rio','NI roboRIO 2.0'+(i?' · Button':''),[-2.45,-5.29,1.695001],'flat',i?red:gray)
  for(let i=0;i<11;i++)put('2212',i,i===10?'radio':'radio.'+i,'VH-109 V2 · '+(i===10?'Case':i===4?'Base':i===1?'Board':'Hardware'),
    [-5.81,.41,1.16],'ports',[2,3,7].includes(i)?silver:i===8?teal:i===1?'#156356':ink)
  route('patch',[[-5.61,-2.03,1.69],[-5.43,-2.21,2.92],[-5.17,-2.62,3.1],[-3.97,-3.31,3.12],[-3.97,-3.54,2.71]])
  for(let i=0;i<7;i++)put('Pigeon 2',i,i===6?'imu':'imu.'+i,'Pigeon 2.0 · '+(i===6?'Upper shell':i===3?'Base':i===2?'Board':'Hardware'),
    [-5.72,4.21,1.395488],'flat',i===6?gray:i===3?ink:teal)
  route('branch-1-1',[[-4.25,.9,2.26],[-4.42,.9,2.91],[-4.57,-2.27,3.46],[-5.79,-7.23,3.1],[-6.72,-7.85,1.63]])
  route('branch1-1',[[-4.25,2.66,2.26],[-4.44,2.66,2.98],[-4.73,4.83,2.95],[-5.23,7.6,2.69],[-6.72,7.85,1.63]])
  route('branch-11',[[.395,.9,2.26],[.43,.9,3.45],[.43,-4.62,3.55],[.69,-7.91,2.89],[5.86,-7.85,1.63]])
  route('branch11',[[.395,2.64,2.26],[.43,2.71,3.4],[.43,6.89,3.62],[.69,7.85,2.89],[5.86,7.85,1.63]])
  return M
}
module.exports=install
