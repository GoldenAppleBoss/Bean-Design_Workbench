"""One stock pivot base on each original MK5n saddle. Dimensions in inches.
python sole.py <out>
"""
from pathlib import Path
import sys,json
import cadquery as cq

U=25.4
X0,X1=-12.96,-10.71
Y0,Y1=10.365,13.995
Z0,Z1=6.220,6.595
SEAT=6.345
def plate(sign):
    s=cq.Solid.makeBox((X1-X0)*U,(Y1-Y0)*U,(Z1-Z0)*U,
                       (X0*U,(Y0 if sign>0 else -Y1)*U,Z0*U))
    for x in (-12.,-11.5):
        for dia,z in ((.196,Z0-.01),(.350,SEAT)):
            s=s.cut(cq.Solid.makeCylinder(dia/2*U,(Z1+.01-z)*U,(x*U,sign*13.75*U,z*U)))
    return s.clean()

def build(out):
    out.mkdir(exist_ok=True,parents=True)
    rows=[]
    for side,sign,bridge,spacer in [('L',1,'H0048','H0047'),('R',-1,'H0046','H0045')]:
        key='DR-FOOT'+side+'-0'
        dest=out/(key+'.step')
        plate(sign).exportStep(str(dest))
        s,=cq.importers.importStep(str(dest)).solids().vals()
        assert s.isValid() and s.Volume()>0
        rows.append(dict(id=key,description='3/8 x 2-1/4 x 3.630 in pivot base',
            material='6061-T6',density=2700,link='Frame',subsystem='A09',
            file=dest.name,pos=[0,0,0],rot=[0,0,0],
            review=f'Replaces welded saddle bridge. Drill two .196 through and counterbore .350 x .250 deep for the original #10 screws on {spacer}. Assemble on module before installing side panel. Check housing thread engagement and proof test for rocking.'))
        rows.append(dict(id=bridge,remove=True))
        lb=s.Volume()/1e9*2700/.45359237
        print(side,round(s.Volume()/U**3,6),round(lb,6),'lb, delta vs prior shoe + bridge',round(lb-.070322-.1000254,6))
    (out/'manifest.json').write_bytes((json.dumps(rows,indent=2)+'\n').encode())

if __name__=='__main__':
    build(Path(sys.argv[1]))
