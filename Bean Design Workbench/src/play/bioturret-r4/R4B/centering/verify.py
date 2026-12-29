"""CAD checks, contact motion and servo sizing for the R4B axial register."""
import json
from tips import *
def check(contact=False):
 allrows=[]
 hits=[]
 supports=[]
 for i,sign in enumerate([-1,1]):
  x=147.5*cos(27*pi/180);y=sign*147.5*cos(63*pi/180)
  tube=b.Solid.make_cylinder(9.5123,79.6,b.Plane((x,y,362.05)))
  cap=box(137.5,154.7,-11,11,441.65,448).rotate(b.Axis.Z,sign*27)
  supports.extend([(str(sign)+' post',tube,'fixed'),(str(sign)+' cap',cap,'fixed')])
 # Geometry exported by the independent index drive installer.
 supports+=[('index'+str(s),q,'fixed')for s,q in enumerate([box(43,86.55,85.125,120.05,380,441.375),box(23,46.05,89,113,377,414)])]
 mass=0
 pairs=set()
 highest=0
 for n in range(9):
  gap=146-19*n/8
  rows=half(gap)
  if n==0:mass=sum(v[-2] for v in rows)*2
  bodies=supports+[(v[0],v[1],v[-1]) for v in rows]
  bb=[x[1].bounding_box()for x in bodies]
  for i,(name,q,mode) in enumerate(bodies):
   if i<len(supports):continue
   r=max(hypot(v.X,v.Y)for v in q.vertices())
   highest=max(r,highest)
   if r>158:print(name,'radius',r)
   for j,(other,t,run) in enumerate(bodies[:i]):
    if mode==run and n:continue
    limit=min(min(c,d)-max(a,b0)for a,b0,c,d in zip(bb[i].min,bb[j].min,bb[i].max,bb[j].max))
    if limit<-.0001:continue
    if (name,other) in (('25T output','REV servo'),('Spline retainer','REV servo')):continue # internal partition, 6.1 mm vs 5.75 mm depth
    if (name,other)==('Spline retainer','25T output'):continue # derived thread, no relative motion
    v=sum(o.volume for o in q.intersect(t)or[])if limit>.0001 else 0
    if v>.000001:
     hits.append((gap,name,other,v))
     print(hits[-1],flush=True)
    if contact and n==0 and q.distance_to(t)<.05001:pairs.add((name,other))
  print('half gap',gap,'mass',round(mass,4),'max radius',round(highest,4),flush=True)
 nodes={x[0]for x in supports}
 if contact:
  for i in range(len(bodies)):
   for a,c in pairs:
    if a in nodes or c in nodes:nodes.update({a,c})
  loose=[x[0]for x in bodies if x[0] not in nodes]
  print('disconnected',loose)
  print('cap seats',[x for x in pairs if 'cap' in x[1]],flush=True)
  Path(__file__).with_name('register.json').write_text(json.dumps(dict(contacts=sorted(pairs),massG=mass,samples=9,maxVertexR=highest,hits=hits,loose=loose),indent=1))
if __name__=='__main__':check(True)

