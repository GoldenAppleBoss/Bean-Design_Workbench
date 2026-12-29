"""Dual axial Seed register for the R4B lower race. All dimensions mm, loads SI.

The opposed parallelograms carry flat tip fences without changing pitch. Their
actual four-bar motion is parameterized by half_gap. Call install(push,around)
to add both guides in their receive configuration, or pass half_gap=127 to
build with the tips just touching a nominal centered Seed. No host edits.
"""
from functools import lru_cache
from pathlib import Path
from math import sqrt,atan2,hypot,asin,degrees,cos,pi
import copy,sys,hashlib
import build123d as b
J=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(J/'yaw'))
from servo_yaw import SITES,cyl,polygon,screw,box
W=J.parents[1]
SERVO=W/'LowUpgrade/vendor-source/REV-41-3334.brep'
SHA='382358c9ee2b4724baf9108be4b85bcb5909fb84ac7a668f8a4abeab1c25f07e'
assert hashlib.sha256(SERVO.with_suffix('.STEP').read_bytes()).hexdigest()==SHA
X0,X1,H=91.5,106.,425.1246621596944
L=25.
P=67.
A=1.5875

def rod(x,z,y,Y,r):return b.Solid.make_cylinder(r,Y-y,b.Plane(origin=(x,y,z),z_dir=(0,1,0)))
def rotate_servo(q):
 return q.rotate(b.Axis.Z,-90).rotate(b.Axis.X,-90).translate((X0,-P,H))
def tag(out,k,q,src,connection,kind='drill and saw',d=.00270,g=None,mode='fixed'):
 assert len(q.solids())==1 and q.is_valid,k
 out.append((k,q.solids()[0],src,connection,kind,g if g is not None else q.volume*d,mode))
def rev_anatomy():
 s=b.import_brep(SERVO).rotate(b.Axis.X,90).translate((0,-43.55,0))
 assert abs(s.volume-25755.76059)<.01
 # Exclude sealed cosmetic cavities whose creases STEP cannot orient after placement.
 # The exterior, thread, catalog mass and supplied BREP are unchanged.
 assert len(s.shells())==4
 return b.Solid(max(s.shells(),key=lambda shell:shell.area))
@lru_cache(None)
def base():
 out=[]
 s=rev_anatomy()
 def servo(name,q,ref,how='drill and saw',d=.00270,g=None):
  tag(out,name,rotate_servo(q),ref,'register servo',how,d,g)
 # The vendor STEP labels housing and 25T output as a single solid.
 # Make an internal coaxial split to clock the spline and retaining thread.
 # This is articulation only. No cut on the purchased servo or change to its mass.
 tool=cyl(3.35,-6.1,.5)
 shaft=s.intersect(tool)[0]
 fixed=s.cut(shaft)
 assert abs(shaft.volume+fixed.volume-s.volume)<.02
 shaft_g=.00785*shaft.volume
 servo('REV servo',fixed,'REV-41-3334','catalog housing, output split for rotation',g=62.-shaft_g)
 tag(out,'25T output',rotate_servo(shaft),'REV-41-3334','integral output','catalog rotor, part of servo mass',g=shaft_g,mode='crank')
 for i,(x,y) in enumerate(SITES):
  f=next(f for f in s.faces() if f.geom_type==b.GeomType.PLANE and 99<f.area<102 and f.center().Z<-16 and abs(f.center().Y-y)<2)
  seat=cyl(3.15,-18.5,-16,x,y).cut(cyl(1.65,-19,-15,x,y))
  q=seat.split(b.Plane(f.center(),z_dir=f.normal_at()),b.Keep.TOP)
  servo('Ear shim '+str(i),q,'6061 tube','angle cut')
  servo('Ear screw '+str(i),screw(x,y,-18.5,6,1),'ISO 4762 M3x6','nominal steel',.00785)
 for i,y in enumerate((SITES[0][1],SITES[-1][1])):
  q=box(-9.525,10.5,y-3.91,y+3.91,-14.3,-12.3)
  for x in (-5,5):q=q.cut(cyl(1.5,-15,-12,x,y))
  servo('Tapping bar '+str(i),q,'6061 2 mm flat, tap M3')
 servo('Ear tie',box(10.5,10.5+A,SITES[0][1]-3.91,SITES[-1][1]+3.91,-14.3,-7.95),'6061 1/4 x 1/16 flat, TIG')
 servo('Ground weld',box(4,5.5875,11.25,18.,-12.3,-6.5875),'6061 1/16 flat, TIG')
 vertices={}
 for v in s.vertices():
  r=hypot(v.X,v.Y)
  if (abs(v.Z+3.5)<.0001 and abs(r-2.6)<.0001)or(abs(v.Z+3.3)<.0001 and abs(r-3)<.0001):
   vertices[round(atan2(v.Y,v.X),6)]=(v.X*1.012,v.Y*1.012)
 assert len(vertices)==75
 # Straight constant-section horn, manufacturer spline and center screw.
 horn=box(-29.5,5.55,-5.55,5.55,-3.5,.25)
 horn=horn.cut(polygon([vertices[k]for k in sorted(vertices)],-4,4)).cut(cyl(1.65,-.2,1)).cut(cyl(1.65,-4,1,-25))
 tag(out,'Horn',rotate_servo(horn),'7075 5/32 stock, face to 3.75','servo spline','saw, drill, 25T broach',.00281,mode='crank')
 tag(out,'Spline retainer',rotate_servo(screw(0,0,.25,6,-1).cut(s)),'M3 x 6 SHCS','spline and horn','male thread from female',.00785,mode='crank')
 for side in [-1,1]:
  sign=str(side)+' '
  def flip(q):return q.mirror(b.Plane.XZ) if side<0 else q
  # Two doweled pin hangers TIG welded on the underside of the post caps.
  xs=[X1] if side<0 else [X0,X1]
  q=box(min(xs)-3.9,121.7,72,72+A,419.425,441.65)
  for x in xs:q=q.cut(rod(x,H,71,74,1.6))
  tag(out,sign+'hanger',flip(q),'6061 7/8 x 1/16 flat','TIG to riser cap and ear mount')
  for x in xs:
   key=sign+str(x)+' '
   q=rod(x,H,68.95,72,2.65).cut(rod(x,H,68,73,1.65))
   tag(out,key+'stand-off',flip(q),'6061 tube','upper pin','square cut')
   q=rod(x,H,66.55,72+A,1.6).fuse(rod(x,H,65.75,66.55,2.8)).fuse(rod(x,H,72+A,72+A+.8,2.8))
   tag(out,key+'crank pin',flip(q),'3.2 mm 2117 rivet','hanger and crank','peened to shoulder')
   q=box(x-3.96,x+3.96,66.75,68.75,H-L-4,H+4)
   for z in [H,H-L]:q=q.cut(rod(x,z,66,69,1.65))
   tag(out,key+'swing',flip(q),'7075 2 mm flat','free crank',d=.00281,mode='rear' if x==X1 else 'front')
 return out
def origin(half_gap):
 assert 127<=half_gap<=146
 dx=half_gap-136.5
 return dx,H-sqrt(L*L-dx*dx),-degrees(asin(dx/L))
def moving(half_gap):
 dx,z,angle=origin(half_gap)
 out=[]
 def rail(k,q,how='TIG to carriage strip'):
  tag(out,k,q.translate((dx,0,z)),'6061 3/8 x 1/16 flat',how,mode='slide')
 q=box(136.5,138.,-53,53,-22,28)
 tag(out,'Face',q.translate((dx,0,z)),'1.5 mm carbon laminate','bond each end to return','rectangular saw cut',.00160,mode='slide')
 for side in (-1,1):
  sign=str(side)+' '
  def flip(q):return q.mirror(b.Plane.XZ) if side<0 else q
  def strip(k,x,X,y,Y):rail(sign+k,flip(box(x,X,y,Y,-4.7625,4.7625)))
  strip('return',136.5-A,136.5,43.475,53)
  strip('run',110.,136.5-A,53-A,53)
  strip('elbow',110.,110.+A,53,66.55-A)
  q=box(87.5,111.5875,66.55-A,66.55,-4.7625,4.7625)
  for x in [X0,X1]:
   q=q.cut(rod(x,0,64,67,1.6))
   ymax=70.5 if side<0 and x==X0 else 68.75
   pin=rod(x,0,66.55-A,ymax+.15,1.6).fuse(rod(x,0,66.55-A-.8,66.55-A,2.8)).fuse(rod(x,0,ymax+.15,ymax+.95,2.8))
   tag(out,sign+'wrist '+str(x),flip(pin).translate((dx,0,z)),'3.2 mm 2117 rivet','crank and carriage','peened to shoulder',mode='slide')
  rail(sign+'pivot bar',flip(q))
 return out
def half(half_gap=146.):
 dx,z,angle=origin(half_gap)
 out=[]
 for name,s,*info,mode in base():
  if mode in ('front','rear','crank'):
   x=X1 if mode=='rear' else X0
   s=s.rotate(b.Axis((x,0,H),(0,1,0)),angle)
  out.append((name,s,*info,mode))
 return out+moving(half_gap)
def install(push,around,half_gap=146.):
 for name,q,source,connection,kind,g,mode in half(half_gap):
  for side in (1,-1):
   s=around(copy.deepcopy(q),90 if side==1 else 270)
   push('Tip '+str(side)+' '+name,s,source,connection,kind,g=g)
if __name__=='__main__':
 rows=half()
 print(len(rows)*2,sum(q[-2] for q in rows)*2,flush=True)
 for row in rows:print(row[0],round(row[-2],2),row[1].bounding_box(),flush=True)





