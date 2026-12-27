"""Align the native Roll 2 hex to the existing assembly and both viewers.
Usage: python shaft.py WORKBENCH OUT [lean-step directory].
Run alongside fit.py. The assembly transform and source section are unchanged.
"""
from pathlib import Path
import sys, gzip, json
import cadquery as cq
import numpy as np
from scipy.spatial.transform import Rotation
sys.path.insert(0,str(Path(sys.argv[3]) if len(sys.argv)>3 else Path(__file__).resolve().parents[1]/'lean-step'))
from fetch import extract,placed
from impact import baseline

repo=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=True)
cache=out/'native'
needed=['S2354','S2355','S2359','S2358','S2362','D20','D21','D22','V19-V19-0680R']
missing=[k for k in needed if not (cache/(k+'.step')).exists()]
if missing:extract(repo,cache,missing)
u=25.4
read=lambda f:cq.importers.importStep(str(f)).solids().val()
local=read(cache/'S2354.step')
# Original STEP stock is defined longitudinally along X while mesh 750 is
# longitudinally along Z. Rotate (x,y,z) into (y,z,x) before placement.
corrected=local.rotate((0,0,0),(1,1,1),-120)
corrected.exportStep(str(out/'roll2.step'))
part=read(out/'roll2.step')
assert part.isValid() and abs(part.Volume()-local.Volume())<1e-4
row=dict(id='S2354',description='Bias reinforced hollow hex S2354',
         material='CFRP hollow hex',density=1580,
         review='Native stock aligned to Roll 2. Closed mold axial and +/-45 degree prepreg over removable mandrel, woven bearing wraps, no cut load-bearing flats. Preserve original bore and radiused hex. Coupon torsion and loaded shaft tests required.',
         nativeOnly=True,file='roll2.step',volume=part.Volume()/u**3)
(out/'shaft.json').write_text(json.dumps([row],indent=2)+'\n')
data=json.loads(gzip.decompress(baseline(repo,'src/crystal/onyx-r9.bin')))
item=next(r for r in data['items'] if r[0]=='S2354')
assert item[2:4]==['Roll2',750]
mesh=np.unique(np.asarray(data['mesh'][750][0]).reshape(-1,3)*.001,axis=0)
del data
bb=lambda q: np.array([q.BoundingBox().xlen,q.BoundingBox().ylen,q.BoundingBox().zlen])/u
assert np.allclose(bb(part),np.ptp(mesh,axis=0),atol=.00101)
assert np.allclose(bb(placed(cache,'S2354')),[23.1,.54094488,.5],atol=.00001)
errors=[]
for sign in (-1,1):
    end=max(part.Faces(),key=lambda f:sign*f.Center().z)
    edge=cq.Compound.makeCompound(end.Wires())
    for p in mesh[mesh[:,2]*sign>0]:
        errors.append(edge.distance(cq.Vertex.makeVertex(*(p*u)))/u)
assert len(errors)==len(mesh)
assert max(errors)<.0008,max(errors)
assert abs(item[6][0]-np.pi/2)<1e-7 and item[6][1:]==[0,0]
world=part.rotate((0,0,0),(1,0,0),np.rad2deg(item[6][0])).translate(tuple(np.asarray(item[5])*u))
metrics=dict(originalVolumeIn3=local.Volume()/u**3,reimportVolumeIn3=part.Volume()/u**3,
             priorSpanIn=bb(placed(cache,'S2354')).tolist(),correctedSpanIn=bb(world).tolist(),
             vertexChecks=len(errors),maxVertexToSectionErrorIn=max(errors),clearanceIn={})
for k in needed[1:]:
    other=placed(cache,k)
    assert world.intersect(other).Volume()/u**3<1.e-8
    gap=world.distance(other)/u
    assert 0<gap<.005
    metrics['clearanceIn'][k]=gap
(out/'shaft-check.json').write_text(json.dumps(metrics,indent=2)+'\n')
print(json.dumps(metrics))
