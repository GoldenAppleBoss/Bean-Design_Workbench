"""R4B traction axis. All datums are in millimeters. Native spline tip (0,0,0), axis +Z."""
from pathlib import Path
import math,hashlib,copy
from functools import lru_cache
import build123d as b
P=Path(__file__).resolve().parent
W=P.parents[2]; R4=P.parents[1]/'R4'
SERVO=W/'LowUpgrade/vendor-source/REV-41-3336.brep'
assert hashlib.sha256(SERVO.with_suffix('.STEP').read_bytes()).hexdigest()=='b74f0e0f6ed97ed1013bfedac3a195c72a9f85751469a2e7ced31348480a9959'
FACE=9.99375
SITES=[(x,y) for y in (-34.80259329813,14.69740670187) for x in (-5.,5.)]
def cyl(r,a,c,x=0,y=0):
 return b.Solid.make_cylinder(r,c-a,b.Plane((x,y,a)))
def polygon(pts,z,h):
 return b.Solid.extrude(b.Face(b.Wire.make_polygon([(x,y,z) for x,y in pts],close=True)),(0,0,h))
def hex_bar(af,z,h,x=0,y=0):
 return polygon([(x+af/math.sqrt(3)*math.cos(j*math.pi/3),y+af/math.sqrt(3)*math.sin(j*math.pi/3))for j in range(6)],z,h)
def screw(x,y,seat,length,up):
 a,c=sorted((seat,seat+length*up));u,v=sorted((seat,seat-3*up))
 return cyl(1.5,a,c,x,y).fuse(cyl(2.75,u,v,x,y)).cut(hex_bar(2.5,seat-3.1*up,1.65*up,x,y))
@lru_cache(None)
def axis_parts():
 s=b.import_brep(SERVO).rotate(b.Axis.X,90).translate((0,-43.55,0))
 assert abs(s.volume-25755.75704)<.01
 # The molded casing includes three completely enclosed voids. OCCT loses the
 # orientation of the interior 0.75 mm draft after some STEP rotations. Keep
 # every exterior surface (including thread, spline, openings) unchanged.
 assert len(s.shells())==4
 s=b.Solid(max(s.shells(),key=lambda f:f.area))
 assert abs(s.volume-26328.32241)<.01
 out=[]
 def add(label,q,src,kind='catalog',d=.0027,g=None):
  assert len(q.solids())==(2 if src=="am-3945" else 1) and q.is_valid,label
  out.append((label,q if src=="am-3945" else q.solids()[0],src,kind,g if g is not None else q.volume*d))
 add('REV UltraSpeed',s,'REV-41-3336','catalog exterior shell, rated mass',g=60.)
 # The stock ears have drafted backs. A radially split washer matches each rear face.
 for i,(x,y)in enumerate(SITES):
  f=next(f for f in s.faces() if f.geom_type==b.GeomType.PLANE and 99<f.area<102 and f.center().Z<-16 and abs(f.center().Y-y)<2)
  seat=cyl(3.15,-18.5,-16,x,y).cut(cyl(1.65,-19,-15,x,y))
  q=seat.split(b.Plane(f.center(),z_dir=f.normal_at()),b.Keep.TOP)
  add('Ear shim '+str(i),q,'6061 tube','angle cut')
  add('Ear screw '+str(i),screw(x,y,-18.5,8,1),'ISO 4762 M3x8','nominal steel',.00785)
 verts={}
 for v in s.vertices():
  radius=math.hypot(v.X,v.Y)
  if (abs(v.Z+3.5)<1e-4 and abs(radius-2.6)<1e-4) or (abs(v.Z+3.3)<1e-4 and abs(radius-3)<1e-4):
   verts[round(math.atan2(v.Y,v.X),6)]=(v.X*1.012,v.Y*1.012)
 assert len(verts)==75,len(verts)
 # Six flats on 3/4 round stock, leave an integral shoulder under the compliant hub.
 arbor=hex_bar(12.65,FACE-12.7,25.4).fuse(cyl(9.525,-3.5,FACE-12.7))
 arbor=arbor.cut(cyl(1.65,-4,24)).cut(polygon([verts[k]for k in sorted(verts)],-4,4))
 add('Spline axle',arbor,'7075 3/4 round','saw, six flats, drill and 25T broach',.00281)
 wheel=b.import_brep(R4/'stock/am-3945.brep').rotate(b.Axis.X,90).translate((0,0,FACE))
 add('35A compliant wheel',wheel,'am-3945',g=54.4310844)
 top=FACE+12.7
 add('Retainer washer',cyl(9,top,top+1.2).cut(cyl(1.65,top-.1,top+2)),'M3 x 18 x 1.2','nominal steel',.00785)
 # Use the manufacturer's modeled M3 female thread to define the matching flank.
 bolt=screw(0,0,top+1.2,30,-1).cut(s)
 add('Spline screw',bolt,'M3 x 30 SHCS','nominal steel, matched male thread',.00785)
 return out
def build_axis():
 return [(name,copy.deepcopy(shape),src,kind,mass)for name,shape,src,kind,mass in axis_parts()]
if __name__=='__main__':
 parts=build_axis()
 print(len(parts),sum(q[-1] for q in parts),flush=True)

def box(x,X,y,Y,z,Z):
 return b.Solid.make_box(X-x,Y-y,Z-z,b.Plane((x,y,z)))
def mount(inside=44.2):
 # Straight 1-1/4 x 1/8 stock oriented with the long side radial.
 a=box(-15.875,15.875,-41.,inside,-14.30,-11.125)
 a=a.cut(box(-10.6,10.6,-30.7,10.6,-15,-10))
 for x,y in SITES:a=a.cut(cyl(1.5,-15,-10,x,y))
 return a
def traction(push,name,side,z):
 assert side in (-1,1)
 y=side*196.20
 a=z+3.175-FACE
 def orient(q):
  return q.moved(b.Location((-194,y,a),(0,0,180 if side>0 else 0)))
 for label,q,sku,kind,g in build_axis():
  push(name+' '+label,orient(q),sku,name,kind,g=g)
 def saw(tag,s,thickness='1/8'):push(tag,s,'6061 1-1/4 x '+thickness+' flat','saddle to '+name,'saw and mill stock',g=s.volume*.0027)
 saw(name+' motor rail',orient(mount(30.2 if side>0 else 44.2)))
 if side>0:
  saw('Azimuth return',box(-209.875,-178.125,152,175.525,314.2375,322.175),'5/16')
  saw('Azimuth riser',box(-209.875,-178.125,166,175.525,322.175,a-14.3),'3/8')

