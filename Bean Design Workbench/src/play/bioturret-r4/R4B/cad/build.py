"""R4 powered lower turn. Dimensions mm. Component identities are taken from the actual build inputs."""
from measure import *
import sys, json,math,csv,hashlib,os
from functools import lru_cache
sys.path.insert(0,str((J.parent/'R4/research')))
sys.path.insert(0,str(J/'feed'))
from receive import rows
from math import sin,cos,pi,atan2,hypot,sqrt
from collections import Counter
xy={name:(1000*x,1000*z)for name,x,z,d in rows()}
bank1=['U2','U1','U0'];bank2=['L2','L1']+['C'+str(i) for i in range(6)]
parts={};bill={}
def push(name,s,src,channel,how='catalog',density=.0027,g=None):
 assert name not in parts
 assert s and len(s.solids())>0,name
 parts[name]=s
 bill[name]=dict(name=name,source=src,connection=channel,kind=how,g=round(g if g is not None else density*s.volume,5),limits=box(s).tolist(),solids=len(s.solids()))
def cyl(r,h,xyz,d=(0,1,0)):return b.Solid.make_cylinder(r,h,b.Plane(origin=xyz,z_dir=d))
def cube(x0,x1,y0,y1,z0,z1):return b.Solid.make_box(x1-x0,y1-y0,z1-z0,b.Plane(origin=(x0,y0,z0)))
def prism(xz,y,h):
 return b.Solid.extrude(b.Face(b.Wire.make_polygon([(x,y,z)for x,z in xz],close=True)),(0,h,0))
@lru_cache(None)
def vendor(t):return raw(t)
@lru_cache(None)
def part(t):
 s=vendor(t)
 
 if t=='WCP-0799':return s.rotate(b.Axis.Z,90).rotate(b.Axis.X,-90)
 if t=='6800-wheel25':return s.rotate(b.Axis.Y,30)
 if t in ['WCP-1420','WCP-2057']:return s.rotate(b.Axis.X,-90)
 return s
def item(s,x,y,z):return s.translate((x,y,z))
def station(key):
 x,z=xy[key]
 def put(n,t,y,g=None,d=.00270,ang=0,how='catalog'):
  s=part(t)
  if ang:s=s.rotate(b.Axis.X,ang)
  push(key+' '+n,item(s,x,y,z),t,key,how,d,g)
 y0=-181.65 if key=='C3' else -160.85
 y1=181.65 if key=='U0' else 160.85
 axle=(vendor('WCP-0914') & cube(y0,y1,-18,18,-18,18)).solids()[0].rotate(b.Axis.Z,90)
 v0=axle.volume
 axle=axle-cyl(4,400,(0,-200,0))
 assert abs((v0-axle.volume)/(y1-y0)-pi*(4**2-2.0193**2))<.001
 push(key+' axle',item(axle,x,0,z),'WCP-0914',key,'saw cut and through-bored 8 mm',.00281)
 for j in range(-3,4):
  put('tread '+str(j),'6800-wheel25',j*25.4,d=.00116,how='6800 donor')
 for side,tag in [(-1,'R'),(1,'L')]:
  put(tag+' tire keeper','WCP-0799',side*92.075,8.618)
  seat=153.5875-(.79375 if (key,side) in [('U0',1),('C3',-1)]else 0)
  put(tag+' bearing','WCP-2057',side*seat,9.979,ang=0 if side>0 else 180)
  put(tag+' shaft keeper','WCP-0799',side*(seat+3.175),8.618)
def belt(i,j,y,key):
 x,z=xy[i];u,w=xy[j];L=hypot(x-u,z-w)
 n=15+round(2*L/5)
 assert abs(5*(n-15)-2*L)<.001,(key,i,j,L)
 # Smooth running envelope at the catalog pitch circle, not vendor tooth geometry.
 # OD 28 on retaining flange, 22.7 pulley crest diameter.
 r0=11.39;r1=14.30; a=-math.degrees(atan2(w-z,u-x))
 def outer(r):
  q=cube(0,L,-4.5,4.5,-r,r)
  return q.fuse(cyl(r,9,(0,-4.5,0)),cyl(r,9,(L,-4.5,0)))
 q=outer(r1)-outer(r0)
 push(key+' timing loop',item(q.rotate(b.Axis.Y,a),x,y,z),f'{n}T 5M 9 mm',i+' to '+j,'installed envelope',.00117)
def drive(i,j,y):
 key=i+'-'+j
 for idx in (i,j):
  x,z=xy[idx];tag=key+' '+idx
  push(tag+' 15T',item(part('WCP-1420'),x,y,z),'WCP-1420',idx,g=9.072)
  for d,t in [(-1,'in'),(1,'out')]:
   push(tag+' '+t+' lock',item(part('WCP-0799'),x,y+d*10.31875,z),'WCP-0799',idx,g=8.618)
 belt(i,j,y,key)
def banks():
 for key in bank1+bank2:station(key)
 for bank in [bank1,bank2]:
  for h,(a,c)in enumerate(zip(bank,bank[1:])):drive(a,c,(1-2*(h%2))*111)
# Flat-bar stock cut to straight chords. No profiled ribs. Bores face outwards.
def save(label):
 name=P/(label+'.step')
 model=[]
 for tag,s in parts.items():
  s=s.solids()[0] if len(s.solids())==1 else b.Compound(list(s.solids()))
  s.label=tag;model.append(s)
 root=b.Compound(children=model);root.label=label
 (P/(label+'.json')).write_text(json.dumps(dict(axes=xy,parts=bill),indent=1))
 with open(P/(label+'.csv'),'w',newline='')as f:
  wr=csv.DictWriter(f,list(next(iter(bill.values()))));wr.writeheader();wr.writerows(bill.values())
 print(len(parts),sum(p['g'] for p in bill.values()),'g',flush=True)
 b.export_step(root,name)
 print('exported',name,flush=True)
sys.path.insert(0,str((J.parent/'R4/stock')))
import drive_unit as motor
def plate(x0,x1,y0,y1,z0,z1):
 a=vendor('WCP-1317')
 if abs(x1-x0-6.35)<1.e-6:a=a.rotate(b.Axis.Z,90)
 elif abs(z1-z0-6.35)<1.e-6:a=a.rotate(b.Axis.X,90)
 else:assert abs(y1-y0-6.35)<.00001
 a=a.translate(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))
 q=(a & cube(x0,x1,y0,y1,z0,z1)).solids()[0]
 assert max(abs(box(q)-np.array([x0,y0,z0,x1,y1,z1])))<.001
 return q
def rails():
 # Saw cuts, butt joints and round bearing bores only. Each lower rail has a direct return to its own rear rail foot.
 for sign,t in [(-1,'R '),(1,'L ')]:
  y0,y1=sorted((sign*145.65,sign*152.0))
  def cut(name,left,right,bottom,top,keys):
   q=plate(left,right,y0,y1,bottom,top)
   for key in keys:
    x,z=xy[key]
    assert left+12<x<right-12 and bottom+12<z<top-12,(name,key,x,z)
    q=q-cyl(11.125,10,(x,y0-1,z))
    if (key,sign) in [('U0',1),('C3',-1)]:q=q-cyl(12.31,1,(x,sign*151.20625,z),(0,sign,0))
   # Lighten the longest strips with round waterjet/drilled openings between bearings.
   for Xc,Zc,r in {'lift':[(-309,266,10),(-283,265,9),(-260,280,9)],
    'oblique':[(-204,235,11),(-238,192,8)],
    'bottom strut':[(-244,164.3,7),(-222,164.3,7),(-201,164.3,7)],
    'floor':[(-57,160,7),(-92,176,9),(-145,176,8)],
    'saddle':[(-302,325,10),(-228,325,11),(-158,325,11),(-33,311,0)],
    'vertical':[(-342.3,h,6.5) for h in range(123,322,24)]}.get(name,[]):
    r=min([r]+[hypot(Xc-xy[j][0],Zc-xy[j][1])-16 for j in keys])
    if r>=6 and min(Xc-left,right-Xc,Zc-bottom,top-Zc)>r+4:q=q-cyl(r,10,(Xc,y0-1,Zc))
   push(t+name,q,'WCP-1317','TIG butt seams to adjacent bars, 22.25 mm bearing seats '+','.join(keys),'cut stock')
  cut('vertical',-355,-329.6,101.6,343,[])
  cut('saddle',-329.6,-6,307.88,343,['C5','U0','U1','U2'])
  cut('lift',-329.6,-246,251,307.88,['C4'])
  cut('oblique',-262.2,-186,177,251,['C2','C3'])
  cut('bottom strut',-262.2,-186,151.6,177,[])
  cut('floor',-186,-6,146,190.45,['L2','L1','C0','C1'])
def drives():
 for key,name,sign,xx,ct in [('U0','top',1,xy['U0'][0]-sqrt(237.5**2-(xy['U0'][1]-164.3)**2),237.5),('C3','outer',-1,-310,70)]:
  x,z=xy[key]
  zz=z-sqrt(ct*ct-(x-xx)**2)
  xy[name]=(xx,zz)
  y=sign*166.2875;face=y-sign*motor.PULLEY_PLANE
  for n,p in enumerate(motor.build()):
   shape=p['shape'].rotate(b.Axis.X,-sign*90).translate((xx,face,zz))
   push(name+str(n)+' '+p['name'],shape,p['sku'],name+' rotor' if p['spin']else name+' mount',g=p['g'])
  push(key+' input 15T',item(part('WCP-1420'),x,y,z),'WCP-1420',key,g=9.072)
  for d,t in [(sign,'outer')]:
   push(key+' input '+t+' lock',item(part('WCP-0799'),x,y+d*10.31875,z),'WCP-0799',key,g=8.618)
  belt(key,name,y,key+' drive')
  ya,yb=sorted((face,face+sign*6.35))
  mount=plate(-329.6,-262.2,ya,yb,138.0,251)
  for (x1,z1),r in [((0,0),9.6)]+[(p,2.60)for p in motor.MOUNTS]:
   mount=mount-cyl(r,10,(xx+x1,ya-1,zz+z1))
  for xp in [-315,-278]:
   for zp in (154,184,217,235):
    if hypot(xp-xx,zp-zz)>34:mount=mount-cyl(7,10,(xp,ya-1,zp))
  push(name+' motor bar',mount,'WCP-1317','TIG to upright and bottom rails','cut stock')
def build():
 banks();rails();drives()
if __name__=='__main__':
 build();save(sys.argv[1] if len(sys.argv)>1 else 'B-feed')
