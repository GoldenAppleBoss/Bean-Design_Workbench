(async()=>{
const $=k=>document.getElementById(k),T=THREE,M=CrystalMotion,model=Strata,parts=model.make(),V=T.Vector3;
if(new URLSearchParams(location.search).get('game')==='crystal')return location.replace('../../play/index.html?game=crystal&robot=strata');
const practice=false,canvas=document.querySelector('canvas');
let mode,elapsed=0,playing=false,hold=0,dirty=true,last=0,distance=1,yaw=-1.01,pitch=.49,pose;
const stage=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.15,1800),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.outputColorSpace=T.SRGBColorSpace;
camera.up.set(0,0,1);
stage.add(new T.HemisphereLight(0xe6f4ff,0x9ba4ba,1.64));
for(const [x,y,z,power,color] of [[40,-70,110,2.18,0xfff6e4],[-80,50,55,1.62,0xc0edff],[12,53,30,.6,0xe9f3ff]]){
 const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);stage.add(light)
}
const stock=new Map(),box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,72).rotateX(Math.PI/2);
function paint(color){
 if(!stock.has(color))stock.set(color,new T.MeshStandardMaterial({color,roughness:.53,metalness:color==='#b4c6d5'?.52:.23}));
 return stock.get(color)
}
const root=new T.Group();stage.add(root);
const meshes=parts.map(p=>{
 const o=new T.Mesh(p.type==='box'?box:cyl,paint(p.color));o.scale.set(...p.size);o.rotation.set(...p.angle,'ZYX');root.add(o);return o
});
const labels=new T.Group();root.add(labels);
function lettering(text,bg,fg){
 const c=document.createElement('canvas');c.width=512;c.height=128;
 const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.fillStyle=fg;ctx.font='italic 900 118px Arial';ctx.textAlign='center';ctx.fillText(text,256,106);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map})
}
const digits=lettering('1833','#d72d49','#fff9ed');
for(let i=0;i<4;i++){
 const a=i*Math.PI/2;
 const panel=new T.Mesh(new T.PlaneGeometry(14.6,3.65),digits);
 panel.rotation.set(Math.PI/2,0,a,'ZYX');panel.position.set(Math.sin(a)*17.79,-Math.cos(a)*17.79,4.1);labels.add(panel)
}
globalThis.BeanFinish.apply(root)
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
  const o=new T.Mesh(flat,mat);group.add(o)
 }
 return group
}
let drive={x:0,y:0,a:0},aligning=false,attempt=false,keys=new Set();
const survey=()=>mode==='low'||mode==='high';
const modeKey=()=>survey()||mode==='gem'?'cave':mode==='climb'?'exit':mode;
function setField(){
 field.clear();if(elements.gemstone)elements.gemstone.removeFromParent();
 const k=modeKey(),o=elements[k];
 if(!o)return;
 o.position.set(0,0,0);o.rotation.z=0;
 if(k==='cave'){
  const high=mode==='high';o.rotation.z=Math.PI-(high?3*Math.PI/4:Math.PI/8);
  o.position.x=M.target[mode]+(high?12.177:mode==='gem'?0:32.5);
  if(survey()){elements.gemstone.position.set(o.position.x,0,32.125);field.add(elements.gemstone)}
 }else if(k==='slot')o.position.x=32;
 else if(k==='jewel')o.position.x=M.target.jewel;
 else o.position.z=Number($('rung').value)-47.945;
 field.add(o);if(mode==='gem'||mode==='jewel')field.add(elements.gemstone)
}
const show=(id,yes)=>$(id).hidden=!yes;
for(const [k,v] of Object.entries(M.names))if(!practice||k!=='cad')$('mode').add(new Option(v,k));
for(const name of new Set(parts.map(p=>p.group)))$('group').add(new Option(name));
function reset(){
 elapsed=0;hold=0;attempt=false;aligning=false;playing=!practice&&mode!=='cad';dirty=true;keys.clear();
 drive=practice?{x:-12,y:5,a:-.07}:{x:0,y:0,a:0};
 $('play').textContent=playing?'Pause':'Play';
 $('act').disabled=false;$('align').disabled=false
}
function view(){
 const type=$('camera').value;distance=1;
 [yaw,pitch]=({Front:[0,.23],Side:[-Math.PI/2,.035],Top:[-Math.PI/2,Math.PI/2-.002],Tool:[-.98,.46]})[type]||({cad:[-.91,.49],high:[-1.85,.51],low:[-1.95,.49],slot:[-2,.39],climb:[-.82,.29],intake:[-2.04,.35],handoff:[-2.28,.53],gem:[-1.99,.43],jewel:[-1.04,.31]})[mode];
 dirty=true
}
function change(key){
 mode=key in M.names?key:'cad';$('mode').value=mode;
 const cad=mode==='cad';
 show('assembly',cad);show('controls',!cad&&!practice);
 for(const id of ['game','pad','practice'])show(id,practice);
 show('viewnav',!practice);show('failure',mode==='climb');show('rung',mode==='climb');show('prior',survey());show('lost',['handoff','intake'].includes(mode));
 $('act').textContent=mode==='climb'?'Climb':mode==='intake'?'Intake':mode==='handoff'?'Transfer':mode==='gem'?'Pick up':'Score';
 $('mark').textContent=practice?'PLAYGROUND  /  ALIGNMENT DRILL':'CRYSTAL CAVERNS  /  '+M.names[mode].toUpperCase();
 $('hint').textContent=practice?'WASD drive · Q/E turn · Space to run · R resets':'Drag to orbit · Scroll to zoom';
 $('camera').value='Perspective';$('group').selectedIndex=0;reset();view();setField()
}
const renderText=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
function render(){
 const stack=Number($('stack').value),p=M.sample(mode,elapsed,{fault:$('fault').checked,rung:+$('rung').value,stack,swing:$('swing').value==='-151.35'?undefined:+$('swing').value,height:$('lift').value==='23.282'?undefined:+$('lift').value,pivot:+$('tilt').value,transferFault:$('transfer').checked});pose=p;
 const {x,y,a}=drive,dx=x+p.dx*Math.cos(a),dy=y+p.dx*Math.sin(a);
 root.position.set(dx,dy,0);root.rotation.z=a;shadow.position.set(dx,dy,.06);shadow.material.opacity=1-p.lift*.1;
 const isolate=mode==='cad'&&$('group').selectedIndex>0;
 labels.visible=!isolate||$('group').value==='Chassis';labels.position.z=p.lift;
 let count=0;
 for(const [i,part] of parts.entries()){
  const m=meshes[i];m.visible=!isolate||part.group===$('group').value;
  if(!m.visible)continue;
  count++;
  m.position.set(...model.transform(part,p));
  if(part.group==='Slapdown'||/^(swing|rail|left|right)/.test(part.joint)){
   m.rotation.set(...model.orient(part,p),'ZYX');
   if(part.ends)m.scale.z=p.float?model.belt(part,p).length:part.size[2];
   if(['Pickup tread','Transfer tire','Exit tire'].includes(part.label))m.rotateZ(-p.spin)
  }
  if(part.joint.startsWith('wheel')){
   const j=+part.joint[5],angle=[Math.PI/3,-Math.PI/3,Math.PI][j],axis=new V(Math.cos(angle),Math.sin(angle),0),center=new V([10.5,10.5,-11][j],[10.5,-10.5,0][j],2.5+p.lift);
   const spin=(dx*Math.sin(angle)-dy*Math.cos(angle)-12*a)/2.5;
   m.position.sub(center).applyAxisAngle(axis,spin).add(center);m.rotation.set(...part.angle,'ZYX');m.rotateOnWorldAxis(axis,spin)
  }
  if(part.label==='Grip rib'||part.label==='Transfer lug'){
   m.position.x+=(p.belt%.49)
  }
 }
 for(const [i,r] of rings.entries()){
  r.visible=i===0?!!p.ring:survey()&&i<=stack;
  r.rotation.y=i?0:p.angle;
  if(!r.visible)continue;
  r.material=paint(mode==='slot'?0xffce3f:0xff902e);
  if(i)r.position.set(M.target[mode],0,M.levels[mode]+1+(i-1)*2);
  else if(mode==='intake')r.position.set(...p.ring);
  else r.position.set(p.ring[0]*Math.cos(a)+x,p.ring[0]*Math.sin(a)+y,p.ring[2])
 }
 if(p.cone){const carried=mode==='jewel'&&elapsed<M.length.jewel*.49;elements.gemstone.position.set(...p.cone);if(carried)elements.gemstone.position.set(x+p.cone[0]*Math.cos(a),y+p.cone[0]*Math.sin(a),p.cone[2])}
 const detail=mode==='handoff'&&!practice&&$('camera').value==='Perspective';
 const tool=$('camera').value==='Tool',cl=mode==='climb',wide=mode==='high'||mode==='gem';
 const center=detail?new V(-8,0,10):tool?new V(dx+(cl?0:p.x),dy,cl?p.hook+p.lift:p.z+2):new V((mode==='cad'?(p.x-7.5)*.44:cl?0:mode==='gem'?19:wide?18:mode==='jewel'?6:mode==='low'?7:mode==='intake'||mode==='handoff'?-10:10)+(practice?-5:0),0,cl?24:wide?23:20);
 let radius=(detail?20:tool?15:mode==='cad'?33+Math.max(0,p.x-7.5)*.43:cl?38:wide?57:mode==='low'||mode==='jewel'?49:40)+(practice?6:0);
 const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
 const d=radius*distance/Math.tan(camera.fov*Math.PI/360)*Math.max(1,1.15/aspect);
 camera.aspect=aspect;camera.position.set(Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(d).add(center);camera.lookAt(center);camera.updateProjectionMatrix();
 globalThis.BeanFinish.draw(T,renderer,stage,camera);
 renderText('phase',practice&&!attempt?(aligning?'Approaching the target':ready()?'Aligned · run the mechanism':'Drive to the target or select Align'):isolate?$('group').value:p.status);
 renderText('readout',cl?'Crown '+p.hook.toFixed(2)+' in  ·  Wheels +'+p.lift.toFixed(2)+' in':(mode==='intake'||mode==='handoff'?'Pivot '+Math.round(p.pivot)+'°  ·  ':'Arm '+Math.round(p.a*180/Math.PI)+'°  ·  ')+'Tool X '+p.x.toFixed(1)+'   ·   Z '+p.z.toFixed(1)+' in');
 renderText('badge',mode==='cad'?count+' bodies':mode==='handoff'&&!practice?'Float '+(p.float||[0,0,0]).map(n=>n.toFixed(2)).join(' / ')+' in':practice?(attempt&&elapsed===M.length[mode]?p.status.startsWith('Hold')?'Inhibited':'Drill complete':'Practice'):'Motion study');
 $('timeline').value=elapsed/(M.length[mode]||1)*1000;renderText('time',elapsed.toFixed(2)+' / '+M.length[mode].toFixed(2)+' s');
 if(practice){
  renderText('hud',attempt?(playing?'Running':cl&&!p.lift?'Hold · no lift':'Reset for another attempt'):'Offset '+Math.hypot(x,y).toFixed(1)+' in · Yaw '+(a*180/Math.PI).toFixed(1)+'°');
  $('act').disabled=attempt||!ready()
 }
}
function ready(){return Math.abs(drive.x)<(mode==='climb'?.23:.6)&&Math.abs(drive.y)<.6&&Math.abs(drive.a)<.012}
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
  const len=M.length[mode];elapsed=Math.min(len,elapsed+dt*(practice?1:+$('rate').value));dirty=true;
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
for(const k of ['fault','rung','stack','transfer'])$(k).onchange=()=>{reset();setField()};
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
$('step').onclick=()=>download('Strata-X'+pose.x.toFixed(1)+'-Z'+pose.z.toFixed(1)+'.step',CrystalCAD.step(parts,model,pose));
$('bom').onclick=()=>download('Strata parts.csv',['ID,Assembly,Joint,Component,Geometry,X in,Y in,Z in,L in,W in,H in,Rx deg,Ry deg,Rz deg,Color',...parts.map(p=>[p.id,p.group,p.joint,p.label,p.type,...model.transform(p,pose),...model.size(p,pose),...model.orient(p,pose).map(v=>v*180/Math.PI),p.color].join(','))].join('\r\n'));
new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);dirty=true}).observe($('view'));
change(practice?'intake':location.hash.slice(1)||'cad');
const response=await fetch('strata-field.gz');
const bytes=new Uint8Array(await response.arrayBuffer());
const data=bytes[0]===31?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(bytes));
for(const [k,v] of Object.entries(data))elements[k]=assemble(v);
setField();requestAnimationFrame(frame)
})().catch(e=>{document.getElementById('phase').textContent='Viewer unavailable · '+e.message;console.error(e)})
