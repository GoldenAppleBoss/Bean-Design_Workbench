"""Index twin 15:36 drive in the free inboard plane at y=-125 mm. No additional motors."""
from pathlib import Path
import build123d as b
import math,csv,json,hashlib
import numpy as np,copy
from functools import lru_cache
P=Path(__file__).resolve().parent;R=P.parents[1]/'R4';W=P.parents[2]
parts={};bill={};pitch={}
axes={'U2':(-34.346385293383484,329.632852234837),'L2':(-25.043117407356643,174.8205273967209),
    '5001':(55.4427189,359.9610697),'5002':(27.9,166.3),'5003':(288.5980066,163.3909512)}
sources={}
def bounds(s):
 bb=s.bounding_box();return [round(a,6)for a in [*bb.min,*bb.max]]
@lru_cache(None)
def raw(sku):
 f=W/'bio26/vendor'/f'{sku}.step' if sku=='WCP-0994' else R/'stock'/f'{sku}.brep'
 sources[sku]={'path':f.relative_to(W).as_posix(),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}
 return b.import_step(f) if f.suffix=='.step' else b.import_brep(f)
@lru_cache(None)
def item(sku):
 s=raw(sku)
 if sku=='WCP-0799':s=s.rotate(b.Axis.Z,90)
 return s.rotate(b.Axis.X,-90)
def add(name,s,source,connection,kind='catalog',mass=None,rho=.00281):
 assert len(s.solids()) and name not in parts,name
 parts[name]=s
 bill[name]=dict(name=name,source=source,connection=connection,kind=kind,g=round(s.volume*rho if mass is None else mass,6),limits=bounds(s),solids=len(s.solids()),group='fixed')
def axles():
 hexstock=raw('WCP-0914')
 s=hexstock.intersect(b.Solid.make_box(322,24,24,b.Plane(origin=(-161,-12,-12)))).solids()[0]
 bore=b.Solid.make_cylinder(4,324,b.Plane(origin=(-162,0,0),z_dir=(1,0,0)))
 s=(s-bore).solids()[0].rotate(b.Axis.Z,90)
 assert s.is_valid
 for n,label in [('5001','Upper index'),('5002','Lower index'),('5003','Lower return')]:
  x,z=axes[n]
  add(n+' '+label+' hex',copy.deepcopy(s).translate((x,0,z)),'WCP-0914','paired bearings and two retained collars on '+n,'cut 322 mm both ends, 8 mm through bore')
def drive(key,shaft,N):
 ya=-125.
 for idx,sku,h,mass in [(key,'WCP-1420',7.14375,.02*453.59237),(shaft,'WCP-0994',11.1125,.163*453.59237)]:
  x,z=axes[idx];pre=key+' index '+idx
  add(pre+' pulley',item(sku).translate((x,ya,z)),sku,idx,mass=mass)
  for sign,t in [(-1,'outboard'),(1,'inboard')]:
   add(pre+' '+t+' collar',item('WCP-0799').translate((x,ya+sign*(h+3.175),z)),'WCP-0799',idx,mass=.019*453.59237)
 # Smooth envelope entirely outside hard pulley crests at pitch-.54 mm. Retention by 15T flanges, 36T has 15mm track.
 A=np.array(axes[key]);D=np.array(axes[shaft])
 c=np.linalg.norm(D-A);u=(D-A)/c;v=np.array([-u[1],u[0]])
 r=15*5/(2*math.pi);R=36*5/(2*math.pi);q=(R-r)/c;t=math.asin(q)
 L=2*(c*math.cos(t)+(R-r)*t)+127.5
 assert abs(L-5*N)<.0001
 def outline(delta):
  a=-u*q+v*math.cos(t);z=-u*q-v*math.cos(t)
  def pt(x):return (*x[:1],ya-4.5,x[1])
  l,h=r+delta,R+delta
  p1=pt(A+a*l);p2=pt(D+a*h);p3=pt(D+z*h);p4=pt(A+z*l)
  return b.Wire([b.Edge.make_line(p1,p2),b.Edge.make_three_point_arc(p2,pt(D+u*h),p3),
                 b.Edge.make_line(p3,p4),b.Edge.make_three_point_arc(p4,pt(A-u*l),p1)])
 skin=b.Face(outline(2.36),[outline(-.54)])
 loop=b.Solid.extrude(skin,(0,9,0))
 assert loop.is_valid and loop.volume>0
 add(key+' index timing loop',loop,str(N)+'T HTD5M 9 mm',key+' to '+shaft,'installed envelope',rho=.00117)
 pitch[key]=dict(index=shaft,ratio=15/36,indexSpeedPerBendSpeed=15/36*33.74/12.7,centres_mm=c,pitchLength_mm=L,teeth=N,smallWrapDeg=180-2*math.degrees(t),smallEngagedTeeth=15*(.5-t/math.pi),shaftSeat_mm=ya)
def build():
 axles()
 drive('U2','5001',64);drive('L2','5002',48)
def export():
 model=[]
 for key,t in parts.items():
  body=t.solids()[0] if len(t.solids())==1 else b.Compound(list(t.solids()))
  body.label=key;model.append(body)
 assembly=b.Compound(children=model);assembly.label='R4B coupled indexes'
 b.export_step(assembly,P/'drive.step')
 (P/'drive.json').write_text(json.dumps(dict(parts=bill,axes=axes,pitch=pitch,sources=sources),indent=1))
 with (P/'drive.csv').open('w',newline='')as f:
  w=csv.DictWriter(f,list(next(iter(bill.values()))));w.writeheader();w.writerows(bill.values())
 print(len(bill),sum(p['g']for p in bill.values()),pitch,flush=True)
if __name__=='__main__':build();export()
