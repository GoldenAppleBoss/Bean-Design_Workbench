import {control,reset,goals,field,walls,silos,dt} from './arena.mjs'
import {hub,pivot} from './trajectory.mjs'
const {cos,sin,PI,max,min,hypot,atan2,abs}=Math
const el=k=>document.getElementById(k)
const canvas=el('map'),ctx=canvas.getContext('2d')
const pressed=new Set()
let w,primed=false,trigger=false,B=false,Y=false,t=0,then=performance.now()
function start(){
 w=reset({mass:+el('mass').value,manual:el('assist').value==='direct'})
 w.g=goals[+el('goal').value];primed=false;trigger=false;t=0
}
function lost(){
 pressed.clear();trigger=false;primed=false
}
start()
el('reset').onclick=start
for(const key of ['mass','goal','assist'])el(key).onchange=start
el('arm').onclick=()=>primed=!primed
el('feed').onpointerdown=e=>{trigger=true;e.target.setPointerCapture(e.pointerId)}
el('feed').onlostpointercapture=()=>trigger=false
el('feed').onpointerup=()=>trigger=false
el('feed').onpointercancel=()=>trigger=false
window.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLSelectElement||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Space')e.preventDefault()
 if(e.repeat)return
 pressed.add(e.code)
 if(e.code==='KeyZ')primed=!primed
 if(e.code==='KeyR')start()
})
window.addEventListener('keyup',e=>pressed.delete(e.code))
window.addEventListener('blur',lost)
document.addEventListener('visibilitychange',()=>{lost();then=performance.now()})
const key=k=>Number(pressed.has(k))
function input(){
 let pad;try{pad=Array.from(navigator.getGamepads?.()??[]).find(p=>p&&p.mapping==='standard')}catch{}
 const hit=k=>!!pad?.buttons?.[k]?.pressed
 const axis=k=>{const a=pad?.axes?.[k]??0;return abs(a)<.14?0:a}
 if(hit(1)&&!B)primed=!primed
 if(hit(3)&&!Y)start()
 B=hit(1);Y=hit(3)
 return {x:key('KeyD')-key('KeyA')+axis(0),y:key('KeyW')-key('KeyS')-axis(1),yaw:key('KeyJ')-key('KeyL')-axis(2),fast:key('ShiftLeft')||key('ShiftRight'),
  prime:primed,trigger:trigger||!!key('Space')||hit(7)}
}
const red='#ff7480',blue='#5fabff',mint='#62f3cd',amber='#ffd35e'
const round=(x,y,r,color,stroke)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*PI);if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function rect(x,y,a,b,color){ctx.fillStyle=color;ctx.fillRect(x-a/2,y-b/2,a,b)}
function stroke(points,color,weight=.018,dash=[]){
 ctx.lineWidth=weight;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.beginPath()
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([])
}
function caption(x,y,text,color='#9cb8ca',size=.23){
 ctx.save();ctx.translate(x,y);ctx.scale(1,-1);ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui';ctx.textAlign='center';ctx.fillText(text,0,0);ctx.restore()
}
function draw(){
 const W=canvas.clientWidth,H=canvas.clientHeight,d=min(devicePixelRatio||1,2)
 if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
 const k=min(W/18.2,H/8.7)
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.setTransform(k*d,0,0,-k*d,W*d/2,H*d/2)
 stroke([...walls,walls[0]],'#52728b',.06);ctx.fillStyle='#192f45';ctx.fill()
 for(let i=-7;i<=7;i++)stroke([[i,-4],[i,4]],i===0?'#3e576b':'#233d52',.014)
 for(let i=-3;i<=3;i++)stroke([[-7.9,i],[7.9,i]],'#233d52',.014)
 for(const a of field.lines)stroke(a.polyline.map(([x,y])=>[x/1e3,y/1e3]),a.alliance==='red'?'#ac515c':'#478bc5',.035)
 for(const dir of [-1,1]){
  rect(dir*8.2,0,.95,3.86,dir<0?'#633945':'#294e76')
  caption(dir*8.2,0,'Barn','#c0d0de',.224)
 }
 for(const q of silos)rect(q.x,q.y,q.w,q.h,'#365568')
 for(const g of goals){
  const color=g.team==='blue'?blue:red,sign=Math.sign(g.y)
  stroke([[g.x-.305,g.y],[g.x+.305,g.y]],color,.08)
  if(g===w.g){round(g.x,g.y,.33,null,amber);round(g.x,g.y,.08,amber)}
  caption(g.x,g.y+.4*sign,g.team==='red'?'Red':'Blue',g===w.g?amber:color)
 }
 const b=w.b,h=w.h,p=hub(b),a=b.a+PI+h.head.q
 stroke(w.path,'#a6b7c87f',.032)
 stroke([[p.x,p.y],[w.g.x,w.g.y]],'#cedcee',.02,[.10,.095])
 const reach=hypot(w.g.x-p.x,w.g.y-p.y)
 stroke([[p.x,p.y],[p.x+reach*cos(a),p.y+reach*sin(a)]],mint,.026)
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a)
 rect(0,0,.89,.84,'#b84b5c');rect(0,0,.745,.685,'#d7e2ed')
 rect(.49,0,.28,.51,'#71899b');rect(.625,0,.052,.51,'#0c1b28')
 for(const x of [-1,1])for(const y of [-1,1])rect(x*.32,y*.286,.12,.105,'#1c2f43')
 rect(.17,0,.15,.60,'#6e8599');rect(.346,0,.048,.14,'#f7f8f9');ctx.restore()
 round(p.x,p.y,.22,'#092432',mint)
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a)
 rect(.20,0,.43,.128,mint);rect(.42,0,.11,.245,'#29a99b');ctx.restore()
 if(!w.flight){round(p.x+h.p.x-pivot,p.y+h.p.y,.088,amber)}
 if(w.tail.length){
  stroke(w.tail,amber,.05)
  const f=w.flight
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(atan2(f.axis[1],f.axis[0]))
  ctx.beginPath();ctx.ellipse(0,0,.145,.086,0,0,2*PI);ctx.fillStyle=amber;ctx.fill();ctx.restore()
 }
 const set=(id,str)=>{if(el(id).textContent!==str)el(id).textContent=str}
 const degrees=x=>(x*180/PI).toFixed(1)+'°'
 set('drive',hypot(b.vx,b.vy).toFixed(2)+' m/s')
 set('head',degrees(h.head.q));set('lead',h.fire||h.plan?degrees((h.fire||h.plan).lead):'—')
 set('delay',h.delay?Math.round(1e3*h.delay)+' ms':'—')
 set('margin',Number.isFinite(w.flight?.margin)?Math.floor(w.flight.margin*1000)+' mm':'—')
 set('rpm',[1,0].map(i=>Math.round(h.s.motors[i].w*30/PI)).join(' / '))
 set('msg',h.reason)
 set('flight',w.flight?'Fed at '+hypot(h.fire.pose.vx,h.fire.pose.vy).toFixed(2)+' m/s · Flight '+Math.round(w.flight.age*1000)+' ms · '+w.flight.z.toFixed(2)+' m high':'Hub to port '+reach.toFixed(2)+' m · '+Math.round(1e3*w.mass)+' g')
 el('arm').classList.toggle('on',primed)
 el('led').classList.toggle('ready',h.ready||w.result==='hit')
}
function animate(now){
 const command=input()
 el('feed').classList.toggle('on',command.trigger)
 if(!document.hidden)t+=min(.075,(now-then)/1e3)
 then=now
 while(t>=dt){control(w,command);t-=dt}
 draw();requestAnimationFrame(animate)
}
requestAnimationFrame(animate)

