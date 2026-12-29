import * as T from 'three'
const $=s=>document.querySelector(s)
export function replay(scene,draw,pose,fit,moveTips){
 const mode=$('#replay'),load=$('#load'),fire=$('#fire'),pause=$('#pause'),bar=$('#sample'),rate=$('#rate')
 const stage=new T.Group()
 const piece=new T.Mesh(new T.SphereGeometry(1,48,32),
   new T.MeshStandardMaterial({color:0xffbc20,roughness:.86}))
 piece.scale.set(.07366,.127,.07366)
 const axis=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,-.127,0),new T.Vector3(0,.127,0)]),
   new T.LineBasicMaterial({color:0x945807,transparent:true,opacity:.86,depthTest:false,depthWrite:false}))
 axis.renderOrder=12
 stage.add(piece,axis)
 scene.add(stage);stage.visible=false
 let records=null,points=[],clip=0,index=0,playing=false,started=0,ratio=.5,raf=0,latched=false,old
 function point(row){return new T.Vector3(row[1],row[2],row[3])}
 function bind(data){
  records=data
  for(const [i,sequence] of [data.load,data.feed].entries()){
   const p=sequence.map(point)
   const path=new T.Line(new T.BufferGeometry().setFromPoints(p),new T.LineDashedMaterial({
    color:i?0xb44700:0x006fc9,transparent:true,opacity:.87,dashSize:.009,gapSize:.005,depthTest:false,depthWrite:false}))
   path.computeLineDistances();path.renderOrder=11;stage.add(path)
  }
  const end=data.load.at(-1),entry=data.load[data.transition-1]
  const shift=(entry[3]-end[3])*1000
  const duration=1000*(end[0]-data.cut)
  $('#seam').textContent='At '+(data.cut*1000).toFixed(0)+' ms, 2D capture switches to 3D contact. The next '+duration.toFixed(0)+' ms of powered grip lowers the center '+shift.toFixed(2)+' mm.'
 }
 function halt(){playing=false;cancelAnimationFrame(raf)}
 function show(n){
  index=Math.min(n,points.length-1)
  const current=points[index],end=index===points.length-1
  if(end)halt()
  piece.position.copy(point(current));axis.position.copy(piece.position)
  moveTips(clip ? 0.5 : current[0]-records.cut)
  piece.rotation.x=axis.rotation.x=current[4]
  const t=(current[0]*1000).toFixed(clip?2:1)+' ms'
  $('#elapsed').textContent=t
  const prep=!clip&&index>=records.transition
  $('#step').textContent=clip?'3 · Release':prep?'2 · Prefire':'1 · Capture'
  bar.max=String(points.length-1);bar.value=String(index);bar.setAttribute('aria-valuetext',t)
  bar.style.setProperty('--pos',100*index/(points.length-1)+'%')
  const status=end?clip?'Released':'Awaiting RT':playing?clip?'Feeding':prep?'Prefiring':'Loading':index?'Paused':'Start'
  $('#state').textContent=status
  $('#state').classList.toggle('released',end&&clip===1)
  $('#notice').textContent=end?clip?'Released at '+t+' · '+records.speed.toFixed(2)+' m/s. End of recorded motion.':'Trace paused. Press Space or RT to replay release from this sample.':
   playing?clip?'Following the recorded release.':prep?'Powered grip · '+(records.draw*1000).toFixed(0)+' mm draw setting.':'Following the blue capture path.':index?'Paused at a recorded sample.':'Load a Seed to begin.'
  fire.disabled=clip!==0||!end
  pause.textContent=playing?'Pause':end?'Replay':'Play'
  draw()
 }
 function frame(now){
  if(!playing)return
  const t=(now-started)*ratio/1000
  let n=index
  while(n<points.length-1&&points[n+1][0]<=t)n++
  show(n)
  if(playing)raf=requestAnimationFrame(frame)
 }
 function start(which,n=0){
  if(!records||!mode.checked)return
  halt()
  clip=which;points=clip?records.feed:records.load
  playing=true;started=performance.now()-points[n][0]*1000/ratio
  show(n)
  if(playing)raf=requestAnimationFrame(frame)
 }
 function pad(){
  if(!mode.checked)return
  const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
  const down=i=>!!p&&(p.buttons[i]?.pressed||p.buttons[i]?.value>.4)
  const pressed=down(1)||down(7)
  if(pressed&&!latched){
   if(down(1))load.click()
   else if(down(7))fire.click()
  }
  latched=pressed
  requestAnimationFrame(pad)
 }
 mode.onchange=async()=>{
  halt()
  $('#axes').hidden=mode.checked;$('#bench').hidden=!mode.checked
  if(!mode.checked){
   moveTips(0);stage.visible=false;$('#state').classList.remove('released')
   $('#head').value=old[0];$('#grip').value=old[1]
   pose();fit()
   return
  }
  old=[$('#head').value,$('#grip').value]
  $('#head').value='-90';$('#grip').value='0'
  pose();fit()
  if(!records){
   try{
    const reply=await fetch('./traces.json')
    if(!reply.ok)throw Error()
    bind(await reply.json())
   }catch{ $('#notice').textContent='The recorded traces are unavailable.';return }
  }
  if(!mode.checked)return
  clip=0;points=records.load;stage.visible=true
  show(0);latched=true;pad()
 }
 load.onclick=()=>start(0)
 fire.onclick=()=>{if(!fire.disabled)start(1)}
 bar.oninput=()=>{if(!records)return;halt();show(bar.valueAsNumber)}
 pause.onclick=()=>{
  if(!records)return
  if(playing){halt();show(index)}
  else start(clip,index===points.length-1?0:index)
 }
 rate.onclick=()=>{
  ratio=ratio===.5?.1:ratio===.1?1:.5
  rate.textContent=ratio+'× speed'
  if(playing)start(clip,index)
 }
 document.addEventListener('keydown',e=>{
  if(!mode.checked||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='KeyZ')load.click()
  if(e.code==='Space'){e.preventDefault();fire.click()}
 })
}
