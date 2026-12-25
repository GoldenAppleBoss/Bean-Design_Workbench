// One input, geometry transform and clock for both inspection views and Studio.
const inletDefaults={nip:73,pickrpm:2250,coverage:65,traction:60,burst:0,assist:1,compression:1,returnHome:0,control:1,trip:60,drop:3,wallSpeed:16,lift:108,slew:105,sweep:65,drag:45,seed:1833,clear:1,accel:2250,liftA:18};
function inletModel(m,q){
 const body=m.parts.find(p=>p.id==='pickup'),[x,,z]=body.work_center.map(v=>v/25.4),R=body.size[0]/50.8,D=5.91;
 const pivot=[12,9],L=Math.hypot(x-12,z-9),interference=q.nip/100,height=D+R-interference;
 const angle=Math.asin((height-9)/L)-Math.atan2(z-9,x-12);
 // Screen assumed coupling from the contact chord relative to the reference setting.
 const chord=h=>Math.sqrt(Math.max(0,2*(D/2+R)*h-h*h));
 const grip=Math.min(1,chord(interference)/chord(.73)),drag=1/(1+Math.max(0,interference-.73)**2*2);
 const speed=2*Math.PI*R*.0254*q.pickrpm/60*q.traction/100*grip*drag;
 const lanes=Math.floor(body.size[1]/25.4/D);
 return {angle,interference,height,gap:height-R,x:12+Math.sqrt(L*L-(height-9)**2),R,D,speed,lanes,rate:lanes*speed/(D*.0254)*q.coverage/100,grip,drag};
}
function inletPose(b,i,weight=1){
 if(!weight||b.motion!=='arm'||Math.abs(i.angle)<1e-8)return b;
 const [x,y,z]=b.work_center||b.center,a=i.angle*weight,C=Math.cos(a),S=Math.sin(a),dx=x-304.8,dz=z-228.6;
 const center=[304.8+C*dx-S*dz,y,228.6+S*dx+C*dz],angles=[...(b.work_angles||b.angles)];
 angles[1]-=a*180/Math.PI;return {...b,center,work_center:center,angles,work_angles:angles}
}
function fuelAt(f,s,t){
 const a=t-s.at;
 if(a>s.life||a< -f.travel-1e-7)return;
 let x,y=s.y,z,shrink=0,tilt=0;
 if(a>=0){
  const u=Math.min(s.table.length-1.000001,a/s.dt),k=Math.floor(u);
  [x,z,y]=s.table[k].map((v,j)=>v+(s.table[k+1][j]-v)*(u-k));
 }else{
  const u=Math.max(0,a+f.travel);let k=0;
  while(k<f.times.length-2&&f.times[k+1]<u)k++;
  [x,z]=f.path[k].map((v,j)=>v+(f.path[k+1][j]-v)*(u-f.times[k])/(f.times[k+1]-f.times[k]));
  if(s.from){const w=Math.max(0,1-u/Math.min(.065,f.travel));x+=w*(s.from[0]-f.path[0][0]);z+=w*(s.from[2]-f.path[0][1]);y+=w*(s.from[1]-s.y)}
  const i=f.inlet;
  if(x>i.x-3.4&&z<4.2){
   const h=Math.max(0,Math.min(i.interference,Math.sqrt(Math.max(0,(i.R+2.955)**2-(x-i.x)**2))-(i.height-2.955)));
   z-=h/2;shrink=h/5.91;tilt=Math.PI/2
  }else if(x<0){
   const [dx,,dz]=f.pos('drum');shrink=Math.max(0,4.955-Math.hypot(x-dx,z-dz))/2.955;tilt=Math.atan2(z-dz,x-dx)
  }
 }
 return {x,y,z,shrink,tilt}
}
function panelTint(pixel,alpha){
 if(!(pixel>>>24))return (Math.round(255*alpha)<<24)|0xcdba76;
 const mix=(c,t)=>Math.round((1-alpha)*((pixel>>>c)&255)+alpha*t);
 return (255<<24)|(mix(16,205)<<16)|(mix(8,186)<<8)|mix(0,118)
}
function drawStream(master,canvas){
 const ctx=canvas.getContext('2d'),zoom={value:100},controls={},stub={...master,poses:[],hood_sweep:null,payload:null};
 let background=null,signature,camera,layer,drag,f,t,mode='Robot',cut=false,net=true,scene,dirty=true;
 const find=k=>k==='#cad-view'?canvas:k==='#cad-zoom'?zoom:controls[k]??={value:'',checked:false};
 function reset(){
  camera={yaw:mode==='Field'?-.24:mode==='Intake'?-.18:-.61,pitch:mode==='Field'?.24:mode==='Intake'?.11:.33,panX:0,panY:0,hood:0,stroke:null,deployed:true};
  zoom.value=mode==='Intake'?104:100;dirty=true
 }
 reset();
 const view=mountCAD(stub,{find,background:()=>background,view:()=>camera,visible:b=>true,highlight:b=>false,path:()=>[],capture:s=>scene=s,extent:(xx,yy)=>{
  const {yaw,pitch}=camera,C=Math.cos(yaw),S=Math.sin(yaw),A=Math.cos(pitch),B=Math.sin(pitch);
  const center=mode==='Field'?[f.nominal.hub*.5,Math.max(93,f.nominal.top)*.5]:mode==='Intake'?[13,15]:[3.5,15];
  const [x,z]=center,u=x*C,v=x*S*B-z*A;
  const w=mode==='Field'?Math.abs(x)+37:mode==='Intake'?14:29,h=mode==='Field'?z+17:mode==='Intake'?18:21;
  xx.splice(0,xx.length,(u-w)*25.4,(u+w)*25.4);yy.splice(0,yy.length,(v-h)*25.4,(v+h)*25.4)
 }});
 function draw(plan,time){
  if(f!==plan){dirty=true;f=plan}
  t=time;
  if(!canvas.clientWidth||!f)return;
  const state=crowdState(f,t),level=Math.floor(state.free*24)/24;
  const mark=state.angle.toFixed(2)+':'+level+':'+state.front.toFixed(3);
  if(f.q.burst&&stub.key!==mark){stub.key=mark;dirty=true}
  if(dirty||layer!==canvas.clientWidth+'x'+canvas.clientHeight){
   layer=canvas.clientWidth+'x'+canvas.clientHeight;
   find('#cut-view').checked=cut;find('#show-net').checked=net;
   stub.parts=master.parts.map(b=>{
    const p=master.hood_sweep[f.q.hood][b.id]||(f.q.burst?crowdPose(master,state.step,level,b.id,state.front,b,state.angle):null);
    return p?{...b,work_center:p.center,work_angles:p.angles}:inletPose(b,f.inlet)
   });
   if(mode==='Field'){
    const hub=f.nominal.hub;
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3;
     for(const [rad,w,h,z,color] of [[20.85,2,2,72,'#cf394c'],[22,1,1,48,'#cc4351'],[23.4,1.3,70,36,'#7993a1'],[22,2,3,2,'#345064']]){
      const post=h===70,b=a+(post?Math.PI/6:0);
      stub.parts.push({id:'hub'+i+z,shape:'box',role:'structure',size:[w*25.4,(post?1.3:2*rad/Math.sqrt(3))*25.4,h*25.4],center:[(hub+Math.cos(b)*rad)*25.4,Math.sin(b)*rad*25.4,z*25.4],angles:[0,0,b*180/Math.PI],color})
     }
    }
   }
   if(f.q.burst){
    const stamp=JSON.stringify([layer,camera,zoom.value,cut,net,mode,f.q.hood,f.q.gap,f.nominal.top,devicePixelRatio]);
    const moving=b=>Object.hasOwn(master.stroke[0],b.id);
    const dynamic=stub.parts.filter(moving);
    if(stamp!==signature){
     signature=stamp;background=null;stub.parts=stub.parts.filter(b=>!moving(b));view.paint();
     background={pixels:new Uint32Array(scene.im.data.buffer).slice(),depth:scene.depth};
    }
    stub.parts=dynamic;
   }else{background=null;signature=null}
   view.paint();dirty=false;
  }
  if(!scene)return;
  const {W,H,depth,im,X,Y,dpr,scale}=scene,px=new Uint32Array(im.data.buffer);
  if(!scene.base)scene.base=px.slice();else px.set(scene.base);
  const {yaw,pitch}=camera,C=Math.cos(yaw),S=Math.sin(yaw),A=Math.cos(pitch),B=Math.sin(pitch);
  const list=[];
  for(const s of f.shots){const p=fuelAt(f,s,t);if(p)list.push(p)}
  if(f.q.burst)list.push(...storeFuel(master,f,t,state));
  for(const p of list){
   const v=p.y*C-p.x*S;
   p.u=X((p.x*C+p.y*S)*25.4)*dpr;p.v=Y(-(p.z*A+v*B)*25.4)*dpr;p.depth=(p.z*B-v*A)*25.4;
  }
  // Ray/ellipsoid intersection in the same orthographic depth coordinates as the CAD mesh.
  const R=75.057*scale*dpr;
  for(const p of list.sort((a,b)=>a.depth-b.depth)){
   if(cut&&p.y<0)continue;
   const a=Math.cos(p.tilt),b=Math.sin(p.tilt),nx=C*a,ny=B*S*a-A*b,nz=A*S*a+B*b;
   const k=1/(1-p.shrink)**2-1,P=1+k*nz*nz;
   for(let y=Math.max(0,Math.floor(p.v-R));y<Math.min(H,p.v+R);y++){
    const dy=(y+.5-p.v)/R;
    for(let x=Math.max(0,Math.floor(p.u-R));x<Math.min(W,p.u+R);x++){
     const dx=(x+.5-p.u)/R,q=nx*dx+ny*dy,l=k*q*nz,r=l*l+P*(1-dx*dx-dy*dy-k*q*q);
     if(r<0)continue;
     const dz=(Math.sqrt(r)-l)/P,id=y*W+x;
     if(p.depth+dz*75.057<=depth[id])continue;
     const tint=Math.max(.38,Math.min(1,.64+.4*dz-.19*dx-.31*dy)),shine=Math.max(0,(tint-.95)*18);
     const ink=p.contact&&dz<.42?0xff005ced:(255<<24)|(Math.round(25*tint+110*shine)<<16)|(Math.round(213*tint+25*shine)<<8)|Math.round(255*tint);
     px[id]=scene.glass&&scene.glass.z[id]>p.depth+dz*75.057?panelTint(ink,scene.glass.opacity):ink
    }
   }
  }
  ctx.putImageData(im,0,0);
 }
 canvas.onwheel=e=>{e.preventDefault();zoom.value=Math.max(32,Math.min(450,zoom.value*Math.exp(-Math.sign(e.deltaY)*.13)));dirty=true;draw(f,t)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.shiftKey||e.button===2]};
 canvas.onpointermove=e=>{
  if(!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];drag[0]+=x;drag[1]+=y;
  if(drag[2]){camera.panX+=x;camera.panY+=y}else{camera.yaw+=x/145;camera.pitch=Math.min(1.55,Math.max(-1.55,camera.pitch+y/145))}
  if(!drag.req)drag.req=requestAnimationFrame(()=>{if(drag)drag.req=null;dirty=true;draw(f,t)})
 };
 canvas.onpointercancel=canvas.onpointerup=()=>drag=null;canvas.oncontextmenu=canvas.onauxclick=e=>e.preventDefault();
 canvas.ondblclick=()=>{reset();draw(f,t)};
 return {draw,set(k){if(k==='Net')net=!net;else if(k==='Section')cut=!cut;else{mode=k;reset()}dirty=true;draw(f,t);return {cut,net}}}
}
// Inches, seconds. Projected sphere contacts in the hopper, discrete service
// in the guided throat. Calibration parameters are adjustable hypotheses.
// Outboard cam follower, dimensions in inches. The return bands can lag the
// cam but may never pull the wall through it. On redeploy, limit the arm first.
const compressionModes=[
 {name:'No compression',short:'None',hint:'Floor only. The arm stays down and the wall stays open.'},
 {name:'Intake first',short:'Intake first',hint:'The arm presses from the start. The wall follows after 24° of lift for clearance.'},
 {name:'Hopper first',short:'Hopper first',hint:'The wall presses immediately with the arm down. This requires independent actuation and reopening before stow.'},
 {name:'Simultaneous',short:'Together',hint:'Alternate cam study. Both start together. The first 36° pull the wall in just 0.79 in to clear the nose.'},
 {name:'Intake only',short:'Arm only',hint:'The intake pushes immediately. Holding the wall open can strand fuel beyond the roller.'}
];
function compressionMode(q){return q.assist?(compressionModes[q.compression]?q.compression:1):0}
function usesArm(q){return [1,3,4].includes(compressionMode(q))}
function compressionOptions(q){
 return [1,2,3,4,0].map(k=>'<option value="'+k+'"'+(compressionMode(q)===k?' selected':'')+'>'+compressionModes[k].name+'</option>').join('')
}
const liftControlNames=['Steady push','Back off and retry','Timed pulse'];
function liftControlOptions(q){
 return [1,0,2].map(i=>'<option value="'+i+'"'+(i===q.control?' selected':'')+'>'+liftControlNames[i]+'</option>').join('')
}
function slideFace(m,angle){
 const i=Math.max(0,Math.min(53,Math.floor(angle/2))),p=k=>m.stroke[k].net_8.center[0]/25.4;
 return p(i)+(p(i+1)-p(i))*(angle/2-i)
}
const burstCache=new WeakMap();
function hopperRun(m,q,base,boostMax,cap,liftCap,record=true){
 let cache=burstCache.get(m);if(!cache)burstCache.set(m,cache=new Map());
 const mode=compressionMode(q);
 const key=JSON.stringify([mode,q.control,q.trip,q.drop,q.pickrpm,q.traction,q.wallSpeed,q.returnHome,q.floor,q.accel,q.sweep,q.drag,q.seed,q.assist,q.lift,q.slew,q.clear,base,boostMax,cap,liftCap,record]);
 if(cache.has(key))return cache.get(key);
 let seed=q.seed|0;
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const panel=m.parts.find(b=>b.id==='hopper_panel');
 const setback=panel?25.34-(panel.work_center[0]-panel.size[0]/2)/25.4:.09;
 const D=5.91,dt=1/120,fr=q.drag/100,grip=q.sweep/100;
 const balls=m.payload.centres_mm.map(([x,y,z],id)=>({id,x:x/25.4,y:y/25.4,z:z/25.4,vx:0,vy:0,vz:0,mu:.88+.24*random()}));
 // Let the pile push through the lower tunnel up to the first primer contact.
 const primer=m.parts.find(b=>b.id==='primer'),lip=m.parts.find(b=>b.id==='feed_lip');
 const primerX=primer.work_center[0]/25.4,primerZ=primer.work_center[2]/25.4;
 const nipR=primer.size[0]/50.8+D/2,lx=lip.work_center[0]/25.4,lz=lip.work_center[2]/25.4;
 // Effective lip clearance allows a provisional 0.32 in of local foam deflection.
 const lipR=lip.size[0]/50.8+D/2-.32,entryX=primerX+Math.sqrt(nipR**2-(10.9-primerZ)**2);
 const floorHeight=x=>11.8+.168*(Math.max(-1,Math.min(10,x))-4.6);
 const events=[],frames=[],locks=[0,0,0,0],armParts=['pickup','crash_beam','stripper_upper','stripper','kicker','apron'].map(id=>{
  const p=m.parts.find(b=>b.id===id),r=p.shape==='roller';
  return {roller:id==='pickup',dx:p.work_center[0]/25.4-12,dz:p.work_center[2]/25.4-9,
    rad:r?p.size[0]/50.8:0,w:r?0:p.size[0]/50.8,h:r?0:p.size[2]/50.8,tilt:-p.work_angles[1]*Math.PI/180}
 });
 // Rotate the actual roller centres and rectangular faces about the pickup pivot.
 function obstacles(a){
  const t=a*Math.PI/180,C=Math.cos(t),S=Math.sin(t);
  return armParts.map(o=>({roller:o.roller,x:12+C*o.dx-S*o.dz,z:9+S*o.dx+C*o.dz,C:Math.cos(t+o.tilt),S:Math.sin(t+o.tilt),r:o.rad+D/2,w:o.w,h:o.h}))
 }
 let front=25.34,angle=0,pressure=0,stall=0,relief=0,bridges=0,peak=0,credit=0,held=false,limited=false,last=0,gap=0,period=0,dragTime=0,peakLoad=0;
 const enabled=usesArm(q)&&q.lift>0,ratio=q.accel/q.floor;
 let stowTime=null,backoff=0,resistance=0,stuck=0;
 const goal=enabled?q.lift:0;
 const adaptive=enabled&&q.control===1,timed=enabled?q.control===2:mode===2;
 // Calibrate the effort threshold with measured pivot current and encoder
 // velocity. This virtual load estimate has no conversion to motor amps.
 let tripTicks=0,dropGoal=null,settle=0,rearm=0,recoverTo=0,velocity=0;
 const retries=[];
 const request=(a,b)=>Math.sign(b-a)*Math.min(q.slew,Math.abs(b-a)*32);
 const moveTo=(a,b,scale=1)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),Math.abs(request(a,b))*dt*scale);
 const atLimit=.7+grip*1.9; // accumulated contact displacement, inches per step, not force

 const target=a=>mode===2?13.34:mode===4?25.34:
  mode===3&&a<36?25.34-.79*a/36:slideFace(m,a);
 const belt=Math.PI*1.25*q.floor/60*.62;
 const rollerSpeed=2*Math.PI*q.pickrpm/60*q.traction/100;
 const ticks=12/dt;
 const sample=()=>balls.map(b=>[b.x,b.y,b.z,b.id,+!!b.contact]);
 let pos=sample();
 for(let k=0;k<Math.max(1,ticks)&&balls.length;k++){
  const t=(k+1)*dt,roll=random(),slip=random(),prev=angle;
  // Command the full stroke from the first step. Load and obstruction
  // can slow the drive, pause it, or trigger a short unload and retry.
  const old=front;
  const wanted=goal>angle+1e-6||target(angle)<front-1e-6;
  const loadRatio=resistance/atLimit;
  const effort=Math.max(0,1-loadRatio)/(1+pressure*.65);
  const liftLoad=Math.min(1,1-effort);
  const slow=velocity>=0&&velocity<.65*request(angle,goal);
  const pushingHard=angle<goal-.2&&liftLoad>=q.trip/100&&slow;
  if(adaptive&&dropGoal==null&&t>=rearm){
   tripTicks=pushingHard?tripTicks+1:0;
   if(tripTicks>=7&&angle>.25){
    recoverTo=angle;dropGoal=Math.max(0,angle-q.drop);settle=0;tripTicks=0;
    retries.push({time:k*dt,angle,low:dropGoal,load:liftLoad})
   }
  }
  if(timed&&(enabled||q.clear)&&((t-last>.4&&t>=relief&&t>=backoff+.24)||(stuck>.12&&t>=backoff+.24))){
   backoff=t+.115;stuck=0
  }
  const peeling=timed&&(enabled||q.clear)&&(t<backoff||t<stall),blocked=!adaptive&&(t<stall||t<relief);
  const dropping=dropGoal!=null,holding=dropping&&settle>0;
  const commanded=dropping?dropGoal:goal;
  const retrying=adaptive&&!dropping&&angle<recoverTo;
  if(dropping){
   angle=moveTo(angle,dropGoal);
   if(angle-dropGoal<.12)angle=dropGoal;
  }else if(peeling&&enabled)angle=Math.max(0,angle-dt*65);
  else if(!blocked&&enabled){
   angle=adaptive?moveTo(angle,goal,effort):Math.min(goal,angle+dt*q.slew*effort);
   if(adaptive&&goal-angle<.08&&effort>0)angle=goal
  }
  if(wanted&&effort<.08&&!peeling&&!dropping){held=true;stuck+=dt}else stuck=0;
  // Bound the slide speed and let a pile resist the elastic return.
  const desired=target(angle),limit=old+22*dt;
  if(desired>limit){
   let a=angle,b=prev;
   for(let i=0;i<12;i++){const mid=(a+b)/2;if(target(mid)>limit)a=mid;else b=mid}
   angle=b
  }
  // Let the follower catch up if the nose is running away from the panel.
  const takeup=peeling&&mode===2?Math.min(25.34,old+dt*12):old-dt*q.wallSpeed*(blocked||peeling||dropping?0:effort);
  if(angle>prev&&takeup>desired+1.25){
   let a=prev,b=angle;
   for(let i=0;i<10;i++){const mid=(a+b)/2;if(takeup>target(mid)+1.25)b=mid;else a=mid}
   angle=a;held=true
  }
  front=Math.max(target(angle),takeup);
  if(angle<prev)front=Math.max(front,old,adaptive?0:Math.min(limit,target(Math.max(0,angle-3))));
  if(dropping&&Math.abs(angle-dropGoal)<1e-6&&++settle>=6){
   dropGoal=null;rearm=t+.09;
  }
  velocity=(angle-prev)/dt;
  const pushing=angle>prev,obs=obstacles(angle),bridged=t<stall;
  const following=front<old-1e-6,opening=front>old+1e-6;
  let load=0,pinch=0,pressing=0,contacts=0,throat=0,ready=0,roof=21.85;
  for(const b of balls){
   b.ox=b.x;b.oy=b.y;b.oz=b.z;
   const h=floorHeight(b.x);
   const contact=b.z<h+.43,active=b.x<13.25;
   if(contact){
    let v=active?belt*(b.x<5.1?ratio:1)*b.mu:13*(1-.65*fr);
    if(bridged&&b.x<11&&b.x>=5.1)v=q.clear? -6:0;
    b.vx+=(-v-b.vx)*(active?.39:.11);
    b.vy*=.85;
   }
   b.contact=false;b.driven=false;
   b.vz-=386.09*dt;b.x+=dt*b.vx;b.y+=dt*b.vy;b.z+=dt*b.vz
  }
  // The moving boundaries displace the first layer, then sphere contacts
  // transfer that displacement across the pile to the powered floor.
  for(let pass=0;pass<5;pass++){
   for(let i=0;i<balls.length;i++){
    const a=balls[i];
    for(let j=i+1;j<balls.length;j++){
     const b=balls[j],x=b.x-a.x;if(Math.abs(x)>D)continue;
     const y=b.y-a.y,z=b.z-a.z,l=x*x+y*y+z*z;
     if(l>=D*D||l<1e-10)continue;
     const distance=Math.sqrt(l);
     if(pass===4)pinch=Math.max(pinch,D-distance);
     const f=(D/distance-1)*.435;
     a.x-=x*f;a.y-=y*f;a.z-=z*f;b.x+=x*f;b.y+=y*f;b.z+=z*f
    }
   }
   for(const b of balls){
    if(b.x>7)for(const o of obs){
     let x=b.x-o.x,z=b.z-o.z;
     if(o.w){
      const u=Math.max(-o.w,Math.min(o.w,x*o.C+z*o.S)),v=Math.max(-o.h,Math.min(o.h,z*o.C-x*o.S));
      x-=u*o.C-v*o.S;z-=u*o.S+v*o.C
     }
     const r2=x*x+z*z;
     if(r2>=o.r*o.r||r2<1e-10)continue;
     const d=Math.sqrt(r2),over=o.r-d,nx=x/d,nz=z/d;
     // Relative inward travel of a rotating surface at the contact point.
     const omega=(angle-prev)*Math.PI/180;
     const advance=Math.max(0,omega*((b.x-12)*nz-(b.z-9)*nx));
     if(!pass&&over>.001)load+=over;
     if(over>.001&&advance>0){
      b.contact=true;
      // Only the inward component supplies additional horizontal motion.
      pressing+=Math.max(0,-nx)*Math.min(over,advance)
     }
     // The powered pickup surface carries a ball over the top toward -X.
     // Coulomb-like slip cap tied to the contact correction, no remote pull.
     if(o.roller&&!b.driven&&nz>0){
      const slip=rollerSpeed-(-nz*b.vx+nx*b.vz);
      const rollStep=Math.max(0,Math.min(slip*dt,.9*over));
      b.x-=nz*rollStep;b.z+=nx*rollStep;b.driven=true
     }
     b.x+=over*nx;b.z+=over*nz
    }
    const hem=front-D/2-setback;
    if(b.x>hem){
     if(!pass)load+=b.x-hem;
     if(following){pressing+=Math.min(b.x-hem,old-front);b.contact=true}
    }
    // The divider blocks the upper layers. Low balls roll under its
    // rounded lip and onto the rear bank before they can touch the primer.
    if(b.x<lx+lipR){
     const dz=b.z-lz,dx=b.x-lx;
     if(dz>=0)b.x=lx+lipR;
     else if(dx>0&&dx*dx+dz*dz<lipR*lipR){
      const r=lipR/Math.hypot(dx,dz);
      b.x=lx+dx*r;b.z=lz+dz*r
     }else if(dx<=0)b.z=Math.min(b.z,lz-lipR)
    }
    b.x=Math.min(hem,Math.max(entryX,b.x));b.y=Math.max(-10.92,Math.min(10.92,b.y));
    b.z=Math.min(26.86,Math.max(b.z,floorHeight(b.x)));
   }
  }
  let candidate,slot,best=1e6;
  for(const b of balls){
   if(b.contact)contacts++;
   b.vx=Math.max(-belt*1.4,Math.min(32,(b.x-b.ox)/dt*.86));
   b.vy=Math.max(-30,Math.min(30,(b.y-b.oy)/dt*.83));
   b.vz=Math.max(-95,Math.min(35,(b.z-b.oz)/dt*.91));
   roof=Math.max(roof,b.z+2.97);
   if(b.x<8&&b.z<16.5)throat++;
   if(Math.hypot(b.x-primerX,b.z-primerZ)>nipR+.04)continue;
   ready++;
   for(let j=0;j<4;j++){
    const dy=Math.abs(b.y-(j-1.5)*6.03);
    const cost=dy+1.3*(b.x-entryX)+b.z;
    if(dy<3.45&&t>=locks[j]-1e-9&&cost<best){candidate=b;slot=j;best=cost}
   }
  }
  const density=Math.min(1,throat/8);
  resistance+=(load+Math.max(0,pinch-.32)*3.8-resistance)*.28;
  const squeeze=Math.min(1.45,pressing*1.8+resistance*.24);
  pressure+=(squeeze-pressure)*(squeeze>pressure?.3:.085);
  peakLoad=Math.max(pressure,peakLoad);
  // Seeded arch hazard rises under impact and with a crowded single-layer opening.
  // Relax the lift and unload the first bank while the rear continues to spin.
  const risk=fr*density*(.20+pressure*2.6+Math.max(0,1-ratio)*3);
  if(t>=relief&&ready>=1&&throat>=5&&roll<dt*risk){
   stall=t+(.085+.18*fr+.12*slip)*(q.clear?.72:1.5);
   relief=stall+.11;bridges++
  }
  const jam=t<stall;if(jam)dragTime+=dt;
  const c=pushing||angle<prev||adaptive&&angle<goal&&!holding?liftCap:cap;
  const supply=Math.min(boostMax,base);
  const service=Math.min(c,supply);
  if(supply>c)limited=true;
  // One admission credit at most. No banked service after a blockage.
  credit=jam?0:Math.min(1+service*dt,credit+service*dt);
  if(!jam&&candidate&&credit>=1&&service>0&&t-last>=1/c-1e-9){
   credit=Math.min(credit-1,service*dt);locks[slot]=t+4/Math.max(.01,Math.min(c,boostMax));
   events.push({time:t,id:candidate.id,col:slot,from:[candidate.x,candidate.y,candidate.z]});
   gap=Math.max(gap,t-last);last=t;
   balls.splice(balls.indexOf(candidate),1)
  }
  period=ticks?t:0;
  if(record){
   const e={angle,commanded,velocity,liftLoad,attempt:retries.length,dropping,holding,retrying,pushing,jam,ready,throat,pressure,contacts,pressing,resistance,effort:wanted?effort:0,
    phase:holding?'Settling fuel':dropping?'Backing off':retrying?'Retrying lift':jam?'Bridge':adaptive&&angle===goal&&goal===108&&front<=13.340001?'Stowed':peeling?'Relieving':blocked?'Waiting for throat':wanted&&effort<.08?'Load hold':contacts?'Pushing fuel':wanted?'Advancing':mode?'Holding':'Floor only',cap:jam?0:service,front,following,opening,free:1-Math.min(1,(roof-21.85)/8.01),pos};
   frames.push(e);pos=sample();
  }
 }
 // Empty return is an optional motion study. Never include it in feed BPS.
 if(record&&!balls.length&&frames.length){
  const final=frames.at(-1);
  for(let i=1;i<=120*12;i++){
   const old=front,prev=angle;
   let phase='Settling';
   if(q.returnHome){
    // Before raising the arm, rejoin the clearance-checked cam path.
    const safe=slideFace(m,angle);
    if(front<safe-1e-7){
     front=Math.min(safe,front+22*dt);phase='Reopen for clearance'
    }else{
     angle=Math.min(108,angle+dt*q.slew);
     front=Math.max(slideFace(m,angle),front-dt*q.wallSpeed);
     phase=angle<108?'Fold to stow':'Close hopper';
     if(angle===108&&front<=13.340001){
      phase='Stowed';stowTime??=period+i*dt
     }
    }
   }else{
    if(adaptive&&angle<goal){
     angle=moveTo(angle,goal);
     if(goal-angle<.08)angle=goal;
     phase='Finishing lift'
    }
    front=Math.max(target(angle),front-q.wallSpeed*dt);
    if(angle===108&&front<=13.340001)phase='Stowed'
   }
   const free=Math.min(1,final.free+i*dt*2.5);
   frames.push({...final,angle,front,phase,commanded:q.returnHome?108:goal,velocity:(angle-prev)/dt,liftLoad:0,dropping:false,holding:false,retrying:false,contacts:0,pressing:0,effort:0,resistance:0,throat:0,following:front<old,opening:front>old,pushing:angle>prev,ready:0,jam:false,cap:0,pressure:0,free,pos:[]});
   if(free===1&&(q.returnHome?stowTime!==null:(!adaptive||angle===goal)&&Math.abs(front-target(angle))<1e-6))break
  }
 }
 const when=events.map(e=>e.time),rate=period?events.length/period:0;
 const at=t=>frames[Math.max(0,Math.min(frames.length-1,Math.floor(t/dt)))]||{rate:0,angle:0,pressure:0,free:0};
 const atStop=adaptive?frames.findIndex(a=>a.angle===goal):-1;
 const reached=atStop<0?null:(atStop+1)*dt;
 const result={at,frames,retries,reached,entryX,stowTime,period,when,events,rate,peak,held,limited,bridges,gap,dragTime,peakLoad,dt};
 if(cache.size>=24)cache.delete(cache.keys().next().value);
 cache.set(key,result);return result
}
function crowdState(f,t){
 const a=f.schedule.at(t),count=f.shots.filter(s=>s.at-f.travel<=t+1e-8).length;
 const angle=f.q.burst?a.angle:0;
 return {step:Math.round(angle/2),angle,front:a.front??25.34,free:Math.max(0,a.free),remaining:f.N-count,live:f.shots.filter(s=>s.at<=t&&s.at>t-.25).length*4}
}
function crowdPose(m,step,free,id,front,b,angle){
 const p=m.stroke[step][id];
 if(!p||front==null)return p;
 b??=m.parts.find(v=>v.id===id);
 if(b?.motion==='arm'&&angle!=null){
  const a=angle*Math.PI/180,dx=b.work_center[0]-304.8,dz=b.work_center[2]-228.6;
  return {center:[304.8+dx*Math.cos(a)-dz*Math.sin(a),b.work_center[1],228.6+dx*Math.sin(a)+dz*Math.cos(a)],angles:[0,b.work_angles[1]-angle,0]}
 }
 if(b?.slide==null)return p;
 const center=p.center.slice();
 center[0]+=b.slide*(front*25.4-m.stroke[step].net_8.center[0]);
 if(b.motion==='net')center[2]+=(1-free)*(m.poses[5].moves[id].center[2]-m.stroke[0][id].center[2]);
 return {...p,center}
}
function storeFuel(m,f,t,state){
 const h=f.schedule,s=h.at(t),next=h.at(t+h.dt),u=t/h.dt%1,stored=[];
 if(!state.remaining)return stored;
 const gone=new Set(h.events.filter(e=>e.time<=t+1e-8).map(e=>e.id)),targets=new Map(next.pos.map(p=>[p[3],p]));
 for(const a of s.pos){
  if(gone.has(a[3]))continue;
  const b=targets.get(a[3])||a;
  stored.push({contact:!!b[4],x:a[0]+u*(b[0]-a[0]),y:a[1]+u*(b[1]-a[1]),z:a[2]+u*(b[2]-a[2]),shrink:0,tilt:0})
 }
 return stored
}
function feedTrace(canvas,f,t){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const c=canvas.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,2);
 canvas.width=w*dpr;canvas.height=h*dpr;c.scale(dpr,dpr);
 const end=f.end,top=Math.max(5,f.schedule.peak,f.burstRate)*1.1;
 const X=v=>10+(w-20)*v/end,Y=r=>h-7-(h-11)*r/top;
 const base=f.q.burst?f.burstRate:f.rate;
 c.fillStyle='#f8c9c4';
 f.schedule.frames.forEach((a,i)=>{if(a.jam)c.fillRect(X(i*f.schedule.dt),0,(w-20)*f.schedule.dt/end+.5,h-5)});
 for(const r of f.schedule.retries||[]){
  const x=X(r.time);c.fillStyle='#9d4f09';c.beginPath();
  c.moveTo(x-4,0);c.lineTo(x+4,0);c.lineTo(x,6);c.fill()
 }
 c.setLineDash([4,4]);c.strokeStyle='#89a0a9';c.beginPath();c.moveTo(X(0),Y(base));c.lineTo(X(end),Y(base));c.stroke();c.setLineDash([]);
 for(const s of f.shots){c.fillStyle='#308985';c.fillRect(X(s.at),h-5,1.4,4)}
 for(const isArm of (f.q.burst?[1,2,0]:[0])){
  c.strokeStyle=isArm===2?'#6954c4':isArm?'#c47115':'#04766c';c.lineWidth=1.7;c.beginPath();
  for(let i=0;i<=240;i++){
   const u=i*end/240;
   c.lineTo(X(u),isArm?h-7-(h-11)*(isArm===2?(25.34-f.schedule.at(u).front)/12:f.schedule.at(u).angle/108):Y(f.shots.filter(s=>s.at<=u&&s.at>u-.25).length*4))
  }
  c.stroke()
 }
 c.fillStyle='#163a48';c.fillRect(X(t)-1,1,2,h-3)
}
function saveFlowTrace(f){
 const lines=['time_s,fold_deg,wall_x_in,wall_retraction_in,contact_index,ready,bridge,service_cap_bps,unassisted_bps,fired_250ms_bps,in_hopper,admitted,launched,geometric_entries,seed,front_rpm,rear_rpm,primer_rpm,contacted_fuel,inward_displacement_in,load_index,compression,phase,arm_control,arm_target_deg,arm_deg_per_s,load_proxy_pct,retry_count,backing_off'];
 for(let i=0;i<=Math.ceil(f.end*120);i++){
  const t=i/120,st=crowdState(f,t),a=f.schedule.at(t),live=f.q.burst&&t<f.period;
  lines.push([t,st.angle,st.front,25.34-st.front,live?a.pressure:0,live?a.ready:0,+(live&&a.jam),live?a.cap:t<f.period?f.rate:0,f.q.burst?f.burstRate:f.rate,st.live,f.q.burst?st.remaining:0,f.N-st.remaining,f.shots.filter(s=>s.at<=t).length,f.shots.filter(s=>s.hit&&s.at+s.land<=t).length,f.q.seed,f.q.floor,f.q.accel,f.q.prime,live?a.contacts:0,live?a.pressing:0,live?a.resistance:0].map(x=>+x.toFixed(5)).concat(f.q.burst?compressionModes[compressionMode(f.q)].name:'Continuous',live?(a.phase||'Feeding'):st.remaining&&f.q.burst?'Incomplete':a.phase||'Complete',f.q.burst&&usesArm(f.q)?liftControlNames[f.q.control]:'Off',a.commanded?.toFixed(3)??'',a.velocity?.toFixed(3)??'',live&&usesArm(f.q)?(100*a.liftLoad).toFixed(2):'',a.attempt??0,+(live&&a.dropping)).join(','))
 }
 downloadBlob(lines.join('\r\n'),'BEAN-flow-trace.csv','text/csv')
}
async function compareFeed(m,f,button,out){
 const median=a=>a.sort((x,y)=>x-y)[4];
 const rows=[1,2,3,4,0].map(k=>[compressionModes[k].short,{compression:k,assist:+!!k}]);
 if(usesArm(f.q))for(const control of [1,0,2])if(f.q.control!==control)rows.push([['Steady','Retry','Timed'][control],{control}]);
 rows.push(['Old speeds',{floor:1450,accel:1450,prime:850}]);
 const sets=rows.map(()=>[]);
 button.disabled=true;
 for(let i=0;i<9;i++){
  if(!button.isConnected)return;
  button.textContent='Comparing '+(i+1)+' / 9';
  await new Promise(r=>setTimeout(r,10));
  for(let k=0;k<rows.length;k++){
   const run=flowPlan(m,{...f.q,...rows[k][1],seed:1+(f.q.seed-1+i)%9999});
   sets[k].push([run.rate,run.schedule.gap,run.shots.length,run.shots.filter(s=>s.hit&&s.at+s.land<=3).length,run.schedule.stowTime])
  }
 }
 if(!button.isConnected)return;
 const selected=rows.findIndex(([,v])=>v.compression===compressionMode(f.q));
 const wins=sets[selected].filter((r,i)=>r[0]>sets[4][i][0]).length;
 const body=rows.map(([name],i)=>{
  const rowsForMode=sets[i],value=k=>median(rowsForMode.map(r=>r[k]));
  const end=f.q.returnHome?(rowsForMode.some(r=>r[4]==null)?'—':value(4).toFixed(2)+' s'):value(3);
  return '<tr'+(i===selected?' class="chosen"':'')+'><td>'+name+'</td><td>'+value(0).toFixed(1)+'</td><td>'+value(1).toFixed(2)+' s</td><td>'+end+'</td></tr>'
 }).join('');
 out.innerHTML='<table><thead><tr><th>Median</th><th>BPS</th><th>Gap</th><th>'+(f.q.returnHome?'Stowed':'In 3 s')+'</th></tr></thead><tbody>'+body+'</tbody></table><small>'+(selected===4?'':rows[selected][0]+' beat no compression on '+wins+'/9 loads. ')+(f.q.returnHome?'Stowed is time from burst start. A dash means an incomplete run.':'In 3 s counts estimated entries.')+' Gap is the longest feed pause. Old speeds use the selected mode at 1450 / 1450 / 850 rpm. '+sets.flat().filter(a=>a[2]<f.N).length+' of 54 runs incomplete.</small>';
 button.disabled=false;button.textContent='Compare 9 matched loads'
}
