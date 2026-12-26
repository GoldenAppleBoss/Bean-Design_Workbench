;(()=>{
const systems=['','Chassis','Swerve','Electrical','Guards','Elevator','Arm','Gripper','Climber','Intake','Transfer']
const cache=new Map(),templates=new Map()
async function load(url){
 if(!cache.has(url))cache.set(url,(async()=>{
  const res=await fetch(url);if(!res.ok)throw Error('Onyx v25 asset '+res.status)
  const bytes=await res.arrayBuffer()
  const data=await new Response(new Uint8Array(bytes)[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json()
  if(data.items.length!==3800)throw Error('Onyx assembly incomplete')
  return data
 })().catch(e=>{cache.delete(url);throw e}))
 return cache.get(url)
}
function panelArt23(T,geo,side){
 const p=geo.attributes.position
 if(!geo.attributes.uv){
  const uv=new Float32Array(2*p.count)
  geo.computeBoundingBox()
  const b=geo.boundingBox,min=b.min,max=b.max
  for(let i=0;i<p.count;i++){
   if(p.getY(i)*side<(max.y+min.y)*.5*side)continue
   const u=(p.getX(i)-min.x)/(max.x-min.x)
   uv[i*2]=side<0?u:1-u
   uv[i*2+1]=(p.getZ(i)-min.z)/(max.z-min.z)
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 }
 if(typeof document==='undefined'||!document.createElement||!T.CanvasTexture)return new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 if(!panelArt23.texture){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=1296
  const ctx=canvas.getContext('2d')
  if(!ctx)return new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
  const ink=ctx.createLinearGradient(0,0,0,canvas.height)
  ink.addColorStop(0,'#20476a');ink.addColorStop(1,'#102e4e')
  ctx.fillStyle=ink;ctx.fillRect(0,0,canvas.width,canvas.height)
  // Compact lockup, contained within the common footprint of the handed wedges.
  ctx.save()
  ctx.translate(260,917);ctx.transform(1,0,-.145,1,0,0)
  ctx.fillStyle='#51ccff';ctx.fillRect(12,-236,699,17)
  ctx.fillStyle='#f7fbff';ctx.font='900 241px Arial,sans-serif'
  ctx.fillText('BEAN',0,0,710)
  ctx.restore()
  ctx.fillStyle='#5982a7';ctx.fillRect(1018,685,5,240)
  ctx.font='bold 83px Arial,sans-serif'
  ctx.fillStyle='#7bddff';ctx.fillText('1833  /  ONYX',1093,781,694)
  ctx.fillStyle='#ebf6ff';ctx.font='bold 62px Arial,sans-serif'
  ctx.fillText('CRYSTAL CAVERNS',1093,911,695)
  ctx.fillStyle='#3ac0fa';ctx.fillRect(264,1000,1508,12)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
  panelArt23.texture=tex
 }
 const mat=new T.MeshStandardMaterial({map:panelArt23.texture,roughness:.75,metalness:.025,flatShading:true,side:T.DoubleSide})
 mat.userData.shield23=true
 return mat
}
function prepare(T,data,lite){
 const batches=new Map(),v=new T.Vector3(),rot=new T.Euler()
 for(const [id,label,k,index,color,p,a,mat,sys] of data.items){
  const [vs,fs]=data.mesh[index],side23=/^Sponsor face/.test(label)?Math.sign(p[1]):0,glass=!side23&&/polycarbonate|shield040/i.test(mat),bumper=sys==='A01'&&['#1052c3','#073d9d'].includes(color.toLowerCase())
  const key=[k,sys,glass,bumper,side23].join('/')
  if(!batches.has(key))batches.set(key,{k,sys,glass,bumper,side23,pts:[],rgb:[],faces:[],records:[]})
  const b=batches.get(key),base=b.pts.length/3,c=new T.Color(bumper?0xffffff:color)
  rot.set(...a,'ZYX')
  const start=b.faces.length*3
  for(let i=0;i<vs.length;i+=3){
   v.fromArray(vs,i).multiplyScalar(.001).applyEuler(rot)
   b.pts.push(v.x+p[0],v.y+p[1],v.z+p[2]);b.rgb.push(c.r,c.g,c.b)
  }
  for(const j of fs)b.faces.push(j+base)
  b.records.push({start,label:id+' · '+label})
 }
 for(const b of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
  g.setIndex(b.faces);g.computeVertexNormals();g.computeBoundingBox()
  b.geometry=g;delete b.pts;delete b.rgb;delete b.faces
 }
 return [...batches.values()]
}
function angles(e,t){
    let o = t.home, E = {}, a = e.belt || 0, s = e.spin || 0, n = (e.sx - o.sx) * Math.hypot(1, 0.65);
    E.Mast1 = E.Mast2 = Math.max(0, n - 18.45) / 2, E.Carriage = n - 2 * E.Mast1, E.Arm = o.a - e.a, E.Wrist = e.pitch - o.pitch - E.Arm, E.Shoulder = -.309-1.631*e.deploy + (e.shoulder || 0), E.Elbow = .588-.418*e.deploy+(e.elbow || 0), E.TrayInput = E.Tray = -(e.tray??(e.deploy * (Math.PI / 2 + Math.atan(.625)-.08))), E.TrayIdler = -E.Tray, E.IntakeInput = E.IntakeHub = E.Roll2 = s, E.Roll1 = s - E.Shoulder, E.Roll0 = E.Roll1 - E.Elbow;
    for (let [r, l] of [["Right", -1], ["Left", 1]]) {
      E[r] = l * (Math.asin(Math.max(-1, Math.min(1, (e.gap - 4.26) / 6.65))) - Math.asin((o.gap - 4.26) / 6.65));
      for (let h = 1; h <= 4; h++) E[r + h] = (e.drop || 0) / 4;
      E[r + "Spin"] = E[r + "HTD0"] = E[r + "HTD1"] = l*(e.gripAngle??a/1.06), E[r + "Aperture"] = -E[r], E[r + "Lift"] = (e.drop || 0) / .405;
    }
    for (let [r, l, h, c, w] of [["Low", 2, "hook", "lean", -1], ["High", 3, "reach", "tilt", 1]]) {
      E[r] = e[c], E[r + "PivotDrive"] = -e[c] * 48 / 18;
      let D = (e[h] - o[h]) / l;
      for (let S = 1; S <= l; S++) E[r + S] = D;
      E[r + "Drum"] = w * ((r==="Low"?e.lowDrum23:e.highDrum23)??D) / .569, E[r + "Pinion"] = -3 * E[r + "Drum"];
    }
    E.FoldReturn=E.Elbow-.588; E.Index = a % 0.71, E.TransferIn = E.TransferOut = E.Return = a * Math.PI * 25.4 / 50, E.Feed = -(e.feed??a)/.89, E.FeedGear = -E.Feed, E.HoistOut = n * Math.PI * 25.4 / 85, E.HoistIn = -E.HoistOut;
    for (let r in t.links) r.includes("Pulley") && (E[r] = E.HoistOut * (r.startsWith("Frame") ? 1 : 0.5));
    for (let [r, [l, h]] of Object.entries(t.followers)) E[r] = (E[l] || 0) * h;
    for (const side of ['L','R']){
      const drive=E.Return*.689+E.Tray*.5883
      E['RampRoll'+side+'0']=-drive/.5883
      E['RampRoll'+side+'1']=E['RampRoll'+side+'2']=drive/.460
    }
    E.CommonLift=(e.drop||0)/.405; E.LiftInput=-6*E.CommonLift; for(let i=0;i<4;i++){E["Wheel"+i]=e["wheel"+i]||0; E["Steer"+i]=e["steer"+i]||0} 
    {
      function dogTravel24(angle){
       const pitch=Math.PI/22,a=(angle%pitch+pitch)%pitch
       let r=1.16
       for(let j=-2;j<=1;j++){
         const c=Math.cos(a+j*pitch),s=Math.sin(a+j*pitch)
         const C=Math.cos(a+(j+1)*pitch),S=Math.sin(a+(j+1)*pitch)
         let x=-.042*c+1.15*s,z=-.042*s-1.15*c
         function edge(b,d){
           let l=0,h=1
           if(Math.abs(b-x)<1e-12){if(Math.abs(x)>.042)h=-1}
           else{
             const p=(-.042-x)/(b-x),q=(.042-x)/(b-x)
             l=Math.max(l,Math.min(p,q));h=Math.min(h,Math.max(p,q))
           }
           if(l<h-1e-10)r=Math.max(r,-z-(d-z)*(d>z?l:h))
           x=b;z=d
         }
         edge(.048*c+1.15*s,.048*s-1.15*c)
         edge(-.058*C+1.21*S,-.058*S-1.21*C)
         edge(-.042*C+1.21*S,-.042*S-1.21*C)
       }
       return Math.max(0,r-1.16)
      }
      for(let [K,w,open,free] of [['Low',-1,e.lowRelease23,e.lowRim24],['High',1,e.highRelease23,e.highRim24]]){
        const theta=E[K+'Rim24']=free==null?(E[K+'Drum']||0):w*free/.569;
        E[K+'Dog23']=Math.max(.088*Math.min(1,Math.max(0,open||0)),dogTravel24(theta*w));
      }
    }
;return E;
}
function rig(T,data,{color=0x1052c3,lite=false,inspect=false}={}){
 const root=new T.Group(),links={},meshes=[],mats={}
 for(const [k,d] of Object.entries(data.links)){
  const g=links[k]=new T.Group();g.name=k;g.matrixAutoUpdate=false
  ;(links[d.parent]||root).add(g)
 }
 if(!templates.has(data))templates.set(data,prepare(T,data,lite))
 for(const b of templates.get(data)){
  const key=b.side23?'panel'+b.side23:b.bumper?'b':b.glass?'g':'m'
  const mat=mats[key]??=b.side23?panelArt23(T,b.geometry,b.side23):new T.MeshStandardMaterial({vertexColors:true,color:b.bumper?color:0xffffff,roughness:.52,metalness:.23,flatShading:true,side:T.DoubleSide,transparent:b.glass,depthWrite:!b.glass,opacity:b.glass?.38:1})
  const obj=new T.Mesh(inspect?b.geometry.toNonIndexed():b.geometry,mat);obj.name=b.sys+' '+b.k;obj.userData.records=b.records;links[b.k].add(obj);meshes.push([obj,b.sys])
 }
 const axis=new T.Vector3(),center=new T.Vector3(),temp=new T.Vector3()
 root.updatePose=(pose,filter='')=>{
  const q={...data.home,...pose},v=angles(q,data)
  for(const [k,d] of Object.entries(data.links)){
   const g=links[k],a=Number.isFinite(v[k])?v[k]:0
   axis.fromArray(d.axis);center.fromArray(d.center)
   if(d.type==='hinge'){g.matrix.makeRotationAxis(axis,a);g.matrix.setPosition(temp.copy(center).sub(center.applyMatrix4(g.matrix)))}
   if(d.type==='slide')g.matrix.makeTranslation(...axis.multiplyScalar(a).toArray())
   g.matrixWorldNeedsUpdate=true
  }
  for(const [obj,sys] of meshes)obj.visible=!filter||sys===filter
 }
 root.updatePose(data.home);return root
}
globalThis.BeanR9={load,rig,systems}
})()
