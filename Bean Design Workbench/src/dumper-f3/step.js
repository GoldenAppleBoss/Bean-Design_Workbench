// AP214. Shared local geometry, an explicit placement for every occurrence.
// The display mesh is in thousandths of an inch. Poses are inches and XYZ radians.
(function (root) {
  'use strict'
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const length=v=>Math.hypot(...v)
  const valid=v=>v?.length===3&&v.every(Number.isFinite)
  function axes(angle){
    if(!valid(angle))throw Error('Expected three Euler angles in radians')
    const [a,b,c]=Array.from(angle,Math.cos),[d,e,f]=Array.from(angle,Math.sin)
    return [[b*c,a*f+d*e*c,d*f-a*e*c],[-b*f,a*c-d*e*f,d*c+a*e*f],[e,-d*b,a*b]]
  }

  // Weld exact duplicates from hard normals, then test every edge in both
  // directions. Keep disconnected shells separate, even within a single mesh.
  function inspect(mesh){
    const [v,t]=mesh||[]
    if(!v?.length||!t?.length||v.length%3||t.length%3)throw Error('Invalid triangle buffers')
    const points=[],index=new Map(),remap=[]
    for(let i=0;i<v.length;i+=3){
      const p=[v[i],v[i+1],v[i+2]]
      if(!valid(p))throw Error('Invalid vertex at '+i/3)
      const key=p.join(',')
      if(!index.has(key)){index.set(key,points.length);points.push(p)}
      remap.push(index.get(key))
    }
    const seen=new Set(),triangles=[],edges=new Map()
    let duplicates=0,degenerate=0
    for(let i=0;i<t.length;i+=3){
      const face=[remap[t[i]],remap[t[i+1]],remap[t[i+2]]]
      const [a,b,c]=face.map(k=>points[k])
      if(!a||!b||!c)throw Error('Invalid vertex reference at triangle '+i/3)
      if(!length(cross(sub(b,a),sub(c,a)))){degenerate++;continue}
      const key=face.slice().sort((x,y)=>x-y).join(',')
      if(seen.has(key)){duplicates++;continue}
      seen.add(key)
      const n=triangles.length
      triangles.push(face)
      for(let j=0;j<3;j++){
        const x=face[j],y=face[(j+1)%3],k=Math.min(x,y)*points.length+Math.max(x,y)
        if(!edges.has(k))edges.set(k,[])
        edges.get(k).push(x<y?n+1:-n-1)
      }
    }
    if(!triangles.length)throw Error('No usable faces in mesh')
    const neighbors=triangles.map(()=>[]),invalid=new Set()
    let boundary=0,nonmanifold=0,misoriented=0
    for(const list of edges.values()){
      if(list.length!==2){
        if(list.length===1)boundary++;else nonmanifold++
        for(const h of list)invalid.add(Math.abs(h)-1)
      }
      const a=list[0],i=Math.abs(a)-1
      for(let j=1;j<list.length;j++){
        const b=list[j],k=Math.abs(b)-1,opposite=a*b<0
        if(!opposite)misoriented++
        neighbors[i].push(opposite?k+1:-k-1)
        neighbors[k].push(opposite?i+1:-i-1)
      }
    }
    const sign=new Int8Array(triangles.length),shells=[]
    for(let start=0;start<triangles.length;start++){
      if(sign[start])continue
      sign[start]=1
      const queue=[start]
      let closed=true,volume=0
      for(let q=0;q<queue.length;q++){
        const i=queue[q]
        if(invalid.has(i))closed=false
        for(const h of neighbors[i]){
          const j=Math.abs(h)-1,dir=h>0?sign[i]:-sign[i]
          if(!sign[j]){sign[j]=dir;queue.push(j)}
          else if(sign[j]!==dir)closed=false
        }
        const [a,b,c]=triangles[i].map(k=>points[k])
        volume+=sign[i]*dot(a,cross(b,c))/6
      }
      if(Math.abs(volume)<1e-9)closed=false
      const faces=queue.map(i=>{
        const [a,b,c]=triangles[i]
        return sign[i]*(volume<0?-1:1)<0?[a,c,b]:[a,b,c]
      })
      shells.push({faces,closed,volume:Math.abs(volume)*1e-9})
    }
    return {points,shells,boundary,nonmanifold,misoriented,duplicates,degenerate}
  }

  // Collapse coplanar patches, carrying through bores as inner loops.
  // Keep triangles when a vertex has an ambiguous boundary or two outer loops.
  function polygons(points,faces){
    const edges=new Map(),N=points.length,links=faces.map(()=>[])
    const normals=faces.map(face=>{
      const [a,b,c]=face.map(i=>points[i])
      return cross(sub(b,a),sub(c,a))
    })
    faces.forEach((f,i)=>{
      for(let k=0;k<3;k++){
        const a=f[k],b=f[(k+1)%3],j=edges.get(b*N+a)
        if(j!==undefined&&dot(normals[i],normals[j])>0&&length(cross(normals[i],normals[j]))===0){
          links[i].push(j);links[j].push(i)
        }
        edges.set(a*N+b,i)
      }
    })
    const seen=new Uint8Array(faces.length),out=[]
    for(let i=0;i<faces.length;i++){
      if(seen[i])continue
      if(!links[i].length){out.push(faces[i]);continue}
      const patch=[i],rim=new Map()
      seen[i]=1
      for(let k=0;k<patch.length;k++){
        const n=patch[k],f=faces[n]
        for(const j of links[n])if(!seen[j]){patch.push(j);seen[j]=1}
        for(let t=0;t<3;t++){
          const a=f[t],b=f[(t+1)%3]
          if(!rim.delete(b*N+a))rim.set(a*N+b,[a,b])
        }
      }
      const next=new Map(rim.values())
      if(next.size===rim.size&&next.size>=3){
        const loops=[]
        let outer,valid=true
        while(next.size){
          const loop=[]
          let p=next.keys().next().value,area=0
          while(next.has(p)){
            loop.push(p)
            const n=next.get(p)
            area+=dot(normals[i],cross(points[p],points[n]))
            next.delete(p);p=n
          }
          if(p!==loop[0]||loop.length<3||area===0||area>0&&outer){valid=false;break}
          if(area>0)outer=loop;else loops.push(loop)
        }
        if(valid&&outer){outer.holes=loops;out.push(outer);continue}
      }
      for(const j of patch)out.push(faces[j])
    }
    return out
  }
  function exportSTEP(model,poses,ids){
    const name='1833 Dumper F'
    const safe=v=>String(v).replace(/[^ -~]|\\/g,'-').replaceAll("'","''")
    const real=x=>{
      if(!Number.isFinite(x))throw Error('Invalid STEP coordinate')
      return x.toFixed(10).replace(/0+$/,'')
    }
    let serial=0,lines=[]
    const chunks=["ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('1833 Dumper F faceted assembly in millimeters'),'2;1');\nFILE_NAME('Dumper-F.step','"+new Date().toISOString().slice(0,19)+"',('BEAN'),('1833'),'BEAN','Workbench','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n"]
    function put(s){
      const ref='#'+(++serial)
      lines.push(ref+'='+s+';\n')
      if(lines.length>=20000){chunks.push(lines.join(''));lines=[]}
      return ref
    }
    const point=v=>put("CARTESIAN_POINT('',("+v.map(real)+"))")
    function dir(v){
      const mag=length(v)
      return put("DIRECTION('',("+v.map(x=>real(x/mag))+"))")
    }
    const axis=(o,z,x)=>put("AXIS2_PLACEMENT_3D('',"+[o,dir(z),dir(x)]+")")
    const app=put("APPLICATION_CONTEXT('automotive design')")
    put("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,"+app+")")
    const ctx=put("PRODUCT_CONTEXT('',"+app+",'mechanical')")
    const dc=put("PRODUCT_DEFINITION_CONTEXT('part definition',"+app+",'design')")
    const mm=put("(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))")
    const rad=put("(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))")
    const sr=put("(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())")
    const unc=put("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-5),"+mm+",'distance_accuracy_value','')")
    const context=put("(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(("+unc+"))GLOBAL_UNIT_ASSIGNED_CONTEXT(("+[mm,rad,sr]+"))REPRESENTATION_CONTEXT('','3D'))")
    const zero=axis(point([0,0,0]),[0,0,1],[1,0,0])
    function part(label,rep){
      const product=put("PRODUCT('"+label+"','"+label+"','',("+ctx+"))")
      const form=put("PRODUCT_DEFINITION_FORMATION('1','',"+product+")")
      const pd=put("PRODUCT_DEFINITION('design','',"+form+","+dc+")")
      const shape=put("PRODUCT_DEFINITION_SHAPE('','',"+pd+")")
      put("SHAPE_DEFINITION_REPRESENTATION("+shape+","+rep+")")
      put("PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,("+product+"))")
      return {rep,pd}
    }
    const palette=new Map(),styles=[]
    function style(color){
      if(!/^#[\da-f]{6}$/i.test(color))color='#B8C2CA'
      if(palette.has(color))return palette.get(color)
      const rgb=put("COLOUR_RGB('',"+color.slice(1).match(/../g).map(x=>real(parseInt(x,16)/255))+")")
      const paint=put("FILL_AREA_STYLE_COLOUR('',"+rgb+")")
      const fill=put("FILL_AREA_STYLE('',("+paint+"))")
      const surface=put("SURFACE_STYLE_FILL_AREA("+fill+")")
      const side=put("SURFACE_SIDE_STYLE('',("+surface+"))")
      const use=put("SURFACE_STYLE_USAGE(.BOTH.,"+side+")")
      palette.set(color,put("PRESENTATION_STYLE_ASSIGNMENT(("+use+"))"))
      return palette.get(color)
    }
    const placement=[],selected=[]
    model.parts.forEach((p,i)=>{
      if(ids&&!ids.has(p.id))return
      const pose=poses?.[i]||p,[x,,z]=axes(pose.angle||[0,0,0])
      if(!valid(pose.pos))throw Error('Invalid location for '+p.id)
      placement.push(axis(point(Array.from(pose.pos,n=>n*25.4)),z,x));selected.push(p)
    })
    if(!selected.length)throw Error('No parts selected')
    const assembly=part(name,put("SHAPE_REPRESENTATION('',("+[zero,...placement]+"),"+context+")"))
    const defs=new Map()
    selected.forEach((p,i)=>{
      const key=p.mesh+'@'+p.color,label=safe(p.label)
      let child=defs.get(key)
      if(!child){
        const {points,shells}=inspect(model.mesh[p.mesh]),refs=[],bodies=[]
        const ref=k=>refs[k]??=point(points[k].map(v=>v*.0254))
        const solid=shells.every(s=>s.closed)
        for(const shell of shells){
          // Some supplier housings contain nested reliefs on coplanar faces.
          // Retain their individual triangles when merging would fill a pocket.
          const faces=(shell.closed&&!p.keepFacets?polygons(points,shell.faces):shell.faces).map(f=>{
            const a=points[f[0]],u=sub(points[f[1]],a)
            let normal
            for(let n=2;n<f.length;n++){
              normal=cross(u,sub(points[f[n]],a))
              if(length(normal))break
            }
            const loop=put("POLY_LOOP('',("+f.map(ref)+"))")
            const bound=[put("FACE_OUTER_BOUND('',"+loop+",.T.)")]
            for(const hole of f.holes||[]){
              const inner=put("POLY_LOOP('',("+hole.map(ref)+"))")
              bound.push(put("FACE_BOUND('',"+inner+",.T.)"))
            }
            const plane=put("PLANE('',"+axis(ref(f[0]),normal,u)+")")
            return put("FACE_SURFACE('',("+bound+"),"+plane+",.T.)")
          })
          const shape=put((shell.closed?'CLOSED':'OPEN')+"_SHELL('',("+faces+"))")
          const body=put(solid?"FACETED_BREP('"+label+"',"+shape+")":"SHELL_BASED_SURFACE_MODEL('"+label+"',("+shape+"))")
          bodies.push(body)
          styles.push(put("STYLED_ITEM('',("+style(p.color)+"),"+body+")"))
        }
        const kind=solid?'FACETED_BREP':'MANIFOLD_SURFACE'
        const rep=put(kind+"_SHAPE_REPRESENTATION('',("+[zero,...bodies]+"),"+context+")")
        child=part(label+' M'+p.mesh,rep)
        defs.set(key,child)
      }
      const occurrence=safe(p.id+' '+p.group+' - '+p.label)
      const use=put("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+safe(p.id)+"','"+occurrence+"','',"+assembly.pd+","+child.pd+",$)")
      const link=put("PRODUCT_DEFINITION_SHAPE('','',"+use+")")
      const xf=put("ITEM_DEFINED_TRANSFORMATION('','',"+zero+","+placement[i]+")")
      const rel=put("(REPRESENTATION_RELATIONSHIP('','',"+child.rep+","+assembly.rep+")REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION("+xf+")SHAPE_REPRESENTATION_RELATIONSHIP())")
      put('CONTEXT_DEPENDENT_SHAPE_REPRESENTATION('+rel+','+link+')')
    })
    put("MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION('',("+styles+"),"+context+")")
    chunks.push(lines.join(''),'ENDSEC;\nEND-ISO-10303-21;\n')
    return chunks.join('')
  }
  exportSTEP.inspect=inspect
  exportSTEP.axes=axes
  root.exportSTEP=exportSTEP
  if(typeof module!=='undefined'&&module.exports)module.exports=exportSTEP
})(globalThis)
