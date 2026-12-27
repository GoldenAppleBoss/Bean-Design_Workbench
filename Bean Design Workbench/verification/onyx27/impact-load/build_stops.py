"""Fixed positive stow limit for Onyx. All dimensions in inches, STEP in mm."""
import sys,json
from pathlib import Path
import cadquery as cq
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'impact-step'))
from fetch import placed,extract
mm=25.4
def pos(x,y,z): return (x*mm,y*mm,z*mm)
def box(x,X,y,Y,z,Z):
    return cq.Solid.makeBox((X-x)*mm,(Y-y)*mm,(Z-z)*mm,pos(x,y,z))
def prism(profile,lo,hi):
    wire=cq.Wire.makePolygon([pos(x,lo,z) for x,z in profile],close=True)
    return cq.Solid.extrudeLinear(wire,[],pos(0,hi-lo,0))
def build(side):
    def local(s): return s.mirror('XZ') if side=='R' else s
    def original(k):
        return local(placed('stopdata','DR-'+k+side+'-0'))
    mast=original('MOUNT')
    link=original('LINK')
    pad=local(placed('saddle','H0046' if side=='R' else 'H0048'))
    face=max((f for f in link.Faces() if f.normalAt().x>.999),key=lambda f:f.Area())
    x,y,z=[q/mm for q in face.Center().toTuple()]
    d=face.normalAt()
    def edge(h):return x-(h-z)*d.z/d.x
    # Broad shoe with its lower surface flush against the saddle, clear of its fasteners.
    foot=box(-12.91,-10.85,10.545,12.65,6.345,6.72)
    # Rear spine lies behind the tray drive spindle, opposite the forward rib.
    spine=box(-12.91,-12.665,10.545,12.65,6.72,11.60)
    rib=box(-11.48,-10.85,11.89,12.65,6.72,11.60)
    crown=box(-12.91,-10.85,10.365,12.65,11.50,12.10)
    cheek=box(-12.91,-11.86,12.16,12.65,10.36,11.60)
    cheek=cheek.cut(cq.Solid.makeCylinder(.188*mm,mm,pos(-12.36,12.0,10.94),(0,1,0)))
    # Original strap side, plane contact at zero rotation, opens as soon as the tray deploys.
    landing=prism([(edge(11.78),11.78),(-10.85,11.78),(-10.85,14.02),(edge(14.02),14.02)],11.90,13.37)
    body=mast.fuse(spine,rib,crown,cheek,landing).clean()
    assert len(body.Solids())==1 and body.isValid()
    for part in [body,foot]:
        for name,s in [('saddle',pad),('strap',link),('lug',original('LUG')),('shaft',original('PIN'))]:
            q=part.intersect(s)
            print(side,name,'gap',part.distance(s)/mm,'intersect',q.Volume()/mm**3,flush=True)
            assert q.Volume()<1.e-4
    print('volumes',body.Volume()/mm**3,foot.Volume()/mm**3,'lever',.5*(11.78+14.02)-10.94)
    assert abs(body.distance(link))<1.e-5
    assert foot.distance(pad)<1.e-5 and foot.distance(body)<1.e-5
    rows=[]
    for component,k,desc,detail in [
        (body,'MOUNT','Hinge tower with integral stow stop and outer guide journal','Finish the limit to the existing strap datum and line bore the added journal after fixturing the paired towers.'),
        (foot,'FOOT','Hinge saddle load spreader','Full bearing on the saddle plate. Verify the joining process and saddle attachment under load.')]:
        path='DR-'+k+side+'-0.step'
        cq.exporters.export(local(component),path)
        shapes=cq.importers.importStep(path).solids().vals()
        assert len(shapes)==1 and shapes[0].isValid()
        rows.append(dict(id='DR-'+k+side+'-0',file=path,pos=[0,0,0],rot=[0,0,0],description=desc,material='6061-T6',link='Frame',subsystem='A09',review=detail))
    return rows
if __name__=='__main__':
    extract(sys.argv[1],'stopdata',['DR-'+name+s+'-0' for s in 'LR' for name in ('MOUNT','LINK','FOOT','LUG','PIN')])
    extract(sys.argv[1],'saddle',['H0046','H0048'])
    rows=build('L')+build('R')
    Path('stops.json').write_text(json.dumps(rows,indent=1)+'\n')
