import {referenceStrip} from './comparisons.mjs'
import {interviews} from './interviews.mjs'
import {readings} from './readings.mjs'
import {bioFiles} from './bio-ui.mjs'
import {ratings,pushLimit,pieceKg} from './drive.mjs'
import {tariffs,label} from './referee.mjs'
import {library,station,short} from './engine.mjs'

const official={
 beforecore:'Opposing Barn contact and interference with an endgame climb are checked automatically. Use manual calls for zone interpretation and other judgment calls.',
 reef:'G403 checks auto contact beyond the barge. G425 counts pins. G427 protects the reef and barge zones. G428 protects cage climbs in the last 20 seconds.',
 rebuilt:'G403 checks auto crossings and opposing contact. G418 counts pins. G420 protects the tower in the final 30 seconds. A protected robot already off the floor gets at least L3 credit.',
 heist:'G04 checks auto contact on the opposing side. G11 counts pins against a barrier or a third robot. G14 protects Home, Collector and the final 20 seconds at the tower. Tower interference gives the affected robot at least a high climb.'
}
const alliance=t=>t?'Blue':'Red'
export function guide(m){
 if(m.key==='crystal')return '<p>Auto crossings and protected-zone impacts are estimated from bumper positions. Review plowing, possession and close calls by hand. Minor +5 and major +15 are simulator estimates.</p>'
 const [a,b]=tariffs[m.key]
 if(m.key==='beforecore')return '<p>'+official.beforecore+' Minor +5 and major +11 to the opponent.</p>'
 return `<p class="note">${official[m.key]} ${label(m,false)} +${a} and ${label(m,true).toLowerCase()} +${b} go to the other alliance. ${m.key==='heist'?'A sustained pin draws a technical foul after 3 seconds.':'A pin over 3 seconds earns a minor and each additional 3 seconds earns a major. Break clear by 1.83 m for over 3 seconds to reset the count.'}</p>`
}
export function calls(m,selected){
 if(m.demo)return ''
 const events=[...m.penalties].reverse()
 return `<div class="ruling"><h3>Referee <span>${events.filter(f=>!f.void).length} active</span></h3>
 <div class="row"><select id="offender" aria-label="Offending robot">${m.bots.map(b=>`<option value="${b.i}" ${b.i===selected?'selected':''}>${station(b.i)}</option>`).join('')}</select>
 ${tariffs[m.key].map((n,i)=>`<button data-call="${i}">${label(m,!!i)} +${n}</button>`).join('')}</div>
 <p class="note">Select the robot that committed the foul. Points go to the opposing alliance.</p>
 <div class="calls">${events.map(f=>`<div class="call ${f.void?'void':''}"><span><b>${short(f.i)} · ${f.rule} · ${f.reason}</b><br>${f.time.toFixed(1)} s · ${alliance(f.credit)} +${f.points}${f.endFloor?' · climb protected':''}</span><button data-review="${f.id}">${f.void?'Restore':'Overturn'}</button></div>`).join('')||'No calls yet.'}</div>
 <details><summary>Automatic calls</summary>${guide(m)}<p class="note">${m.key==='crystal'?'Review automatic calls or add a manual ruling.':'Contact, field position and motion are used to infer fouls.'} You can review each call or add one by hand. Cards, disqualification and ranking points are outside the simulation.</p></details></div>`
}
export function monitor(m){
 const pin=m.bots.reduce((found,b)=>b.pinClock>.5&&(!found||b.pinClock>found.pinClock)?b:found,null)
 const f=m.penalties.at(-1)
 if(f&&!f.void&&m.t-f.time<3.1)return short(f.i)+' · '+f.rule+' · '+f.reason+' · '+alliance(f.credit)+' +'+f.points
 if(pin&&!m.disabled&&!m.done)return short(pin.i)+' · Pin '+pin.pinClock.toFixed(1)+' s'
}
export function sheet({game,id,seat,menu,esc,show,assign}){
 const m=library[id],r=ratings(m),t=m.teamModel,src=t?.source
 const link=(href,label)=>`<a href="${esc(href)}" rel="noopener" target="_blank">${label} ↗</a>`
 const cards=[['Free speed',m.speed.toFixed(2),'m/s'],['Drive limit',r.acceleration.toFixed(2),'m/s²'],['Running mass',r.empty.toFixed(2),'kg'],
 ['Yaw limit',r.turnRate.toFixed(2),'rad/s'],['Turn acceleration',r.angularAccel.toFixed(2),'rad/s²'],['Yaw inertia',r.restI.toFixed(3),'kg·m²'],
 ['Wheelbase',(r.axleX*2).toFixed(3),'m'],['Track',(r.axleY*2).toFixed(3),'m'],['Peak drive force',r.force,'N']]
 if(game==='rebuilt')cards.push(['Loaded mass',(r.empty+pieceKg.fuel*m.cap).toFixed(2),'kg'],['Empty push',Math.round(pushLimit(r)),'N'],['Full push',Math.round(pushLimit(r,r.empty+pieceKg.fuel*m.cap)),'N'])
 const ref=interviews[id],run=readings[id]
 const motion=id==='note'||id.startsWith('kit')?'Intake and release timing':id==='chopshop'?'Panel reach, hood position, suction timing and loaded climb':game==='reef'?'Pickup, transfer, wrist, lift and cage timing':'Collector travel, feeder speed, hood angles and climb timing'
 const sources=ref?`<section class="team-ref"><h3>${ref.btb?'Behind the Bumpers':id==='chopshop'?'Team 254 CADathon design':'Design evidence'}</h3>
 <p>${esc(ref.detail)}</p>${ref.metrics?`<p><b>Reported</b> · ${esc(ref.metrics)}</p>`:''}
 <p class="links">${ref.btb?link(ref.btb,'Interview'):''} ${link(ref.source,id==='chopshop'?'Design packet':'Primary source')} ${ref.extra?link(ref.extra,id==='chopshop'?'Onshape':id==='windup26'?'More evidence':'Additional source'):''} ${ref.reveal?link(ref.reveal,'Reveal'):''} ${src?.cad&&src.cad!==ref.source?link(src.cad,id==='windup26'?'Earlier Alpha CAD':'Team CAD'):''} ${src?.binder&&src.binder!==ref.source&&src.binder!==ref.extra?link(src.binder,'Binder'):''}</p>
 <p class="motion-status">${esc(motion)} still need video verification. ${ref.btb?'Interview descriptions and design references were available.':''}</p></section>`:''
 const benchmark=run?`<h3>Simulator test</h3><div class="numbers trial">
 <div>0 to 2 m/s<strong>${run.ms} <small>ms</small></strong></div><div>First 0.25 s<strong>${run.acc} <small>m/s²</small></strong></div>
 ${run.bps?`<div>${run.n} fuel<strong>${run.bps} <small>BPS</small></strong></div>`:t?.year===2025?`<div>Lift setting<strong>${t.rate} <small>m/s</small></strong></div>`:id==='summit'?`<div>Drum / alternating<strong>8 / 4 <small>BPS</small></strong></div>`:`<div>Feed limit<strong>${m.rate} <small>/s</small></strong></div>`}</div>
 <p class="note">Unloaded straight-line test on carpet. ${run.bps?`From rest to first shot took ${run.first} ms. Average BPS counts releases after the first volley through the last. ${run.burst?`Opening burst across three volleys averaged ${run.burst} BPS. `:''}Configured limit · ${m.rate} BPS.`:'Acceleration is averaged over the first quarter second.'}</p>`:''
 const desc=`<p><b>${esc(m.group)}</b> · ${m.cap} ${game==='crystal'?'Crystal':game==='beforecore'?'Seeds':game==='reef'?'piece':m.type==='panel'?'panels':game==='rebuilt'?'fuel':'bubbles'} · ${(game==='crystal'?['No climb','Cave Exit']:game==='beforecore'?['Park','Barn climb']:game==='reef'?['Park','Shallow cage','Deep cage']:game==='rebuilt'?['Park','L1','L2','L3']:['Park','Low climb','Medium climb','High climb'])[m.climb]}</p>`
 const source=id==='summit'?'<p>Summit fires both lanes every 0.25 s only when both are ready and simulated accuracy clears 90% for each lane at this range, angle and opening height. Unverified shots, motion and impacts default to alternating, individually aimed shots. A lone bubble fires without waiting for a partner. Release requires open gates and drum speed within 1% of target. Timing and speed are simulation estimates.</p>':m.upload?'<p>Imported CAD · '+esc(library[m.mechanism].name)+' drive, collision and game piece profile. Motion follows your saved joints.</p>':game==='crystal'&&id==='strata'?'<p>BEAN Onyx V3 · Team 1833 · linked hand, rear slapdown and powered J-hooks. Practice model only. Each hook pair has its own bidirectional winch. Eight propulsion motors exceed the game limit.</p>':game==='crystal'?'<p>Sounder · three swerve modules · rear slapdown and belt transfer · inclined elevator and wristed C hand · 53 in upper placement · twin low hooks. Simulated timing and traction are estimates.</p>':game==='beforecore'?bioFiles+'<p>BioBean v1 · Rev G · 28.78 in stow · one intake drive with passive guides · fixed front queue · tilting rear launcher · four driven tracks · 6.10 s from alignment. The field and robot meshes come from the two downloadable STEP files.</p>':t?`<p>${esc(t.note)}</p><p class="links">${src.cad?link(src.cad,'Team geometry'):''} ${src.binder?link(src.binder,'Design reference'+(src.pg?' · p. '+src.pg:'')):''}</p>`:''
 const note=id==='chopshop'?'Reconstructed from Team 254’s render and specifications. ':t?.cad?'The team mesh has been simplified and rigged for this simulation. ':t?'This is a BEAN reconstruction from public design references. ':''
 show('Robot specs',`<select aria-label="Robot model" id="browse">${menu(id)}</select>${desc}${sources||source}${referenceStrip(id,'../',esc)}${benchmark}
 <h3>Simulation parameters · estimates</h3>
 <div class="numbers">${cards.map(([n,v,u])=>`<div>${n}<strong>${v} <small>${u}</small></strong></div>`).join('')}</div>
 <p class="note">${note}Figures are unloaded simulation limits unless marked full or loaded. ${game==='rebuilt'?'Push estimates use 215 g per Fuel, tire grip and sustained current limits. '+(id==='dumper'?'Hopper-first compression uses an independent wall drive. The wall reopens before the arm lifts. ':''):''} Peak force is available at low speed. Continuous force is ${r.continuous} N before contact limiting. Treat values as estimates unless a team configuration is identified above. Steering shares traction with drive. Carrying pieces, extending the intake and lifting the arm change the response. Press the period key for live readings.</p>
 <div class="row"><select id="seatPick" aria-label="Assign to station">${Array.from({length:6},(_,i)=>`<option value="${i}" ${seat===i?'selected':''}>${station(i)}</option>`).join('')}</select><button id="inspectRig" class="primary">Load in Mechanism</button></div>
 <p class="note">Loading changes the selected station and resets the match.</p>`)
 const pick=()=>+document.querySelector('#seatPick').value
 document.querySelector('#browse').onchange=e=>sheet({game,id:e.target.value,seat:pick(),menu,esc,show,assign})
 document.querySelector('#inspectRig').onclick=()=>assign(id,pick())
}

