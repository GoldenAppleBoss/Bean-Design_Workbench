"""R4B paired carrier repair. Acts on exported STEP bodies by CSV occurrence, before any remeshing."""
import sys,math,json,csv,hashlib
from pathlib import Path
from functools import lru_cache
R=Path(__file__).resolve().parent
import build123d as b
import numpy as np
import bearing,saddle
from types import SimpleNamespace
def box(s):
 a=s.bounding_box()
 return np.round(np.r_[list(a.min),list(a.max)],5)

if len(sys.argv)!=3:
 raise SystemExit('python repair.py <original B-yaw.step> <new empty output directory>')
input_step=Path(sys.argv[1])
out=Path(sys.argv[2])
if out.exists():
 raise SystemExit('Use a new output directory')
prev=json.loads((R/'before.json').read_bytes())
orig=prev['parts']
if hashlib.file_digest(input_step.open('rb'),'sha256').hexdigest()!='1620bac6a8da658b0be19ecbd41b0c1fb99552a87e1a3a42aa848d75493f90a9':
 raise SystemExit('Use the original B-yaw.step with the matching revision')
out.mkdir(parents=True)
cache=out/'input'
cache.mkdir()
def unpack():
 root=b.import_step(input_step)
 assert len(root.children)==len(orig)
 files={}
 for i,((name,row),shape) in enumerate(zip(orig.items(),root.children,strict=True)):
  assert len(shape.solids())==row['solids'],name
  assert np.max(abs(box(shape)-np.array(row['limits'])))<.05,name
  files[name]=cache/f'{i:03d}.brep'
  b.export_brep(shape,files[name])
 return files
files=unpack()
changes={}; changed={};deleted=set()
PARK=94.8
def about(q,angle):return q.rotate(b.Axis((-194,0,0),(0,0,1)),angle)
def world(s):return s.rotate(b.Axis.Z,180+PARK).translate((-194,0,0))
def local(s,side):return s.translate((194,0,0)).rotate(b.Axis.Z,-180-PARK).translate((-43,-side*103,-492)).rotate(b.Axis.Y,-99)
def park(s,side):return world(s.rotate(b.Axis.Y,99).translate((43,side*103,492)))
@lru_cache(maxsize=15)
def oldshape(k):return b.import_brep(files[k])
def addpart(k,q,src,seat,how,g=None):
 assert q and len(q.solids()) and q.is_valid,k
 changes[k]=q
 changed[k]=dict(name=k,source=src,connection=seat,kind=how,g=round(q.volume*.0027 if g==None else g,5),limits=box(q).tolist(),solids=len(q.solids()),group='head')
def C(r,z,Z,x=0,y=0):return b.Solid.make_cylinder(r,Z-z,b.Plane((x,y,z)))
B=bearing.box
def bar(x,X,y,Y,z,Z):
 # Rectangular saw cuts from one quarter inch stock.
 return B(x,X,y,Y,z,Z)
def outer(side):
 tag=('Port' if side<0 else 'Starboard')+' turn'
 def full(k):return tag+' '+k
 def old(k):return local(oldshape(full(k)),side)
 def add(k,q,src,kind,g=None):
  addpart(full(k),park(q,side),src,tag+' bearing support and drive',kind,g)
 for key in ['shoe 69','shoe 105','heel','lug','return']:deleted.add(full(key))
 host=SimpleNamespace(around=lambda q,deg:world(q),push=addpart,rail=bar,saw=lambda n,q,desc:addpart(n,q,'WCP-1317',desc,'cut stock, drill and tap'))
 saddle.install(host,tag,side)
 bearing.install(tag,side,add,old)
 y,Y=sorted([side*122,side*147.35])
 addpart(full('bridge'),world(bar(28,69,y,Y,549,555.35)),'WCP-1317',tag+' pillar and stay','saw and weld, gear clearance')
 # Bearing flange on 7/8 OD inner bearing. Straight stock, square to axle.
 y,Y=sorted([side*-15.,side*39.5])
 rail=bar(-16,32,y,Y,-26.19375,-19.84375)
 rail=rail.cut(C(11.125,-27,-19),C(12.4,-20.6375,-19))
 blank=rail.rotate(b.Axis.Y,99).translate((43,side*103,492))
 clip=B(-100,100,-180,180,467.05,700)
 edge=[(side*t,z)for t,z in ((65,455),(117.05,455),(65,507.05))]
 relief=b.Solid.extrude(b.Face(b.Wire.make_polygon([(-100,t,z)for t,z in edge],close=True)),(200,0,0))
 rail=blank.intersect(clip)[0].cut(relief).translate((-43,-side*103,-492)).rotate(b.Axis.Y,-99)
 # 1-3/4 x 1/8 servo bar. Original REV window and 4 ear holes.
 x0=-math.sqrt(39.375**2-13.25**2)
 y,Y=sorted((side*-4.95,side*39.5))
 F=-57.05;H=-53.875
 panel=B(x0-41,23,y,Y,F,H)
 a,c=sorted((side*2.65,side*23.85))
 panel=panel.cut(B(x0-30.7,x0+10.6,a,c,F-1,H+1))
 for x in [x0-34.80259329813,x0+14.69740670187]:
  for t in (8.25,18.25):panel=panel.cut(C(1.5,F-1,H+1,x,side*t))
 # Bolt heads on back face. Center hole clocks the output pinion for service.
 for x,t,r in [(-62,31.5,5),(-48,31.5,5),(-34,31.5,5),(-20,31.5,5),(0,0,4),(-3,15,10.5),(12,21,5.5)]:
  panel=panel.cut(C(r,F-1,H+1,x,t*side))
 for x,t,r in [(5.5,21.75,6),(-8,21.75,4.5),(19,21.75,4.5)]:
  rail=rail.cut(C(r,-28,-18,x,t*side))
 # A 36 mm cap screw leaves 4.34375 mm in registered holes, 5.14375 mm in the plain hole. Model thread at major diameter.
 for j,(x,t) in enumerate([(-3,34),(17.5,34),(18,6)],1):
  y=t*side
  panel=panel.cut(C(1.65,F-1,H+1,x,y))
  rail=rail.cut(C(1.5,-26.4,-19,x,y))
  # Seat two diagonal precision sleeves in shallow coaxial registers.
  # The third pillar floats at the fastener clearance to avoid overconstraint.
  seat=.8 if j!=2 else 0
  if seat:
   panel=panel.cut(C(3.19,H-seat,H+.1,x,y))
   rail=rail.cut(C(3.19,-26.3,-26.19375+seat,x,y))
  stand=C(3.175,H-seat,-26.19375+seat,x,y).cut(C(1.65,H-1,-25,x,y))
  add('column '+str(j),stand,'6061 6.35 mm OD tube','precision 6.35 OD face to 29.28125 mm' if seat else 'saw and face to 27.68125 mm')
  bolt=C(2.75,F-3,F,x,y).fuse(C(1.5,F,F+36,x,y)).cut(bearing.hexstock(2.5,F-4,F-1.45).translate((x,y,0)))
  add('column screw '+str(j),bolt,'M3 x 36 SHCS','nominal steel',bolt.volume*.00785)
 add('motor rail',rail,'WCP-1317','saw 6.35 bar, bore and spotface bearing, tap, weld to stay and sill')
 add('servo carrier',panel,'6061 44.45 x 3.175 mm','drilled servo bar, mill motor window, tap 4 ear seats')
def make():
 for s in [1,-1]:outer(s)
def assembly():
 d={};q={}
 for k,v in orig.items():
  if k in deleted:continue
  d[k]=changed.get(k,v)
  if k in changes:q[k]=changes[k]
 for k,v in changed.items():d[k]=v
 return d
def mass(d):return sum(v['g'] for v in d.values())
def save():
 d=assembly()
 print('mass',mass(d),mass(d)-mass(orig),'dry lb',(50684.918+1388+mass(d)-mass(orig))/453.59237,flush=True)
 (out/'changes.json').write_text(json.dumps(dict(added=sorted(changes.keys()-orig.keys()),replaced=sorted(orig.keys()&changes.keys()),removed=sorted(deleted),delta_g=mass(d)-mass(orig)),indent=2))
 prev['parts']=d
 (out/'B-yaw.json').write_text(json.dumps(prev,indent=1))
 with (out/'B-yaw.csv').open('w',newline='')as f:
  wr=csv.DictWriter(f,list(next(iter(d.values()))));wr.writeheader();wr.writerows(d.values())
 temp=out/'patch';temp.mkdir(exist_ok=True)
 for k,q in changes.items():b.export_brep(q,temp/(k+'.brep'))
 print('saved patch',len(changes),flush=True)
make();save()


d=json.loads((out/'B-yaw.json').read_bytes())['parts']
patch=out/'patch'
def get(k):return b.import_brep(patch/(k+'.brep') if (patch/(k+'.brep')).exists() else files[k])
def export():
 model=[]
 for j,(k,v) in enumerate(d.items()):
  q=get(k);ss=q.solids()
  assert len(ss)==v['solids'],(j,k)
  q=ss[0] if len(ss)==1 else b.Compound(list(ss))
  q.label=k
  model.append(q)
  if j%50==0:print(j,k,flush=True)
 root=b.Compound(children=model);root.label='B-yaw'
 b.export_step(root,out/'B-yaw.step')
 print('exported',len(model),flush=True)
if __name__=='__main__':export()

