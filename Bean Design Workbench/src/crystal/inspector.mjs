import {gunzipSync,gzipSync} from 'node:zlib'

// Onyx 27 carries its own inspector inside the compressed standalone page.
// Fail the build if a new upstream page changes any of the integration points.
function once(source,needle,replacement){
 const at=source.indexOf(needle)
 if(at<0||source.indexOf(needle,at+needle.length)>=0)throw Error('Unexpected Onyx inspector format at '+needle)
 return source.slice(0,at)+replacement+source.slice(at+needle.length)
}

// Replace from one marker up to the next, or through it.
function between(source,from,to,replacement,through=false){
 const at=source.indexOf(from),end=source.indexOf(to,at+from.length)+(through?to.length:0)
 if(at<0||end<at+from.length)throw Error('Unexpected Onyx inspector format at '+from)
 return once(source,source.slice(at,end),replacement)
}

import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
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
 // Use the shared viewer for the camera, orbit, fit, section, picking and
 // measuring, in place of this page's older copy. Simulation code still reads
 // the camera as N and the orbit as Z.
 js=between(js,'var S3 = { type: "change" }','\n};','',true)
 js=between(js,'  function u() {\n    O || (O = true','  function z() {','  var cad23;function u(){cad23?.paint()}\n')
 js=between(js,'  function AA() {\n    let cA = Math.max(1, G.clientWidth)','  function rA(cA = null',`  cad23=BeanViewer(Gg)({
    canvas:M,stage:G,halfView:k,iso:a,ortho:q.ortho,near:.014,marks:L,
    readout:text=>{Ag("#readout").textContent=text},render(){render22()},
    setSize(w,h){d.setSize(w,h,false);M.style.width=w+"px";M.style.height=h+"px"}
  });
  globalThis.onyxSensitivity23=cad23.sensitivity;
  cad23.sensitivity(+(document.getElementById('sensitivity23')?.value||1));
  function nA(){if(cad23.ortho!==q.ortho)cad23.project(q.ortho);N=cad23.camera;Z=cad23.orbit}
`)
 js=between(js,'    if ((i || !s) && uA.length && !xA) {','    if (xA) {\n      let DA = SI','    if ((i || !s) && uA.length && !xA) return cad23.fit(uA.map(b=>b.body),{dir:cA,margin:E?1.165:1.1});\n')
 js=once(js,'N.position.copy(SI.normalize().multiplyScalar(eA / Math.tan(k)).add(vA)), Z.target.copy(vA), q.ortho && (N.zoom = 1 / eA), N.updateProjectionMatrix(), Z.update(), u();','cad23.place(vA,SI,eA);')
 js=once(js,'nA(), new ResizeObserver(AA).observe(G);','nA();')
 js=once(js,'d.clippingPlanes = [], Ag("#slice")','d.clippingPlanes = [], cad23.section(-1), Ag("#slice")')
 js=once(js,'tA.normal.set(0, 0, 0).setComponent(cA, q.flip ? 1 : -1), tA.constant = uA * (q.flip ? -1 : 1), d.clippingPlanes = [tA]','d.clippingPlanes = [cad23.section(cA, uA, q.flip)]')
 js=between(js,'  function Kg() {\n    x = X = null','  function pg(cA, uA) {','  function Kg(){cad23.clearMeasure()}\n')
 js=between(js,'  function aC(cA) {\n    let uA = M.getBoundingClientRect()','  function Xe(cA) {','  function aC(e){return cad23.pick(e,H.filter(p=>p.body.visible&&!q.ghost.includes(p.i)).map(p=>p.body))}\n')
 js=between(js,'  let CC = null;\n  M.addEventListener("pointerdown"','window.addEventListener("keydown", (cA) => {\n    let uA = cA.key.toLowerCase()',`  cad23.gestures({hit:aC,
    grab(e){
      if(!q.grab||q.measure||F?.active||e.ctrlKey||e.shiftKey)return
      const hit=aC(e),key=hit&&Xe(H[hit.object.userData.partIndex]),input=iA[key]
      if(!input)return
      const old=z(),from=q.pose[key]
      return{
        move(dx,dy){
          const by=key==='turret'||key==='drive'||key==='intake'&&!i&&Math.abs(dx)>Math.abs(dy)?dx:-dy
          F?.end();q.pose[key]=os.clamp(from+by*(+input.max-input.min)/Math.max(180,G.clientHeight*.6),+input.min,+input.max);Kg();gA()
        },
        end(moved){if(moved&&z()!==old){sA(old);gI()}}
      }
    },
    tap(e){
      const hit=aC(e),part=hit&&H[hit.object.userData.partIndex]
      if(q.measure&&hit)cad23.measure(hit.point)
      else NI(part,e.shiftKey,part?pg(part,hit):null)
    }
  });
  `)
 return createRequire(import.meta.url)('../viewer-bundle.cjs')+'\n;'+assetText('../cad-finish.js')+'\n;'+assetText('stickers.js')+'\n;'+js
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
