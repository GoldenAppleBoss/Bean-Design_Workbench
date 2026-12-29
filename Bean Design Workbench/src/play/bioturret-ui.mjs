// beforeCore imports use the existing STEP stream decoder, with R2's own
// self-contained manifests. No donor CAD is requested during assembly.
export const r2Summary='<h3>BioTurret R2</h3><p>R2C meters incoming Seeds at the intake and feeds an indexed Silo hood with three 4-inch tires through an independently rotating shuttle. The fixed version locks both axes. The default center position runs at 2,750 rpm. Change the manual hood index in CAD Inspector for a stationary comparison. Foam contact properties are estimates. The Silo test uses the actual exit velocity and a miss stays in play. A geometric clearance check alone cannot establish reliable feeding. Both R2 variants use the existing guided Barn animation. R2 has no front Door scorer.</p>'
export const r2Controls=fixed=>`<p>Select a station and take control after the autonomous and disabled periods.</p>
 <table><tr><th>Action</th><th>Xbox</th><th>Keyboard</th></tr>${[
  ['Drive','Left stick','WASD'],['Turn chassis','Right stick','J / L'],
  ['Hold to intake','LT','Shift / F'],['Align and feed','RT','Space'],
  ...fixed?[]:[['Manual angle / assist','RB','X'],['Adjust turret','D-pad left / right','[ / ]']],
  ['Reverse at load position','LB','Q'],['Fold intake','X','E'],
  ['Align to Barn','Y','G'],['Next view','—','C'],['Pause / reset','Back / Start','P / R']
 ].map(row=>'<tr>'+row.map(str=>'<td>'+str+'</td>').join('')+'</tr>').join('')}</table>
 <p>Deploy on clear carpet, then approach a Seed broadside. Keep the intake running through contact. The second Seed waits upstream until the shuttle returns. Hold Space through both feeds. Empty the mechanism before climbing.</p>
 ${fixed?'<p>The fixed shooter aims with chassis rotation.</p>':'<p>Assist aims from the turret bearing. Adjusting the angle selects manual mode. Space then feeds at the commanded heading without repositioning the chassis. X restores assist.</p>'}
 ${r2Summary}`
export const r2Files='<div class="biofiles"><a href="BioTurret-R2-yaw.step.json" download onclick="event.preventDefault();window.saveR2(this)">BioTurret R2 STEP ↓</a><a href="BioTurret-R2-fixed.step.json" download onclick="event.preventDefault();window.saveR2(this)">Fixed fallback STEP ↓</a><a href="inspect.html?inspect=bioturret" target="_blank" rel="noopener">Inspect BioTurret R2 ↗</a></div>'
export async function saveR2(link){
 const title=link.textContent
 if(link.dataset.loading)return
 link.dataset.loading='yes'
 try{
  const {assembly}=await import(new URL('../step/biobean.mjs?v=67',document.baseURI).href)
  const out=await assembly(new URL(link.href),link)
  const a=document.createElement('a')
  a.download=new URL(link.href).pathname.split('/').pop().replace(/\.json$/,'')
  a.href=URL.createObjectURL(out)
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch(error){alert('BioTurret STEP export failed. '+error.message)}
 finally{delete link.dataset.loading;link.textContent=title}
}
