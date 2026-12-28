"""Rear pockets in the 6061 optical carriers. Usage: python carriers.py <workbench> <out>.
Machine both from the back only. Preserve the camera face, clamp, screw bosses and seal lip.
"""
from pathlib import Path
import json,sys
import cadquery as cq
from OCP.BRepAdaptor import BRepAdaptor_Surface
U=25.4
def box(x,X,y,Y,z,Z,rad=0):
    b=cq.Workplane('XY').box((X-x)*U,(Y-y)*U,(Z-z)*U)
    if rad:b=b.edges('|X').fillet(rad*U)
    return b.val().translate(tuple(U*t/2 for t in (x+X,y+Y,z+Z)))
def post(y,z,r):
    return cq.Solid.makeCylinder(U*r,1.1*U,(-.4*U,y*U,z*U),(1,0,0))
def circles(s):
    data=[]
    for f in s.Faces():
        if f.geomType()!='CYLINDER':continue
        c=BRepAdaptor_Surface(f.wrapped).Cylinder()
        if abs(c.Radius()-2.44)>.001:continue
        b=f.BoundingBox()
        data.append(tuple(round(x/U,6) for x in (b.ymin+2.44,b.zmin+2.44,b.xmin,b.xmax)))
    assert len(data)==8
    return sorted(data)
def generate(repo,out):
    out.mkdir(exist_ok=True,parents=True)
    # Keep a .125 perimeter, .115 window land, .070 full rear floor,
    # four .498 diameter full-depth bosses and the whole clamp transition.
    # A stepped toolpath keeps all four bosses in broad full-height lands.
    # Inside radii .080 or larger accept a 1/8 in end mill.
    profile=[(-1.555,1.535),(1.535,1.535),(1.535,1.070),
             (1.135,1.070),(1.135,.705),(-1.135,.705),
             (-1.135,1.070),(-1.555,1.070)]
    end=cq.Workplane('YZ',origin=(-.28*U,0,0)).polyline([(y*U,z*U) for y,z in profile]).close().extrude(.210*U).edges('|X').fillet(.080*U).val()
    cutters=[end,end.mirror('XY'),
             box(-.28,-.070,-1.555,-1.215,-.505,.505,.10),
             box(-.28,-.070,1.215,1.535,-.505,.505,.10),
             box(.20,.34,2.050,3.045,-.435,.435,.10)]
    rows=[]
    for key,sign,filename in [('VIS-L01',1,'carrier.step'),('VIS-R12',-1,'carrier-right.step')]:
        q,=cq.importers.importStep(str(repo/'src/onyx-vision'/filename)).solids().vals()
        old=q.Volume()/U**3
        assert q.isValid() and abs(old-2.958934)<.00001
        shape=q.cut(*(c if sign==1 else c.mirror('XZ') for c in cutters)).clean()
        assert len(shape.Solids())==1 and shape.isValid()
        shape.Solids()[0].exportStep(str(out/filename))
        solid,=cq.importers.importStep(str(out/filename)).solids().vals()
        assert solid.isValid()
        # All bore diameters, depths and centers, and the entire seat profiles
        # over their final .069 in and .119 in must match the source.
        assert circles(solid)==circles(q)
        assert solid.cut(q).Volume()<.001
        deleted=q.cut(solid)
        for land in [box(-.069,.001,-2.,2.,-2.,2.),box(.341,.5,1.55,3.5,-1.1,1.1)]:
            assert deleted.intersect(land if sign==1 else land.mirror('XZ')).Volume()<.001
        for y,z,_,_ in circles(q):
            assert deleted.intersect(post(y,z,.249)).Volume()<.001
        v=solid.Volume()/U**3
        print(key,old,v,'saving lb',(old-v)*2700*.0254**3/.45359237,'pieces',len(deleted.Solids()))
        rows.append(dict(id=key,file=filename,description='Rear-pocket optical carrier '+key[4],material='6061-T6',density=2700,
            volume=v,keepContacts=True,pos=[16.62,sign*8.65,15.45],rot=[0,0,0],
            review='Machine from back. Preserve .070 face, full-depth mounting bosses and seal lip. Retain all eight 10-32 bore centers, depths and nominal thread envelopes. Verify flatness and camera vibration on the assembled robot.'))
    (out/'manifest.json').write_bytes((json.dumps(rows,indent=2)+'\n').encode())
if __name__=='__main__':
    generate(*map(Path,sys.argv[1:3]))
