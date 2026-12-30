// beforeCore imports use the existing STEP stream decoder, with R2's own
// self-contained manifests. No donor CAD is requested during assembly.
export const r2Summary='<h3>BioTurret R2</h3><p>R2E leads a fixed Silo while driving. The transfer shuttle and shooter can turn independently. The fixed fallback locks both axes and aims with the chassis. Two driven rollers replace the curved entry guide. The three-position cam adjusts the hood before feeding. The 2.18 m stationary benchmark runs at 2,490 rpm. Compare hood positions or replay a moving shot in CAD Inspector. Foam contact properties are estimates. A miss stays in play. Both variants use the guided Barn animation and have no front Door scorer.</p>'
export const r2Controls=fixed=>`<p>Select a station and take control after the autonomous and disabled periods.</p>
 <table><tr><th>Action</th><th>Xbox</th><th>Keyboard</th></tr>${[
  ['Drive','Left stick','WASD'],['Turn chassis','Right stick','J / L'],
  ['Hold to intake','LT','Shift / F'],['Align and feed','RT','Space'],
  ...fixed?[]:[['Manual angle / assist','RB','X'],['Adjust turret','D-pad left / right','[ / ]']],
  ['Outtake at mouth','LB','Q'],['Fold intake','X','E'],
  ['Align to Barn','Y','G'],['Next view','—','C'],['Pause / reset','Back / Start','P / R']
 ].map(row=>'<tr>'+row.map(str=>'<td>'+str+'</td>').join('')+'</tr>').join('')}</table>
 <p>Deploy on clear carpet, then approach a Seed broadside. Keep the intake running through contact. A stalled Seed gets a short automatic retry. Hold Q or LB to return it to the carpet. The second Seed waits upstream until the shuttle returns. Hold Space through both feeds. Empty the mechanism before climbing.</p>
 ${fixed?'<p>The fixed shooter aims with chassis rotation.</p>':'<p>Hold Space or RT while driving to lead the Silo. Release the drive controls and keep holding the trigger for stationary alignment. Adjusting the turret switches to manual aim. Press X or RB to restore assist.</p>'}
 ${r2Summary}`
export const r2Files='<div class="biofiles"><a href="BioTurret-R2-yaw.step.json" download onclick="event.preventDefault();window.saveR2(this)">BioTurret R2 STEP</a><a href="BioTurret-R2-fixed.step.json" download onclick="event.preventDefault();window.saveR2(this)">Fixed fallback STEP</a><a href="inspect.html?inspect=bioturret-r2" target="_blank" rel="noopener">Inspect BioTurret R2<i class="ic ic-out" aria-hidden="true"></i></a><a href="./bioturret-r4/index.html" target="_blank" rel="noopener">BioTurret R4F<i class="ic ic-out" aria-hidden="true"></i></a></div>'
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
