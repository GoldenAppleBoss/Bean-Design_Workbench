"""Check alternate carriers against their original clamp supports, in insert coordinates.
Usage: python land_check.py <workbench> <carrier-dir> <brace-step-cache>.
Simple plate strip bending estimate, for screening only.
"""
from pathlib import Path
import sys,cadquery as cq
repo,src,cache=map(Path,sys.argv[1:4])
sys.path.insert(0,str(repo/'verification/onyx27/lean-step'))
from fetch import placed, extract
if not all((cache/(k+'.step')).exists() for k in ('S0845','S0610')):
    extract(repo,cache,['S0845','S0610'])
U=25.4
for sign,side,brace,suffix in [(1,'L','S0845',''),(-1,'R','S0610','-right')]:
    name='carrier'+suffix+'.step'
    def part(path,x,y):
        q,=cq.importers.importStep(str(path)).solids().vals()
        return q.translate((x*U,sign*y*U,15.45*U))
    old=part(repo/'src/onyx-vision'/name,16.62,8.65)
    new=part(src/name,16.62,8.65)
    cap=part(repo/'src/onyx-vision'/('cap'+suffix+'.step'),17.84,11.11)
    rail=placed(str(cache),brace)
    lands=[]
    for q,dx in [(old,.00005),(new,.00005),(cap,-.00005)]:
        assert q.distance(rail)<.001 and q.intersect(rail).Volume()<.001
        lands.append(q.translate((dx*U,0,0)).intersect(rail).Volume()/U**3/abs(dx))
    assert min(lands)>1.099 and abs(lands[0]-lands[1])<.00001
    print(brace,'contact areas (in^2), original, revised, cap',lands)
    for d in [-1,1]:
        web=cq.Workplane('XY').box(.25*U,3.35*U,.098*U).val().translate((16.495*U,sign*(8.65-.005)*U,(15.45+d*.64)*U))
        assert web.cut(new).Volume()<.001
# Two remaining 0.098 in wide full-depth bands, cantilevered at the solid
# shoulder, fixed-free length 3.35 in. Assume .8 lb including hardware at
# extreme edge at 5g perpendicular to the face. Omits other plate material,
# root compliance, shock amplification, vibration and stress concentration.
L=3.35
E=10e6
F=.8*5
I=2*.098*.25**3/12
print('Web-only plate estimate, bending stress (ksi), tip deflection (in)',F*L*.125/I/1e3,F*L**3/(3*E*I))
