export async function facets(model,send){
 const {items,mesh}=model
 const title=(model.name||'1833 Onyx R14').replace(/[^a-zA-Z0-9 ._-]/g,'-')
 let num=0,lines=["ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('" + title + " faceted preview in mm'),'2;1');\nFILE_NAME('" + title + "-faceted.step','2026-12-25T00:00:00',('BEAN'),('1833'),'BEAN','Workbench','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n"]
 const id=s=>{const ref='#'+(++num);lines.push(ref+'='+s+';\n');return ref}
 const flush=async p=>{const b=new TextEncoder().encode(lines.join(''));lines=[];await send(b,p)}
 const safe=s=>s.replace(/[^ -~]/g,'-').replaceAll("'","''")
 const n=x=>x.toFixed(9).replace(/0+$/,'')
 const point=p=>id("CARTESIAN_POINT('',("+p.map(n)+"))")
 const dir=p=>{const len=Math.hypot(...p);return id("DIRECTION('',("+p.map(v=>n(v/len))+"))")}
 const axis=(o,z,x)=>id("AXIS2_PLACEMENT_3D('',"+[o,dir(z),dir(x)]+")")
 const app=id("APPLICATION_CONTEXT('automotive design')")
 id("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,"+app+")")
 const ctx=id("PRODUCT_CONTEXT('',"+app+",'mechanical')"),dc=id("PRODUCT_DEFINITION_CONTEXT('part definition',"+app+",'design')")
 const mm=id("(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))"),rad=id("(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))"),sr=id("(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())")
 const unc=id("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-5),"+mm+",'distance_accuracy_value','')")
 const context=id("(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(("+unc+"))GLOBAL_UNIT_ASSIGNED_CONTEXT(("+[mm,rad,sr]+"))REPRESENTATION_CONTEXT('','3D'))")
 const zero=axis(point([0,0,0]),[0,0,1],[1,0,0])
 function part(label,rep){
  const product=id("PRODUCT('"+label+"','"+label+"','',("+ctx+"))")
  const form=id("PRODUCT_DEFINITION_FORMATION('1','',"+product+")")
  const pd=id("PRODUCT_DEFINITION('design','',"+form+","+dc+")")
  id("SHAPE_DEFINITION_REPRESENTATION("+id("PRODUCT_DEFINITION_SHAPE('','',"+pd+")")+","+rep+")")
  id("PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,("+product+"))")
  return {rep,pd}
 }
 const diff=(a,b)=>a.map((v,i)=>v-b[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
 const poses=items.map(([,,,,,p,[rx,ry,rz]])=>{
  const [a,b,c]=[rx,ry,rz].map(Math.cos),[d,e,f]=[rx,ry,rz].map(Math.sin)
  const convert=([x,y,z])=>[-y,x,z]
  return axis(point(convert([p[0]-2.55,p[1],p[2]]).map(v=>v*25.4)),convert([c*e*a+f*d,f*e*a-c*d,b*a]),convert([c*b,f*b,-e]))
 })
 const root=part(title+' faceted',id("SHAPE_REPRESENTATION('',("+[zero,...poses]+"),"+context+")"))
 const defs=new Map()
 let triangles=0
 for(const [i,[occ,name,,k]]of items.entries()){
  if(!defs.has(k)){
   const [v,t]=mesh[k],points=[],codes=[],unique=new Map(),refs=[]
   for(let j=0;j<v.length;j+=3){
    const xyz=Array.from(v.slice(j,j+3)),key=xyz.join(',')
    if(!unique.has(key)){unique.set(key,points.length);points.push(xyz);refs.push(point(xyz.map(x=>x*.0254)))}
    codes.push(unique.get(key))
   }
   const faces=[],seen=new Set(),edges=new Map()
   for(let j=0;j<t.length;j+=3){
    const a=codes[t[j]],b=codes[t[j+1]],c=codes[t[j+2]],key=[a,b,c].sort((x,y)=>x-y).join(',')
    if(seen.has(key))continue
    seen.add(key)
    const x=diff(points[b],points[a]),normal=cross(x,diff(points[c],points[a]))
    if(!Math.hypot(...normal))continue
    for(const [l,r]of [[a,b],[b,c],[c,a]]){
     const e=l<r?l+':'+r:r+':'+l
     edges.set(e,(edges.get(e)||0)+(l<r?1:-1))
    }
    const loop=id("POLY_LOOP('',("+[refs[a],refs[b],refs[c]]+"))")
    const bound=id("FACE_OUTER_BOUND('',"+loop+",.T.)")
    const plane=id("PLANE('',"+axis(refs[a],normal,x)+")")
    faces.push(id("FACE_SURFACE('',("+bound+"),"+plane+",.T.)"));triangles++
    if(lines.length>60000)await flush(Math.floor(98*i/items.length))
   }
   if(!faces.length)throw Error('Empty mesh '+occ)
   const solid=![...edges.values()].some(Boolean)
   const shell=id((solid?'CLOSED':'OPEN')+"_SHELL('',("+faces+"))")
   const body=id(solid?"FACETED_BREP('',"+shell+")":"SHELL_BASED_SURFACE_MODEL('',("+shell+"))")
   const rep=id((solid?'FACETED_BREP':'MANIFOLD_SURFACE')+"_SHAPE_REPRESENTATION('',("+[zero,body]+"),"+context+")")
   defs.set(k,part(safe(name)+' '+k,rep))
  }
  const child=defs.get(k)
  const use=id("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+safe(occ)+"','"+safe(name)+"','',"+root.pd+","+child.pd+",$)")
  const link=id("PRODUCT_DEFINITION_SHAPE('','',"+use+")")
  const xf=id("ITEM_DEFINED_TRANSFORMATION('','',"+zero+","+poses[i]+")")
  const rel=id("(REPRESENTATION_RELATIONSHIP('','',"+child.rep+","+root.rep+")REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION("+xf+")SHAPE_REPRESENTATION_RELATIONSHIP())")
  id('CONTEXT_DEPENDENT_SHAPE_REPRESENTATION('+rel+','+link+')')
 }
 lines.push('ENDSEC;\nEND-ISO-10303-21;\n');await flush(100)
 return {triangles,definitions:defs.size,parts:items.length}
}

