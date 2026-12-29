"""Compact, read-only R4B peer screens. Run with the bean-cad Python interpreter."""
from pathlib import Path
import hashlib,json,csv,math,os
from itertools import product
os.chdir(Path(__file__).resolve().parents[1])
def rows(path):
 print(path,hashlib.sha256(Path(path).read_bytes()).hexdigest())
 with open(path,encoding='latin1') as f:return list(csv.DictReader(f))
mass=0
for f in ('host/light/host','host/light/drive','cad/B-yaw','cad/B-fixed','panels/R4B-sponsors'):
 d=rows(f+'.csv')
 wt=sum(float(r['g']) for r in d if r.get('Kind','robot')=='robot')
 print(len(d),wt)
 mass+=wt
 if 'host/light/host'==f:
  print('host channels',sorted(int(r['Channel']) for r in d if r['Channel'].isdigit()))
 else:
  print('motor rows',[r['name'] for r in d if 'Kraken X44' in r['name'] or 'REV UltraSpeed' in r['name'] or 'REV servo' in r['name']])
  if 'yaw' in f:
   for r in d:
    if r['name'] in ['Azimuth riser','Azimuth return','Launch yaw 35A compliant wheel','Port turn output axle']:print(r['name'],r['limits'])
print('dry',mass,'g',mass/453.59237,'lb','margin',115*453.59237-mass,'g')
d=rows('aim/trace2/crossings.csv')
assert len(d)==1444
assert {(int(r['deg']),int(r['mass_g']),int(r['layer'])) for r in d}==set(product(range(-180,181),(170,200),(1,5)))
print('reported hits',sum(r['outcome']=='hit' for r in d))
for key in ['heading_deg','coast_s','peak_A','yaw_head_Nm','ring_load_Nm','bore_mm','min_upper_mm','min_lower_mm']:
 nums=[float(r[key]) for r in d];print(key,min(nums),max(nums))
print('transients above modeled cap',[(r['deg'],r['mass_g'],r['layer'],r['ring_load_Nm']) for r in d if float(r['ring_load_Nm'])>.15875*20*.55])
print('riser only, ideal root. Compliance in mm/N, deflection mm, rigid tire cap Nm')
for thickness in (3.175,9.525):
 I=31.75*thickness**3/12
 C=(129**3-24.29375**3)/(3*69000*I)
 verify=sum((129-104.70625*(i+.5)/10000)**2*104.70625/10000/(69000*I) for i in range(10000))
 assert abs(verify-C)<1e-8
 print(thickness,C,20*C,.65/C*.55*.15875)
print('mass with 1300 + 88 g',mass+1388,(mass+1388)/453.59237,115*453.59237-mass-1388)
for key in ('feed_drift_rad','excess_impulse_Nms','longest_pulse_ms'):print(key,max(float(r[key]) for r in d))
expected=json.load(open('aim/trace2/crossings.json'))['sha256']
print('modified files since trial',[f for f,h in expected.items() if hashlib.sha256((Path('aim')/f).read_bytes()).hexdigest()!=h])
for hz in (2400,4800,9600):
 a=[r for r in json.load(open('aim/trace2/convergence.json')) if r['Hz']==hz]
 if a:print(hz,len(a),sum(r['outcome']=='hit' for r in a),max(r['peak'] for r in a))
I=lambda t:31.75*t**3/12
D1=20*(129**3-24.29375**3)/(3*69000*I(9.525))
D2=20*(451.175-318.20625)**2*(170.7625-152)/(69000*I(7.9375))
D3=20*(451.175-428.46875)**2*(196.2-170.7625)/(69000*I(3.175))
print('estimated bending at 20N mm',D1,D2,D3,D1+D2+D3,'remaining mm',.65-D1-D2-D3,'minimum tire and servo stiffness N/mm',20/(.65-D1-D2-D3))
x,z=json.load(open('cad/B-fixed.json'))['axes']['U0']
u,v=json.load(open('cad/B-fixed.json'))['axes']['top']
distance=abs((u-x)*(314.2375-z)-(v-z)*(-178.125-x))/math.hypot(u-x,v-z)-14.3
print('return to upper belt straight mm',distance)
print('sector bores from removed volume')
for key in ['7257','7624']:
 x=json.load(open('host/light/cuts.json'))[key];print(key,2*math.sqrt((x['oldV']-x['v'])/(5*18.6*math.pi)))
import math,build123d as b
S='../R4/stock/'
cyl=lambda r,z0,z1:b.Solid.make_cylinder(r,z1-z0,b.Plane((0,0,z0)))
v=[(12.65/math.sqrt(3)*math.cos(math.pi*k/3),12.65/math.sqrt(3)*math.sin(math.pi*k/3),-26.19248) for k in range(6)]
q=b.Solid.extrude(b.Face(b.Wire.make_polygon(v,close=True)),(0,0,54.89248))
reset=(q&cyl(6.865,-27,29)).solids()[0]
be=b.import_brep(S+'WCP-2057.brep').translate((0,0,-19.05))
wh=b.import_brep(S+'am-3945.brep').rotate(b.Axis.X,90)
for nm,shape in [('bearing',be),('wheel',wh)]:
 for desc,obj in [('sharp',q),('relieved',reset)]:
  print(nm,desc,sum(x.volume for x in (obj.intersect(shape) or [])),obj.distance_to(shape))

shoe=b.Solid.make_box(12.9,6.35,6.35,b.Plane((23,145.65,-6.35)))
for nr in [0,1]:
 t=b.import_brep(S+'LYDL-A120-'+str(nr)+'.brep')
 print('race',nr,shoe.distance_to(t))
 for f in t.faces():
  if f.geom_type==b.GeomType.PLANE and f.center().Z<0.001:
   print([round(w.bounding_box().size.X/2,4) for w in f.wires()])
   print(sum(s.area for s in (f.intersect(shoe) or [])))

