"""1833-26o-0000 BioBean v5.4. Millimetres, angles in degrees.
Internal field axes are forward, left, up. Export turns -90 degrees for BEAN.
Run python build.py, then python release.py. Python 3.12 with CadQuery 2.7.
"""
from pathlib import Path
import numpy as np,json,math,sys,os,pickle,collections
from math import sin,cos,tan,hypot,atan2,pi,radians as rad,degrees as deg
from scipy.spatial.transform import Rotation
from shapely.geometry import Polygon,Point,LineString,MultiPoint,box as rect
from shapely.ops import unary_union
from shapely import affinity
import shapely
import cadquery as cq
from functools import lru_cache
AL='6061';PC='Polycarbonate';CF='Carbon tube';NY='PA6-CF';ST='Steel';RUB='Elastomer';ASS='Purchased envelope';POM='Acetal'
D={'PA6-CF pulley':1.11,AL:2.7,PC:1.20,CF:1.6,NY:1.11,ST:7.8,RUB:1.14,ASS:1,POM:1.41,'Cord':1.25,'Bumper foam':.04806,'Backer':.62,'PETG':1.26,'Brass':8.4,'Fabric':.45}
steel='#bbc9d0';gray='#758596';dark='#263546';black='#161f29';blue='#1254a7';sky='#368ce3';mint='#00ac95';green='#007e77';gold='#ffad28';orange='#e56726';white='#ecf4fb';clear='#aac8db';red='#c73544';brass='#c59443'
assemblies=['','Frame','Swerve','Electrical','Slapdown','Indexer','Launcher','Barn','Protection']
items=[];shapes=[];mesh=[];props=[];counts=collections.Counter();names={};axes={};cache={}
a=1;link='Base';rotor='';extra=np.eye(4)
def T(p=(0,0,0),r=(0,0,0)):
 M=np.eye(4); M[:3,:3]=Rotation.from_euler('xyz',r,degrees=True).as_matrix();M[:3,3]=p;return M
def turn(p,r):return T(p,r)@T(-np.array(p))
def J(name,origin,axis,drive,scale=1):
 axes[name]=[origin,axis,drive,scale];return name
FOLD=160.;H=(329,0,333.5);P=(-23.74200471,0,373.84179139)
def pose(k,u=0,pitch=0,leg=0):
 if k.startswith(('LiftDog','TreadDog','LiftSpring','TreadSpring')):
  from lockcam import CAP_Z,FREE_GAP,stroke
  parent=pose('Truck'+k[-1],u,pitch,leg) if k.startswith('Tread') else np.eye(4)
  travel=stroke(k,leg)
  if 'Spring' in k:
   top=CAP_Z[k[:-1]]
   return parent@T((0,0,top))@np.diag([1,1,1-travel/FREE_GAP,1])@T((0,0,-top))
  return parent@T((0,0,travel))
 if k=='Lift':return turn(H,(0,FOLD*(u-1),0))
 if k=='Pitch':return turn(P,(0,33*pitch,0))
 if k.startswith('Truck') or k.startswith('Link'):
  s=1 if k[-1]=='L' else -1;th=leg*math.acos(1-258/218)
  if k.startswith('Truck'):return T((0,s*218*sin(th),218*(cos(th)-1)))
  y,z=[(267,240),(294,194)][int(k[-2])]
  return turn((0,s*y,z),(-s*deg(th),0,0))
 return np.eye(4)
def ring(n,r,phase=0):return [(r*cos(2*pi*i/n+phase),r*sin(2*pi*i/n+phase)) for i in range(n)]
def poly(p):return Polygon(p)
def line(p,w,round=True):return LineString(p).buffer(w/2,quad_segs=6,cap_style=1 if round else 2,join_style=1)
def hull(p,r):return MultiPoint(p).convex_hull.buffer(r,quad_segs=6)
def window(p,r=4):return poly(p).buffer(-r).buffer(r,quad_segs=3)
def cham(x,z,w,h,d=3):return rect(x-w/2+d,z-h/2+d,x+w/2-d,z+h/2-d).buffer(d,quad_segs=3)
def circle(x,y,r):return Point(x,y).buffer(r,quad_segs=12)
def off(p,x,y):return affinity.translate(p,x,y)
def shape2(out,d,holes=()):
 # Profile with real round bores. One definition per repeated shape.
 key=(out if isinstance(out,(float,int)) else out.wkb,round(d,6),tuple(holes))
 if key in cache:return cache[key]
 def wire(o):
  if isinstance(o,tuple):
   x,y,r=o
   return cq.Wire.makeCircle(r,cq.Vector(x,y,-d/2),cq.Vector(0,0,1))
  return cq.Wire.makePolygon([cq.Vector(x,y,-d/2) for x,y in list(o.coords)[:-1]],close=True)
 inside=[]
 if isinstance(out,(float,int)):outer=wire((0,0,out))
 else:
  out=shapely.geometry.polygon.orient(out.simplify(.012,preserve_topology=True))
  assert out.is_valid and out.area>0
  outer=wire(out.exterior);inside=[wire(q) for q in out.interiors]
 for h in holes:
  if not isinstance(out,(float,int)) and not out.contains(circle(*h)):print("edge",h)
  inside.append(wire(h))
 S=cq.Solid.extrudeLinear(outer,inside,cq.Vector(0,0,d))
 if not S.isValid():print(holes);raise ValueError(('invalid profile',str(out)[:145],holes[:3]))
 cache[key]=len(shapes);shapes.append(S);return len(shapes)-1
def add(n,k,p,c,mat,r=(0,0,0),kg=None,spin=None,j=None):
 counts[a]+=1;ident=f'{a*1000+counts[a]:04}'
 M=extra@T(p,r)
 items.append([ident,n,a,k,c,mat,link if j is None else j,rotor if spin is None else spin,M,kg]);return items[-1]
exec(compile(Path("pockets.py").read_text(),"pockets.py","exec"))
def plane(n,o,d,p,c=steel,mat=AL,ax='y',holes=(),**kw):
 return add(n,relief(n,shape2(o,d,holes),o,d,holes),p,c,mat,{'x':(90,0,90),'y':(90,0,0),'z':(0,0,0)}[ax],**kw)
def box(n,p,sz,c=steel,mat=AL,r=(0,0,0),fil=0,**kw):
 x,y,z=sz;return add(n,shape2(cham(0,0,x,y,fil) if fil else rect(-x/2,-y/2,x/2,y/2),z),p,c,mat,r,**kw)
def cyl(n,p,r,d,c=gray,mat=AL,ax='y',b=0,holes=(),**kw):
 return plane(n,r,d,p,c,mat,ax,([(0,0,b)] if b else [])+list(holes),**kw)
def shift(p,axis,v):
 t=list(p);t['xyz'.index(axis)]+=v;return tuple(t)
def rail(n,A,B,w,y,t,c=gray,mat=AL,holes=(),light=False):
 x,z=A;u,v=B;d=hypot(u-x,v-z);o=line([A,B],w)
 if light:
  N=max(1,int(d/77));cell=(d-1.56*w)/N
  for k in range(N):
   l=(.78*w+k*cell)/d;h=l+(cell-7)/d
   if h>l:o=o.difference(line([(x+(u-x)*l,z+(v-z)*l),(x+(u-x)*h,z+(v-z)*h)],w*.43,False).buffer(1.8,quad_segs=3))
 return plane(n,o,t,(0,y,0),c,mat,'y',holes)
def bar(n,A,B,w,y,t,c=steel,mat=AL,**kw):
 x,z=A;u,v=B
 return box(n,((x+u)/2,y,(z+v)/2),(hypot(u-x,v-z),t,w),c,mat,(0,-deg(atan2(v-z,u-x)),0),**kw)
def loop(n,pts,y,w,r,t=2.2,c=black,mat='Cord',**kw):
 q=MultiPoint(pts).convex_hull
 o=q.buffer(r,quad_segs=20).difference(q.buffer(r-t+.04,quad_segs=20))
 plane(n,o,w,(0,y,0),c,mat,**kw)
def spoke(n,x,z,y,R,d,core,hub=7,c=blue,num=6,mat=NY,**kw):
 holes=[(dx,dy,(core-hub)*.32) for dx,dy in ring(num,(core+hub)/2)] if core-hub>4 else []
 cyl(n+' hub',(x,y,z),core,d,c,mat,b=hub,holes=holes,**kw)
 if R>core:cyl(n+' tread',(x,y,z),R,d,black,RUB,b=core,**kw)
def hole(A,r=11.1125):return (*A,r)
D.update({'7075':2.81,'Supplier STEP':2.7})
