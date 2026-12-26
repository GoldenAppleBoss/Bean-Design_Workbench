"""1833-26o-0000 BioBean v2. Millimetres, angles in degrees.
Internal field axes are forward, left, up. Export turns -90 degrees for BEAN.
Run python build.py, then python release.py. Python 3.11 with CadQuery 2.7.
"""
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
D={AL:2.7,PC:1.20,CF:1.6,NY:1.11,ST:7.8,RUB:1.14,ASS:1,POM:1.41,'Cord':1.25,'Bumper foam':.086,'Backer':.62,'PETG':1.26,'Brass':8.4,'Fabric':.45}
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
def plane(n,o,d,p,c=steel,mat=AL,ax='y',holes=(),**kw):
 return add(n,shape2(o,d,holes),p,c,mat,{'x':(90,0,90),'y':(90,0,0),'z':(0,0,0)}[ax],**kw)
def box(n,p,sz,c=steel,mat=AL,r=(0,0,0),fil=0,**kw):
 x,y,z=sz;return add(n,shape2(cham(0,0,x,y,fil) if fil else rect(-x/2,-y/2,x/2,y/2),z),p,c,mat,r,**kw)
def cyl(n,p,r,d,c=gray,mat=AL,ax='y',b=0,holes=(),**kw):
 return plane(n,r,d,p,c,mat,ax,([(0,0,b)] if b else [])+list(holes),**kw)
def shift(p,axis,v):
 t=list(p);t['xyz'.index(axis)]+=v;return tuple(t)
def hexrod(n,p,w,d,c=steel,ax='y',mat=AL,**kw):
 return plane(n,poly(ring(6,w/math.sqrt(3))),d,p,c,mat,ax,**kw)
def bearing(p,ax='y',r=11.1125,d=7.1374,inner=6.875):
 cyl('Bearing OD',p,r,d,steel,ST,ax,r-1.24)
 cyl('Inner race',p,inner+1.1,d,gray,ST,ax,inner)
 cyl('Bearing shield',p,r-1.25,d-.44,black,NY,ax,inner+1.13)
def screw(p,ax='y',s=1,L=12.7,n='10-32 SHCS',through=True):
 # p at seating face, screw points away from s
 if through:cyl(n+' shank',shift(p,ax,-s*L/2),2.365,L,gray,ST,ax)
 cyl(n+' washer',shift(p,ax,s*.36),5,.72,steel,ST,ax,2.58)
 plane(n+' socket',3.93,4.58,shift(p,ax,s*3.01),dark,ST,ax,[(0,0,1.98)])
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
def motor(n,p,axis,s,typ='44',gear=0):
 # Motor flange datum, can extends along sign.
 R,L,M=(25,55,.38) if typ=='44' else (30,69,.57)
 at=lambda u:shift(p,axis,s*u)
 if gear:
  cyl(n+' planetary',at(gear/2),R,gear,gray,ASS,axis,kg=.19)
  for u in [2,gear-2]:cyl(n+' case band',at(u),R+1.1,2,steel,AL,axis,R)
 cyl(n+' Kraken X'+typ,at(gear+L/2),R,L,black,ASS,axis,kg=M)
 for i,(u,h,c) in enumerate([(2,4,gray),(7,1,steel),(L-8,3,red),(L-3,6,dark)]):
  cyl(n+' stator trim',at(gear+u),R+1,h,c,AL,axis,R)
 for x,y in ring(6,R-5):
  q=at(gear+L+1)
  q={'z':(q[0]+x,q[1]+y,q[2]),'y':(q[0]+x,q[1],q[2]+y),'x':(q[0],q[1]+x,q[2]+y)}[axis]
  cyl(n+' endcap fastener',q,2,2,steel,ST,axis)
 cyl(n+' encoder',at(gear+L+1.5),R*.55,3,gray,NY,axis)
def loop(n,pts,y,w,r,t=2.2,c=black,mat='Cord',**kw):
 q=MultiPoint(pts).convex_hull
 o=q.buffer(r,quad_segs=20).difference(q.buffer(r-t+.04,quad_segs=20))
 plane(n,o,w,(0,y,0),c,mat,**kw)
def spoke(n,x,z,y,R,d,core,hub=7,c=blue,num=6,mat=NY,**kw):
 holes=[(dx,dy,(core-hub)*.32) for dx,dy in ring(num,(core+hub)/2)] if core-hub>4 else []
 cyl(n+' hub',(x,y,z),core,d,c,mat,b=hub,holes=holes,**kw)
 if R>core:cyl(n+' tread',(x,y,z),R,d,black,RUB,b=core,**kw)
def hole(A,r=11.1125):return (*A,r)
def finish():
 import time
 print('Instances',len(items),'templates',len(shapes),counts,flush=True)
 for idx,s in enumerate(shapes):
  v,t=s.tessellate(.10,.26)
  mesh.append([np.array([k.toTuple() for k in v]),np.asarray(t,dtype=int)])
  props.append((s.Volume(),np.array(s.Center().toTuple())))
 with open('data.pkl','wb') as f:pickle.dump((items,mesh,props,axes),f)
 if 'quick' not in sys.argv:
  os.makedirs('brep',exist_ok=True)
  for i,x in enumerate(shapes):x.exportBrep('brep/'+str(i)+'.brep')
 print('Tessellated',sum(len(mesh[k][1]) for _,_,_,k,*_ in items),flush=True)
