"""Append passive R4F release guides to the unmodified launch-stage STEP.
Run in a scratch folder with the original B-yaw.step and B-yaw.json in input/."""
from pathlib import Path
import build123d as b
import json,math,csv
P=Path(__file__).resolve().parent
src=P/'input'
info=json.loads((src/'B-yaw.json').read_bytes())
items=info['parts']
c,s=math.cos(math.radians(36)),math.sin(math.radians(36))
def bar(xz,y,w):
 return b.Solid.extrude(b.Face(b.Wire.make_polygon([(x,y,z)for x,z in xz],close=True)),(0,w,0))
def tube(pos,axis,length):
 plane=b.Plane(pos,z_dir=axis)
 return b.Solid.make_cylinder(6,length,plane).cut(b.Solid.make_cylinder(5,length,plane))
def park(q):
 return q.rotate(b.Axis.Z,-85.2).translate((-194,0,0))
added={}
def add(k,q,seat,stock):
 q=park(q)
 q.label=k
 bb=q.bounding_box()
 items[k]=dict(name=k,source=stock,connection=seat,kind='Cut stock and TIG at seat. Dry low-friction finish on contact surface',g=round(q.volume*.0027,5),limits=[*bb.min,*bb.max],solids=1,group='head')
 assert q.is_valid and len(q.solids())==1
 added[k]=q
rod='6061 tube 12 x 1 mm'
add('Release toe',tube((133,-50,456),(0,1,0),100),'Both toe stays',rod)
for side in [-1,1]:
 k='Port' if side<0 else 'Starboard'
 def edge(z):return (80.65-s*(z-580))/c
 def corner(u):return (c*u+s*137.4,580+s*u-c*137.4)
 add(k+' toe stay',bar([(126,449.5),(140,449.5),corner(87),corner(80.65),(126,501)],50*side,3.175*side),'Miter 4 outside face','6061 1/8 inch')
 add(k+' lateral guide',tube((-17,83*side,497),(0,0,1),202),k+' top stay',rod)
 add(k+' top stay',bar([(-24,699),(edge(699),699),(edge(703),703),(-24,703)],76*side,14*side),'Miter '+('1' if side<0 else '7')+' inlet face','6061 4 mm')
print('additional mass',sum(items[k]['g'] for k in added),flush=True)
root=b.import_step(src/'B-yaw.step')
assert len(root.children)==376
parts=list(root.children)
for k,q in zip(items,parts):q.label=k
for k,q in added.items():
 for body in parts:
  if not q.bounding_box().intersects(body.bounding_box()):continue
  dist=q.distance_to(body)
  if dist<3:
   ov=sum(v.volume for v in (q.intersect(body) or [])) if dist<.0001 else 0
   print(k,body.label,round(dist,4),round(ov,5),flush=True)
   assert ov<.0001
 parts.append(q)
q=b.Compound(children=parts,label='B-yaw')
b.export_step(q,P/'B-yaw.step')
(P/'B-yaw.json').write_text(json.dumps(info,indent=1))
with (P/'B-yaw.csv').open('w',newline='')as f:
 w=csv.DictWriter(f,list(next(iter(items.values()))));w.writeheader();w.writerows(items.values())
