// Concept Studio. Store deltas for the reference assembly. All sketch coordinates are in inches.
const Studio=(()=>{
const ref=DB.designExample.master, key='bean.studio.1',copy=x=>JSON.parse(JSON.stringify(x)),uid=()=>reviewId(),inch=25.4,mm=a=>a.map(x=>x*inch),inv=a=>a.map(x=>+(x/inch).toFixed(4)),rnd=x=>+x.toFixed(2);
const roles={intake:'Intake',transfer:'Transfer',score:'Scoring',structure:'Structure',endgame:'Endgame'},colors={intake:'#009d92',transfer:'#528cab',score:'#efac3c',structure:'#365568',endgame:'#9e70aa',frame:'#344957',bumper:'#c9394c',drive:'#263946'};
const defaults={...inletDefaults,burst:1,auto:true,hood:0,gap:72,mass:215,coupling:90,fill:51,floor:2050,prime:1100,other:100,rpm:1637};
function part(name,role,shape,size,end,b=0,start=end,a=b){return {name,role,shape,size,end,start:[...start],a,b}}
function base(frame){
 const [l,w,h]=frame,A=[],add=(...args)=>A.push(part(...args));
 for(const d of [-1,1]){
  const s=d<0?'Right':'Left',x=d*(l/2-3),y=d*(w/2-3);
  add(s+' rail','frame','box',[l,1,2],[0,d*(w-1)/2,h-1]);
  if(w>2)add('Cross rail','frame','box',[1,w-2,2],[d*(l-1)/2,0,h-1]);
  add(s+' bumper','bumper','box',[l+6.75,3.375,5.5],[0,d*(w/2+1.6875),3.8]);
  add('End bumper','bumper','box',[3.375,w,5.5],[d*(l/2+1.6875),0,3.8]);
  for(const f of [-1,1]){
   add('Module','drive','box',[4.4,4.3,1],[f*x,y,h-.5]);add('Wheel','drive','roller',[4,1.8,4],[f*x,y,2]);
   add('Drive motor','drive','post',[2.3,2.3,2.6],[f*x,y,h+1.3]);
  }
 }
 return A;
}
// Endpoints remain editable. Swinging subassemblies share an XZ pivot and travel angle.
function swing(pt,hinge,t){
 const [x,z,degrees]=hinge,a=t*degrees*Math.PI/180,u=pt[0]-x,v=pt[2]-z;
 return [x+u*Math.cos(a)+v*Math.sin(a),pt[1],z+v*Math.cos(a)-u*Math.sin(a)]
}
function preset(k){
 const c={id:uid(),name:['Dumper F','Fixed drum','Lane bank','Pivot arm','Inclined lift','New sketch'][k],frame:[27,28,4],motors:[20,18,19,14,14,8][k],dof:[7,5,6,4,4,0][k],risk:['Compare loaded bursts with the arm down and lifting. Verify primer recovery, net return and the last 12 fuel.','Verify the fixed release angle covers the required zone.','Check for lane starvation with an uneven load.','Check rear swing and arm inertia under acceleration.','Check deflection and pickup reach with the lift down.','Add the first mechanism.'][k],reason:['Two electric roller banks, a compliant primer and a folding pickup with a guided sliding hopper.','Single release angle removes an aiming axis.','Independent channels control release timing.','One pivot carries the gripper between heights.','A shared wrist handles pickup and placement.','Blank chassis'][k],parts:[],path:[],note:''};
 if(!k)return {...c,detail:true,revision:"F",q:{...defaults},delta:{},omit:[],path:ref.paths[0].points.map(inv)};
 const add=(...p)=>c.parts.push(part(...p)),pair=(n,r,w,h,l,x,z,a=0)=>{for(const d of [-1,1])add(n,r,'box',[l,.32,h],[x,d*w,z],a)};
 if(k===1||k===2){
  const hinge=[11.65,8.55,100];
  for(const d of [-1,1]){
   const hub=[11.65,d*12.5,14.05];
   add('Pickup arm','intake','box',[11,.42,1.2],swing(hub,hinge,1),10,hub,-90);c.parts.at(-1).hinge=hinge;
   add('Pivot support','intake','box',[1.9,.42,5.4],[11.65,d*11.95,6.7]);
  }
  for(const [n,h,shape,size] of [['Pickup roller',11,'roller',[2,24.4,2]],['Impact beam',8.7,'box',[2,24.5,1]]]){
   const p=[11.65,0,8.55+h];add(n,'intake',shape,size,swing(p,hinge,1),10,p,-90);c.parts.at(-1).hinge=hinge;
  }
  add('Pivot','intake','roller',[1.2,25.6,1.2],[11.65,0,8.55]);
  pair('Hopper cheek','transfer',12.5,9.8,12,4.9,14.2);
  for(let j=0;j<8;j++)add('Floor '+(j+1),'transfer','roller',[1.25,24,1.25],[10-j*1.5,0,8.6-j*.18]);
  add('Primer','transfer','roller',[2.25,24,2.25],[-5.8,0,8.7]);
  pair('Support','structure',12.42,13,1.5,-7,10.6);
  if(k===1){
   add('Drum','score','roller',[4,24,4],[-8,0,14]);pair('Hood plate','score',12.4,1.5,9,-4.5,16,-28);
   for(const [x,z] of [[-.4,16.35],[-1.1,18]])add('Hood roller','score','roller',[1.5,24,1.5],[x,0,z]);
  }else{
   for(let j=-1;j<=1;j++){
    add('Lane wheel','score','roller',[5,5,5],[-8.6,j*8,14.25]);add('Backer','score','roller',[2,5,2],[-.2,j*8,16.8]);
    add('Kicker','score','roller',[1.5,5,1.5],[-.1,j*8,14.5]);
   }
   for(const y of [-12,-4,4,12])add('Lane divider','score','box',[10,.2,10],[-4.7,y,14]);
  }
  c.path=[[26,0,3],[19,0,7],[12,0,12],[1,0,11],[-3,0,11],[-3.6,0,15],[-8,0,23]]
 }
 if(k===3||k===4){
  const hinge=[-1.2,20,-92],end=[13.546,0,30.324],stow=swing(end,hinge,-1);
  for(const d of [-1,1]){
   add('Diagonal brace','structure','box',[18.65,.65,1.25],[-6,d*9.6,12],-59);
   add('Upright','structure','box',[1.5,1,16],[-1.2,d*9.6,12]);
   if(k===3){
    const tip=[(end[0]-1.2)/2,d*8,end[2]/2+10];
    add('Arm beam','score','box',[18,1.25,1.4],tip,-35,swing(tip,hinge,-1),57);c.parts.at(-1).hinge=hinge;
   }else for(let i=0;i<3;i++)add('Stage '+(i+1),'score','box',[20,1.1,1.2],[-2+i*6,d*(8-i*1.2),14+i*8],-53,[-2,d*(8-i*1.2),14],-53);
  }
  if(k===3)add('Arm axle','score','roller',[1.5,20,1.5],[-1.2,0,20]);
  else for(const [a,z] of [[-8,6],[2.5,20]])add('Lift tie','structure','roller',[1.5,20,1.5],[a,0,z]);
  const [x,,z]=k===3?end:[16,0,38],[sx,,sz]=k===3?stow:[4,0,6];
  const hand=(name,shape,size,u,y,v)=>{
   add(name,'intake',shape,size,[x+u,y,z+v],0,[sx+u,y,sz+v]);
   if(k===3)c.parts.at(-1).hinge=[hinge[0]+u,hinge[1]+v,hinge[2]]
  };
  hand('Wrist shaft','roller',[1.3,k===3?17.5:12.5,1.3],0,0,0);
  for(const d of [-1,1])hand('Hand plate','box',[6,.4,6],2,d*5,0);
  for(const d of [-1,1])hand('Grip roller','roller',[1.6,9.6,1.6],4,0,2*d);
  c.path=[[18,0,3],[sx+4,0,sz],[x+4,0,z]]
 }
 return c;
}
const reference=c=>c.revision==='E'?DB.designExample.archiveE:ref;
const currentIndex=v=>v.list.findIndex(c=>c.name==='Dumper F'&&isRef(c));
const starter=k=>({...preset(k),id:'starter-v1-'+k});
const blank=()=>({format:key,referenceRevision:"F",list:[0,1,2,3,4].map(starter),i:0,j:1});
const previews=new Set();
// A preview shares the studio renderer and gestures, but never the selection,
// motion clock, camera or board editor. The caller owns the canvas.
function preview(canvas,opts={}){
 const c=opts.concept||cur(),m=source(c),model={...m,poses:[],hood_sweep:null,payload:null},controls=Object.create(null);
 const view={yaw:opts.yaw??-.65,pitch:opts.pitch??.36,zoom:opts.zoom??100,panX:0,panY:0,hood:0,stroke:null,deployed:true};
 let pct=opts.pose??100,frame=0,closed=false,resize;
 const control=k=>controls[k]??={value:'',checked:false};
 control('#show-net').checked=opts.net??true;
 const viewer=mountCAD(model,{find:k=>k==='#cad-view'?canvas:control(k),view:()=>view,visible:()=>true,highlight:()=>false,extent:()=>{},path:()=>opts.path?c.path.map(mm):[]});
 function draw(){
  frame=0;if(closed)return;
  model.parts=placed(c,m,pct/100);
  control('#cad-zoom').value=view.zoom;
  viewer.paint()
 }
 function refresh(){if(!closed&&!frame)frame=requestAnimationFrame(draw)}
 function fit(){Object.assign(view,{panX:0,panY:0,zoom:opts.zoom??100,yaw:opts.yaw??-.65,pitch:opts.pitch??.36});refresh()}
 const unbind=orbit(canvas,view,refresh,fit);
 if(typeof ResizeObserver!=='undefined'){resize=new ResizeObserver(refresh);resize.observe(canvas)}
 function release(){
  closed=true;resize?.disconnect();unbind();previews.delete(release);
  if(frame)cancelAnimationFrame(frame);frame=0
 }
 previews.add(release);refresh();
 return {pose(p){if(Number.isFinite(+p)){pct=Math.max(0,Math.min(100,+p));refresh()}},fit,refresh,dispose:release}
}
function interactiveParts(bodies,moving){
 if(!moving)return bodies;
 return bodies.map(b=>b.tri&&b.tri[1].length>100&&b.id!=='Double_sided_5M'&&/^(flex_|primer$|[RL][01]?\d+T$)/.test(b.id)&&Math.abs(b.size[0]-b.size[2])<1&&Math.hypot(...b.profile[0][0])<b.size[0]*1.2?{...b,tri:null,shape:'roller'}:b)
}
// Drag thresholds, zoom-at-pointer, pan and keyboard bindings are shared
// between the linked editor cameras and the independent overview.
function orbit(canvas,cam,invalidate,fit,tap){
 let drag;
 const bind=(type,handler)=>canvas.addEventListener(type,handler,{passive:false});
 function zoom(factor,x=0,y=0){
  const z=cam.zoom;cam.zoom=Math.max(20,Math.min(700,z*factor));
  const f=cam.zoom/z;cam.panX=cam.panX*f+x*(1-f);cam.panY=cam.panY*f+y*(1-f);invalidate()
 }
 function rotate(dx,dy){
  cam.yaw+=dx;cam.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,cam.pitch+dy))
 }
 function release(){
  if(!drag)return;
  drag=null;invalidate()
 }
 const handlers={
  wheel:e=>{
   e.preventDefault();const r=canvas.getBoundingClientRect();
   const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.height:1);
   zoom(Math.exp(-Math.sign(d)*Math.min(.28,Math.abs(d)*(e.ctrlKey?.007:.00155))),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
  },
  contextmenu:e=>e.preventDefault(),auxclick:e=>e.preventDefault(),
  pointerdown:e=>{
   if(drag)return;
   e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:e.shiftKey||e.ctrlKey||e.button!==0,button:e.button}
  },
  pointermove:e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(x,y)<3)return;
   drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;
   if(drag.pan){cam.panX+=x;cam.panY+=y}else rotate(x/180,y/180);
   invalidate()
  },
  pointerup:e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const click=!drag.moved&&drag.button===0;release();
   if(click)tap?.(e)
  },
  pointercancel:release,lostpointercapture:release,dblclick:fit,
  keydown:e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   const a={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(a){
    if(e.shiftKey){cam.panX+=15*a[0];cam.panY+=15*a[1]}else rotate(a[0]*Math.PI/24,a[1]*Math.PI/24);
    invalidate()
   }else if(e.key==='+'||e.key==='=')zoom(1.15);
   else if(e.key==='-')zoom(1/1.15);
   else if(e.key==='0')fit();
   else return;
   e.preventDefault()
  }
 };
 for(const [k,v] of Object.entries(handlers))bind(k,v);
 return ()=>{for(const [k,v] of Object.entries(handlers))canvas.removeEventListener(k,v)}
}
let board=blank(),back=[],forward=[],storage=true,mode='design',selected='',focus='',cut=false,net=true,traces=false,units='in',pose=100,load=false,activeTab='edit',camera={yaw:-.65,pitch:.36,panX:0,panY:0,zoom:100},views=[],observer,frameId=0,clock=0,playing=false,last,scanned=[],pick2=null;
const cur=()=>board.list[board.i],peer=()=>board.list[board.j],isRef=c=>c.detail&&c.revision!=="E"&&!c.parts.length&&!c.omit.length&&!Object.keys(c.delta).length;
const bounds={control:[0,2],trip:[40,95],drop:[1,12],compression:[0,4],returnHome:[0,1],wallSpeed:[4,22],drag:[0,100],seed:[1,9999],clear:[0,1],accel:[400,2250],lift:[0,108],slew:[20,160],sweep:[0,100],liftA:[0,80],assist:[0,1],nip:[0,125],pickrpm:[300,4000],coverage:[10,100],traction:[20,100],burst:[0,1],hood:[0,10],gap:[30,114],mass:[203,227],coupling:[65,100],fill:[20,85],floor:[400,2250],prime:[300,1100],other:[35,190],rpm:[900,3821]};
function validate(c){
 if(!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>400||!Array.isArray(c.parts)||c.parts.length>100||!Array.isArray(c.path)||c.path.length>24||![c.dof,c.motors].every(x=>Number.isInteger(x)&&x>=0&&x<=60))throw Error('Invalid concept');
 const vec=(x,min=-200,max=200)=>Array.isArray(x)&&x.length===3&&x.every(v=>Number.isFinite(v)&&v>=min&&v<=max);
 if(!['risk','reason','note','origin','ticket','option'].every(k=>c[k]===undefined||typeof c[k]==='string'))throw Error('Invalid concept labels');
 if(!vec(c.frame,1,60)||!c.path.every(x=>vec(x))||c.path.length===1)throw Error('Use a 1–60 inch frame and either zero or 2–24 path points.');
 if(retired(c))throw Error('This sample is no longer available.');
 if(c.checkLimits!=null&&(!Array.isArray(c.checkLimits)||c.checkLimits.length!==2||c.checkLimits.some(n=>n!==null&&(!Number.isFinite(n)||n<0||n>500))))throw Error('Set limits between 0 and 500 in or leave them blank.');
 if(c.detail!==undefined&&typeof c.detail!=='boolean')throw Error('Invalid model type');
 if(!c.detail&&c.revision!=null)throw Error('Only a reference assembly can have a drawing revision.');
 if(c.reviewItems!=null&&(!Array.isArray(c.reviewItems)||!c.reviewItems.every(item=>item&&typeof item==='object'&&!Array.isArray(item)&&Object.values(item).every(v=>v==null||typeof v!=='object'))))throw Error('Check the design review items.');
 if(c.pins!=null&&(!Array.isArray(c.pins)||!c.pins.every(id=>typeof id==='string')))throw Error('Check the pinned references.');
 if(c.detail){
  if(!['F','E'].includes(c.revision))throw Error('Unknown reference revision');
  const sampleParts=reference(c).parts;
  if(c.frame.join(',')!=='27,28,4'||!Array.isArray(c.omit)||c.omit.some(k=>typeof k!=='string')||typeof c.q?.auto!=='boolean'||!c.delta||typeof c.delta!=='object'||Array.isArray(c.delta))throw Error('Invalid reference model');
  if(c.revision==='F'&&c.q&&c.q.drained==null&&c.q.delay!=null){
   if(c.q.lift===78&&c.q.delay===120&&c.q.slew===85)Object.assign(c.q,{lift:80,delay:0,slew:105});
   // Map old attachment selections onto the corresponding fixed track.
   const move=id=>id.replace(/^([rl])_lace([01])$/, '$1_track_$2_base');
   c.omit=c.omit.map(move);
   if(c.delta)c.delta=Object.fromEntries(Object.entries(c.delta).map(([id,v])=>[move(id),v]))
  }
  if(c.revision==='F'){
   c.q={...inletDefaults,accel:c.q.floor,burst:1,...c.q};
   if((c.q.drained===65||c.q.drained==null)&&c.q.delay===0&&c.q.lift===80&&c.q.slew===105)c.q.lift=inletDefaults.lift;
   delete c.q.drained;delete c.q.delay;
  }
  // Legacy IDs must be normalized before looking for them on the new model.
  const known=new Set(sampleParts.map(b=>b.id));
  c.omit=[...new Set(c.omit)];
  if(c.omit.some(k=>!known.has(k))||c.omit.length>=sampleParts.length||(!c.parts.length&&!sampleParts.some(b=>b.role!=='bumper'&&b.motion!=='net'&&!c.omit.includes(b.id))))throw Error('Invalid omitted part');
  const settings={...inletDefaults,...c.q};
  if(c.revision==='E')c.q=settings;
  if(!c.delta||!Array.isArray(c.omit)||!c.q||Object.entries(bounds).some(([k,[a,b]])=>!Number.isInteger(settings[k])||settings[k]<a||settings[k]>b))throw Error('Invalid assembly settings');
  for(const [k,x] of Object.entries(c.delta))if(!known.has(k)||!vec(x))throw Error('Unknown part or offset');
 }
 for(const b of c.parts){
  if(!b||typeof b.name!=='string'||!b.name.trim()||b.name.length>70||(b.hinge&&!vec(b.hinge,-360,360))||typeof b.role!=='string'||!Object.hasOwn(roles,b.role)||!['box','roller','post','wheel'].includes(b.shape)||!vec(b.size,.01)||!vec(b.start)||!vec(b.end)||![b.a,b.b].every(x=>Number.isFinite(x)&&Math.abs(x)<=360))throw Error('Check mechanism dimensions and positions');
  if(b.hinge&&swing(b.start,b.hinge,1).some((x,i)=>Math.abs(x-b.end[i])>.01))throw Error('Pivot endpoint does not agree with the specified travel.');
  const r=b.size.filter((v,i)=>i!==({roller:1,post:2,wheel:0})[b.shape]);if(b.shape!=='box'&&r[0]!==r[1])throw Error('Cylinder diameters must match');
 }
 return c
}
function validBoard(v){
 if(v?.format!==key||!Array.isArray(v.list)||!v.list.length||![v.i,v.j].every(i=>Number.isInteger(i)&&v.list[i]))throw Error('Choose a Studio board');
 if(v.list.length>49)throw Error('Board limit reached. Export and remove a concept before adding another.');
 const used=new Set();
 for(const c of v.list){
  validate(c);
  if(typeof c.id!=='string'||!/^[a-zA-Z0-9_.-]{1,128}$/.test(c.id)||used.has(c.id))c.id=uid();
  used.add(c.id)
 }
 if(v.i===v.j&&v.list.length>1)v.j=v.i?0:1;
 return v;
}
// The discontinued sample had a dedicated flag. Some early imports retained
// only the three part labels. A title alone never identifies a saved draft.
function retired(c){
 if(!c||c.detail)return false;
 if(c.heist===true)return true;
 if(!Array.isArray(c.parts))return false;
 if(['Bubble runway','Launch wheel','Rear stop · panel'].every(s=>c.parts.some(b=>b?.name===s)))return true;
 return c.option==='mixed'&&Array.isArray(c.frame)&&c.frame.join(',')==='30,29.75,4'&&
  (Object.keys(c).some(k=>k.endsWith('Revision')&&c[k]==='B')||Array.isArray(c.pins)&&['history-2019-1678-note-1','study6-2022-1619','study6-2022-2046'].every(k=>c.pins.includes(k)))
}
function stripBoard(v){
 if(v?.format!==key||!Array.isArray(v.list)||!v.list.some(retired))return v;
 const list=v.list.filter(c=>!retired(c));
 if(!list.length)return blank();
 const i=Math.max(0,list.indexOf(v.list[v.i])),j=list.indexOf(v.list[v.j]);
 return {...v,list,i,j:j>=0&&j!==i?j:(i===0&&list.length>1?1:0)}
}
// Old boards stored only a name and part deltas. Bind those deltas to
// the matching assembly before validating, including the removed slider parts.
function restoreBoard(v){
 v=stripBoard(v);
 if(!v||v.format!==key||!Array.isArray(v.list))throw Error('Choose a Studio board');
 const legacy=v.referenceRevision!=='F';
 for(const c of v.list)if(c?.detail&&c.revision==null){
  const oldName=/^Dumper E(?:$| · | \+)/i.test(c.name);
  c.revision=oldName||c.q?.accel==null?'E':'F'
 }
 validBoard(v);
 if(legacy&&currentIndex(v)<0&&v.list.length<49){
  const old=v.i,activate=v.list[old].revision==='E'&&v.list[old].name==='Dumper E';
  v.list.unshift(v.list.some(c=>c.id==='starter-v1-0')?preset(0):starter(0));v.i=activate?0:old+1;v.j=activate?old+1:v.j+1;
 }
 v.referenceRevision='F';
 // Imported extensions must survive a JSON round trip before becoming the
 // active model. Catch excessive nesting here, not in a later save or render.
 boardJSON(v);
 return v
}
function boardJSON(v){
 const s=JSON.stringify(v);
 if(s.length>5e6||(s.length>1.25e6&&new TextEncoder().encode(s).length>5e6))throw Error('This board exceeds 5 MB. Export branches separately or remove unused concepts.');
 return s
}
// Check the exact version previously read before writing. A second tab or a
// broken saved board must never be overwritten by an incidental selection.
let lastSaved=null,unreadable=false,conflict=false,imported=null;
const backupKey=key+'.previous';
// Clean each saved snapshot in place. Normal save() would copy the retired
// branch back into recovery. Leave unreadable or concurrently edited data alone.
function migrateBoards(){
 const removed=new Set(),kept=new Set();
 let uncertain=false;
 for(const k of [key,backupKey])try{
  const raw=localStorage.getItem(k);
  if(!raw)continue;
  const v=JSON.parse(raw),next=stripBoard(v);
  if(next!==v){
   restoreBoard(copy(next));
   if(localStorage.getItem(k)!==raw){uncertain=true;continue}
   localStorage.setItem(k,boardJSON(next));
   for(const c of v.list.filter(retired))if(c.id)removed.add(c.id)
  }
  for(const c of next.list)kept.add(c.id)
 }catch{uncertain=true}
 if(!uncertain)for(const id of removed)if(!kept.has(id)){
  for(const prefix of ['bean.onshape.1.','bean.onshape-workspace.1.'])try{localStorage.removeItem(prefix+id)}catch{}
 }
}
migrateBoards();
try{
 lastSaved=localStorage.getItem(key);
 if(lastSaved!=null)board=restoreBoard(JSON.parse(lastSaved))
}catch{storage=false;unreadable=lastSaved!=null}
function storeLabel(){
 if(unreadable)return 'Unreadable saved board · session only';
 if(conflict)return 'Board changed elsewhere · session only';
 if(!storage)return 'Session only · export to keep changes';
 return lastSaved!=null?'Saved in this browser':'Starter board · saves on edit'
}
function save(){
 try{
  if(unreadable)throw Error('Saved board unreadable. Export this session and use Recovery to download the original.');
  conflict=localStorage.getItem(key)!==lastSaved;
  if(conflict)throw Error('A different board was saved in another tab. Export these edits, then reload to see that board.');
  const next=JSON.stringify(board);
  localStorage.setItem(key,next);storage=true;
  const previous=lastSaved;lastSaved=next;
  // A failed backup must never masquerade as a failed primary save.
  if(previous&&previous!==next)try{localStorage.setItem(backupKey,previous)}catch{try{localStorage.removeItem(backupKey)}catch{}}
 }catch(e){
  storage=false;
  toast(conflict||unreadable?e.message:'Session only. Export a board to keep your edits.')
 }
}
if(typeof window!=='undefined')window.addEventListener?.('storage',e=>{
 if(e.key!==key&&e.key!==null)return;
 conflict=e.newValue!==lastSaved;
 const node=$('#st-save-state');if(node){node.textContent=storeLabel();node.toggleAttribute('data-alert',conflict||!storage)}
});
function recovery(){
 let old=null;try{old=localStorage.getItem(backupKey)}catch{}
 popup('Board recovery',`<p>${storeLabel()}. Board exports include every concept and branch.</p>
 ${conflict?'<p>Another tab saved a different version. Export this session before reloading. This tab will leave the other version intact.</p>':''}
 ${unreadable?'<p>The saved data could not be parsed. Keep a copy before replacing it with this board.</p>':''}
 <div class="st-menu">${btn('Export this session','save','mint')}${old?btn('Download prior save','prior'):''}${unreadable?btn('Download unreadable data','broken')+btn('Replace unreadable data','recover','danger'):''}</div>
 <p>${old?'Import the prior save to review or restore it.':'Keep a JSON export before clearing browser storage.'}</p>`)
}
const historySizes=new WeakMap();
function remember(prev,length){
 historySizes.set(prev,length??JSON.stringify(prev).length);
 back.push(prev);forward=[];
 // Bound the undo stack by payload as well as count on dense imported boards.
 if(back.length>36)back.shift();
 let bytes=0;
 for(let n=back.length-1;n>=0;n--){
  bytes+=(historySizes.get(back[n])??JSON.stringify(back[n]).length)*2;
  if(bytes>12e6&&n<back.length-1){back.splice(0,n+1);break}
 }
}
// Preserve focus and the click that committed a change, even during a series of numeric edits.
let pointerHeld=false,dirty=false;
function refreshEdit(){
 if(!dirty||pointerHeld||!document.body||state.tab!=='home')return;
 const active=document.activeElement,editing=active?.closest?.('#st-right input,#st-right textarea');
 const fields=()=>Array.from(document.querySelectorAll('#st-right input,#st-right textarea'));
 const i=editing?fields().indexOf(active):-1,y=$('#st-right').scrollTop;
 display();
 $('#st-right').scrollTop=y;
 if(i>=0){const el=fields()[i];el?.focus({preventScroll:true});el?.select()}
}
document.addEventListener('pointerdown',()=>pointerHeld=true,true);
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,()=>{pointerHeld=false;if(dirty)setTimeout(refreshEdit,0)},true);
function commit(fn,reset=false,inline=false){
 const serialized=JSON.stringify(board),prev=JSON.parse(serialized);
 let after;
 try{fn();validBoard(board);after=boardJSON(board)}catch(e){board=prev;clear();display();toast(e.message);return}
 if(serialized===after){if(!inline||reset)display();return}
 remember(prev,serialized.length);save();if(reset)clear();
 if(inline&&document.body&&document.activeElement!==undefined){
  dirty=true;scanned[0]=stats(cur());
  if(!pointerHeld)setTimeout(refreshEdit,0)
 }else display()
}
function history(dir){
 const from=dir?forward:back,to=dir?back:forward;if(!from.length)return;
 to.push(board);board=from.pop();save();clear();display()
}
function clear(){focus='';selected='';pose=100;load=false;cut=false;pick2=null;activeTab='edit';stop()}
function choose(i){if(i===board.i||!Number.isInteger(i)||!board.list[i])return;if(board.j===i)board.j=board.i;board.i=i;clear();save();display()}
function append(c){board.j=board.i;board.i=board.list.length;board.list.push(c)}
function fork(){clear();const c=copy(cur());c.id=uid();c.parentName=c.name;
 if(Array.isArray(c.reviewItems))c.reviewItems=c.reviewItems.filter(x=>x&&x.status!=='Resolved');c.name=c.name.slice(0,80)+' · copy';commit(()=>append(c))}
function source(c){
 const extra=c.parts.map((b,i)=>({id:'p'+i,hinge:b.hinge,label:b.name,role:b.role,shape:b.shape,size:mm(b.size),center:mm(b.start),work_center:mm(b.end),angles:[0,b.a,0],work_angles:[0,b.b,0],color:colors[b.role]}));
 if(c.detail)return {...reference(c),parts:[...reference(c).parts.filter(x=>!c.omit.includes(x.id)),...extra]};
 return {parts:[...base(c.frame).map((b,i)=>({id:'base'+i,label:b.name,role:b.role,shape:b.shape,color:colors[b.role],size:mm(b.size),center:mm(b.start),angles:[0,b.a,0]})),...extra]}
}
function placed(c,m,t,loaded=false){
 const inlet=!loaded&&c.detail&&!c.q.burst?inletModel(reference(c),c.q):null;
 const stroke=c.detail?reference(c).stroke[Math.round((1-t)*54)]:null;
 return m.parts.map(b=>{
  const move=c.detail&&(reference(c).hood_sweep[c.q.hood][b.id]||stroke[b.id]||(null));
  const full=loaded&&ref.poses[5].moves[b.id],delta=(c.detail&&c.delta[b.id])||[0,0,0],mix=(a,z)=>a.map((x,i)=>x+(z[i]-x)*t);
  const sweep=b.hinge&&mm(swing(b.center.map(x=>x/inch),b.hinge,t));
  const center=(sweep||full?.center||move?.center||mix(b.center,b.work_center||b.center)).map((v,i)=>v+inch*delta[i]);
  const angles=full?.angles||move?.angles||mix(b.angles,b.work_angles||b.angles);
  const item={...b,center,angles,work_center:center,work_angles:angles};return inlet?inletPose(item,inlet,t):item
 })
}
function fixed(c,t=pose/100,loaded=false){
 if(!Number.isFinite(t)||t<0||t>1)throw Error('Set deployment between 0 and 1.');
 const m=source(c);
 loaded=loaded&&isRef(c)&&!c.q.hood;
 return {...m,parts:placed(c,m,t,loaded),hood_sweep:null,poses:[],payload:loaded?ref.payload:null}
}
// World-space extents in inches. Rotation is about Y. A cylinder does not
// sweep the corners of its enclosing cuboid. Imported profiles can be offset
// from their local origin, so their world extents come from the actual loop.
function envelope(b){
 const [x,y,z]=b.center.map(n=>n/inch),[u,v,w]=b.size.map(n=>n/(2*inch));
 const angle=b.angles[1]*Math.PI/180,C=Math.cos(angle),S=Math.sin(angle);
 let hx=Math.abs(u*C)+Math.abs(w*S),hz=Math.abs(w*C)+Math.abs(u*S);
 if(b.shape==='roller'){hx=u;hz=w}
 const lo=[x-hx,y-v,z-hz],hi=[x+hx,y+v,z+hz];
 if(b.profile&&!b.xy){
  lo[0]=lo[2]=Infinity;hi[0]=hi[2]=-Infinity;
  for(const [a,d] of b.profile[0]){
   const X=x+(a*C+d*S)/inch,Z=z+(d*C-a*S)/inch;
   lo[0]=Math.min(lo[0],X);hi[0]=Math.max(hi[0],X);
   lo[2]=Math.min(lo[2],Z);hi[2]=Math.max(hi[2],Z)
  }
 }
 return {lo,hi,b,C,S,x,z,u,w}
}
const tolerance=.005;
const generated=id=>/^p\d+$/.test(id);
const feeder=b=>/^(primer|flex_|floor_|[rl]_(primer|feed_|backer_|bank_|floor_|drive_[0-7]|rail|pull|return)|riser|throat|feed_|Tower_0)/.test(b.id)||generated(b.id)&&b.role==='transfer';
// Refine the broad phase for prismatic blocks and transverse rollers. Profiles,
// posts and wheels remain conservative box candidates, not CAD interference.
function intersects(a,b){
 for(let i=0;i<3;i++)if(Math.min(a.hi[i],b.hi[i])-Math.max(a.lo[i],b.lo[i])<=tolerance)return false;
 if(a.b.profile||b.b.profile)return true;
 const dx=b.x-a.x,dz=b.z-a.z;
 if(a.b.shape==='roller'&&b.b.shape==='roller')return Math.hypot(dx,dz)<a.u+b.u-tolerance;
 if(b.b.shape==='roller')return intersects(b,a);
 if(a.b.shape==='roller'){
  const cx=Math.max(0,Math.abs(dx*b.C-dz*b.S)-b.u);
  const cz=Math.max(0,Math.abs(dx*b.S+dz*b.C)-b.w);
  return Math.hypot(cx,cz)<a.u-tolerance
 }
 const ca=Math.abs(a.C*b.C+a.S*b.S),sa=Math.abs(a.S*b.C-a.C*b.S);
 const separate=(p,q)=>Math.abs(dx*p.C-dz*p.S)>=p.u+ca*q.u+sa*q.w-tolerance||Math.abs(dx*p.S+dz*p.C)>=p.w+ca*q.w+sa*q.u-tolerance;
 return !separate(a,b)&&!separate(b,a)
}
function contacts(c,boxes,hit){
 if(isRef(c))return;
 const modified=x=>!!c.delta?.[x.b.id]||generated(x.b.id);
 // No pair of unmodified base bodies is a change to the concept. Keep the
 // original reference's validated contacts out of the edits checklist.
 const sorted=boxes.filter(x=>x.b.motion!=='net').sort((a,b)=>a.lo[0]-b.lo[0]);
 for(let i=0;i<sorted.length;i++){
  const a=sorted[i],changed=modified(a);
  for(let j=i+1;j<sorted.length;j++){
   const b=sorted[j];if(b.lo[0]>=a.hi[0]-tolerance)break;
   if(!changed&&!modified(b))continue;
   if(intersects(a,b))hit(a.b,b.b)
  }
 }
}
function samples(c){
 const model=source(c);
 return t=>placed(c,model,t).map(envelope)
}
function stats(c){
 const frame=c.frame,poses=[0,.5,1].map(samples(c)),over=[],outside=[];
 poses.forEach((boxes,k)=>{
  if(!k)for(const a of boxes)if(a.b.role!=='bumper'&&(a.lo[0]<-frame[0]/2-tolerance||a.hi[0]>frame[0]/2+tolerance||a.lo[1]<-frame[1]/2-tolerance||a.hi[1]>frame[1]/2+tolerance))outside.push(a.b.id);
  contacts(c,boxes,(a,b)=>over.push([k,a.id,b.id]))
 });
 const tops=poses.map(a=>Math.max(...a.map(b=>b.hi[2]))),low=Math.min(...poses.flat().map(b=>b.lo[2]));
 const f=isRef(c)?flowPlan(ref,c.q):null;
 return {tops,low,over,outside,f,entries:f?.shots.filter(s=>s.hit&&s.at+s.land<=3).length,extension:Math.max(0,...poses[2].filter(x=>x.b.role!=='bumper').map(x=>x.hi[0]-frame[0]/2))}
}
const sweepCache=new WeakMap();
function sweep(c){
 const signature=JSON.stringify(c),cached=sweepCache.get(c);
 if(cached?.signature===signature)return cached.result;
 const sample=samples(c),stations=[],pairs=new Map(),peak={},[l,w]=c.frame;
 const empty=isRef(c);
 for(let n=0;n<=54;n++){
  const t=n/54,pct=t*100,boxes=sample(t),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const {lo:a,hi:b,b:body} of boxes){
   if(body.role==='bumper')continue;
   for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],a[i]);hi[i]=Math.max(hi[i],b[i])}
  }
  // A model consisting exclusively of bumpers has no rigid body envelope.
  if(!Number.isFinite(lo[0])){lo.fill(0);hi.fill(0)}
  let collisions=0;
  if(!empty)contacts(c,boxes,(a,b)=>{
   if(a.id>b.id)[a,b]=[b,a];
   const k=a.id+'|'+b.id;
   if(!pairs.has(k))pairs.set(k,{a:a.id,b:b.id,labels:[a.label,b.label],first:n,last:n,count:0,overview:false});
   const row=pairs.get(k);row.last=n;row.count++;row.overview||=n%27===0;collisions++
  });
  const station={t,pct,lo,hi,floor:lo[2],height:hi[2],front:Math.max(0,hi[0]-l/2),rear:Math.max(0,-lo[0]-l/2),left:Math.max(0,hi[1]-w/2),right:Math.max(0,-lo[1]-w/2),collisions};
  stations.push(station);
  for(const k of ['height','floor','front','rear','left','right'])if(!peak[k]||(k==='floor'?station[k]<peak[k][k]:station[k]>peak[k][k]))peak[k]=station
 }
 // Transient contacts that the three-pose screen misses should surface first.
 const sorted=Array.from(pairs.values()).sort((a,b)=>Number(a.overview)-Number(b.overview)||a.count-b.count||a.first-b.first||a.a.localeCompare(b.a));
 const result={stations,peak,pairs:sorted};
 sweepCache.set(c,{signature,result});
 return result
}
function stop(){playing=false;if(clock)cancelAnimationFrame(clock);clock=0}
function dispose(){stop();for(const v of views)v.unbind();for(const release of previews)release();observer?.disconnect();if(frameId)cancelAnimationFrame(frameId);frameId=0;views=[]}
function paint(){frameId=0;for(const v of views)v.render()}
function queue(){if(!frameId)frameId=requestAnimationFrame(paint)}
function cameraAt(k){
 if(k!=='fit')[camera.yaw,camera.pitch]=({iso:[-.65,.36],top:[0,Math.PI/2],side:[0,0],end:[Math.PI/2,0]})[k];
 camera.zoom=100;camera.panX=camera.panY=0;queue()
}
function toggleMotion(){
 if(playing){stop();$('#st-play').innerHTML=PLAY;return}
 load=false;playing=true;$('#st-play').innerHTML='<i class="ic ic-pause" aria-hidden="true"></i>';let start=performance.now(),from=pose;
 function tick(now){
  if(!playing)return;
  const pct=Math.min(100,(now-start)/22);
  pose=Math.round(from?from*(1-pct/100):pct);updatePose();
  if(pct<100)clock=requestAnimationFrame(tick);else{stop();$('#st-play').innerHTML=PLAY}
 }
 clock=requestAnimationFrame(tick)
}
function poseLabel(){
 if(load)return 'Loaded';
 if(cur().revision==='F'){
  const a=Math.round((100-pose)*.54)*2;
  return a+'° · net '+fmt(Math.max(0,25.34-slideFace(ref,a)))
 }
 return pose===0?'Stowed':pose===100?'Working':rnd(pose)+'%'
}
function updatePose(){
 document.querySelectorAll?.('.st-travel-mark').forEach(line=>line.setAttribute('transform','translate('+(4+pose*2.16)+' 0)'));
 $('#st-slide').value=pose;$('#st-position').textContent=poseLabel();
 const lb=$('#st-load');if(lb)lb.classList.toggle('on',load);
 queue()
}
function showPose(p,l=false){if(!Number.isFinite(+p))return;stop();pose=Math.max(0,Math.min(100,+p));load=l;$('#st-play').innerHTML=PLAY;updatePose()}
// Dimensions use world coordinates. Project only the annotation, never
// estimate a physical distance from the number of pixels on screen.
function measure(a,b){
 const delta=b.center.map((x,i)=>(x-a.center[i])/inch),aa=envelope(a),bb=envelope(b);
 const gaps=delta.map((_,i)=>Math.max(aa.lo[i]-bb.hi[i],bb.lo[i]-aa.hi[i],0));
 return {delta,distance:Math.hypot(...delta),lowerBound:Math.hypot(...gaps)}
}
function measurementLabel(a,b){
 const m=measure(a,b);
 return pairRows([['Center distance',fmt(m.distance)],...m.delta.map((v,i)=>['Δ'+'XYZ'[i],fmt(v)]),['Box gap',fmt(m.lowerBound)]])
}
function dimension(canvas,a,b,{X,Y}){
 const C=Math.cos(camera.yaw),S=Math.sin(camera.yaw),P=Math.cos(camera.pitch),Q=Math.sin(camera.pitch);
 const project=([x,y,z])=>[X(x*C+y*S),Y(-z*P-(y*C-x*S)*Q)];
 const A=project(a.center),B=project(b.center);
 const ctx=canvas.getContext('2d');
 ctx.save();ctx.lineCap='round';ctx.lineWidth=3.5;ctx.strokeStyle='#fff';
 ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke();
 ctx.lineWidth=1.8;ctx.strokeStyle='#1c485c';ctx.setLineDash([6,3]);ctx.stroke();ctx.setLineDash([]);
 for(const p of [A,B]){
  ctx.beginPath();ctx.arc(...p,4,0,Math.PI*2);
  ctx.fillStyle='#fff';ctx.fill();ctx.stroke()
 }
 const label=fmt(measure(a,b).distance);
 ctx.font='600 13px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';
 const w=ctx.measureText(label).width+16;
 const x=Math.max(4+w/2,Math.min(canvas.clientWidth-4-w/2,(A[0]+B[0])/2));
 const y=Math.max(17,Math.min(canvas.clientHeight-17,(A[1]+B[1])/2-15));
 ctx.fillStyle='#13394d';ctx.fillRect(x-w/2,y-11.5,w,23);ctx.fillStyle='white';ctx.fillText(label,x,y);ctx.restore()
}
function mount(c,index){
 const canvas=$('#stage'+index),m=source(c),zoom={},cs={},stub={...m,poses:[],hood_sweep:null,payload:null},get=k=>cs[k]??={value:'',checked:false};
 let mapping;
 const viewer=mountCAD(stub,{
  capture:({X,Y})=>{mapping={X,Y}},
  find:k=>k==='#cad-view'?canvas:k==='#cad-zoom'?zoom:get(k),
  view:()=>({...camera,hood:0,stroke:null,deployed:true}),
  visible:b=>!focus||b.role===focus||focus==='feeder'&&feeder(b),
  highlight:b=>!index&&(selected===b.id||pick2===b.id),
  extent:(xx,yy)=>{
   if(mode!=='compare')return;
   // Project one shared bounding volume for both viewports. Include the
   // entire stroke so changing deployment never changes the linked scale.
   const C=Math.cos(camera.yaw),S=Math.sin(camera.yaw),P=Math.cos(camera.pitch),Q=Math.sin(camera.pitch);
   xx.length=yy.length=0;
   for(const [x,y,z] of compareCorners){xx.push((x*C+y*S)*inch);yy.push((-z*P-(y*C-x*S)*Q)*inch)}
  },
  path:()=>traces?c.path.map(mm):[]
 });
 
 function render(){
  const full=load&&isRef(c)&&!c.q.hood&&!focus;
  const bodies=placed(c,m,pose/100,full);
  stub.parts=interactiveParts(bodies,playing);
  stub.payload=full?ref.payload:null;zoom.value=camera.zoom;
  get('#cad-state').value=full?'5':'';get('#cut-view').checked=cut;get('#show-net').checked=net;get('#cad-layer').value='';
  mapping=null;viewer.paint();
  if(!index&&selected){
   const a=bodies.find(b=>b.id===selected),b=pick2&&bodies.find(o=>o.id===pick2);
   const xyz=$('#st-origin'),readout=$('#st-measured');
   if(xyz&&a)xyz.textContent=originXYZ(a);
   if(a&&b){
    if(readout)readout.innerHTML=measurementLabel(a,b);
    if(mapping)dimension(canvas,a,b,mapping)
   }
  }
 }
 const unbind=orbit(canvas,camera,queue,()=>cameraAt('fit'),e=>{
  if(index)return;
  const r=canvas.getBoundingClientRect(),id=viewer.pick(e.clientX-r.left,e.clientY-r.top);
  const selectable=id&&m.parts.some(x=>x.id===id);
  if(e.shiftKey&&selected&&selectable&&selected!==id)pick2=id;
  else{selected=selectable?id:'';pick2=null}
  activeTab='edit';inspector()
 });
 views.push({render,canvas,unbind});observer?.observe(canvas);
}
let compareCorners=[];
function jointBounds(a,b){
 const boxes=[a,b].flatMap(c=>[...sweep(c).stations,...fixed(c,0).parts.filter(b=>b.role==='bumper').map(envelope)]);
 const [x,y,z]=[0,1,2].map(i=>[Math.min(...boxes.map(p=>p.lo[i]))-.5,Math.max(...boxes.map(p=>p.hi[i]))+.5]);
 return x.flatMap(i=>y.flatMap(j=>z.map(k=>[i,j,k])))
}
const thumbCache=new WeakMap();
const PLAY='<i class="ic ic-play" aria-hidden="true"></i>';
const btn=(text,cmd,style='',attr='')=>`<button type="button" class="st-btn ${style}" onclick="Studio.act('${cmd}')" ${attr}>${text}</button>`;
const fmt=x=>rnd(x*(units==='in'?1:25.4))+' '+units;
function thumb(c,t=1){
 // Keep representative profiles offset from their CAD origins in place.
 const signature=JSON.stringify([t,c.frame,c.revision,c.parts,c.q,c.omit,c.delta]),cached=thumbCache.get(c);
 if(signature===cached?.signature)return cached.svg;
 const boxes=fixed(c,t).parts.filter(b=>b.motion!=='net').map(envelope);
 const x=Math.min(...boxes.map(b=>b.lo[0])),w=Math.max(...boxes.map(b=>b.hi[0]))-x,h=Math.max(0,...boxes.map(b=>b.hi[2])),lo=Math.min(0,...boxes.map(b=>b.lo[2]));
 const svg=`<svg viewBox="${x-2} ${-h-3} ${w+4} ${h-lo+5}" aria-hidden="true">`+boxes.sort((a,b)=>b.b.center[1]-a.b.center[1]).map(({b})=>{
  const [x,,z]=inv(b.center),[l,,d]=inv(b.size);
  const style=`fill="${b.color||'#365568'}" stroke="#213d50" stroke-width=".21"`;
  if(b.profile&&!b.xy){
   const loop=b.profile[0],skip=Math.max(1,Math.ceil(loop.length/20));
   return `<polygon transform="translate(${x} ${-z}) rotate(${b.angles[1]})" points="${loop.filter((_,i)=>!(i%skip)).map(([u,v])=>rnd(u/inch)+','+rnd(-v/inch)).join(' ')}" ${style}/>`
  }
  return b.shape==='roller'?`<circle cx="${x}" cy="${-z}" r="${l/2}" ${style}/>`:`<rect transform="translate(${x} ${-z}) rotate(${b.angles[1]})" x="${-l/2}" y="${-d/2}" width="${l}" height="${d}" ${style}/>`
 }).join('')+'</svg>';
 thumbCache.set(c,{signature,svg});return svg
}
function options(except=-1,sel=board.j,donor=false){return board.list.map((c,i)=>i===except||donor&&!c.parts.length?'':`<option value="${i}" ${sel===i?'selected':''}>${esc(c.name)}</option>`).join('')}
function metrics(c,r){
 return [['Frame',c.frame.slice(0,2).map(v=>rnd(v*(units==='in'?1:inch))).join(' × ')+' '+units],['Stowed height',fmt(r.tops[0])],['Working height',fmt(r.tops[2])],['Front extension',fmt(r.extension)],['Motors · budget',c.motors],['Mechanism DOF',c.dof],['Est. feed',r.f?r.f.rate.toFixed(1)+' BPS':'—'],['Feed mode',r.f?c.q.burst?'Loaded burst':'Continuous':'—'],['Compression',r.f&&c.q.burst?compressionModes[compressionMode(c.q)].name:'—'],['Stowed at',r.f?.schedule.stowTime!=null?r.f.schedule.stowTime.toFixed(2)+' s':'—'],['Intake lift',r.f&&c.q.burst&&usesArm(c.q)?c.q.lift+'°':'—'],['Bridges',r.f&&c.q.burst?r.f.schedule.bridges:'—'],['Longest gap',r.f&&c.q.burst?r.f.schedule.gap.toFixed(2)+' s':'—'],['Peak · 250 ms',r.f&&c.q.burst?r.f.schedule.peak.toFixed(1)+' BPS':'—'],['Entries in 3 s',r.f?r.entries+' / '+r.f.N:'—'],['Avg. bus estimate',r.f&&r.f.rate?r.f.amps.toFixed(0)+' A':'—'],['Launch angle',r.f?60-c.q.hood+'°':'—'],['Main risk',c.risk]]
}
function comparison(c,stat){
 const {peak,pairs}=sweep(c),base=metrics(c,stat),length=c.path.reduce((sum,pt,i)=>i?sum+Math.hypot(...pt.map((x,k)=>x-c.path[i-1][k])):0,0);
 return [...base.slice(0,1),['Peak height',fmt(peak.height.height)],['Peak extension',fmt(Math.max(...['front','rear','left','right'].map(k=>peak[k][k])))],
  ['Lowest point',fmt(peak.floor.floor)],['Edited contact pairs',isRef(c)?'Reference':pairs.length],['Piece path',length?fmt(length):'—'],...base.slice(1)]
}
function comparisonRows(c,a,d,b){
 const left=comparison(c,a),right=comparison(d,b);
 return left.map(([k,v],i)=>[k,v,right[i][1]]).filter(([,u,v])=>u!=='—'||v!=='—').map(([k,u,v])=>`<tr><td>${k}</td><td>${esc(u)}</td><td class="${u!==v?'changed':''}">${esc(v)}</td></tr>`).join('')
}
function stage(c,i){return `<div class="st-stage"><div class="st-caption"><b>${String((i?board.j:board.i)+1).padStart(2,'0')}</b> ${esc(c.name)}</div><canvas tabindex="0" id="stage${i}" aria-label="Orbit ${esc(c.name)}"></canvas><span class="st-axes">Z ↑ &nbsp; +X intake</span></div>`}
function display(){
 dirty=false;
 const oldScroll=$('#st-right')?.scrollTop||0;
 if(state.tab!=='home')return;
 dispose();if(board.list.length===1||board.i===board.j)mode='design';
 const c=cur(),comp=mode==='compare',r=stats(c),p=comp?stats(peer()):null;
 scanned=[r,p];
 compareCorners=comp?jointBounds(c,peer()):[];
 const row=(v,i)=>`<button class="st-card ${i===board.i?'chosen':comp&&i===board.j?'second':''}" onclick="Studio.act('choose',${i})"><span class="st-index">${String(i+1).padStart(2,'0')}</span>${thumb(v)}<span><strong>${esc(v.name)}</strong><small>${v.origin?'Agent layout':v.revision==='E'?'Archived CAD · E':isRef(v)?'Archived CAD · F':v.detail?'CAD edit':'Block model'}</small></span></button>`;
 $('#view').innerHTML=`<section id="studio">
 <div class="st-bar"><div class="st-flex"><strong>Concepts</strong><span class="st-chip">${board.list.length}</span>${btn('Dumper F3','sample','','id="st-latest" title="Open the current Dumper F3 project"')}${btn('<i class="ic ic-plus" aria-hidden="true"></i>New','new')}${btn('Branch','fork','','title="Duplicate selected concept (D)"')}${btn('<i class="ic ic-undo" aria-hidden="true"></i>','undo','','title="Undo" aria-label="Undo" '+(!back.length?'disabled':''))}${btn('<i class="ic ic-redo" aria-hidden="true"></i>','redo','','title="Redo" aria-label="Redo" '+(!forward.length?'disabled':''))}</div>
 <div class="st-flex"><button type="button" class="st-btn study-jump" onclick="tab('process')">${typeof Workbench!=='undefined'?Workbench.glyph('pulse'):''} Study</button>${btn('Compare','compare',comp?'on':'',board.list.length===1?'disabled':'')}${btn('Import','import')}${btn('Export','export','deep')}</div></div>
 <div class="st-wrap"><label class="st-chooser">Active concept<select onchange="Studio.act('choose',Number(this.value))">${board.list.map((v,i)=>`<option value="${i}" ${i===board.i?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label><div class="st-tray">${board.list.map(row).join('')}</div>
 <div class="st-center"><div class="st-tools"><select aria-label="Isolate mechanism" onchange="Studio.act('focus',this.value)"><option value="">All mechanisms</option>${Object.entries({...roles,feeder:'Feeder',drive:'Drive',frame:'Frame',bumper:'Bumpers',power:'Power',control:'Controls'}).map(([k,v])=>`<option value="${k}" ${k===focus?'selected':''}>${v}</option>`).join('')}</select>
 ${btn('Section','cut',cut?'on':'')}${btn('Path','path',traces?'on':'')}${c.detail?btn('Net','net',net?'on':''):''}
 <span class="st-spacer"></span>${['Iso','Side','Top','End','Fit'].map(k=>btn(k,k.toLowerCase(),'flat')).join('')}</div>
 <div class="st-canvases">${stage(c,0)}${comp?stage(peer(),1):''}</div>
 <div class="st-timeline">${btn(PLAY,'play','deep','id="st-play" aria-label="Animate deployment" title="Animate stow or deploy"')}${btn('Stow','stow','flat')}<input id="st-slide" aria-label="Deployment" type="range" min="0" max="100" step="any" value="${pose}" oninput="Studio.act('pose',this.value)">${btn('Deploy','deploy','flat')}<output id="st-position">${poseLabel()}</output>${isRef(c)&&!comp?btn('Load 56','load',load?'on':'','id="st-load"'):''}</div>
 ${isRef(c)&&!comp?wallEvidence():''}<div class="st-hint">Drag to orbit · Shift-drag to pan · Wheel to zoom · ${comp?'Linked cameras, same scale':'Click a part · Shift-click a second to measure'} · F to fit</div>
 ${comp?`<div class="st-compare"><table><thead><tr><th>Layout estimates</th><th>${esc(c.name)}</th><th><select aria-label="Compare with" onchange="Studio.act('peer',this.value)">${options(board.i)}</select></th></tr></thead><tbody>${comparisonRows(c,r,peer(),p)}</tbody></table></div>`:''}
 </div>
 <div id="st-right"></div></div>
 <div class="st-status"><span id="st-saved"><button id="st-save-state" ${conflict||!storage?'data-alert':''} onclick="Studio.act('recovery')" title="Board recovery">${storeLabel()}</button> · ${isRef(c)?'Dumper F archive':c.revision==='E'?'Dumper E archive':'Concept geometry'} · ${source(c).parts.length} parts</span><span>Pose preview · Verify motion and clearances</span><button onclick="Studio.act('units')">${units==='in'?'Inches':'Millimeters'}</button></div>
 <dialog id="st-pop" aria-labelledby="st-pop-heading"></dialog>${isRef(c)?'<button id="open-flow" hidden></button>'+flowPanel():''}</section>`;
 if(!document.body)return;
 const rail=$('.st-tray');rail.querySelector('.chosen')?.scrollIntoView({block:'nearest',inline:'nearest'});
 inspector();if(selected||activeTab==='check')$('#st-right').scrollTop=oldScroll;
 if(typeof ResizeObserver!=='undefined')observer=new ResizeObserver(queue);
 mount(c,0);if(comp)mount(peer(),1);
 if(isRef(c))bindFlow(ref,()=>c.q.hood,()=>{},c.q,q=>{if(JSON.stringify(c.q)!==JSON.stringify(q)){load=false;commit(()=>{c.q=q;syncPath(c)})}});
 queue()
}
function pairRows(rows){return rows.map(([k,v])=>`<div class="st-pair"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
function fnum(k,v,what='dim',step=.25){
 const factor=what==='dim'&&units==='mm'?25.4:1;
 return `<input aria-label="${esc(k)}" type="number" step="any" value="${rnd(v*factor)}" onchange="Studio.edit('${k}',this.valueAsNumber/${factor})">`
}
function xyz(k,arr,labels=['X','Y','Z']){return `<div class="st-triple">${arr.map((v,i)=>`<label>${labels[i]}${fnum(k+i,v)}</label>`).join('')}</div>`}
const originXYZ=b=>'Origin XYZ · '+b.center.map(x=>rnd(x/(units==='in'?inch:1))).join(', ')+' '+units;
function editor(c){
 const bodies=fixed(c,pose/100,load).parts;
 const b=bodies.find(x=>x.id===selected);
 const idx=generated(selected)?+selected.slice(1):-1,raw=c.parts[idx],target=pick2&&bodies.find(x=>x.id===pick2);
 const measured=b?`<small id="st-origin">${originXYZ(b)}</small>
 <label>Measure to<select aria-label="Measure to" onchange="Studio.act('measure',this.value)"><option value="">Second part…</option>${bodies.filter(o=>o.id!==selected).map(o=>`<option value="${esc(o.id)}" ${o.id===pick2?'selected':''}>${esc(o.label)} · ${esc(o.id)}</option>`).join('')}</select></label>
 ${target?`<div class="st-tip"><div id="st-measured">${measurementLabel(b,target)}</div><small>Origin to origin. Box gap gives a lower bound on clearance. Zero means the boxes touch or overlap.</small></div>`:''}`:'';
 return `<div class="st-flex"><b>Parts</b><span class="st-spacer"></span>${btn('<i class="ic ic-plus" aria-hidden="true"></i>Add part','add','flat')}</div>
 <select aria-label="Select part" onchange="Studio.act('pick',this.value)"><option value="">Select on model…</option>${bodies.map(o=>`<option value="${esc(o.id)}" ${o.id===selected?'selected':''}>${esc(o.label)} · ${esc(o.id)}</option>`).join('')}</select>
 ${b?`<div class="st-tip">${esc(b.label)} · ${esc(b.shape)}<br>${inv(b.size).map(v=>rnd(v*(units==='mm'?25.4:1))).join(' × ')} ${units}</div>${measured}
 ${raw?`<label>Name<input value="${esc(raw.name)}" onchange="Studio.edit('partName',this.value)"></label>
 <label>Local size · ${units}</label>${xyz('size',raw.size)}
 <label>Stowed center</label>${xyz('start',raw.start)}<label>Working center</label>${xyz('end',raw.end)}
 <div class="st-two"><label>Stowed °${fnum('a',raw.a,'num')}</label><label>Working °${fnum('b',raw.b,'num')}</label></div>${raw.hinge?'<small>Pivot motion. Editing an endpoint or angle converts travel to linear interpolation.</small>':''}
 <div class="st-flex">${btn('Fix at end','fixed','flat')}${btn('Duplicate','duplicate','flat')}${btn('Mirror Y','mirror','flat')}</div>`:
 c.detail?`<label>Offset both poses · ${units}</label>${xyz('move',c.delta[selected]||[0,0,0])}<small>Offsetting a single part leaves its neighbors in place. Recheck mating faces.</small>`:''}
 <div class="st-flex">${btn(focus?'Show all':'Isolate role','isolate')}${raw||c.detail?btn('Remove','remove','danger'):''}${btn('Done','deselect','flat')}</div>`:
 `<label>Frame · ${units}</label>${c.detail?`<div class="st-tip">27 × 28 in · Fixed reference rails</div>`:xyz('frame',c.frame,['Length','Width','Rail top'])}
 <div class="st-two"><label>Motors${fnum('motors',c.motors,'n')}</label><label>Mechanism DOF${fnum('dof',c.dof,'n')}</label></div>
 <small>Planning budgets. Update after mechanism changes.</small>`}
 ${raw?`<div class="st-flex">${btn('Set pivot','pivot')}${btn('Move parts','translate')}</div>`:''}
 ${btn('Swap a mechanism','swap','wide')}${btn('Edit piece path','route','wide')}`
}
const worstExtension=s=>Math.max(s.front,s.rear,s.left,s.right);
// The guide and the editable branch share the real Studio preset and Study inputs.
// Previewing a length never reads or mutates the active concept.
function pivotRun(lengthInches){
 const c=preset(3);
 c.frame[0]=lengthInches;
 validate(c);
 const settings={...StudyModel.defaults(),reach:7,tolerance:.25};
 StudyModel.setInputs(c,settings);
 c.note='The 7 in extension limit is a planning exercise. Check the game rules and loaded travel separately.';
 const motion=StudyModel.motion(c,settings);
 const station=sweep(c).stations.reduce((a,b)=>worstExtension(a)>=worstExtension(b)?a:b);
 return {c,motion,station}
}
function pivotStudy(lengthInches){
 const {c,motion,station}=pivotRun(lengthInches);
 const extension=motion.checks[1],nominal=motion.tests[0],stress=motion.tests.at(-1);
 // Side elevation in inches, with the frame center at X=0 and the floor at Z=0.
 const project=t=>fixed(c,t).parts.map(b=>({
  x:b.center[0]/inch,z:b.center[2]/inch,w:b.size[0]/inch,h:b.size[2]/inch,
  angle:b.angles[1],shape:b.shape,label:b.label,role:b.role
 }));
 return {peak:extension.value,peakPose:station.pct,end:motion.samples.at(-1).reach,
  limit:extension.limit,margin:extension.margin,allowance:stress.pad,stressMargin:stress.reach,
  samples:motion.samples,parts:project(station.t),over:nominal.exceeds,contacts:motion.pairs,
  pose:index=>project(index/(motion.samples.length-1))}
}
function openPivot(lengthInches){
 if(board.list.length>=49){toast('Board full. Export and remove a concept before adding another.');return false}
 let run;
 try{run=pivotRun(lengthInches)}catch(e){toast(e.message);return false}
 const {c,station}=run,baseName=c.name+' · '+lengthInches+' in frame';
 const taken=new Set(board.list.map(v=>v.name.trim().toLowerCase()));
 c.name=baseName;
 for(let i=2;taken.has(c.name.toLowerCase());i++)c.name=baseName+' ('+i+')';
 commit(()=>append(c),true);
 if(cur()!==c)return false;
 mode='design';traces=false;pose=station.pct;
 cameraAt('side');tab('home');
 return true
}
function checks(c){
 const {stations,peak,pairs}=sweep(c);
 const rows=[['Height','height'],['Lowest point','floor'],['Front','front'],['Rear','rear'],['Left','left'],['Right','right']];
 const chart=(field,access,legend)=>{
  const values=stations.map(access),max=Math.max(...values,1),points=values.map((n,i)=>4+i*4+','+(54-50*n/max)).join(' ');
  return `<div class="st-sweep-chart"><span>${legend}</span><b>${fmt(Math.max(...values))}</b>
   <svg viewBox="0 0 224 59" role="img" aria-label="${field} over 55 positions"><path d="M4 54 H220" stroke="var(--line)"/><polygon points="4,54 ${points} 220,54" fill="currentColor" opacity=".1"/>
   <polyline points="${points}" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linejoin="round"/><line class="st-travel-mark" x1="0" x2="0" y1="2" y2="55" stroke="var(--ink)" stroke-dasharray="3 2" transform="translate(${4+pose*2.16} 0)"/></svg><small>Stow</small><small>Deploy</small></div>`
 };
 const limits=c.checkLimits||[null,null],factor=units==='in'?1:inch;
 const inputs=limits.map((v,i)=>`<label>${i?'Extension':'Height'} · ${units}<input type="number" aria-label="Maximum ${i?'extension':'height'} in ${units==='in'?'inches':'millimeters'}" min="0" step="any" placeholder="No limit" value="${v===null?'':+(v*factor).toFixed(4)}" onchange="Studio.edit('limit${i}',this.value===''?null:this.valueAsNumber/${factor})"></label>`).join('');
 const failed=stations.filter(st=>(limits[0]!==null&&st.height>limits[0]+1e-7)||(limits[1]!==null&&worstExtension(st)>limits[1]+1e-7));
 const above=failed.length?btn(failed.length+'/55 over limit · inspect first','station-'+stations.indexOf(failed[0]),'danger wide'):limits.some(v=>v!==null)?'<small>Within the entered limits at all 55 sampled positions.</small>':'';
 const missed=pairs.filter(row=>!row.overview).length;
 const contacts=isRef(c)?'<small>Original CAD contacts excluded. Recheck flexible behavior and the loaded mechanism separately.</small>':`<div class="st-sweep-title"><b>Contact candidates</b><strong>${pairs.length}</strong></div>
  <small>${missed} between the three quick checks. Pairs include new or moved bodies only. Flexible net omitted. Boxes, profiles and cylinders may flag intended contacts. Select a pair to measure.</small>
  <div class="st-candidates">${pairs.slice(0,40).map((row,i)=>btn(`<b>${esc(row.labels[0])} / ${esc(row.labels[1])}</b><small>${(100*row.first/54).toFixed(1)}% · ${row.count}/55 positions${row.overview?'':' · transient'}</small>`,'pair-'+i,'flat wide')).join('')}</div>
  ${pairs.length>40?'<small>First 40 shown. Export all pairs for review.</small>':''}${pairs.length?btn('Export pairs · CSV','contacts','wide'):''}`;
 return `<div class="st-sweep-title"><b>Motion envelope</b><small>55 positions</small></div>
 ${chart('Extension',worstExtension,'Max extension')}
 <div class="st-limits">${inputs}</div>${above}
 <small>Limits apply throughout travel. Extension is measured from each frame edge. Excludes bumpers and payload. Select a row to view the extreme.</small>
 <div class="st-extremes">${rows.map(([name,key])=>{
  const st=peak[key];return btn(`<span>${name}</span><b>${fmt(st[key])}</b><small>${Math.round(st.pct)}%</small>`,'station-'+stations.indexOf(st),'flat wide')
 }).join('')}</div>
 ${peak.floor.floor<-.005?btn('Below carpet · inspect','station-'+stations.indexOf(peak.floor),'danger wide'):''}
 ${btn('Export motion · CSV','motion','wide')}${contacts}`
}
function inspector(){
 const c=cur(),r=scanned[0],root=$('#st-right'),y=root.scrollTop;
 const header=`<span class="st-small">${mode==='compare'?'Editing left concept':isRef(c)?'Archived assembly':'Concept layout'}</span><input aria-label="Concept name" class="st-name" value="${esc(c.name)}" onchange="Studio.edit('name',this.value)">
 <div class="st-switch">${[['edit','Design'],['check','Checks'],['notes','Notes']].map(([k,v])=>btn(v,k,activeTab===k?'on':'flat')).join('')}</div>`;
 let html='';
 if(activeTab==='edit'){
  if(c.origin)html+=btn('Use in agent review','return','mint wide');
  if(!selected&&r.f)html+=`<div class="st-kpis"><div><small>${c.q.burst?'Burst':'Sustained'} · est.</small><strong>${r.f.rate.toFixed(1)} <i>BPS</i></strong></div><div><small>Entries · 3 s</small><strong>${r.entries} <i>/ 56</i></strong></div></div>
  ${c.q.burst?`<label>Compression<select class="motion-choice" aria-label="Compression" onchange="Studio.edit('compression',+this.value)">${compressionOptions(c.q)}</select></label>${compressionMode(c.q)===2?'<small>Independent slide study · intake stays down while firing.</small>':''}`:''}
  ${c.q.burst&&usesArm(c.q)?`<label>Intake control<select class="motion-choice" aria-label="Intake control" onchange="Studio.edit('control',+this.value)">${liftControlOptions(c.q)}</select></label>`:''}
  ${btn(PLAY+'Animate 3D fuel flow','flow','mint wide')}${btn('Archived CAD & studies','archive-f','flat wide')}
  <div class="st-two"><label>Hood travel °${fnum('hood',c.q.hood,'n')}</label><label>HUB gap · in${fnum('gap',c.q.gap,'n')}</label></div><label ${c.q.burst&&!usesArm(c.q)?'hidden':''}>${c.q.burst?'Lift limit':'Ground pickup nip'} · <output>${c.q.burst?c.q.lift+'°':(c.q.nip/100).toFixed(2)+' in'}</output><input aria-label="Intake setting" type="range" min="0" max="${c.q.burst?108:125}" value="${c.q.burst?c.q.lift:c.q.nip}" oninput="this.previousElementSibling.textContent=${c.q.burst?"this.value+'°'":"(this.value/100).toFixed(2)+' in'"}" onchange="Studio.edit('${c.q.burst?'lift':'nip'}',+this.value)"></label><small>${c.q.burst?'Unassisted '+r.f.burstRate.toFixed(1)+' BPS · longest gap '+r.f.schedule.gap.toFixed(2)+' s':r.f.inlet.gap.toFixed(2)+' in gap · '+r.f.limit+' limited'}. Closing the simulation saves its settings here.</small>`;
  if(!selected&&c.revision==='E')html+=`<div class="st-tip">Archived Dumper E geometry. Open the archived F revision to compare the split floor and fuel simulation.</div>${btn('Open archived F','latest','mint wide')}`;
  else if(!selected&&!r.f)html+=`<p>${esc(c.reason)}</p>${c.detail?'<div class="st-tip">Geometry changed. Original flow and packing results are disabled.</div>':''}`;
  html+=editor(c)
 }else if(activeTab==='check'){
  html=checks(c)+pairRows(metrics(c,r).slice(1,6))+`<div class="st-tip">${esc(c.risk)}</div>`;
  html+=`<b>Stowed footprint</b><p>${r.outside.length?r.outside.length+' bounding boxes outside frame.':'No boxes outside frame.'} Bumpers excluded. Lowest point in sampled poses · ${fmt(r.low)}.</p>`;
  if(r.outside.length)html+=r.outside.slice(0,8).map(k=>`<button data-body="${esc(k)}">${esc(k)}</button>`).join(' ');
  if(r.f)html+=pairRows(metrics(c,r).slice(6,13))+'<small>Loaded runs use individual fuel contacts and a seeded bridge model. Check the predicted gap and exit rate against high-speed video.</small>'
 }else html=`<label>Why this architecture<textarea onchange="Studio.edit('reason',this.value)">${esc(c.reason)}</textarea></label><label>Reject if / test first<textarea onchange="Studio.edit('risk',this.value)">${esc(c.risk)}</textarea></label><label>Revision request<textarea onchange="Studio.edit('note',this.value)" placeholder="Keep the chassis. Replace only the intake…">${esc(c.note)}</textarea></label>${btn('Export agent edit request','request','mint wide')}${btn('Find reference robots','research','wide')}`;
 root.innerHTML=header+html+'<hr><div class="st-flex">'+btn('Save view','png','flat')+btn('Delete concept','delete','danger')+'</div>';root.scrollTop=y;
 root.querySelectorAll('[data-body]').forEach(e=>e.onclick=()=>{showPose(0);focus='';cut=false;act('pick',e.dataset.body);display()})
}
function syncPath(c){
 const v=c.q.hood;
   if(isRef(c)&&!c.customPath&&Number.isInteger(v)&&v>=0&&v<=10){
    const plan=flowPlan(ref,{...c.q,burst:0,nip:c.q.burst?73:c.q.nip}),path=plan.path,tail=path.slice(-16).filter((_,i)=>i%3===0);
    const [x,z]=tail.at(-1),theta=(60-v)*Math.PI/180;
    c.path=path.slice(0,21).filter((_,i)=>![1,2,4,13].includes(i)).map(([x,z])=>[x,0,z]).concat(tail.map(([x,z])=>[x,0,z]),[[x-7*Math.cos(theta),0,z+7*Math.sin(theta)]])
   }
}
function edit(k,v){
 const c=cur(),partIndex=+selected.slice(1),b=c.parts[partIndex];load=false;
 commit(()=>{
  if(k==='limit0'||k==='limit1'){
   c.checkLimits??=[null,null];c.checkLimits[+k.at(-1)]=v
  }
  else if(['name','risk','note','reason'].includes(k))c[k]=v.trim().slice(0,k==='note'?3000:400);
  else if(k==='partName')b.name=v.slice(0,70);
  else if(['motors','dof'].includes(k))c[k]=v;
  else if(k==='compression'){
   c.q.compression=v;c.q.assist=+!!v;if(usesArm(c.q)&&!c.q.lift)c.q.lift=inletDefaults.lift
  }
  else if(['hood','gap','nip','lift','control'].includes(k)){
   c.q[k]=v;
   if(k==='lift')c.q.assist=+(v>0);else if(k!=='gap'&&k!=='control')syncPath(c)
  }
  else if(k==='a'||k==='b'){delete b.hinge;b[k]=v}
  else{
   const i=Number(k.slice(-1)),field=k.slice(0,-1);
   if(field==='frame')c.frame[i]=v;
   else if(field==='move'){
    const delta=c.delta[selected]||[0,0,0];delta[i]=v;
    if(delta.some(Boolean))c.delta[selected]=delta;else delete c.delta[selected]
   }else{
    if(field!=='size')delete b.hinge;
    b[field][i]=v;
    const axis={roller:1,post:2,wheel:0}[b.shape];
    if(field==='size'&&axis!==undefined&&i!==axis)b.size[3-axis-i]=v;
   }
  }
 },false,true)
}
function popup(title,body){
 const d=$('#st-pop');d.innerHTML=`<div class="st-flex"><h2 id="st-pop-heading">${title}</h2><span class="st-spacer"></span>${btn('<i class="ic ic-close" aria-hidden="true"></i>','close','flat','aria-label="Close"')}</div>${body}`;
 if(!d.open)d.showModal()
}
// A pivot is a real circular travel constraint. It changes both position
// and angular travel. Opposite handed pairs can share a pivot axis.
function transform(c,index,operation,values,group){
 if(!['pivot','translate'].includes(operation))throw Error('Unknown motion operation.');
 const anchor=c.parts[index];
 if(!anchor||!Array.isArray(values)||values.length!==3||!values.every(Number.isFinite))throw Error('Enter all three numeric values.');
 const next=copy(c),[x,y,z]=values;
 for(const [i,b] of next.parts.entries()){
  if(i!==index&&(!group||b.role!==anchor.role))continue;
  if(operation==='pivot'){
   b.hinge=[x,y,z];
   b.end=swing(b.start,b.hinge,1);b.b=b.a+z
  }else{
   for(const k of ['start','end'])b[k]=b[k].map((v,i)=>v+values[i]);
   if(b.hinge){b.hinge[0]+=x;b.hinge[1]+=z}
  }
 }
 validate(next);return next.parts
}
function transformDialog(c,b,operation){
 const pivot=operation==='pivot',factor=units==='in'?1:inch;
 const labels=pivot?['Pivot X','Pivot Z','Travel °']:['ΔX','ΔY','ΔZ'];
 const values=pivot?b.hinge||[b.start[0],b.start[2],b.b-b.a]:[0,0,0];
 popup(pivot?'Set pivot motion':'Translate parts',`
 <p>${esc(b.name)} · ${units}. ${pivot?'Rotate about the Y axis from the stowed pose. Positive travel moves the +X end down. This replaces the working pose.':'Move both endpoints and any pivot by the same offset. The piece path stays in place.'}</p>
 <div class="st-triple">${labels.map((txt,i)=>`<label>${txt}<input id="st-shift${i}" type="number" step="any" value="${+(values[i]*(pivot&&i===2?1:factor)).toFixed(5)}"></label>`).join('')}</div>
 <label>Apply to<select id="st-shift-group"><option value="one">Selected part only</option><option value="role">All ${roles[b.role].toLowerCase()} sketch parts (${c.parts.filter(x=>x.role===b.role).length})</option></select></label>
 <p>The reference assembly and chassis are excluded. Inspect the full sweep after changes.</p>
 <p id="st-shift-error" role="alert"></p>${btn('Apply','apply-'+operation,'mint')}`)
}
function fromLayout(c){
 if(retired(c))throw Error('This sample is no longer available.');
 return {option:c.option,name:c.name,risk:c.risk,reason:c.reason,frame:c.frame,motors:c.motors,dof:c.dof,parts:c.parts,path:c.path}
}
function agentBoard(j){
 const rows=j.concepts.map(v=>validate({...fromLayout(copy(v)),id:uid(),origin:j.id,ticket:j.ticket,note:''}));
 clear();mode='compare';
 const idx=Math.max(0,rows.findIndex(x=>x.option===j.results[1].selected_architecture));
 if(!rows.length)return toast('This run has no concepts to inspect.');
 const preferred=c=>c.origin===j.id&&c.ticket===j.ticket;
 let prior=board.list.findIndex(c=>preferred(c)&&c.option===rows[idx].option);
 if(prior===-1)prior=board.list.findIndex(preferred);
 if(prior>=0){board.i=prior;board.j=board.list.findIndex((c,i)=>i!==prior&&c.origin===j.id&&c.ticket===j.ticket);if(board.j<0)board.j=prior?0:Math.min(1,board.list.length-1)}
 else{if(board.list.length+rows.length>48)return toast('Export the board and clear some concepts first.');remember(copy(board));const previous=board.i;board.i=board.list.length+idx;board.j=rows.length>1?board.list.length+(idx?0:1):previous;board.list.push(...rows)}
 save();WB.mode='human';tab('home')
}
let pending=null;
async function returnSelection(c){
 try{
  
  const j=await api('runs/'+c.origin);
  if(j.ticket!==c.ticket||j.gate!=='archetype')return toast('This review has advanced. Use the current saved run.');
  const i=j.results[1].architecture_options.findIndex(v=>v.id===c.option);
  if(i<0||c.parts.length<3||c.parts.length>60||c.path.length<2||!c.reason||!c.risk)throw Error('Provide 3–60 parts, a path, a reason and a failure test.');
  pending={ticket:j.ticket,layout:copy(fromLayout(c))};WB.run=j;WB.section='overview';tab('run');
  const f=$('#decision-form');f.elements.namedItem('choice').value=String(i);
  const n=f.elements.namedItem('note');n.value=[n.value,Desk.decision(c)].filter(Boolean).join('\n');f.oninput();
  f.insertAdjacentHTML('afterbegin','<p id="st-attachment" class="callout">Edited layout attached · '+esc(c.name)+'. Confirm its matching architecture to use it.</p>');f.scrollIntoView({block:'start'})
 }catch(e){toast(e.message)}
}
function attach(j,d){if(pending&&j.ticket===pending.ticket&&$('#st-attachment')&&d.choice===pending.layout.option&&!d.revise)d.layout=pending.layout}
function replaceRole(c,donor,role){
 const modules=donor.parts.filter(b=>b.role===role);
 if(!modules.length)throw Error('Choose a sketch with that mechanism.');
 if(c.detail)for(const b of reference(c).parts)if(b.role===role&&!c.omit.includes(b.id))c.omit.push(b.id);
 c.parts=c.parts.filter(b=>b.role!==role).concat(copy(modules));
 c.risk='Check '+roles[role].toLowerCase()+' interfaces, path, power and motor budget after swap with '+donor.name.slice(0,100)+'.';c.path=[];
}
function output(c){
 const m=source(c),start=placed(c,m,0),end=placed(c,m,1);
 return end.map((b,i)=>({id:b.id,name:b.label,role:b.role,shape:b.shape,size:inv(b.size),start:inv(start[i].center),end:inv(b.center),a:start[i].angles[1],b:b.angles[1],xy:b.xy,profile:b.profile?.map(l=>l.map(inv)),color:b.color}))
}
function scad(c){
 return '// BEAN | rough layout | dimensions converted to mm\nworking=true;\n$fn=36;\nscale([25.4,25.4,25.4]){\n'+output(c).map(b=>{
  const [x,y,z]=b.size,axis={roller:1,post:2,wheel:0}[b.shape],col=b.color.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
  const geom=b.profile?(b.xy?'':'rotate([90,0,0])')+'linear_extrude(height='+(b.xy?z:y)+',center=true)difference(){'+b.profile.map(l=>'polygon('+JSON.stringify(l)+');').join('')+'}':b.shape==='box'?'cube(['+b.size+'],center=true);':'rotate(['+['0,90,0','90,0,0','0,0,0'][axis]+'])cylinder(d='+(axis===0?y:x)+',h='+b.size[axis]+',center=true);';
  return 'color(['+col+'])translate(working?['+b.end+']:['+b.start+'])rotate([0,working?'+b.b+':'+b.a+',0])'+geom
 }).join('\n')+'\n}';
}
function csvCell(v){
 if(typeof v!=='string')return String(v);
 const s=/^\s*[=+@-]|^[\t\r\n]/.test(v)?"'"+v:v;
 return '"'+s.replaceAll('"','""')+'"'
}
function exportFile(k){
 const c=cur(),file=c.name.replace(/[^a-z0-9_-]/gi,'-').slice(0,64)||'concept';
 function json(x,n){downloadBlob(JSON.stringify(x,null,x===board?0:2),n+'.json','application/json')}
 if(k==='save')json(board,'BEAN-board');
 if(k==='motion'||k==='contacts'){
  const s=sweep(c),data=k==='motion'?
    [['deployment_pct','height_in','floor_in','front_in','rear_in','left_in','right_in','edited_pair_candidates'],...s.stations.map(st=>[st.pct,st.height,st.floor,st.front,st.rear,st.left,st.right,st.collisions].map(n=>+n.toFixed(5)))]:
    [['body_a','name_a','body_b','name_b','first_pct','last_pct','contact_samples_of_55','absent_from_three_pose_screen'],...s.pairs.map(row=>[row.a,row.labels[0],row.b,row.labels[1],rnd(100*row.first/54),rnd(100*row.last/54),row.count,!row.overview])];
  downloadBlob(data.map(row=>row.map(csvCell).join(',')).join('\r\n'),file+'-'+k+'.csv','text/csv')
 }
 if(k==='metrics'){
  const vals=board.list.map(c=>{const r=stats(c);return [c.name,...c.frame,c.dof,c.motors,...r.tops.map(rnd),rnd(r.extension),...(r.f?[c.q.gap,r.f.rpm,rnd(r.f.rate),r.entries,rnd(r.f.speed),r.f.rate?rnd(r.f.amps):'',c.q.burst?'burst':'continuous',c.q.burst&&usesArm(c.q)?c.q.lift:0,rnd(r.f.burstRate),c.q.burst?rnd(r.f.schedule.peak):'',rnd(r.f.period),c.q.burst?compressionModes[compressionMode(c.q)].name:'',r.f.schedule.stowTime!=null?rnd(r.f.schedule.stowTime):'']:Array(13).fill(''))]});
  downloadBlob('name,length_in,width_in,rail_top_in,dof,motor_budget,stow_in,mid_in,work_in,extension_in,gap_in,drum_rpm,modeled_feed_bps,modeled_entries_3s,exit_m_s,estimated_A_without_lift,mode,lift_deg,base_burst_bps,peak_bps,duration_s,compression,stow_s\r\n'+vals.map(row=>row.map(csvCell).join(',')).join('\r\n'),'BEAN-estimates.csv','text/csv')
 }
 if(k==='request')json({task:'Apply the change request to the selected robot only. Preserve every unaffected component. Verify the manual, packaging, swept travel, game-piece path, changes to power and handoffs. Flag missing evidence. Return a JSON array containing one revised block model in the supplied format, with no markdown. If request is empty, propose the mechanically simplest viable alternative.',request:c.note||'',design_review:Desk.decision(c),model:fromLayout(c),assembly_in:output(c),contract:DB.studioContract.slice(DB.studioContract.indexOf('The file is a JSON array.'))},file+'-request');
 if(k==='scad')downloadBlob(scad(c),file+'.scad');
 if(k==='png'){
  if(frameId){cancelAnimationFrame(frameId);paint()}
  const cv=views[0].canvas,out=document.createElement('canvas');out.width=cv.width;out.height=cv.height;const ctx=out.getContext('2d');ctx.fillStyle='#f5f8fa';ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(cv,0,0);out.toBlob(b=>b?downloadBlob(b,file+'.png','image/png'):toast('Image could not be encoded. Reduce the view size and try again.'))
 }
 if(k==='step')saveSample()
}
function importFile(){
 const input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=async()=>{
  try{
   const f=input.files[0];if(!f)return;if(f.size>5e6)throw Error('Board exceeds 5 MB');
   const data=JSON.parse(await f.text());
   if(state.tab!=='home'||!$('#st-pop'))return;
   if(Array.isArray(data)){
    if(board.list.length>=49)throw Error('Board full. Export and remove a concept before adding another.');
    if(!data.length||data.length+board.list.length>49)throw Error('Choose 1–'+(49-board.list.length)+' layouts or make more room on this board.');
    const added=data.map(r=>validate({...fromLayout(r),id:uid(),note:''}));
    commit(()=>{const start=board.list.length;board.list.push(...added);board.j=added.length>1?start+1:board.i;board.i=start},true)
   }else{
    if(Array.isArray(data?.list)&&data.list.length&&data.list.every(retired))throw Error('This sample is no longer available.');
    imported=restoreBoard(data);
    const room=49-board.list.length;
    popup('Import board',`<p>${imported.list.length} concepts in ${esc(f.name)}. Selected design · ${esc(imported.list[imported.i].name)}.</p><p>Merge keeps your ${board.list.length} concepts. Replace can be undone until you leave this session.</p>
     <div class="st-menu">${btn('Merge concepts','merge','mint',room<imported.list.length?'disabled':'')}${btn('Replace board','replace')}${btn('Cancel','close','flat')}</div>${room<imported.list.length?'<p>Only '+room+' slots available for a merge.</p>':''}`)
   }
  }catch(e){toast(e.message)}
 };input.click()
}
function act(k,v){
 const c=cur(),idx=+selected.slice(1),b=c.parts[idx],d=$('#st-pop');
 if(dirty&&['latest','swap','route','export','add','delete','new','flow','request','png','pivot','translate','recovery'].includes(k)){display();return act(k,v)}
 if(k==='close'){imported=null;return d.close()}
 if(k==='recovery')return recovery();
 if(k==='prior'||k==='broken'){
  try{
   const raw=localStorage.getItem(k==='prior'?backupKey:key);
   if(raw!=null)downloadBlob(raw,'BEAN-'+k+'.json','application/json');
   else toast('That saved version is no longer available.')
  }catch{toast('Browser storage is unavailable.')}
  return
 }
 if(k==='recover'&&unreadable){
  unreadable=false;save();unreadable=!storage;d.close();return display()
 }
 if(k==='latest'){
  const i=currentIndex(board);
  mode='design';clear();net=true;
  if(i<0){
   if(board.list.length>=49)return toast('Export your board and remove one concept to make room for Dumper F.');
   return commit(()=>append(preset(0)),true)
  }
  return i===board.i?display():choose(i)
 }
 if(k==='new')return popup('New concept',`<div class="st-menu">${btn('Start from a game manual','brief','mint')}${[5,0,1,2,3,4].map(i=>btn(i===5?'Blank chassis':i===0?'Dumper F · archive':preset(i).name,'start-'+i)).join('')}</div><p>Use a starter model or a blank chassis. Studio saves your work in this browser.</p>`);
 if(k==='brief'||k==='research'){if(d.open)d.close();return tab(k==='brief'?'create':'robots')}
 if(k.startsWith('start-')){d.close();mode='design';return commit(()=>append(preset(+k.slice(6))),true)}
 if(k==='choose')return choose(+v);
 if(k==='peer'){if(!board.list[+v]||+v===board.i)return;board.j=+v;save();return display()}
 if(k==='fork')return fork();
 if(k==='compare'){mode=mode==='compare'?'design':'compare';clear();return display()}
 if(k==='undo'||k==='redo')return history(k==='redo');
 if(k==='delete')return popup('Remove concept?',`<p>${esc(c.name)} will leave the board. You can undo this action.</p>${btn('Remove concept','confirm','danger',board.list.length===1?'disabled':'')}`);
 if(k==='confirm'){d.close();return commit(()=>{board.list.splice(board.i,1);board.i=0;board.j=board.list.length>1?1:0},true)}
 if(k==='units'){units=units==='in'?'mm':'in';return display()}
 if(k==='sample')return tab('reference');
 if(k==='archive-f')return tab('reference-f');
 if(k==='flow'){stop();$('#st-play').innerHTML=PLAY;return $('#open-flow').click()}
 if(k==='focus'){
  const match=v==='feeder'?feeder:b=>b.role===v;
  if(v&&!source(c).parts.some(match)&&!(mode==='compare'&&source(peer()).parts.some(match))){
   toast('No '+v+' parts in this view.');focus=''
  }else focus=v;
  selected='';pick2=null;load=false;return display()
 }
 if(k==='isolate'){load=false;cut=false;pick2=null;const obj=source(c).parts.find(p=>p.id===selected);focus=focus?'':obj.role;return display()}
 if(k==='cut'||k==='path'||k==='net'){if(k==='path'&&!traces&&!c.path.length&&mode==='design')return act('route');if(k==='cut')cut=!cut;if(k==='path')traces=!traces;if(k==='net')net=!net;return display()}
 if(k==='play')return toggleMotion();
 if(k==='pose'||k==='stow'||k==='deploy'){showPose(k==='pose'?v:k==='stow'?0:100);return}
 if(k==='load'){
  if(c.q.hood)return toast('Set hood travel to 0° for the checked load pose.');
  if(focus){focus='';load=true;net=true;pose=100;return display()}
  if(!load)net=true;showPose(100,!load);if(selected)inspector();return
 }
 if(['iso','top','side','end','fit'].includes(k))return cameraAt(k);
 if(['edit','check','notes'].includes(k)){activeTab=k;inspector();$('#st-right').scrollTop=0;return}
 if(k==='measure'){pick2=v||null;if(pick2){focus='';cut=false;net=true;return display()}inspector();return queue()}
 if(k.startsWith('station-')||k.startsWith('pair-')){
  const s=sweep(c),index=+k.split('-')[1],pair=k.startsWith('pair-')&&s.pairs[index];
  const st=s.stations[pair?pair.first:index];if(!st)return;
  if(pair){selected=pair.a;pick2=pair.b;activeTab='edit'}
  else{selected='';pick2=null}
  pose=st.pct;load=false;cut=false;focus='';net=true;display();
  if(pair)$('#st-right').scrollTop=0;
  return
 }
 if(k==='pick'||k==='deselect'){
  selected=v||'';pick2=null;activeTab='edit';
  if(selected&&(focus||cut)){focus='';cut=false;return display()}
  inspector();return queue()
 }
 if(k==='add')return popup('Add a part',`<label>Mechanism<select id="st-role">${Object.entries(roles).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label><div class="st-menu">${['Box','Roller · Y','Post · Z','Wheel · X'].map((s,i)=>btn(s,'add-'+i)).join('')}</div><p>Click the new part to edit its size and both poses.</p>`);
 if(k.startsWith('add-')){
  const i=+k.slice(4),shape=['box','roller','post','wheel'][i],role=$('#st-role').value;d.close();
  return commit(()=>{clear();selected='p'+c.parts.length;c.parts.push(part(roles[role]+' '+shape,role,shape,[[8,1,2],[2,18,2],[2,2,8],[4,2,4]][i],[0,0,22]))})
 }
 if(k==='fixed'||k==='duplicate'||k==='mirror'||k==='remove')return commit(()=>{
  if(k==='fixed'){delete b.hinge;b.start=[...b.end];b.a=b.b}
  if(k==='mirror'){const p=copy(b);p.start[1]*=-1;p.end[1]*=-1;p.name=(p.name.slice(0,60)+' · mirror');selected='p'+c.parts.length;pick2=null;c.parts.push(p)}
  if(k==='duplicate'){pick2=null;const p=copy(b);if(p.hinge)p.hinge[1]+=3;p.start[2]+=3;p.end[2]+=3;selected='p'+c.parts.length;c.parts.push(p)}
  if(k==='remove'){if(generated(selected))c.parts.splice(idx,1);else c.omit.push(selected);selected='';pick2=null;focus=''}
  load=false
 });
 if(k==='swap'){
  popup('Swap a mechanism',`<label>From<select id="st-donor">${options(board.i,board.j,true)}</select></label><label>Replace<select id="st-role">${Object.entries(roles).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label><p>Creates a new branch using the donor’s coordinates. Choose a block model as the donor. Recheck interfaces and redraw the path.</p>${btn('Create hybrid','hybrid','mint',!board.list.some(v=>v!==c&&v.parts.length)?'disabled':'')}`);
  const from=$('#st-donor'),role=$('#st-role');
  from.onchange=()=>{const v=board.list[+from.value];role.innerHTML=Object.entries(roles).filter(([k])=>v?.parts.some(p=>p.role===k)).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('')};
  return from.onchange()
 }
 if(k==='hybrid'){
  const donor=board.list[+$('#st-donor').value],role=$('#st-role').value,next=copy(c);
  try{replaceRole(next,donor,role)}catch(e){d.querySelector('p').textContent=e.message;return}
  next.name=c.name.slice(0,72)+' + '+roles[role];next.id=uid();d.close();return commit(()=>append(next),true)
 }
 if(k==='pivot'||k==='translate')return transformDialog(c,b,k);
 if(k==='apply-pivot'||k==='apply-translate'){
  const op=k.slice(6),factor=units==='in'?1:inch;
  const values=[0,1,2].map(i=>$('#st-shift'+i).valueAsNumber/(op==='pivot'&&i===2?1:factor));
  try{
   const next=transform(c,idx,op,values,$('#st-shift-group').value==='role');
   d.close();load=false;return commit(()=>{c.parts=next})
  }catch(e){$('#st-shift-error').textContent=e.message;return}
 }
 if(k==='route')return popup('Piece path',`<p>Enter one X, Y, Z center per line in ${units}, from pickup to release in the working pose. Clear to remove.</p><textarea id="st-route" aria-label="Path points" rows="8">${c.path.map(p=>p.map(x=>+(x*(units==='in'?1:inch)).toFixed(6)).join(', ')).join('\n')}</textarea><p id="st-route-error" role="alert"></p>${btn('Apply path','apply','mint')}`);
 if(k==='apply'){
  const route=$('#st-route').value.trim(),factor=units==='in'?1:inch;
  const points=route?route.split(/\n/).filter(l=>l.trim()).map(l=>l.trim().split(/\s*,\s*|\s+/).map(n=>n===''?NaN:Number(n)/factor)):[];
  if(points.length===1||points.length>24)return $('#st-route-error').textContent='Enter 2–24 points or clear the field.';
  const issue=points.findIndex(pt=>pt.length!==3||pt.some(x=>!Number.isFinite(x)||Math.abs(x)>200));
  if(issue!==-1)return $('#st-route-error').textContent='Check point '+(issue+1)+'. Enter three values within ±'+200*factor+' '+units+'.';
  d.close();traces=!!points.length;return commit(()=>{c.customPath=true;c.path=points})
 }
 if(k==='return')return returnSelection(c);
 if(k==='contract') {d.close();return downloadBlob(DB.studioContract,'BEAN-concept-board.md')}
 if(k==='export')return popup('Export',`<div class="st-menu"><button type="button" class="st-btn" onclick="tab('cad')">Onshape handoff</button>${btn('Board · JSON','save','mint')}${btn('All estimates · CSV','metrics')}${btn('Motion envelope · CSV','motion')}${btn('Current view · PNG','png')}${btn('Current model · OpenSCAD','scad')}${btn('Agent edit request · JSON','request')}${btn('Agent layout instructions · MD','contract')}${isRef(c)?btn('Original Dumper F · STEP bundle','step'):''}</div><p>Board files include all branches. OpenSCAD uses the current part definitions and both endpoints. The original STEP bundle and reviewed run exports are separate from Studio edits.</p>`);
 if(k==='import')return importFile();
 if((k==='merge'||k==='replace')&&imported){
  const src=imported;imported=null;d.close();
  return commit(()=>{
   if(k==='replace')board=src;
   else{
    const n=board.list.length;board.j=board.i;board.i=n+src.i;
    board.list.push(...src.list)
   }
  },true)
 }
 if(['save','metrics','request','scad','png','step','motion','contacts'].includes(k)){if(d.open)d.close();return exportFile(k)}
}
function start(){document.body?.classList.add('studio-open');display()}
function leave(){dirty=false;imported=null;dispose();document.body?.classList.remove('studio-open')}
document.addEventListener('keydown',e=>{
 if(!$('#studio')||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea,[contenteditable]'))return;
 const k=e.key.toLowerCase(),cmd=e.ctrlKey||e.metaKey;
 if(cmd&&(k==='z'||k==='y')){e.preventDefault();history(e.shiftKey||k==='y')}
 else if(!cmd&&!e.altKey&&['d','f','c'].includes(k)){e.preventDefault();act({d:'fork',f:'fit',c:'compare'}[k])}
});
return {start,leave,act,edit,retired,preview,envelope,sweep,measure,transform,compare:()=>mode="compare",thumb,commit,append,choose,syncPath,agentBoard,attach,stats,preset,pivotStudy,openPivot,output,scad,validate,replaceRole,source,fixed,board:()=>board};
})();
WB.brief.studio_mode=WB.brief.studio_mode||'board';
const legacyCapture=captureBrief;
captureBrief=function(){legacyCapture();if(!WB.brief.studio_mode)WB.brief.studio_mode='board'};
const oldTask=taskPrompt;
taskPrompt=function(){return oldTask()+'\nAfter priority approval, generate the concept board described in workbench/CONCEPTS.md. Give the human the JSON array for Studio import. Wait for their choice before detailing it.'};
