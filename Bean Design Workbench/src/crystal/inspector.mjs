import {gunzipSync,gzipSync} from 'node:zlib'

// Onyx 27 carries its own inspector inside the compressed standalone page.
// Fail the build if a new upstream page changes any of the integration points.
function once(source,needle,replacement){
 const at=source.indexOf(needle)
 if(at<0||source.indexOf(needle,at+needle.length)>=0)throw Error('Unexpected Onyx inspector format at '+needle)
 return source.slice(0,at)+replacement+source.slice(at+needle.length)
}

import {readFileSync} from 'node:fs'
const assetText=name=>readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r\n','\n')
function cadView(js){
 // Share the exact artwork and UV mapping with the match rig. T0094 and
 // T0108 are in chassis coordinates, with zero placement translation.
 const rig=assetText('r9.js')
 const panel=rig.slice(rig.indexOf('function panelArt23('),rig.indexOf('// Onyx 27. Tangential dynamics'))
 if(!panel.includes('BeanStickers'))throw Error('Missing sponsor artwork')
 js=once(js,js.slice(js.indexOf('function panelArt23('),js.indexOf('  function i(e, t, o) {',js.indexOf('function panelArt23('))),panel)
 js=once(js,'/^Sponsor face/.test(r)?Math.sign(w[1]):0, G = !side23', '/^Sponsor graphic/.test(r)?Math.sign(y[1]):0, blackPC=/^(?:K-?1s[01]|T0121|T0130)$/.test(n), G = !blackPC&&!side23')
 js=once(js,'b = m.pts.length / 3, H = new e.Color(d ? 16777215 : c)','b = m.pts.length / 3, H = new e.Color(d ? 16777215 : blackPC||side23 ? 0x121519 : c)')
 js=once(js,'d.setPixelRatio(Math.min(devicePixelRatio, 2)), G.append(M)', 'd.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2)), G.append(M)')
 js=once(js,'edges: false, ortho: E, grab:', 'edges: true, ortho: true, grab:')
 js=once(js,'  (function mountLines23(parts,table){',`  G.style.background='linear-gradient(#fff,#f5f7fa)'
  globalThis.BeanFinish.apply(n)
  ;(function mountLines23(parts,table){`)
 js=once(js,'const ordinary=!q.edges&&!q.hide.length','const ordinary=!q.hide.length')
 js=once(js,'if(q.edges||q.ghost.length','if((q.edges&&!d.isWebGLRenderer)||q.ghost.length')
 js=once(js,'q.edges && !qA.edge &&','!d.isWebGLRenderer && q.edges && !qA.edge &&')
 js=once(js,'function bA() {\n    let cA = new Set(q.hide)', 'function bA() {\n    globalThis.BeanFinish.edges(n,q.edges);\n    let cA = new Set(q.hide)')
 js=once(js,'function render22(){',`function drawCAD(){globalThis.BeanFinish.draw(Gg,d,m,N,q.edges)}
function render22(){`)
 if(js.split('d.render(m,N)').length!==3)throw Error('Onyx render paths changed')
 js=js.replaceAll('d.render(m,N)','drawCAD()')
 // Retain batched drawing and original pose buffers. Refine the displayed
 // rigid groups only. Articulated chain/tire vertices remain live.
 js=once(js,'     mesh.frustumCulled=false;mesh.matrixAutoUpdate=false\n     cache.push({target,items,geo,mesh,base', '     globalThis.BeanFinish.apply(mesh,{edges:q.edges,limit:36000})\n     mesh.frustumCulled=false;mesh.matrixAutoUpdate=false\n     cache.push({target,items,geo,mesh,base')
 return assetText('../cad-finish.js')+'\n;'+assetText('stickers.js')+'\n;'+js
}

export function buildOnyxInspector(html,customize=cadView){
 html=once(html,'// Default standalone query params to inspect=strata&run=intake','// Start in CAD inspection unless a simulation was requested.')
 html=once(html,'  if (!p.has("run")) p.set("run", "intake");','')
 const asset='id="asset-play">',start=html.indexOf(asset)+asset.length,end=html.indexOf('<',start)
 if(start<asset.length||end<start)throw Error('Missing Onyx playback bundle')
 let js=gunzipSync(Buffer.from(html.slice(start,end),'base64')).toString('utf8')
 // During a manual seek the robot can jump several metres in one frame.
 // Let the renderer acquire the new follow anchor without moving the camera.
 // Normal playback, including automatic loops, keeps following the robot.
 const seek='tape23.active=tape23.index<last'
 js=once(js,seek,seek+'\n   if(!play)f.follow20=null')
 // Use precisely the same validated run for both the tab and the physics engine.
 const lookup='i.runs.find((pA) => pA.id === l.get("run"))'
 js=once(js,'zA = '+lookup,'zA = requestedOnyxRun')
 const ui='const onyxReadout='
 js=once(js,ui,'const requestedOnyxRun = '+lookup+';\n  '+ui)
 js=once(js,'cad.onclick=()=>tab(false); tab(true);','cad.onclick=()=>tab(false); tab(!!requestedOnyxRun);')
 return html.slice(0,start)+gzipSync(customize(js),{level:9}).toString('base64')+html.slice(end)
}
