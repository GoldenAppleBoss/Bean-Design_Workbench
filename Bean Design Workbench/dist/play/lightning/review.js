'use strict'
const el=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
el('expand').onclick=()=>{
  const only=document.body.classList.toggle('solo')
  el('expand').setAttribute('aria-pressed',only)
  el('expand').textContent=only?'Review panels':'Model only'
  window.dispatchEvent(new Event('resize'))
}
if(query.get('view')==='model')el('expand').click()
window.addEventListener('lightning-ready',()=>{
  const {pose,run,mech}=window.LV
  const state=run.S, deck=el('deck'), manual=el('run').querySelector('details')
  const summary=document.createElement('div')
  summary.id='travel'
  summary.innerHTML='<div>Carriage<b></b></div><div>Stage<b></b></div><div>Belt path<b></b></div>'
  el('run').querySelector('h2').after(summary)
  summary.insertAdjacentHTML('afterend','<p class="sub">Estimated timing and piece contact · ¼ speed by default</p>')
  const readouts=summary.querySelectorAll('b')
  const refresh=()=>{
    ;[pose.carriage,pose.stage,mech.info.belt].forEach((v,i)=>{
      const label=Number.isFinite(v)?v.toFixed(2)+'″':'—'
      if(readouts[i].textContent!==label)readouts[i].textContent=label
    })
  }
  refresh()
  setInterval(refresh,120)
  const actions=document.createElement('div')
  actions.className='wrap handoff'
  const step=(time)=>{
    const slider=el('runT')
    slider.value=time
    slider.dispatchEvent(new Event('input'))
  }
  function button(title,tooltip,fn){
    const b=document.createElement('button')
    b.textContent=title
    b.title=tooltip
    b.onclick=fn
    actions.append(b)
    return b
  }
  button('−50 ms','Pause and move back 50 milliseconds',()=>step(state.t-.05))
  button('+50 ms','Pause and advance 50 milliseconds',()=>step(state.t+.05))
  const fitMotion=button('Fit motion','Frame the full lift and both feed locations',()=>{
    const bounds=window.LV.bb(window.LV.M.items.map((_,i)=>i))
    bounds.min.set(-44,-18,-1)
    bounds.max.set(42,18,93)
    window.LV.frame(bounds)
  })
  for(const [kind,label,match] of [['coral','Hold coral',/Grip the coral/i],['algae','Hold algae',/Pinch it/i]]){
    const getGrip=()=>state.run?.steps.find(s=>match.test(s.title))
    const b=button(label,'Jump to capture and transfer control to the manual gripper',()=>{
      const phase=getGrip()
      if(!phase)return
      step(phase.t1-.001)
      run.takeOver(kind)
      manual.open=true
    })
    new MutationObserver(()=>{b.hidden=!getGrip()}).observe(el('steps'),{childList:true})
  }
  el('steps').before(actions)
  manual.querySelector('summary').textContent='Manual feed and roller controls'
  el('run').insertAdjacentHTML('beforeend','<details class="evidence"><summary>Systems test references</summary><p>Compare the <a href="https://www.youtube.com/shorts/P_aUe3BQ-Fs" target="_blank" rel="noopener">floor demo</a> and <a href="https://www.youtube.com/watch?v=9Bfhhj35nDo" target="_blank" rel="noopener">pit check</a>. Timing, slip and piece compression are estimates from the supplied study. Footage verification is pending.</p></details>')
  // Fit the first cycle. Keep the engineer's own camera for repeated comparisons.
  const scenario=query.get('run')
  if(!scenario)el('run').querySelector(':scope > .set').addEventListener('click',event=>{
    if(event.target.tagName==='BUTTON')fitMotion.click()
  },{once:true})
  if(Object.hasOwn(run.RUNS,scenario)){run.start(scenario);fitMotion.click()}
})
