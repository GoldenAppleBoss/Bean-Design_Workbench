"""Build or check the Onyx A05 guide and belt assembly.

From the Workbench root with Python 3.12, CadQuery 2.7 and Node 22, run
    python src/onyx-intake/impact-guide/guide.py . <guide-output>
Then build the reinforced carriers from S0826-world.step and S1061-world.step.
    python src/onyx-intake/impact-guide/guide.py . <guide-output> --verify <S0826.step> <S1061.step>

Dimensions are inches in the rail coordinate system. STEP files are millimetres.
The controller's positive axis is uphill, and Y is robot lateral.
"""
import argparse
import csv
import io
import json
import math
import os
import sys
from pathlib import Path

import cadquery as cq

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'impact-step'))
from fetch import extract
from impact import baseline

MM=25.4
A=math.atan(.65)
CS,SN=math.cos(A),math.sin(A)
pivot=(5.085,0,16.86525)
u0=-8.99
uc=-9.05
half=1.75
pitch=5/MM
sdef=[]
def transform(q):
 u,y,n=q
 return [pivot[0]+CS*u-SN*n,y,pivot[2]+SN*u+CS*n]
def inverse(p):
 x,y,z=p
 return [(x-pivot[0])*CS+(z-pivot[2])*SN,y,(z-pivot[2])*CS-(x-pivot[0])*SN]
def v(p):
 return tuple(a*MM for a in p)
def railpart(file,key):
 q=cq.importers.importStep(file+'.step').val()
 x,y,z,a,b,c=map(float,CSV[key][6:12])
 assert c==0
 if a:q=q.rotate((0,0,0),(1,0,0),math.degrees(a))
 return q.rotate((0,0,0),(0,1,0),math.degrees(b+A)).translate(v(inverse([x,y,z])))
def box(x,X,y,Y,z,Z):
 return cq.Solid.makeBox((X-x)*MM,(Y-y)*MM,(Z-z)*MM,v((x,y,z)))
def pin(r,z,Z,x,y):
 return cq.Solid.makeCylinder(r*MM,(Z-z)*MM,v((x,y,z)),(0,0,1))
def step(s,k,desc,link,material,comment,pos=(0,0,0)):
 if s is not None:
  s=s.clean()
  assert s.isValid() and len(s.Solids())==1,(k,len(s.Solids()))
  s=s.translate(v(tuple(-x for x in pos)))
  cq.exporters.export(s,k+'.step')
 r=dict(id=k,file=k+'.step',description=desc,link=link,material=material,color='#BCC5CE',pos=transform(pos),rot=[0,-A,0],subsystem='A05',review=comment)
 sdef.append(r)
def teeth():
 # Local tooth detail within the eight-pitch straight clamp. The base half-belt is a smooth envelope.
 solids=[]
 for i in range(8):
  x=uc+(i-3.5)*pitch
  shape=(cq.Workplane("XZ").moveTo((x-1.58/MM)*MM,-1.065*MM)
      .lineTo(x*MM-1.29,-1.065*MM+1.02)
      .threePointArc((x*MM,-1.065*MM+2.06),(x*MM+1.29,-1.065*MM+1.02))
      .lineTo(x*MM+1.58,-1.065*MM).close().extrude(15).val()
      .translate((0,7.89*MM+7.5,0)))
  solids.append(shape)
 return solids
def mount_body():
 # Rail-coordinate positive-Y model. Bare dimensions are finished after coating.
 stem=box(u0-half,u0+half,7.36,7.562,-.246,.246)
 head=box(u0-half,u0+half,7.562,7.728,-.428,.428)
 saddle=box(uc-.84,uc+.84,7.135,7.390,-1.065,-.91)
 seat=box(uc-.84,uc+.84,7.33,8.425,-1.065,-.833)
 base=stem.fuse(head)
 jaw=saddle.fuse(seat)
 for x in (uc-.622,uc+.622):
  for y in (7.461,8.319):
   # M3 tapping drill to full depth. Shoulder is seated on lower pressure bar.
   jaw=jaw.cut(pin(1.25/MM,-1.08,-.822,x,y))
 # Relief follows nominal 5M tooth seat. Require vendor backing/profile check.
 for shape in teeth(): jaw=jaw.cut(shape)
 return base,jaw.clean()
def carriers():
 shoe,jaw=mount_body()
 for neg,key in [(True,'S0826'),(False,'S1061')]:
  carrier=railpart('original/'+key,key)
  parts=[s.mirror('XZ') if neg else s for s in (shoe,jaw)]
  for a in parts:
   print(key,'distance',carrier.distance(a)/MM,'overlap',carrier.intersect(a).Volume()/MM**3,flush=True)
   carrier=carrier.fuse(a).clean()
  print(key,len(carrier.Solids()),carrier.Volume()/MM**3,flush=True)
  cq.exporters.export(carrier.rotate((0,0,0),(0,1,0),-math.degrees(A)).translate(v(pivot)),key+'-world.step')

def stop_key(u):
 # At each end a steel key loads the two cheeks of the rail and its back wall.
 # The axial load is carried by the pocket shoulder. Retaining compound
 # on the fitted transverse key opposes walk-out, not the stopping load.
 d=abs(u)
 def reflect(q):return q if u>0 else q.mirror('YZ')
 key=box(d+.072,d+.146,7.427,8.113,-.706,.706)
 pad=box(d,d+.072,7.447,7.604,-.132,.132)
 pad=pad.fuse(box(d,d+.072,7.604,7.701,-.298,.298)).clean()
 cut=box(d+.072,d+.146,7.35,8.113,-.707,.707)
 for n in (-.421,.338):
  key=key.fuse(box(d+.034,d+.072,7.569,7.723,n,n+.083))
  cut=cut.fuse(box(d+.033,d+.072,7.35,7.727,n-.002,n+.085))
 return reflect(key.clean()),reflect(pad),reflect(cut.clean())

def rail():
 q=railpart('original/S0757','S0992')
 # Retain vendor journal seats at both return pulleys.
 ends=q.cut(box(-11.385,11.385,7.1,9,-2,2))
 print('ends',len(ends.Solids()),[round(x.Volume()/MM**3,4) for x in ends.Solids()],flush=True)
 new=box(-11.385,11.385,7.42,8.36,-.802,.9035)
 new=new.cut(box(-11.39,11.39,7.35,7.56,-.248,.248)).cut(box(-11.39,11.39,7.56,7.730,-.430,.430))
 new=new.cut(box(-11.235,11.235,7.798,8.298,-.730,.835))
 # Keep the lower side of the belt free up to the two roller tabs.
 for u in (-10.88,10.88):
  for y in (7.443,8.337):
   new=new.fuse(box(u-.211,u+.211,y-.022,y+.022,-.984,-.802))
 for u in (-11.19,11.22):
  new=new.cut(stop_key(u)[2])
  # Back the long shear edges behind both key tongues. The relief at
  # the web center retains pulley rim clearance near the belt tangent.
  for n in (-.774,.457):
   lip=box(11.385,11.449,7.42,8.36,n,n+.317)
   new=new.fuse(lip if u>0 else lip.mirror('YZ'))
 new=new.fuse(ends).clean()
 print('full',len(new.Solids()),[round(x.Volume()/MM**3,4) for x in new.Solids()],flush=True)
 return new
def clamp():
 q=box(uc-.84,uc+.84,7.338,8.442,-1.247,-1.127)
 for x in (uc-.622,uc+.622):
  for y in (7.461,8.319):q=q.cut(pin(1.65/MM,-1.41,-1.09,x,y))
 return q
def screw():
 # ISO 4762 M3×8. 3.05 mm through the clamp and 4.95 mm thread engagement.
 h=pin(2.75/MM,-1.247-3/MM,-1.247,0,0)
 h=h.cut(cq.Workplane("XY",origin=(0,0,-1.247*MM-3.05)).polygon(6,2.5/math.cos(math.pi/6)).extrude(1.5).val())
 return h.fuse(pin(1.5/MM,-1.247,-1.127,0,0)).fuse(pin(1.25/MM,-1.127,-1.247+8/MM,0,0))
def offsets():
 for key0,ear0 in [(808,156),(818,160),(1043,180),(1053,184)]:
  key='S%04d'%key0;xyz=list(map(float,CSV[key][6:9]))
  a=inverse(xyz)[0];dx=math.copysign(10.88,a)-a
  for i,id in enumerate([key,'S%04d'%(key0+1),'H%04d'%ear0,'H%04d'%(ear0+1)]):
   x,y,z,a,b,c=map(float,CSV[id][6:12])
   pos=[x+dx*CS,y,z+dx*SN]
   r=dict(id=id,source=id,pos=pos,rot=[a,b,c])
   if i==0:r['linkCenter']=pos
   sdef.append(r)
def hardware():
 c=clamp().translate(v((0,0,-.00021025)))
 b=screw().translate(v((0,0,-.00021025)))
 cast=[x.fuse(box(uc+(i-3.5)*pitch-1.58/MM,uc+(i-3.5)*pitch+1.58/MM,7.89-7.5/MM,7.89+7.5/MM,-1.06521025,-1.065)).clean() for i,x in enumerate(teeth())]
 for sgn,tag in [(1,'P'),(-1,'N')]:
  def side(obj):return obj if sgn==1 else obj.mirror('XZ')
  step(side(c),'IMP-G-Bar-'+tag,'Lower HTD belt pressure plate','Carriage','7075-T6','15 mm HTD 5M clamp. Verify contact across all eight pitches before load testing.',pos=(uc,sgn*7.89,-1.187))
  for i,u in enumerate((-11.19,11.22)):
   key,pad,_=stop_key(u)
   step(side(key),'IMP-G-Stop-'+tag+str(i),'Transverse key with overload shoulders','Mast2','17-4 PH stainless steel H900','Finish fit from inboard after installing slide. Seat against full rear shoulder. Bond side fits against walk-out and verify key retention after cycling.',pos=(u,sgn*7.645,0))
   step(side(pad),'IMP-G-Pad-'+tag+str(i),'Bonded T section compression pad','Mast2','Polyurethane prototype','Unqualified pad. Require measured energy 1.25 J per side through .030 in compression. Reject bottoming, uneven load sharing, rebound or permanent set.',pos=(u,sgn*7.645,0))
   sdef[-1]['color']='#1C232B'
  for i,shape in enumerate(cast):
   key='IMP-G-Land-'+tag+str(i)
   step(side(shape),key,'Moving detail of captive HTD belt tooth','Carriage','WCP-1792 tooth detail','Integral molded tooth detail at the clamped segment of the WCP-1792 belt. This is part of the belt and is not a separate purchased part. Confirm vendor tooth section.',pos=(uc+(i-3.5)*pitch,sgn*7.89,-1.065))
   sdef[-1]['color']='#1C232B'
  for i,x in enumerate((uc-.622,uc+.622)):
   for j,y in enumerate((7.461,8.319)):
    step(b.translate(v((x,sgn*y,0))),'IMP-G-M3-'+tag+str(i)+str(j),'M3 x 8 socket cap screw','Carriage','Alloy steel','ISO 4762 nominal envelope. Tapped section drawn at minor diameter. Verify 4.95 mm thread engagement, preload and retention.',pos=(x,sgn*y,-1.247))
    sdef[-1]['color']='#1C232B'
 for k in ['S0758','S0993','H0313','H0353']:sdef.append(dict(id=k,remove=True))
 offsets()

def channel(poly):
 # Closed cross-section normal to the rail. Longitudinally continuous.
 vs=[v((-12.85,y,z))for y,z in poly]
 return cq.Solid.extrudeLinear(cq.Wire.makePolygon(vs,close=True),[],v((25.70,0,0)))
def interstage(q,y,male):
 # 0.140 rail gap. The wider capture shoulders transfer load in both directions.
 # The two flanks and end faces retain .002 in finished radial play.
 for center in [-.705,.705]:
  if male:
   edges=[(0,-.061),(.071,-.061),(.071,-.089),(.138,-.089),(.138,.089),(.071,.089),(.071,.061),(0,.061)]
  else:
   edges=[(.002,-.180),(.002,-.065),(.069,-.065),(.069,-.091),(.14,-.091),(.14,-.180)]
   edges2=[(dy,-dz) for dy,dz in edges]
   q=q.fuse(channel([(y+dy,center+dz) for dy,dz in edges2])).clean()
  part=channel([(y+dy,center+dz) for dy,dz in edges])
  q=q.fuse(part).clean()
  print('Stage',y,male,center,'connected solids',len(q.Solids()),flush=True)
 if male:
  stop=box(-11.95,-11.595,y,y+.106,-.33,.33)
 else:
  stop=box(11.845,12.012,y+.034,y+.140,-.33,.33)
 q=q.fuse(stop).clean()
 print('stop',len(q.Solids()),flush=True)
 assert len(q.Solids())==1
 return q
def remake():
 q=cq.importers.importStep('original/S0757.step').val()
 for j,y,link,ids in [(0,10.05,'Frame',['S0615','S0850']),(1,8.97,'Mast1',['S0686','S0921']),(2,7.89,'Mast2',['S0757','S0992'])]:
  a=q.translate(v((0,y,0))) if j<2 else rail()
  if j<2:a=interstage(a,y-.61,False)
  if j>0:a=interstage(a,y+.47,True)
  print(link,'vol',a.Volume()/MM**3,flush=True)
  for sgn,key in zip([-1,1],ids):
   step(a if sgn>0 else a.mirror('XZ'),key,'Captured lift rail with extension shoulder',link,'7075-T6','Finish machine paired upper and lower T ways. Hard anodize and fit low-friction coating. Dimensions given after finish. Check clearance and shoulder contact with the assembled guides.',pos=(0,sgn*y,0))
 for key in ['H0311','H0312','H0351','H0352']:sdef.append(dict(id=key,remove=True))

def load(key):
 r=cq.importers.importStep(key+'.step').val()
 assert r.isValid()
 return r
def verify():
 for sgn,key,railkey,tag in [(1,'S1061','S0992','P'),(-1,'S0826','S0757','N')]:
  r=load(railkey).translate(v((0,sgn*7.89,0)))
  car=load(webs[key]).translate(v(tuple(-k for k in pivot))).rotate((0,0,0),(0,1,0),math.degrees(A))
  print(key,'carrier',car.Volume()/MM**3,flush=True)
  for dx in [0,-.434,18.45,9]:
   q=car.translate(v((dx,0,0)))
   gap=q.distance(r)/MM
   overlap=0 if gap>1e-5 else q.intersect(r).Volume()/MM**3
   assert abs(gap-.002)<1.e-5 and overlap<1.e-8
   print(key,'rail',dx,gap,overlap,flush=True)
  clamp=load('IMP-G-Bar-'+tag).translate(v((uc,sgn*7.89,-1.187)))
  print(key,'clamp',clamp.distance(car)/MM,'rail',clamp.distance(r)/MM,flush=True)
  belt=railpart('original/S0759','S0759' if sgn<0 else 'S0994')
  assert clamp.distance(belt)/MM<1e-6 and clamp.intersect(belt).Volume()/MM**3<1e-7
  assert car.intersect(belt).Volume()/MM**3<1e-7
  print(key,'belt',car.distance(belt)/MM,'vol',car.intersect(belt).Volume()/MM**3,'plate',clamp.distance(belt)/MM,'vol',clamp.intersect(belt).Volume()/MM**3,flush=True)
  for i in range(8):
   tooth=load('IMP-G-Land-'+tag+str(i)).translate(v((uc+(i-3.5)*pitch,sgn*7.89,-1.065)))
   assert tooth.distance(car)/MM<1e-6 and tooth.distance(belt)/MM<1e-6
   assert tooth.intersect(car).Volume()/MM**3<1.e-7
   assert tooth.intersect(belt).Volume()/MM**3<1.e-7
  for i,x in enumerate((uc-.622,uc+.622)):
   for j,y in enumerate((7.461,8.319)):
    bolt=load('IMP-G-M3-'+tag+str(i)+str(j)).translate(v((x,sgn*y,-1.247)))
    assert bolt.intersect(car).Volume()+bolt.intersect(clamp).Volume()<1.e-5
    print(key,'bolt',i,j,'interference',bolt.intersect(car).Volume()/MM**3,bolt.intersect(clamp).Volume()/MM**3,flush=True)

def check():
 rails=[load(k).translate(v((0,y,0))) for k,y in [('S0850',10.05),('S0921',8.97),('S0992',7.89)]]
 for i in range(2):
  for du in [0,11.679,23.358114826,23.44,23.441]:
   a=rails[i]
   b=rails[i+1].translate(v((du,0,0)))
   gap=a.distance(b)/MM
   overlap=a.intersect(b).Volume()/MM**3 if gap<.0001 else 0
   if du<23.44:assert abs(gap-.002)<1e-5
   elif du==23.44:assert gap<1e-6 and overlap<1e-7
   else:assert overlap>1e-6
   print(i,du,'gap',gap,'overlap',overlap,flush=True)
 for tag,sign,rail_id,carrier_id in [('N',-1,'S0757','S0826'),('P',1,'S0992','S1061')]:
  carrier=load(webs[carrier_id]).translate(v(tuple(-k for k in pivot))).rotate((0,0,0),(0,1,0),math.degrees(A))
  tube=load(rail_id).translate(v((0,sign*7.89,0)))
  for i,u,limit,touch,sg in [(0,-11.19,-.434,-.450,-1),(1,11.22,18.45,18.46,1)]:
   key=load('IMP-G-Stop-'+tag+str(i)).translate(v((u,sign*7.645,0)))
   pad=load('IMP-G-Pad-'+tag+str(i)).translate(v((u,sign*7.645,0)))
   assert key.distance(tube)/MM<1e-6 and key.intersect(tube).Volume()/MM**3<1e-7
   assert key.distance(pad)/MM<1e-6 and key.intersect(pad).Volume()/MM**3<1e-7
   assert pad.intersect(tube).Volume()/MM**3<1e-7
   for t,part,gap in [(limit,pad,abs(limit-touch)),(touch,pad,0),(touch+sg*.030,key,.004),(touch+sg*.034,key,0)]:
    moving=carrier.translate(v((t,0,0)))
    observed=moving.distance(part)/MM
    print('stop',tag,i,t,'gap',observed,flush=True)
    assert abs(observed-gap)<1e-6 and moving.intersect(part).Volume()/MM**3<1e-7
   assert carrier.translate(v((touch+sg*.035,0,0))).intersect(key).Volume()/MM**3>1.e-6

if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('workbench',type=Path)
 parser.add_argument('directory',type=Path)
 parser.add_argument('--verify',type=Path,nargs=2,metavar=('S0826','S1061'))
 args=parser.parse_args()
 W=args.workbench.resolve()
 out=args.directory.resolve()
 out.mkdir(parents=True,exist_ok=True)
 webs={k:str(v.resolve().with_suffix('')) for k,v in zip(['S0826','S1061'],args.verify)} if args.verify else None
 data=baseline(W,'src/crystal/r9-parts.csv').decode('utf8')
 CSV={r[0]:r for r in list(csv.reader(io.StringIO(data)))[1:]}
 os.chdir(out)
 if webs is not None:
  check()
  verify()
 else:
  extract(W, out/'original', ['S0757','S0759','S0826','S1061'])
  carriers()
  hardware()
  remake()
  assert len(sdef)==len({r['id'] for r in sdef})==64
  Path('manifest.json').write_text(json.dumps(sdef,indent=2)+'\n')
