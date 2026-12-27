"""Re-open each manufactured part, check the case stack and size the joint.
Run from a built impact-reducer scratch output, units in inches and mm.
"""
from pathlib import Path
import json,math,sys
import cadquery as cq
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'impact-step'))
from fetch import placed
mm=25.4
parts={i['id']:i for i in json.loads(Path('manifest.json').read_text()) if i.get('file')}
def fitted(k):
    row=parts[k]
    s=cq.importers.importStep(row['file']).solids().val()
    assert s.isValid()
    for j,t in enumerate(row['rot']):
        s=s.rotate((0,0,0),[(1,0,0),(0,1,0),(0,0,1)][j],math.degrees(t))
    return s.translate(tuple(q*mm for q in row['pos']))
case=['T0151','T0153','T0162','T0164','T0173','S1061']
screws=['IMP-R-'+str(i+1) for i in range(4)]
def old(k):return placed('original',k)
shapes={k:fitted(k) for k in parts}
for k in ['S1201','S1202','H0672','H0673','S1076']:shapes[k]=old(k)
gaps={}
def gap(a,b):
    key=a+' x '+b
    v=shapes[a].distance(shapes[b])/mm
    gaps[key]=v
    return v
for a,b in zip(case,case[1:]):
    assert gap(a,b)<1e-5
    assert abs(shapes[a].BoundingBox().ymax-shapes[b].BoundingBox().ymin)/mm < 1e-5
for k in screws:
    assert gap(k,'S1061')<1e-5
    assert gap(k,'T0151')<1e-5
    # Zero face distance alone cannot exclude embedded hardware.
    for a in ['S1061','T0151']:
        assert shapes[k].intersect(shapes[a]).Volume()/mm**3<1.e-6
    for a in case[1:-1]:
        assert .00199<gap(k,a)<.00201
    for a in ['S1201','S1202','S1200','H0672','H0673','T0165']:
        assert gap(k,a)>.04
for a in ['S1061','S1200','S1202','S1076']:
    g=gap(a,'T0165')
    print(a,'output running clearance',g,flush=True)
    assert g>.00049
assert abs(gaps['S1200 x T0165']-.0005)<1e-6
assert abs(gaps['S1061 x T0165']-.004)<1e-5
# A 7/16 in hex includes a round section this size. Use the solid round
# torsion estimate and a linearly increasing contact stress on six half flats.
# All shoulders keyed to the same bolt circle. Check torque and force
# conservatively at two opposing screws. Ignore interface friction.
tau=78.0
R=math.hypot(.807,.738)*.0254
load=tau/(2*R)+9.7*9.80665*math.hypot(1,5)/2
root=(.19-1.3/32)*25.4
shear=load/(math.pi*root**2/4)
bearing=load/(.125*25.4*root)
tearout=load/(2*(.188-.097)*.125*25.4**2)
print('All five faces seated. Four bolt heads seated. No screw/head overlap.')
print('Nominal thread engagement in:',round(4.25-shapes[screws[0]].BoundingBox().ymin/mm,6))
print('Smallest screw-to-arm static gap in:',min(v for k,v in gaps.items() if ' x S12' in k))
d=.4375*25.4
print('Round core torsion MPa, 78 Nm',16*tau*1000/math.pi/d**3)
print('Broach peak MPa on six half-flats, 78 Nm',3*tau*1000/(6*.35*25.4*(d/math.sqrt(12))**2))
print('Screen at 78 Nm plus full horizontal 5g and gravity, two bolts engaged')
print('N per fastener, MPa shear / bearing / lug tearout',*[round(q,3) for q in [load,shear,bearing,tearout]])
assert shear<200 and bearing<200 and tearout<150
