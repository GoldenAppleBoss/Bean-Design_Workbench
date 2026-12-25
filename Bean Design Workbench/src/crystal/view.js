(async()=>{
const $=k=>document.getElementById(k),T=THREE,M=CrystalMotion,model=Strata,parts=model.make(),V=T.Vector3;
if(new URLSearchParams(location.search).get('game')==='crystal')return location.replace('../../play/index.html?game=crystal&robot=strata');
const practice=false,canvas=document.querySelector('canvas');
const slowdown=()=>({gem:4,jewel:4,slot:6,handoff:4,intake:4,grip:5,high:3,low:2,linkage:3}[mode]||1);
let mode,elapsed=0,playing=false,hold=0,dirty=true,last=0,distance=1,yaw=-1.01,pitch=.49,pose;
const stage=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.15,1800),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.outputColorSpace=T.SRGBColorSpace;
camera.up.set(0,0,1);
stage.add(new T.HemisphereLight(0xe6f4ff,0x9ba4ba,1.64));
for(const [x,y,z,power,color] of [[40,-70,110,2.18,0xfff6e4],[-80,50,55,1.62,0xc0edff],[12,53,30,.6,0xe9f3ff]]){
 const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);stage.add(light)
}
const stock=new Map(),box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);
function paint(color){
 if(!stock.has(color))stock.set(color,new T.MeshStandardMaterial({color,roughness:.53,metalness:color==='#b4c6d5'?.52:.23}));
 return stock.get(color)
}
const root=new T.Group();stage.add(root);
const assembly=await BeanR9.load('onyx-r9.bin?v=14'),rig=BeanR9.rig(T,assembly);root.add(rig);
const labels=new T.Group();root.add(labels);
model.decorate(T,labels)
const floor=new T.GridHelper(470,94,0x608595,0x6d8c9f);
floor.rotation.x=Math.PI/2;floor.material.transparent=true;floor.material.opacity=.16;stage.add(floor);
const sh=document.createElement('canvas');sh.width=sh.height=128;
const ctx=sh.getContext('2d'),g=ctx.createRadialGradient(64,64,12,64,64,64);
g.addColorStop(0,'rgba(2,6,13,.83)');g.addColorStop(.6,'rgba(2,6,13,.6)');g.addColorStop(1,'rgba(2,6,13,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
const shadow=new T.Mesh(new T.PlaneGeometry(64,58),new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false}));shadow.position.z=.06;stage.add(shadow);
const ringGeom=new T.TorusGeometry(4.5,1,18,68);
const rings=Array.from({length:4},()=>{const m=new T.Mesh(ringGeom,paint(0xff9126));stage.add(m);return m});
let elements={},field=new T.Group();stage.add(field);
const range=(x,a,b)=>Math.max(a,Math.min(b,x));
function assemble(data){
 const group=new T.Group();
 for(const [id,rgb,v,ix] of data){
  const col=rgb.join();
  let color=({'255,0,0':0xd74458,'255,255,0':0xffca32,'0,255,0':0x39b97e,'97,97,97':0x9eaebe,'56,0,56':0x9c5ade,'255,97,0':0xf18423,'43,13,0':0xb86632,'26,26,26':0x334659})[col]??new T.Color(...rgb.map(k=>k/255)).convertSRGBToLinear();
  if([326,327,332,333,337,344].includes(id))color=0xb86732;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(v.map(k=>k/100),3));geometry.setIndex(ix);
  const flat=geometry.toNonIndexed();flat.computeVertexNormals();geometry.dispose();
  const mat=paint(color);mat.side=T.DoubleSide;
  const o=new T.Mesh(flat,mat);o.userData.id=id;group.add(o)
 }
 return group
}
let drive={x:0,y:0,a:0},aligning=false,attempt=false,keys=new Set();
const isExit=()=>mode==='climb'||mode==='traverse'||mode==='summit';
const survey=()=>['low','high','grip','linkage'].includes(mode);
const modeKey=()=>survey()||mode==='gem'?'cave':isExit()?'exit':mode;
function setField(){
 field.clear();if(elements.gemstone)elements.gemstone.removeFromParent();
 const k=modeKey(),o=elements[k];
 if(!o)return;
 o.position.set(0,0,0);o.rotation.z=0;
 if(k==='cave'){
  const high=mode==='high'||mode==='linkage';o.rotation.z=Math.PI-(high?3*Math.PI/4:Math.PI/8);
  o.position.x=M.target[mode]+(high?12.177:mode==='gem'?0:32.5);
  if(survey()){elements.gemstone.rotation.set(0,0,0);elements.gemstone.position.set(o.position.x,0,32.125);field.add(elements.gemstone)}
 }else if(k==='slot')o.position.x=32;

 else if(k==='jewel')o.position.x=M.target.jewel;
 else {
  const shift=Number($('rung').value)-47.945
  o.scale.x=mode==='traverse'||mode==='summit'?-1:1;o.position.x=M.target.climb;o.position.z=shift
  for(const mesh of o.children)mesh.position.z=shift&&[327,328,335,336,339,344].includes(mesh.userData.id)?55.5-55.68-shift:shift&&[322,323,325,330,333,337,338,341,342,343].includes(mesh.userData.id)?70.4-70.63-shift:0
 }
 field.add(o);if(mode==='gem'||mode==='jewel')field.add(elements.gemstone)
}
const show=(id,yes)=>$(id).hidden=!yes;
for(const [k,v] of Object.entries(M.names))if(!practice||k!=='cad')$('mode').add(new Option(v,k));
BeanR9.systems.forEach((n,i)=>{if(i)$('group').add(new Option(n,'A'+String(i).padStart(2,'0')))})
function reset(){
 elapsed=0;hold=0;attempt=false;aligning=false;playing=!practice&&mode!=='cad';dirty=true;keys.clear();
 drive=practice?{x:-12,y:5,a:-.07}:{x:0,y:0,a:0};
 $('play').textContent=playing?'Pause':'Play';
 $('act').disabled=false;$('align').disabled=false
}
function view(){
 const type=$('camera').value;distance=1;
 [yaw,pitch]=({Front:[0,.23],Side:[-Math.PI/2,.035],Top:[-Math.PI/2,Math.PI/2-.002],Tool:isExit()?[-1.38,.13]:[-.98,.46]})[type]||({gem:[-1.26,.32],jewel:[-1.14,.29],cad:[1.36,.26],high:[-1.34,.39],low:[-1.31,.37],slot:[-2,.39],summit:[-1.31,.14],traverse:[-1.27,.17],climb:[-.82,.29],intake:[-2.12,.36],handoff:[-1.9,.34],linkage:[-1.57,.08],grip:[-.84,1.15]})[mode];
 dirty=true
}
function change(key){
 mode=key in M.names?key:'cad';$('mode').value=mode;
 const cad=mode==='cad';
 show('assembly',cad);show('controls',!cad&&!practice);
 for(const id of ['game','pad','practice'])show(id,practice);
 show('viewnav',!practice);show('failure',isExit());show('releaseA',mode==='summit'||mode==='traverse');show('releaseB',mode==='summit');show('miss',mode==='traverse'||mode==='summit');show('topMiss',mode==='summit');show('rung',isExit());show('prior',survey());show('lost',['handoff','intake'].includes(mode));
 $('act').textContent=isExit()?'Climb':mode==='intake'?'Intake':mode==='handoff'?'Transfer':'Score';
 $('mark').textContent=practice?'PLAYGROUND  /  ALIGNMENT DRILL':'CRYSTAL CAVERNS  /  '+M.names[mode].toUpperCase();
 $('hint').textContent=practice?'WASD drive · Q/E turn · Space to run · R resets':'Drag to orbit · Scroll to zoom';
 $('camera').value='Perspective';$('group').selectedIndex=0;reset();view();setField()
}
const renderText=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
function render(){
 const stack=Number($('stack').value),p=M.sample(mode,elapsed,{topFault:$('topFault').checked,highFault:$('highFault').checked,fault:$('fault').checked,rung:+$('rung').value,stack,swing:$('swing').value==='9.17'?undefined:+$('swing').value,height:$('lift').value==='13.01'?undefined:+$('lift').value,pivot:+$('tilt').value,transferFault:$('transfer').checked});pose=p;
 const {x,y,a}=drive,dx=x+p.dx*Math.cos(a),dy=y+p.dx*Math.sin(a);
 root.position.set(dx,dy,0);root.rotation.z=a;shadow.position.set(dx,dy,.06);shadow.material.opacity=Math.max(.08,1-p.lift*.1);
 const isolate=mode==='cad'&&$('group').selectedIndex>0;
 const filter=isolate?$('group').value:''
 labels.visible=!filter||filter==='A04';labels.position.z=p.lift
 rig.position.z=p.lift;rig.updatePose(p,filter)
 const count=filter?assembly.items.filter(r=>r[8]===filter).length:assembly.items.length
 for(const [i,r] of rings.entries()){
  r.visible=i===0?!!p.ring:survey()&&i<=stack;
  r.rotation.y=i?0:p.angle;
  if(!r.visible)continue;
  r.material=paint(mode==='slot'?0xffce3f:0xff902e);
  if(i)r.position.set(M.target[mode],0,M.levels[mode==='grip'?'low':mode==='linkage'?'high':mode]+1+(i-1)*2);
  else if(mode==='intake'||mode==='handoff')r.position.set(...p.ring);
  else r.position.set(p.ring[0]*Math.cos(a)+x,p.ring[0]*Math.sin(a)+y,p.ring[2])
 }
 if(p.cone&&elements.gemstone){
  elements.gemstone.rotation.set(0,0,0)
  elements.gemstone.position.set(...p.cone)
 }
 const detail=mode==='handoff'&&!practice&&$('camera').value==='Perspective';
 const tool=$('camera').value==='Tool'||mode==='grip'||mode==='linkage',cl=isExit(),wide=mode==='high'||mode==='gem';
 // Inspection cutaway only. Keep the original STEP cylinders, including
 // their complete contact surfaces, and restore the structure on orbit.
 if(cl&&elements.exit){
  for(const mesh of elements.exit.children)
   mesh.visible=!tool||[326,327,332,333,337,344].includes(mesh.userData.id)
  $('hint').textContent=tool?'Tool cutaway · supports hidden':'Drag to orbit · Scroll to zoom'
 }
 const full=mode==='summit',tr=full||mode==='traverse',follow=tr&&((elapsed>=1.85&&elapsed<4.98)||(full&&elapsed>=10.58))
 const angle=follow?p.tilt:p.lean,arm=(follow?p.reach:p.hook)-model.pivotZ
 const center=cl&&tool?new V(dx-.5+Math.sin(angle)*arm,dy-(follow?11.21:12.35),model.pivotZ+p.lift+Math.cos(angle)*arm):full?new V(22,0,38):tr?new V(11,0,30):detail?new V(-10,0,11):tool?new V(dx+(cl?M.target.climb:mode==='linkage'?(p.sx+p.x)/2:p.x),dy+(cl?-12.35:0),cl?p.hook+p.lift:p.z+2):new V((mode==='cad'?(p.x-7.5)*.44:cl?0:wide?18:mode==='low'?7:mode==='intake'||mode==='handoff'?-9:10)+(practice?-5:0),0,cl?24:wide?22:mode==='cad'?19+Math.max(p.z-11,0)*.64:16);
 let radius=(detail?23:tool?(cl?7:mode==='grip'?10:14):mode==='cad'?32+Math.max(0,p.x-7.5)*.43:full?50:tr?41:cl?36:wide?54:mode==='jewel'?39:mode==='low'?40:33)+(practice?6:0);
 const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
 const d=radius*distance/Math.tan(camera.fov*Math.PI/360)*Math.max(1,1.15/aspect);
 camera.aspect=aspect;camera.position.set(Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(d).add(center);camera.lookAt(center);camera.updateProjectionMatrix();
 renderer.render(stage,camera);
 renderText('phase',practice&&!attempt?(aligning?'Approaching the target':ready()?'Aligned · run the mechanism':'Drive to the target or select Align'):isolate?$('group').value:p.status);
 renderText('readout',tr?'Lift '+p.lift.toFixed(1)+' in · Travel '+p.dx.toFixed(1)+' in · Experimental':cl?'Catch '+(p.hook+p.lift).toFixed(2)+' in  ·  Wheels +'+p.lift.toFixed(2)+' in':'Reach '+p.x.toFixed(1)+' in   ·   Grip Z '+p.z.toFixed(1)+' in  ·  Linked pitch '+Math.round(p.pitch/model.D)+'°')
 renderText('badge',tr?(p.onTop?(p.onHigh?'High + Traversal':'Traversal held'):p.onHigh?(p.onLow?'Both rungs':'High held'):p.status.startsWith('Inhibited')?'Low locked':p.seated?'Low held':'Low approach'):cl?(p.seated?(p.lift>=4?'Brake · ':'Pull · ')+p.lift.toFixed(1)+' in lift':p.status.startsWith('Inhibited')?'1 / 2 hooks · lift locked':p.status.startsWith('Take')?'2 / 2 hooks':'Blue pivot '+Math.round(p.lean/model.D)+'°'):mode==='cad'?count+' bodies':mode==='intake'||mode==='handoff'?'Slapdown '+Math.round(100*p.deploy)+'%':'Roller gap '+(p.gap*2).toFixed(1)+' in')
 $('timeline').value=elapsed/(M.length[mode]||1)*1000;renderText('time',(elapsed*slowdown()).toFixed(2)+' / '+(M.length[mode]*slowdown()).toFixed(2)+' s');
 if(practice){
  renderText('hud',attempt?(playing?'Running':cl&&!p.lift?'Hold · no lift':'Reset for another attempt'):'Offset '+Math.hypot(x,y).toFixed(1)+' in · Yaw '+(a*180/Math.PI).toFixed(1)+'°');
  $('act').disabled=attempt||!ready()
 }
}
function ready(){return Math.abs(drive.x)<(isExit()?.23:.6)&&Math.abs(drive.y)<.6&&Math.abs(drive.a)<.012}
function update(dt){
 if(aligning){
  for(const k of ['x','y','a'])drive[k]*=Math.exp(-dt*3.9);
  if(Math.hypot(drive.x,drive.y)<.025){drive={x:0,y:0,a:0};aligning=false}
  dirty=true
 }else if(!attempt&&practice&&keys.size){
  const input=(f,b)=>+keys.has(f)-Number(keys.has(b)),s=keys.has('shift')?2:13;
  drive.a=range(drive.a+input('q','e')*s*.04*dt,-.35,.35);
  drive.x=range(drive.x+input('w','s')*dt*s,-29,0);
  drive.y=range(drive.y+input('a','d')*dt*s,-16,16);dirty=true
 }
 if(playing){
  const len=M.length[mode];elapsed=Math.min(len,elapsed+dt/slowdown()*(practice?1:+$('rate').value));dirty=true;
  if(elapsed===len){
   if(!practice&&$('loop').checked){hold+=dt;if(hold>.9){hold=0;elapsed=0}}
   else{playing=false;$('play').textContent='Replay'}
  }
 }
}
function frame(ms){
 const dt=Math.min(.08,(ms-last)/1000);last=ms;update(dt);
 if(dirty){render();dirty=false}requestAnimationFrame(frame)
}
$('play').onclick=()=>{if(elapsed===M.length[mode])elapsed=0;playing=!playing;$('play').textContent=playing?'Pause':'Play'};
for(const [id,time] of [['releaseA',5.05],['releaseB',10.65]])$(id).onclick=()=>{
 for(const k of ['fault','highFault','topFault'])$(k).checked=false
 $('camera').value='Tool';view();elapsed=time;playing=false;hold=0;dirty=true
 $('rate').value='.25';$('play').textContent='Play'
}
$('timeline').oninput=()=>{elapsed=M.length[mode]*$('timeline').value/1000;playing=false;$('play').textContent='Play';dirty=true};
$('reset').onclick=$('again').onclick=reset;
$('align').onclick=()=>{aligning=true;keys.clear()};
$('act').onclick=()=>{if(!ready()||attempt)return;aligning=false;attempt=true;playing=true;drive={x:0,y:0,a:0};$('align').disabled=true};
$('mode').onchange=()=>{if(practice)change($('mode').value);else location.hash=$('mode').value};
$('game').onchange=()=>{
 const k=$('game').value;if(window.parent!==window)window.parent.location.hash='playground/'+k;
 else location.href='../../play/index.html?game='+k
};
onhashchange=()=>change(location.hash.slice(1));
for(const k of ['fault','highFault','topFault','rung','stack','transfer'])$(k).onchange=()=>{reset();setField()};
for(const k of ['group','lift','swing','tilt'])$(k).oninput=()=>dirty=true;
$('camera').onchange=view;$('home').onclick=()=>{$('camera').value='Perspective';view()};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
function zoom(r){distance=range(distance*r,.19,3);dirty=true}
$('out').onclick=()=>zoom(1.18);$('in').onclick=()=>zoom(.84);
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))};
let drag;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.009;pitch=range(pitch+(e.clientY-drag[1])*.008,.01,1.57);drag=[e.clientX,e.clientY];dirty=true};
canvas.onlostpointercapture=()=>drag=null;
for(const button of document.querySelectorAll('[data-key]')){
 button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);keys.add(button.dataset.key);aligning=false};
 button.onlostpointercapture=()=>keys.delete(button.dataset.key)
}
onkeydown=e=>{
 if(e.target.matches('input,select')||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(k===' '&&!e.repeat){e.preventDefault();$(practice?'act':'play').click()}
 if(k==='r')reset();
 if(practice&&['a','s','d','w','q','e','shift'].includes(k)){keys.add(k);aligning=false}
};
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear();
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
for(const id of ['step','frameStep'])$(id).onclick=()=>BeanStep.full($(id));
$('bom').onclick=()=>{const a=document.createElement('a');a.href='r9-parts.csv';a.download='1833-Onyx-R14.csv';a.click()}
new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);dirty=true}).observe($('view'));
change(practice?'intake':location.hash.slice(1)||'cad');
const response=await fetch('strata-field.gz');
const bytes=new Uint8Array(await response.arrayBuffer());
const data=bytes[0]===31?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(bytes));
for(const [k,v] of Object.entries(data))elements[k]=assemble(v);
setField();requestAnimationFrame(frame)
})().catch(e=>{document.getElementById('phase').textContent='Viewer unavailable · '+e.message;console.error(e)})
