"""Export the final flat pan only. XY axes match the internal CAD datums in mm."""
from state import *
import ezdxf
from structure_check import one,select
i=one(select("Flat bellypan • 6061"))
pan=cq.Shape.importBrep(f"brep/{i[3]}.brep")
assert len(pan.Solids())==1 and len(pan.Shells())==1
z=pan.BoundingBox().zmin
assert abs(z-42.8625)<.001 and abs(pan.BoundingBox().zlen-1.5875)<.001
pan=pan.translate((0,0,-z))
face=max(pan.Faces(),key=lambda f:f.Area())
assert abs(face.Area()*1.5875-pan.Volume())<1e-3
shape=cq.Workplane('XY').newObject([w.translate((0,0,-face.Center().z)) for w in face.Wires()])
name="BioBean-v5.4-pan"
cq.exporters.export(pan,name+'.step')
cq.exporters.exportDXF(shape,name+'.dxf')
d=ezdxf.readfile(name+'.dxf')
assert d.units==4
circles=list(d.modelspace().query("CIRCLE"))
assert len(circles)==58
assert all(abs(c.dxf.radius-2.55)<1e-6 for c in circles)
pts={tuple(round(x,4) for x in c.dxf.center) for c in circles}
assert len(pts)==58 and all(abs(p[2])<.0001 for p in pts)
assert sum(max(abs(x),abs(y))==342.9 for x,y,z in pts)==40
assert not d.audit().has_errors
print('DXF in mm, 58 unique diameter 5.10 circular bores at Z=0. 40 perimeter and 18 interior.')
test=cq.importers.importStep(name+'.step').val()
assert test.isValid() and abs(test.Volume()-pan.Volume())<.01
print('Flat 6061 pan STEP round trip:',len(test.Solids()),'solid, %.4f mm thick, %.2f g.'%(pan.BoundingBox().zlen,mass(i)*1000))
