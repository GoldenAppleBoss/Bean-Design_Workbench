"""Collect 5g, clearance and backdrive model results after loads.cjs and the impact scripts."""
import json,sys,hashlib,csv
from pathlib import Path

out=Path(sys.argv[1])
project=Path(sys.argv[2])
v=project/'verification/onyx27'
target=v/'lean'
def read(name):return json.loads((out/(name+'.json')).read_bytes())
def save(f,obj):(f).write_bytes((json.dumps(obj,indent=2,ensure_ascii=False,allow_nan=False)+'\n').encode())
summary=read('summary')
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert summary['sha256']['bin']==sha(project/'src/crystal/onyx-r9.bin')
assert summary['sha256']['html']==sha(project/'src/crystal/Onyx-27.html')
assert len(summary['runs'])==8 and all(r['time']>0 for r in summary['runs'])
save(v/'load-inputs.json',summary)
r=read('response')
dog=read('dog-loads')
impact=read('impact')
severe=read('shock')
def peak(s,pattern):
    return max(row['peak'] for k,row in s.items() if k.endswith(pattern))
cases=['static','33ms','50ms','67ms','100ms','150ms']
rows={}
for name in cases:
    a=r['response'][name]
    rows[name]=dict(lateral_in=a['carriage_lateral_in']['peak'],normal_in=a['carriage_normal_in']['peak'],
        rail_ksi=peak(a,'bending_psi')/1000,guide_ksi=peak(a,'root_psi')/1000,arm_Nm=dog[name]['arm_moment_nm'])
mesh=impact['mesh'][-1]
gaps=mesh['governing']
clear=min(u['with_allowances_in'] for u in gaps if u['dlf']==1)
boss=impact['elevated']['reaction_member']['shaft_boss_remaining_in']
tag=lambda k:max(x[k] for x in rows.values())
assert tag('rail_ksi')<70 and tag('guide_ksi')<70 and clear>0 and boss>0
# Continue to evaluate the original lateral-displacement acceptance criteria.
# Publish the failure along with the measurements when a revision misses it.
stiffness_pass=rows['static']['lateral_in']<2.74 and tag('lateral_in')<4.59
status='PASS' if stiffness_pass else 'FAIL'
print('Prior lateral displacement limits',status)
assert all(not any(k.endswith(('laminate_psi','bond_shear_psi')) for k in r['response'][name]) for name in cases)
assert tag('arm_Nm')<=76.4
save(target/'structural.json',dict(sha256=summary['sha256'],payload_kg=r['payload_kg'],pose=r['pose'],
    masses_kg=r['masses_kg'],guide_overlap_in=r['guide_overlaps_in'],frequency_Hz=r['first_hz'],
    stops=impact['roller_stops'],governing_clearance=gaps,coarse=impact['mesh'][0]['governing'],
    reaction=impact['elevated']['reaction_member'],horizontal_5g=rows,lateral_screen=dict(sustained_limit_in=2.74,peak_limit_in=4.59,passed=stiffness_pass),bumper_sensitivity=severe))
save(target/'locks.json',dog)
(target/'lock-screen.txt').write_bytes((out/'cert.log').read_text(encoding='utf-8-sig').replace('\r','').encode())
table='\n'.join(f"| {k} | {a['lateral_in']:.3f} | {a['normal_in']:.3f} | {a['rail_ksi']:.2f} | {a['guide_ksi']:.2f} | {a['arm_Nm']:.2f} |" for k,a in rows.items())
side=severe['side-6.2-2in']
def rows_for(file,field=None):
    with (out/(file+'.csv')).open(encoding='utf-8-sig') as source:
        return [row for row in csv.DictReader(source) if not field or float(row[field])==5]
support=rows_for('support','CG_g')
rocking=rows_for('rocking','g')
parked=rows_for('parked')
assert len(support)==len(rocking)==72 and len(parked)==576
assert not any(r['inside_support']=='True' for r in support)
crest_count=sum(r['can_cross_crest']=='True' for r in rocking)
assert crest_count<=24, 'More tip risks than in the external chamber model'
assert sum(r['bottomed']=='True' for r in parked)==1
doc=f"""# Onyx 27 structural checks

The time history comes from [eight scoring and reach simulations](../load-inputs.json) on this revision. These are model estimates. A load test with the actual assembled machine is still required.

## Stationary at full extension

The carriage carries a {r['payload_kg']:.3f} kg ring at the Gemstone position. The chassis receives a horizontal acceleration at the bumpers. The model maximizes signed response over horizontal impact directions for a sustained 5g input and half-sine pulses at 5g peak. Each column is its own maximum. The mast uses the current sections, the component masses in the dry ledger and the single-piece aluminum rails without external chambers. No counterbalance from the removed reels is credited.

**Lateral displacement screen — {status}.** The previous test requires less than 2.74 in of sustained sway and less than 4.59 in at peak. The external chambers at revision 7ed078e gave 2.377 and 4.063 in. The simplified lift gives {rows['static']['lateral_in']:.3f} and {tag('lateral_in'):.3f} in. Check the full-extension sweep against the field, cable travel, lock function and permanent set in a restrained test before operating at this load.

| Input | Lateral in | Normal in | Rail ksi | Guide root ksi | Arm N·m |
| --- | ---: | ---: | ---: | ---: | ---: |
{table}

Guide engagement is {r['guide_overlaps_in'][0]:.3f} and {r['guide_overlaps_in'][1]:.3f} in. Both peak metal stresses remain below the 70 ksi screening value from the [mast study](../bumper-mast/mast.md). The deflection and material screens are independent. Verify local bearing, fatigue, guide fit and wall buckling on hardware.

The twelve locks remain installed. The [lock screen](lock-screen.txt) gives the single-pin and shared-load results from [backdrive demand](locks.json). At full extension engage and confirm the locks before relying on their load path. Prove release, end retention, drive force and fit individually on hardware. The calculation assumes engagement.

## Stowed intake

The rigid lower bound over the entire stroke is 0.12445 in. Sweeping the region nearest the stowed intake under horizontal 5g loading gives **{clear:.5f} in** after play and allowances, including the one-stop case. The arm boss and return have {boss:.5f} in estimated remaining room at the elevated reaction check. The post model credits only the front and rear shear webs coupled by the upright plates. It includes the narrow end of the outer plate and solid stop bar in series. Verify base rocking, welds and the original module threads separately. The static stow check and the full-extension pulse results answer different questions.

## Limits of the impact model

Use [structural.json](structural.json) for the case values, input hashes, clearances, adjacent step geometry and separate higher-load sensitivity. The [bumper assumptions](../bumper/README.md) retain a 69 kg running test mass plus the ring. The model uses a stationary defender against the scoring location and a 130 lb striker for the bumper study. A 5g base input does not bound every full-speed impact. The severe lateral case at 6.2 m/s and 2 in assumed crush gives {side['rail_ksi']:.1f} ksi rail and {side['guide_ksi']:.1f} ksi guide stress, above the design screen. Neither the material data nor a simulated pulse certifies the completed robot.

The 5g structural results assume the prescribed acceleration reaches the base. They do not show that all wheels stay planted. In a separate free-standing sensitivity case all 72 sustained directions at 5g require a support point outside the wheel polygon. In {crest_count} of 72 pulse and center-of-gravity combinations the rocking model can cross the tipping point. Contact with the scoring structure changes those boundary conditions. One of the 576 backed bumper cases reaches the crush limit, where the spring approximation ceases to be reliable.

## Repeat

From the Workbench package root, set WORK to a fresh output folder. Use Node 22, Python 3.12 with NumPy, SciPy and Shapely. The structural tools report sensitivity to pulses above 5g separately.

```sh
V=verification/onyx27
node "$V/loads.cjs" "$WORK"
python "$V/impact-load/impact_load.py" "$WORK"
python "$V/bumper/contact.py" "$WORK"
python "$V/bumper/parked.py" "$WORK"
python "$V/bumper/shock.py" "$WORK"
python "$V/bumper-mast/response.py" "$WORK" --output "$WORK/response.json"
python "$V/bumper-hold/loads.py" "$WORK" --output "$WORK/dog-loads.json"
python "$V/bumper-hold/qualification.py" "$WORK/dog-loads.json" > "$WORK/cert.log"
python "$V/lean/report.py" "$WORK" .
python "$V/clearance.py" src/crystal/onyx-r9.bin
```
"""
(target/'loads.md').write_bytes(doc.encode())
print(table,clear,boss)
if not stiffness_pass:sys.exit('Lateral displacement exceeds prior limits. Results saved with failure status.')
