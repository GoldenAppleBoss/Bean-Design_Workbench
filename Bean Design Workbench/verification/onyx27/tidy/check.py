"""Inspect the native Roll 2 joints after STEP re-import.
Run check.py WORKBENCH FIT_DIR INTEGRATED_DIR [lean-step directory].
INTEGRATED_DIR is the lean-step/impact.py build output.
"""
from pathlib import Path
import sys,json,gzip
from math import pi
from functools import lru_cache
import cadquery as cq
from OCP.gp import gp_Trsf
sys.path.insert(0,str(Path(sys.argv[4]) if len(sys.argv)>4 else Path(__file__).resolve().parents[1]/'lean-step'))
from fetch import extract
repo,folder,assembled=map(Path,sys.argv[1:4])
cache=folder/'native'
plan=json.loads((assembled/'plan.json').read_bytes())
edits={r['id']:r for r in plan['edits']}
U=25.4
def xyz(*v):return tuple(x*U for x in v)
def reader(p):return json.loads(p.read_bytes())
model=json.load(gzip.open(assembled/'onyx-r9.bin'))
items={r[0]:r for r in model['items']}
links=model['links']
assert links['Frame']['type']=='fixed'
assert links['Roll2']['parent']=='Frame' and links['Roll2']['axis']==[0,1,0]
shaft='S2354'
assert links['Roll2']['center']==items[shaft][5]
assert all(r['id'] not in items for r in reader(folder/'manifest.json') if r.get('remove'))
needed=['S1536','S1720','S2355','S2359','H0447','H0448']+[
    'V17R2P%d_%s%d'%(i,'BNW'[j%3],start+j)
    for i,start in [(1,79),(2,91)] for j in range(6) if j%3!=2]
missing=[k for k in needed if not (cache/(k+'.step')).exists()]
if missing:extract(repo,cache,missing)
@lru_cache(None)
def part(k):
    if k in items:assert items[k][2]==('Roll2' if k==shaft else 'Frame'),k
    if k in edits and 'shape' in edits[k]:
        row=items[k]
        path=assembled/(str(row[3])+'.step')
        q=cq.importers.importStep(str(path)).solids().val()
        assert q.isValid()
        for angle,axis in zip(row[6],[(1,0,0),(0,1,0),(0,0,1)]):
            if angle:q=q.rotate((0,0,0),axis,angle*180/pi)
        return q.translate(xyz(*row[5]))
    tr=gp_Trsf()
    tr.SetValues(*reader(cache/(k+'.placement.json')))
    tr.SetScaleFactor(1.)
    solids=cq.importers.importStep(str(cache/(k+'.step'))).solids().vals()
    assert solids and all(s.isValid() for s in solids)
    return cq.Compound.makeCompound(solids).moved(cq.Location(tr))
def meeting(a,b):
    first,second=part(a),part(b)
    gap=first.distance(second)/U
    overlap=first.intersect(second).Volume()/U**3
    assert gap<1e-6 and overlap<1e-7,(a,b,gap,overlap)
    return dict(pair=[a,b],gapIn=gap,overlapIn3=overlap)
def same(v,w):assert abs(v-w)<.000002,(v,w)
def journal(y,r,h):
    return cq.Solid.makeCylinder(r*U,h*U,xyz(-2.08,y[0],y[1]),(0,y[2],0))
def around(y,z,d,h):
    return journal((y,z,d),.15625,h).cut(journal((y,z,d),.098,h))
results={'seats':[],'bolts':[],'radialClearanceIn':{}}
rot=part(shaft)
length=rot.BoundingBox().ylen/U
same(length,23.1)
x,y,z=items[shaft][5]
# Circumscribed cylinder bounds the rotating rounded hex for every spin angle.
rOuter=.271
spin=cq.Solid.makeCylinder(U*rOuter,U*length,xyz(x,y-length/2,z),(0,1,0))
assert rot.cut(spin).Volume()/U**3<1e-6
for i,d,cleat,tower,bearing,start in [(1,-1,'S1536',['S1534','S1542'],'S2355',79),
                                       (2,1,'S1720',['S1718','S1726'],'S2359',91)]:
    k='V17R2P%d'%i
    cheek=part(k)
    results['seats'] += [meeting(k,cleat),meeting(k,bearing)]+[meeting(cleat,w) for w in tower]
    clearance=cheek.distance(spin)/U
    assert clearance>.165,clearance
    results['radialClearanceIn'][k]=clearance
    for j,z in enumerate((10.63,13.08)):
        n=start+3*j
        bolt,nut,washer=(k+'_'+s+str(n+inc) for inc,s in enumerate('BNW'))
        # Verify complete 360 degree annuli through both mating plates,
        # not a nominal in-plane point that could lie inside an open notch.
        for target,y,height in [(k,11.255,.250),(cleat,11.13,.125)]:
            ring=around(y*d,z,d,height)
            same(ring.intersect(part(target)).Volume()/U**3,pi*(.15625**2-.098**2)*height)
            assert journal((y*d,z,d),.098,height).intersect(part(target)).Volume()/U**3<1e-7
        assert part(bolt).intersect(part(cleat)).Volume()/U**3<1e-7
        assert part(bolt).intersect(part(washer)).Volume()/U**3<1e-7
        for r in (bolt,washer,nut):
            same(items[r][5][0],-2.08)
            same(items[r][5][2],z)
        seat=[meeting(k,bolt),meeting(cleat,washer),meeting(washer,nut)]
        tail=part(bolt).BoundingBox()
        end=part(nut).BoundingBox()
        protrusion=(end.ymin-tail.ymin if d==1 else tail.ymax-end.ymax)/U
        assert protrusion>.0625
        results['bolts'].append(dict(bolt=bolt,contacts=seat,threadsBeyondNut=32*protrusion))
hanger=part('H0447')
tie=part('H0448')
results['oldHangerGapIn']=hanger.distance(tie)/U
results['oldTieToTowerGapIn']=tie.distance(part('DR-MOUNTL-0'))/U
same(results['oldHangerGapIn'],.002)
same(results['oldTieToTowerGapIn'],.431)
results['cadSHA256']=plan['sha']
(folder/'fit-check.json').write_text(json.dumps(results,indent=2)+'\n')
print('Verified plates to cleats, tower cheeks and bearings, four 10-32 stacks, full revolution shaft envelope and retired feed hanger.')
