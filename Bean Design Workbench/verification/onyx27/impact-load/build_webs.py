"""Integrate the guide shoes with the one-piece reinforced arm supports.
Run in a scratch output folder. Pass the workbench root and guide output
folder with S0826-world.step and S1061-world.step. Coordinates in inches,
native STEP outputs in home-frame millimeters.
"""
from pathlib import Path
import cadquery as cq,json,math,sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'impact-step'))
from fetch import extract,placed
MM=25.4
def point(x,y,z): return (MM*x,MM*y,MM*z)
def xyz(u,y,n):
 a=math.atan(.65)
 return point(u*math.cos(a)-n*math.sin(a),y,u*math.sin(a)+n*math.cos(a))
def prism(pts,y0,y1):
 return cq.Solid.extrudeLinear(cq.Wire.makePolygon([xyz(x,y0,n) for x,n in pts],close=True),[],point(0,y1-y0,0))
def slab(wire,y0,y1):
 return cq.Solid.extrudeLinear(wire.translate(point(0,y0-7.1975,0)),[],point(0,y1-y0,0))
def cyl(x,z,r,y0,y1):
 return cq.Solid.makeCylinder(r*MM,(y1-y0)*MM,point(x,y0,z),(0,1,0))
def box(x,X,y,Y,z,Z):
 return cq.Solid.makeBox((X-x)*MM,(Y-y)*MM,(Z-z)*MM,point(x,y,z))
def load(file):
 p=cq.importers.importStep(str(file)).solids().vals()
 assert len(p)==1 and p[0].isValid()
 return p[0]
def make(k,sign):
 w='V21-BRIDGE'+str(sign)
 car=load(Path(sys.argv[2])/(k+'-world.step'))
 web=placed('webdata',w)
 if sign<0:
  car=car.mirror('XZ');web=web.mirror('XZ')
 inner=max((f for f in web.Faces() if f.geomType()=='PLANE' and abs(f.Center().y/MM-7.1975)<.0001),key=lambda f:f.Area())
 wire=inner.outerWire()
 # Preserve stepped bearing seat, including 0.372 in bore, and torque reaction datum.
 pilot=cyl(-8.29244894711,15.68999111364,.93,6.8,7.95)
 end=web.intersect(pilot)
 base=slab(wire,6.950,7.36)
 # Retain clearance to the actuator return and bearing.
 base=base.cut(box(-11,-9.35,6.8,7.1975,13,18))

 # Protect ladder follower and transfer pulleys. Keep the outer ledge
 # clear of both throughout the positive carriage sweep.
 upper=prism([(-1,15.1),(3.94,15.1),(4.57,13.55),(9,13.55),(9,22),(-1,22)],7.35,7.8225)
 raised=slab(wire,7.35,7.8225).intersect(upper)
 raised=raised.cut(box(-20,-9.35,6,7.35,10,20))
 block=base.fuse(raised).clean().cut(pilot).fuse(end).clean()
 body=car.fuse(block).clean()
 # Integral root replaces the two tapped seats and fasteners.
 for x,z in [(-1.03,13.18),(-2.58,12.19)]:
  body=body.fuse(cyl(x,z,.090,6.975,7.30)).clean()
 print(k,'carrier, old, new volume',car.Volume()/MM**3,web.Volume()/MM**3,body.Volume()/MM**3,len(body.Solids()),body.isValid(),flush=True)
 assert len(body.Solids())==1 and body.isValid()
 if sign<0:body=body.mirror('XZ')
 path=k+'-stiff.step'
 cq.exporters.export(body,path)
 regenerated=load(path)
 assert abs(regenerated.Volume()-body.Volume())<1.e-3
 entries=[dict(id=k,file=path,description='Integral arm web, captured guide and belt seat',link='Carriage',
               material='7075-T6',pos=[0,0,0],rot=[0,0,0],subsystem='A05',
               review='Machined one-piece web and carrier. Inspect stepped bearing seat, guide fit, belt engagement and actuator coupling before loading.')]
 entries+= [dict(id=t,remove=True) for t in [w]+['V21-'+q+str(sign)+str(i) for q in ['HEAD','STUD'] for i in (0,1)]]
 return entries
if __name__=='__main__':
 extract(sys.argv[1],'webdata',['V21-BRIDGE1','V21-BRIDGE-1'])
 rows=make('S1061',1)+make('S0826',-1)
 Path('manifest2.json').write_text(json.dumps(rows,indent=2)+'\n')
