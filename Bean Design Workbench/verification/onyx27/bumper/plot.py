"""Generate the standalone, offline sweep viewer from the parked impact results."""
from pathlib import Path
import csv,json
here=Path(__file__).resolve().parent
rows=list(csv.DictReader((here/'parked.csv').open(encoding='utf8')))
data={}
for r in rows:
    key='/'.join((r['face'],r['speed_mps'],r['incidence_deg']))
    group=data.setdefault(key,[])
    group.append(None if r['bottomed']=='True' else round(float(r['peak_contact_N'])/1000,6))
assert len(data)==48 and all(len(q)==12 for q in data.values())
html="""<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Onyx · Bumper impact at the Cave</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#152e40;background:#eff3f5;font:16px/1.45 system-ui,sans-serif}
main{max-width:960px;margin:auto;padding:4vw}header{font-size:.75rem;letter-spacing:.14em;color:#116764;font-weight:750}
h1{line-height:1.1;font-size:clamp(2rem,4vw,3rem);margin:.4em 0 .25em}h2{font-size:1.15rem;margin:0 0 .4em}p{margin:.5em 0 1.4em}
section{background:white;padding:clamp(14px,3vw,28px);border:1px solid #d2dfe2;border-radius:14px;margin:1em 0}
label,.label{font-size:.85em;font-weight:600}select{font:inherit;display:block;padding:9px 12px;margin:.4em 0 0;color:inherit;background:white;border:1px solid #adc0c8;border-radius:6px;width:100%}
nav,.metrics{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}.metrics{grid-template-columns:1.4fr 1fr;margin:1.4em 0}
strong{display:block;font-size:clamp(1.45rem,3vw,2.2rem);letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.row{display:grid;grid-template-columns:44px auto minmax(110px,20%);align-items:center;min-height:38px;font-variant-numeric:tabular-nums;font-size:.91em}
.track{height:20px;background:repeating-linear-gradient(90deg,#dae5e9 0 1px,transparent 1px 20%);position:relative}
.bar{position:absolute;top:5px;height:10px;border-radius:4px;background:#81b1bb}
.picked .bar{background:#006d68}.picked{font-weight:700;color:#00605c}.val{text-align:right}
.warn{font-size:.91em;color:#8c410e;background:#fff4df;padding:12px 15px;border-left:4px solid #cc701f;margin-top:14px}
small{display:block;margin:.65em 0;color:#456070}a{color:#085f6a}footer{font-size:.9em}
@media(max-width:560px){nav{grid-template-columns:1fr 1fr}label:first-child{grid-column:1/-1}.metrics{display:block}.metrics div{margin-top:10px}.row{font-size:.8em}}
</style>
<main>
<header>ONYX &nbsp; / &nbsp; CRYSTAL CAVERNS &nbsp; / &nbsp; MECHANICAL STUDY</header>
<h1>Stationary at the Cave</h1>
<p>Onyx faces the scoring structure at full extension. A 130 lb robot hits an exposed bumper.</p>
<section><nav aria-label="Impact inputs">
<label>Contact face<select id="face"><option value="rear">Rear · against Cave</option><option value="side">Side · free to slide</option></select></label>
<label>Opponent speed<select id="speed"><option value="3">3.0 m/s</option><option>4.8</option><option>4.978</option><option selected>6.2</option></select></label>
<label>Incidence from normal<select id="angle"></select></label></nav>
<div aria-live="polite" class="metrics"><div><span class="label">Peak force on struck bumper</span><strong id="force"></strong><small id="us"></small></div><div><span class="label">Normal impact energy</span><strong id="energy"></strong><small>Opponent before contact</small></div></div>
<h2>Peak contact force by angle</h2><small>Horizontal scale from 0 to 50 kN in 10 kN intervals. Ranges cover the completed foam scenarios.</small>
<div id="chart"></div>
<div class="warn" id="stop"></div>
</section>
<section><h2>What does 5g mean for the elevator?</h2>
<p>At 70.75 kg, 5g takes a net force of 3.47 kN. A rear hit also pushes the nose into the Cave. Subtract its reaction to get net force. The direction can reverse during rebound.</p>
<p>The 5g model predicts 1.43–2.73 in of lateral movement for 33–67 ms half-sine pulses, rising to 4.58 in at 150 ms. A severe side hit can exceed guide yield. These calculations cannot establish a safe impact speed.</p>
<small>The model assumes 2–4 inches of two-face compression under a fixed reference strike at 6.2 m/s, two loading laws and two unloading fractions. Actual bumper curves are unknown.</small>
<footer><a href="parked.csv">576 cases in CSV</a> &nbsp; · &nbsp; <a href="README.md">Assumptions and limitations</a></footer>
</section></main>
<script>
const data=DATASET
const el=id=>document.getElementById(id)
const angles=[0,15,30,45,60,75]
for(const a of angles)el('angle').add(new Option(a+'°',a))
for(const opt of el('speed').options){const v=opt.value;opt.value=v;opt.text=v+' m/s'}
function render(){
 const v=el('speed').value, face=el('face').value, a=+el('angle').value
 const bounds=i=>{
   const values=data[face+'/'+v+'/'+i],r=values.filter(x=>x!=null)
   return [Math.min(...r),Math.max(...r),r.length]
 }
 const [low,high,count]=bounds(a)
 el('force').textContent=low.toFixed(2)+'–'+high.toFixed(2)+' kN'
 el('us').textContent=[low,high].map(x=>Math.round(x*224.809).toLocaleString('en-US')).join('–')+' lbf'
 el('energy').textContent=Math.round(.5*58.9670081*(v*Math.cos(a*Math.PI/180))**2).toLocaleString('en-US')+' J'
 el('chart').innerHTML=angles.map(i=>{
   const [lo,hi,num]=bounds(i)
   return '<div class="row '+(a===i?'picked':'')+'"><span>'+i+'°</span><div class="track"><div class="bar" style="left:'+2*lo+'%;width:'+2*(hi-lo)+'%"></div></div><span class="val">'+lo.toFixed(1)+'–'+hi.toFixed(1)+' kN'+(num<12?'*':'')+'</span></div>'
 }).join('')
 el('stop').textContent=(bounds(0)[2]<12?'* One square strike used all the front foam travel. Its hard-stop peak is unknown and excluded. ':'')+count+' of 12 cases completed at the selected angle. The range is conditional on bumper compliance.'
}
document.querySelectorAll('select').forEach(e=>e.onchange=render)
render()
</script></html>
"""
(here/'envelope.html').write_text(html.replace('DATASET',json.dumps(data,separators=(',',':'))),encoding='utf8')
