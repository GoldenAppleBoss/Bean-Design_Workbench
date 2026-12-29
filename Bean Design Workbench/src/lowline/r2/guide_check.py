"""Recompute material overlap for the new guide components in deployed STEP coordinates."""
from pathlib import Path
from servos import bd, build, here
from nanocct.BRepAlgoAPI import BRepAlgoAPI_Common
from nanocct.BRepGProp import BRepGProp
from nanocct.GProp import GProp_GProps
import json,gzip,hashlib,tempfile

def overlap(a,b):
    op=BRepAlgoAPI_Common(a.wrapped,b.wrapped)
    assert op.IsDone()
    g=GProp_GProps()
    BRepGProp.VolumeProperties_s(op.Shape(),g)
    return abs(g.Mass())

def check(ss,parts):
    records={}
    for i,side in [(0,'L'),(8,'R')]:
        p=parts[i:i+8]
        assert len(p)==8 and all(x[0].startswith(side+' ') for x in p)
        components=[r[-1] for r in p]
        post=ss[363+(12 if i else 0)]; blade=ss[373+(12 if i else 0)]
        horn=components[7];case=components[5];shaft=components[6]
        def limits(obj):
            bb=obj.bounding_box()
            return sorted([abs(bb.min.X),abs(bb.max.X)])
        volumes={}
        for j,a in enumerate(components):
            for k,b in enumerate(components[:j]):
                if any(u<v for u,v in zip(a.bounding_box().max,b.bounding_box().min)) or any(u<v for u,v in zip(b.bounding_box().max,a.bounding_box().min)):continue
                volumes[f'{j}:{k}']=overlap(a,b)
            volumes[f'{j}:post']=overlap(a,post)
            if j==7:volumes['horn:blade']=overlap(a,blade)
        assert max(volumes.values())<.0001,volumes
        # The servo housing, guides and carrier all travel with the folding arm.
        # Their only differential motion is axial rotation around the spline.
        # Axial bounds therefore remain exact for any angle.
        margins=dict(case_horn=limits(case)[0]-limits(horn)[1],
                     shaft_blade=limits(shaft)[0]-limits(blade)[1],
                     case_blade=limits(case)[0]-limits(blade)[1],
                     shaft_housing=limits(case)[0]-limits(shaft)[1],
                     hardware_to_swept_guide=min(limits(q)[0] for q in components[:5])-limits(shaft)[1])
        assert min(margins.values())>=-1e-5
        distances={}
        for deg in [0,.1,*range(1,57)]:
            moving=horn.rotate(bd.Axis((0,-590,152),(1,0,0)),-deg)
            distances[str(deg)]=moving.distance_to(post)
            if deg:assert distances[str(deg)]>.01
        records[side]=dict(axial_mm=margins,common_mm3=volumes,stop_separation_mm=distances)
    return records

if __name__=='__main__':
    path=Path.cwd()/'Lowline-R1.step.gz'
    data=gzip.decompress(path.read_bytes())
    assert hashlib.sha256(data).hexdigest()==json.loads(Path('check.json').read_text())['sha256']
    with tempfile.NamedTemporaryFile(suffix='.step',delete_on_close=False) as temp:
        temp.write(data);temp.close()
        ss=bd.import_step(temp.name).solids()
    _,parts=build(ss)
    Path('guide-check.json').write_text(json.dumps(check(ss,parts),indent=2))
