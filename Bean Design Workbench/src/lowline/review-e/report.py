from pathlib import Path
import json
read=lambda x:json.loads(Path(x).read_text(encoding='utf8'))
src=read('e-results.json')
d=read('d-step.json')
e=read('e-step.json')
s=read('sensitivity.json')
assert e['model_sha256']==src['model_sha256']==s['source']
assert all('guard_gap' in e['motors'][x] for x in ('Upper','Lower'))
assert not src['open'] and len(src['checks'])==113
for i in e['motors']:
 a,b=src[i+'motor'],e['motors'][i]
 assert max(abs(x-y) for x,y in zip(a['bounds_mm'],b['bounds']))<.001
 assert abs(a['guard_projection_mm']-b['guard_projection'])<.001
for i in e['bearings']:
 a,b=src[i],e['bearings'][i]
 assert abs(a['journal_overlap_mm']-b['sleeve_axial_overlap'])<.001
 assert abs(a['radial_gap_mm']-b['radial_gap'])<.001
evidence={
 'scope':'Independent mechanical spot review of Lowline Summit E. Prototype only. No manufacturing release.',
 'method':[
  'Recover selected named occurrences from original AP214, including assembly placement chains. Transfer geometry with OCCT and measure dimensions, axial extents and minimum separation in mm. D and E have different stop support and motor mounting.',
  'For 113 selected pairs in regenerated installed B-reps, compare closest distance and common volume. Each checks value is [gap_mm, common_mm3]. The shield-to-motor and shaft-to-motor fits use unscaled supplier geometry. AABB overlap along Y does not by itself establish torque capacity.',
  'Rotate each moving cheek about its journal in 13 equally spaced poses over 103.5 degrees. Record [minimum gap in mm, first sample attaining minimum]. Hardware outside these pairs and intersample contacts remain unverified.',
  'Read the selected installed solids from the E STEP, individually translate each in a disposable STEP, reopen and recover the displacement by centroid. Apply each recovered shift to the corresponding datum in a fresh copy of the registered model, recompute deployment and contact geometry, and replay the same transport model. This tests sensitivity of selected degrees of freedom. The simulator does not autonomously ingest arbitrary STEP edits.',
  'Independently differentiate the linked centers of mass to predict gravitational torque at 129 configurations. Reconstruct opening-plane crossings from each trajectory by interpolation, independently of event labels. Vary friction from 0.92 to 0.23 and separately halve the nominal time step to 1/3600 s.',
  'Separately inspect the WCP X60 tapped holes and the vendor #10-32 screw. The 2.413 mm major radius overlaps the 2.019 mm tapped pilot. The thread root measures 1.897 mm. Tip depth is 7.1375 mm in an 8.0645 mm pilot. A raw common-volume boolean on these detailed threads returned the full bolt volume, inconsistent with the measured exposed head, and was excluded from rigid-part collision counts.'
 ],
 'limits':['Validate machining tolerance, axial retention and welds. The 0.0254 mm radial journal clearance and 0.0133 mm spline gap are nominal.','No verification of reducer availability, fold transmission torque capacity, cable bend space or impact load survival.','Uses the project solver for dynamics. No independent full-contact solver, full-robot clash certificate, complete stage-gate audit or physical test.'],
 'STEP_D':d,'STEP_E':e,'installed_pairs':src,'challenges':s
}
Path('audit-e.json').write_text(json.dumps(evidence,indent=1)+'\n',encoding='utf8')
print('source and STEP agree. audit-e.json ready.')
