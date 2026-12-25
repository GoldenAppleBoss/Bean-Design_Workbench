// AP214 faceted B-reps in mm. Every shell is closed and has its own component name.
(function(root){
const nn=x=>Number(x.toFixed(10)).toString().replace(/^(-?\d+)$/,'$1.');
function surface(p,xyz){
 if(p.outline){
  const n=p.outline.length,verts=[],faces=[]
  const aY=p.angle[1],c=Math.cos(aY),s=Math.sin(aY)
  for(const side of [1,-1])for(const [x,z] of p.outline)verts.push([x*c+z*s+xyz[0],xyz[1]+side*p.size[1]/2,z*c-x*s+xyz[2]])
  for(let i=0;i<n;i++){const j=(i+1)%n;faces.push([i,j,j+n,i+n])}
  const a=p.outline.map((_,i)=>i)
  if(p.strip){
   for(let i=0;i<n/2-1;i++){
    const cap=[i,i+1,n-2-i,n-1-i]
    faces.push(cap.slice().reverse(),cap.map(k=>k+n))
   }
  }else faces.push(a.slice().reverse(),a.map(i=>i+n))
  return {verts,faces}
 }
 const [l,w,h]=p.size,round=p.type==='round',count=round?(l<.51?8:l<1.25?12:24):4;
 const verts=[],faces=[], [a,b,c]=p.angle,cs=Math.cos,sn=Math.sin;
 for(const z of [-h/2,h/2])for(let i=0;i<count;i++){
  const t=2*Math.PI*i/count;
  const x=round?l/2*cs(t):[-1,1,1,-1][i]*l/2;
  const y=round?w/2*sn(t):[-1,-1,1,1][i]*w/2;
  const y1=y*cs(a)-z*sn(a),z1=y*sn(a)+z*cs(a),x2=x*cs(b)+z1*sn(b);
  verts.push([x2*cs(c)-y1*sn(c)+xyz[0],x2*sn(c)+y1*cs(c)+xyz[1],z1*cs(b)-x*sn(b)+xyz[2]])
 }
 const lo=Array.from({length:count},(_,i)=>i);
 for(const i of lo){const j=(i+1)%count;faces.push([i,j,j+count,i+count])}
 faces.push(lo.map(i=>i+count),lo.reverse());return {verts,faces}
}
function step(parts,model,pose){
 const lines=[],id=s=>'#'+lines.push(s),pt=v=>id("CARTESIAN_POINT('',("+v.map(x=>nn(x*25.4)).join(',')+"))");
 const app=id("APPLICATION_CONTEXT('automotive design')");
 id("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,"+app+")");
 const ctx=id("PRODUCT_CONTEXT('',"+app+",'mechanical')"),product=id("PRODUCT('BEAN-ONYX-V3','BEAN Onyx V3','Crystal Caverns',("+ctx+"))");
 const form=id("PRODUCT_DEFINITION_FORMATION('1','',"+product+")"),dc=id("PRODUCT_DEFINITION_CONTEXT('part definition',"+app+",'design')");
 const pd=id("PRODUCT_DEFINITION('design','',"+form+","+dc+")"),pds=id("PRODUCT_DEFINITION_SHAPE('','',"+pd+")");
 const mm=id("(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))"),rad=id("(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))"),sr=id("(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())");
 const unc=id("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-5),"+mm+",'distance_accuracy_value','')");
 const basis=id("(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(("+unc+"))GLOBAL_UNIT_ASSIGNED_CONTEXT(("+[mm,rad,sr]+"))REPRESENTATION_CONTEXT('','3D'))");
 const colors={},styles=[];
 function style(color){
  if(colors[color])return colors[color];
  const rgb=id("COLOUR_RGB('',"+color.slice(1).match(/../g).map(s=>nn(parseInt(s,16)/255)).join(',')+")");
  const paint=id("FILL_AREA_STYLE_COLOUR('',"+rgb+")"),fill=id("FILL_AREA_STYLE('',("+paint+"))"),surf=id("SURFACE_STYLE_FILL_AREA("+fill+")"),side=id("SURFACE_SIDE_STYLE('',("+surf+"))"),use=id("SURFACE_STYLE_USAGE(.BOTH.,"+side+")");
  return colors[color]=id("PRESENTATION_STYLE_ASSIGNMENT(("+use+"))")
 }
 const bodies=parts.map(p=>{
  const {verts,faces}=surface({...p,size:model.size(p,pose),angle:model.orient(p,pose)},model.transform(p,pose)),points=verts.map(pt);
  const nodes=points.map(v=>id("VERTEX_POINT('',"+v+")")),edges={};
  const vec=(i,j)=>verts[j].map((x,k)=>x-verts[i][k]);
  const dir=v=>id("DIRECTION('',("+v.map(x=>nn(x/Math.hypot(...v))).join(',')+"))");
  const fs=faces.map(f=>{
   const poly=f.map((i,k)=>{
    const j=f[(k+1)%f.length],key=[Math.min(i,j),Math.max(i,j)].join();
    if(!edges[key]){
     const d=vec(i,j),v=id("VECTOR('',"+dir(d)+",1.)"),l=id("LINE('',"+points[i]+","+v+")");
     edges[key]=id("EDGE_CURVE('',"+nodes[i]+","+nodes[j]+","+l+",.T.)");
     return id("ORIENTED_EDGE('',*,*,"+edges[key]+",.T.)")
    }
    return id("ORIENTED_EDGE('',*,*,"+edges[key]+",.F.)")
   });
   const loop=id("EDGE_LOOP('',("+poly+"))"),bound=id("FACE_OUTER_BOUND('',"+loop+",.T.)");
   const u=vec(f[0],f[1]),v=vec(f[0],f[2]),w=u.map((_,k)=>u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3]);
   const axis=id("AXIS2_PLACEMENT_3D('',"+points[f[0]]+","+dir(w)+","+dir(u)+")"),plane=id("PLANE('',"+axis+")");
   return id("ADVANCED_FACE('',("+bound+"),"+plane+",.T.)")
  });
  const shell=id("CLOSED_SHELL('',("+fs+"))"),body=id("MANIFOLD_SOLID_BREP('"+p.id+" "+p.group+" - "+p.label+"',"+shell+")");
  styles.push(id("STYLED_ITEM('',("+style(p.color)+"),"+body+")"));return body
 });
 const rep=id("ADVANCED_BREP_SHAPE_REPRESENTATION('BEAN Onyx V3',("+bodies+"),"+basis+")");
 id("SHAPE_DEFINITION_REPRESENTATION("+pds+","+rep+")");
 id("MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION('',("+styles+"),"+basis+")");
 return "ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('BEAN Onyx V3 concept geometry - 8-24 facet rounds'),'2;1');\nFILE_NAME('BEAN-Onyx-V3.step','2026-12-23T00:00:00',('BEAN'),('1833'),'BEAN-Onyx 3','Workbench','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n"+lines.map((s,i)=>'#'+(i+1)+'='+s+';').join('\n')+'\nENDSEC;\nEND-ISO-10303-21;\n'
}
const api={surface,step};
if(typeof module!=='undefined')module.exports=api;else root.CrystalCAD=api
})(this)
