// Summit D. Host axes in inches (X forward, Y across, Z up), exchange in mm.
// Measured locally, Epsilon E-0800 PD-212338 intake STEP, SHA256 368f01d7...
// Zero-based OCCT solids 111/128: 6 mm cheeks, 121/139: adjacent 1/16 in
// sheet, 15/80: 9 mm belts. Reuse gauges and the sandwich construction,
// not the 2 in ring-section wheel gaps on a 7 in ball or a fixed cover on a
// folding joint. Profiles and fastening pattern below are specific to Summit.
'use strict'
module.exports=function durable(m) {
  const U=25.4, mm=x=>+(x*U).toFixed(7), dims=v=>v.map(mm)
  const get=id=>{ const b=m.parts.find(p=>p.id===id); if(!b)throw Error(id);return b }
  const H=11.6275, cheek=6/U, skin=1/16, face=H+cheek
  const yOf=(p,y)=>{
    p.center[1]=mm(y)
    if(p.work_center)p.work_center[1]=mm(y)
    delete p.cg
  }
  // Keep the two stopping flats, web seat plane and working datums fixed.
  // Fill the previous clusters of overlapping lightening holes. The centers
  // of the remaining webs carry tapped cover mounts between the belt runs.
  for(const side of [-1,1]) {
    const p=get(side>0?'cheekL':'cheekR')
    // Preserve the deployed tangent at Z 9.14 on both sides. Moving the
    // whole pin with its new land clears the Ø.260 apron torque shaft
    // without notching the loaded shoulder or thinning the ear's rim.
    const n=side>0?197:172
    const stop=get('i'+n),pin=get('i'+(n+1)),ear=get('i'+(n+2))
    stop.center[0]=pin.center[0]=mm(11.945)
    const offset=([x,z])=>[x-ear.center[0]/U,z-ear.center[2]/U]
    ear.web=[[11.62,8.37],[12.19,8.37],[12.19,9.10],[11.77,9.10],[11.62,8.86]].map(offset)
    ear.holesY=[[...offset([11.945,8.84]),.322]]
    p.label=(side>0?'L':'R')+' continuous impact cheek · 6 mm'
    p.size[1]=mm(cheek)
    yOf(p,side*(H+cheek/2))
    p.holesY=p.holesY.filter((_,i)=>[0,1,2,3,4,13,14].includes(i))
    for(const [x,z] of [[16.40,10.94],[18.63,10.78],[20.70,10.44]])
      p.holesY.push([x-p.pivot[0],z-p.pivot[1],1.42])
    for(const axis of ['nose','bend','crest']) {
      // Vendor flange starts .0781 in from the bearing center. Keep a
      // .0325 in free interval between its outer edge and the 18T pulley.
      yOf(get(axis+'-B'+side),side*(face-.0781))
    }
    for(const item of m.parts.filter(p=>/^Guard-(?:tie)?(?:bolt|washer)/i.test(p.id)&&side*p.center[1]>0))
      yOf(item,side*(face+(item.vendor==='bolt'?.031496:.015748)))
    const plug=get('Guard-lug'+side)
    plug.size=dims([.996,.50,.746])
    plug.web=[[-.498,-.373],[.498,-.373],[.498,.373],[-.498,.373]]
    const tie=get('Guard-tiePlug'+side)
    tie.size=dims([.587,.50,.587])
  }
  // Reinforce the crossmembers internally so that folded and deployed
  // extents and the working ball corridor are unchanged.
  const brace=get('brace'),guard=get('Guard-tube')
  brace.bore=.590
  brace.label='Torque bridge · .710 × .060 tube'
  guard.wallY=.125
  guard.label='Impact crossbar · 1.25 × 1 × .125 tube'
  for(const axis of ['nose','bend','crest']){
    const p=get(axis),length=axis==='crest'?24.62:25.16
    yOf(p,axis==='crest'?-.27:0)
    p.kg*=mm(length)/p.size[1]
    p.size[1]=mm(length)
  }
  // Cut each cassette from its two actual shaft centers. Two edge returns
  // follow the tangent runs and both wrap arcs. Their central seam falls
  // beyond each pulley, never across the working belt. Mounts between runs
  // let the whole channel lift away laterally for belt replacement.
  function cassette(key,a,b,side,owner,y0,y1,thickness,ri,ro,posts,opts={}) {
    const A=get(a),B=get(b),part=owner?get(owner):undefined
    const basis=(f)=>{
      const [x,,z]=(A[f]||A.center).map(x=>x/U),[X,,Z]=(B[f]||B.center).map(x=>x/U)
      const length=Math.hypot(X-x,Z-z)
      return {x,z,l:length,c:(X-x)/length,s:(Z-z)/length,angle:-Math.atan2(Z-z,X-x)*180/Math.PI}
    }
    const home=basis('center'),work=basis('work_center'),L=home.l
    if(Math.abs(L-work.l)>.001)throw Error(key+' belt center distance changed')
    const place=(p,u,v,y)=>dims([p.x+u*p.c-v*p.s,side*y,p.z+u*p.s+v*p.c])
    // The apron pulleys rotate about two fixed axes. The channel attaches
    // to the stationary guide sleeve and never follows either shaft.
    const mount=opts.fixed?null:part?.pivot?part:A.pivot?A:B.pivot?B:null
    function body(id,label,uv,y,width,x,z,props={}) {
      const p={id:'Shield-'+key+'-'+id,label:key+' · '+label,
        role:key==='bridge'?'capture':'intake',shape:'box',kg:0,
        color:'#9cb4c5',material:'6061-T6',size:dims([x,width,z]),
        center:place(home,...uv,y),angles:[0,home.angle,0],...props}
      if(mount){
        p.pivot=mount.pivot
        if(mount.outerPivot)p.outerPivot=mount.outerPivot
        p.work_center=place(work,...uv,y)
        p.work_angles=[0,work.angle,0]
      }
      m.parts.push(p)
      return p
    }
    const arc=(r,h)=>{
      const pts=[]
      for(const [cx,start] of [[-L/2,Math.PI],[L/2,Math.PI/2]]){
        for(let i=0;i<=8;i++){
          const t=start-Math.PI*i/16
          pts.push([cx+r*Math.cos(t),h*r*Math.sin(t)])
        }
      }
      return pts
    }
    const ring=(r)=>[...arc(r,1),...arc(r,-1).slice(1,-1).reverse()]
    const holesY=(opts.apertures||[]).map(([u,d])=>[u-L/2,0,d])
    const plate=body('cover','removable drive cover',[L/2,0],y1+thickness/2,thickness,L+2*ro,2*ro,
      {web:ring(ro),holesY,material:'Polycarbonate',color:'#7196af'})
    for(const h of [-1,1]){
      body('lip'+h,'edge return',[L/2,0],(y0+y1)/2,y1-y0,L+2*ro,2*ro,
        {web:[...arc(ro,h),...arc(ri,h).reverse()],material:'Polycarbonate',color:'#47647c'})
    }
    if(opts.fixed)return {body,ring,L}
    const seat=opts.seat??face
    for(const [j,u] of posts(L).entries()){
      const round=(id,what,y,t,d,extra)=>body(id+j,what,[u,0],y,t,d,d,{shape:'roller',...extra})
      // Local hole coordinates are measured on the actual owner, in its
      // unfolded machining plane. Do not offset a screw by the plate angle.
      const target=place(work,u,0,seat),origin=part.work_center||part.center
      const dx=(target[0]-origin[0])/U,dz=(target[2]-origin[2])/U
      const alpha=(part.work_angles||part.angles)[1]*Math.PI/180
      const x=dx*Math.cos(alpha)-dz*Math.sin(alpha),z=dx*Math.sin(alpha)+dz*Math.cos(alpha)
      const d=opts.small?.113:.164, clearance=d+.009
      part.holesY=part.holesY.filter(([a,b,r])=>Math.hypot(x-a,z-b)>r/2+.27)
      part.holesY.push([x,z,d+.001])
      round('post','clearance standoff',(seat+y1)/2,y1-seat,opts.small?.246:.332,{bore:clearance})
      const end=y1+thickness,depth=opts.depth??1
      plate.holesY.push([u-L/2,0,clearance])
      round('stem','retaining screw shank',end-depth/2,depth,d,{material:'Steel',color:'#485467'})
      const h=opts.small?.044:.07
      round('cap','low socket head',end+h/2,h,opts.small?.228:.305,
        {hexBore:opts.small?.078125:.09375,material:'Steel',color:'#293643'})
    }
    return {body,ring,L}
  }
  cassette('nose','i113','i114',-1,'cheekR',11.91,12.71,skin,.748,.834,l=>[1.66,4.51,7.57,10.55,l-1.05])
  cassette('bend','i131','i132',1,'cheekL',11.91,12.71,skin,.748,.834,l=>[.98,l-.98])
  cassette('crest','i149','i150',-1,'cheekR',11.91,12.71,skin,.748,.834,l=>[1.07,l-1.06])
  cassette('kick','K-P0','K-P1',-1,'K-rocker-1',10.735,11.53,.04,.668,.707,
    l=>[l/2-4.48,l/2-2.24,l/2,l/2+2.24,l/2+4.48],
    {seat:10.695,small:true,depth:1})
  cassette('bridge','B-P0','B-P1',1,'K-carrier1',8.956,9.698,1/32,.674,.706,
    l=>[1.08,l-1.08],{seat:8.94,small:true,depth:.9375,apertures:[[0,.653],[get('K-carrier1').size[0]/U,.994]]})
  const apron=cassette('apron','i095','i096',1,null,11.974,12.71,skin,.439,.474,null,{fixed:true})
  apron.body('back','fixed pivot cassette back',[apron.L/2,0],11.9545,.039,apron.L+.948,.948,
    {web:apron.ring(.474),holesY:[[-apron.L/2,0,.64],[apron.L/2,0,.31]]})
  require('./linkage.cjs')(m)
}
