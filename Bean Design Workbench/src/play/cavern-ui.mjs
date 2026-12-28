import {standing,shades} from './cavern.mjs'
export const caveHelp=`<p>Select a station in <b>Watch AI</b>. Your robot runs its assigned path for 15 seconds. After the 3-second pause, drive relative to the camera. Drag to orbit and scroll to zoom.</p>
<p>Drive the rear toward the ring with LT held. The slapdown stays powered as you drive. Center the sticks for help aiming or hold LT near your Mine to call a feed. Hold RT near the Cave and center both sticks to finish the alignment. B selects L1 and X selects L2. Y selects the top cone and A selects placement at midfield. Hold RT to perform the selected action. Release the sticks for final alignment. The marker favors a matching color on the nearby face.</p>
<p>Use RB near either Classifier. The receiving alliance earns the point. In the last 15 seconds, approach a low brown rung. Hold LS or G for Low. Hold D-pad right or T for High. Hold D-pad left or V for Traversal. Stage two Onyx partners nearby for the opposite High and a central Low. Center the sticks to align. Each is worth 20 points. Both transfers are experimental and exceed 54 in above the floor. Manual cone moves remain available throughout teleop. Practice drops earn no points outside endgame or without access.</p>`
export function caveReport(m){
 return `<h3>Crystal Caverns · ${m.done?'Final':'Projected'} ranking points</h3>
 <table><tr><th>Team</th><th>L1 / L2</th><th>Classifier</th><th>Coop</th><th>Sort</th><th>Move</th><th>RP</th></tr>${[0,1].map(t=>{
  const q=standing(m,t)
  const level=l=>m.goals.filter(g=>g.team===t&&g.level===l).reduce((n,g)=>n+g.stack.length,0)
  return `<tr><td>${t?'Blue':'Red'}</td><td>${level(1)} / ${level(2)}</td><td>${q.classifier}</td><td>${q.coop}/2</td><td>${q.sort}/2</td><td>${q.move}/26</td><td>${q.rp}</td></tr>`
 }).join('')}</table><p>Gemstone access · ${m.access==null?'Decided at 0:15':(m.access?'Blue':'Red')+' · '+m.gems[m.access]}</p>
 <p class="note">One RP each for a win, two opposing Classifier entries and 26 movement points. Each set of four complete matching stacks, one per color, earns one RP up to two.</p>`
}
export function crystalHud(m,b){
 return (b.gem?'Gemstone':b.load?b.job?.mode==='intake'?'Feeding':shades[b.color]:'Empty')+' · '+['','L1','L2','Top cone','Center'][b.set]+' · '+b.action
}

// On touch devices use the same pressed and held keys as keyboard input.
// Pointer capture allows driving and operating the hand simultaneously.
export function touchDrive(field,keys,pressed){
 const box=document.createElement('div')
 box.id='caveTouch';box.hidden=true
 box.innerHTML=`<div><div id="joy" role="group" aria-label="Drive stick"><span></span></div>
 <div class="turn"><button aria-label="Turn left" data-code="KeyJ">↶</button><button aria-label="Turn right" data-code="KeyL">↷</button></div></div>
 <div class="caveKeys">${[['U','L1'],['I','L2'],['Q','Eject'],['X','Slot'],['O','Top'],['P','Center'],['G','Low'],['T','High'],['V','Traverse'],['F','Intake'],['Space','Place']].map(([key,label])=>`<button data-code="${key==='Space'?key:'Key'+key}">${label}</button>`).join('')}</div>`
 field.append(box)
 const joy=box.querySelector('#joy'),stick=joy.firstChild,axes=[0,0]
 function neutral(){axes.fill(0);stick.style.transform=''}
 joy.onpointerdown=e=>{e.preventDefault();joy.setPointerCapture(e.pointerId);move(e)}
 function move(e){
  if(!joy.hasPointerCapture(e.pointerId))return
  const r=joy.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/34,y=(e.clientY-r.y-r.height/2)/34,s=Math.max(1,Math.hypot(x,y))
  axes[0]=x/s;axes[1]=y/s
  stick.style.transform=`translate(${30*x/s}px,${30*y/s}px)`
 }
 joy.onpointermove=move;joy.onlostpointercapture=neutral
 const actionBox=box.querySelector('.caveKeys')
 const original=actionBox.innerHTML
 let lastGame
 function bindButtons(){
 for(const b of box.querySelectorAll('button')){
  const code=b.dataset.code
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(code);pressed.add(code);b.classList.add('held')}
  b.onlostpointercapture=()=>{keys.delete(code);b.classList.remove('held')}
  b.oncontextmenu=e=>e.preventDefault()
 }
 }
 const clearTouch=()=>{neutral();for(const b of box.querySelectorAll('.held')){pressed.delete(b.dataset.code);b.onlostpointercapture()}}
 window.addEventListener('blur',clearTouch)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTouch()})
 return {show(active,game='crystal'){
  if(active&&navigator.maxTouchPoints&&game!==lastGame){
   clearTouch()
   const actions=game==='reef'?[['U','L1'],['I','L2'],['O','L3'],['P','L4'],['Q','Left'],['E','Right'],['Z','Special'],['X','Fold'],['C','Climb']]:
    [['Q','Eject'],['E','Fold'],['Z','Aim'],['X','Special'],['G','Climb'],['T','Low']]
   actions.push(['F','Intake'],['Space',game==='rebuilt'?'Shoot':'Score'])
   actionBox.innerHTML=game==='crystal'?original:actions.map(([key,label])=>'<button data-code="'+(key==='Space'?key:'Key'+key)+'">'+label+'</button>').join('')
   lastGame=game
   bindButtons()
  }
  box.hidden=!(active&&navigator.maxTouchPoints)
  if(box.hidden)clearTouch()
 },input(pad){return !box.hidden&&(axes[0]||axes[1])?{axes,buttons:[]}:pad}}
}
