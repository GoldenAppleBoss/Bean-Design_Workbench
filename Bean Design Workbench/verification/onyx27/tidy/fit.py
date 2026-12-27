"""Restore Onyx's Roll 2 lap joints. Inputs are pinned by lean-step/fetch.py.
Python 3.12 with CadQuery. Run fit.py WORKBENCH OUTPUT [lean-step directory].
Generated STEP coordinates are home frame millimetres. Drawing dimensions are inches.
"""
import sys,json
from pathlib import Path
import cadquery as cq

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(Path(sys.argv[3]) if len(sys.argv)>3 else HERE.parent/'lean-step'))
from fetch import extract,placed
U=25.4
out=Path(sys.argv[2]).resolve()
out.mkdir(exist_ok=True,parents=True)
cache=out/'native'
rows=[]

# A removed feed shaft left an unused carrier and an isolated tie on one side
# and empty bolted ears on the other. Only the tower laps carry Roll 2 now.
for k in ['H0447','H0448']+['V17R2P%d_%s%d'%(i,'BNW'[j%3],start+j)
                            for i,start in [(1,73),(2,85)] for j in range(6)]:
    rows.append(dict(id=k,remove=True))

def xyz(*v):return tuple(U*x for x in v)
def box(x,X,y,Y,z,Z,r=0):
    s=cq.Workplane().box(*xyz(X-x,abs(Y-y),Z-z))
    if r:s=s.edges('|Y').fillet(U*r)
    return s.val().translate(xyz((x+X)/2,(y+Y)/2,(z+Z)/2))
def drill(x,y,z,r,h,d):
    return cq.Solid.makeCylinder(U*r,U*h,xyz(x,y,z),(0,d,0))
def write(k,body,title,stock,rho,note,pos=(0,0,0),name=None):
    body=body.clean()
    assert len(body.Solids())==1 and body.isValid()
    dest=out/((name or k)+'.step')
    if not name or not dest.exists():body.Solids()[0].exportStep(str(dest))
    part=cq.importers.importStep(str(dest)).solids().vals()
    assert len(part)==1 and part[0].isValid()
    assert abs(part[0].Volume()-body.Volume())<1e-4
    rows.append(dict(id=k,description=title,material=stock,density=rho,review=note,
                     file=dest.name,pos=list(pos),rot=[0,0,0],volume=part[0].Volume()/U**3))
def build():
    needed=['V17R2P1','V17R2P2']
    missing=[k for k in needed if not (cache/(k+'.step')).exists()]
    if missing:extract(sys.argv[1],cache,missing)
    for i,side,start in [(1,-1,81),(2,1,93)]:
        k='V17R2P%d'%i
        old=placed(cache,k)
        a,b=side*11.255,side*11.505
        # Retain the original WCP-2057 seat and counterbore as native surfaces.
        # Two through-bolts close the opposite end against the .125 tower lap.
        end=box(-4.56,-1.625,a,b,9.995,13.845)
        outline=box(-6.45,-1.625,11*side,12*side,9.995,13.845,.25)
        p=old.fuse(end).intersect(outline).clean()
        pockets=[box(-4.43,-2.605,11*side,12*side,10.57,13.27,.34)]
        for x,X,z,Z,r in [(-6.21,-5.54,10.97,12.1,.14),(-5.39,-4.72,10.97,12.1,.14),
                            (-6.24,-2.57,10.115,10.44,.135),(-4.89,-2.57,13.395,13.72,.135)]:
            pockets.append(box(x,X,11.34*side,11.6*side,z,Z,r))
        p=p.cut(*pockets)
        for j,z in enumerate((10.63,13.08)):
            p=p.cut(drill(-2.08,11*side,z,.098,1,side))
            # Actual locknut datum is 0.0321875 in off the cleat. Select a
            # nominal .032 No.10 washer to fit instead of leaving air.
            thick=.0321875
            w=drill(0,-thick/2,0,.219,thick,1).cut(drill(0,-.05,0,.1015,.1,1))
            write(k+'_W'+str(start+3*j),w,'No. 10 flat washer, selected grip','Steel',7850,
                  'Nominal .032 in. Measure installed grip and confirm nylon engagement after tightening.',
                  (-2.08,(11.13-thick/2)*side,z),'flat10')
        write(k,p,'Roll 2 bearing cheek, closed two-bolt lap','6061-T6 aluminum',2700,
              'Finish .196 in through bores with the tower lap. Keep both uninterrupted head lands, .085 in pocket floors and the WCP-2057 bearing shoulder.')
    (out/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
if __name__=='__main__':build()
