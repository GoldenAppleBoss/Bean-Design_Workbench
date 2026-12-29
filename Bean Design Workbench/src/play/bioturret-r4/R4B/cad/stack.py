"""R4 independent roller index and launcher. Datums in mm. 12 in factory X bearings. No fabricated race."""
from crown import *
from collections import defaultdict
import numpy as np
D=J.parent;R3=D/'R3';E=D/'R2E/installed'
PARK=94.8
links=defaultdict(list)
def around(s,deg):return s.rotate(b.Axis.Z,deg).translate((PIVOT,0,0))
def azimuth(s,deg):return s.rotate(b.Axis((PIVOT,0,0),(0,0,1)),deg)
def group(before,name):
 for k in parts.keys()-before:links[name].append(k)
def saw(name,s,seat='TIG stock joints'):
 push(name,s,'WCP-1317',seat,'cut/drilled stock')
def rail(x,X,y,Y,z,Z):
 return plate(x,X,y,Y,z,Z)
def platehole(s):
 for (x,y),r in [((0,0),9.6)]+[(p,2.60)for p in motor.MOUNTS]:
  s=s-cyl(r,12,(x,y,-2),(0,0,1))
 return s
def setdrive(bank,sku,fn):
 kit=motor.build()
 t=vendor(sku).rotate(b.Axis.X,90).translate((0,0,FACE))
 kit[12:16]=[dict(shape=t,name=sku+' wheel',sku=sku,g=54.4310844 if sku=='am-3945' else t.volume*.00122,spin=True)]
 for n,h in enumerate(kit):
  s=fn(h['shape'])
  push(bank+str(n)+' '+h['name'].replace('feed motor','X44'),s,h['sku'],bank+(' shaft' if h['spin']else ' mount'),'donor' if n==12 and sku=='stealth50' else 'catalog',g=h['g'])
sys.path.insert(0,str(J/'yaw'))
import servo_yaw, booster
def traction(name,side,z):servo_yaw.traction(push,name,side,z)
def race(label,z,inner,outer):
 for n,mode in enumerate([inner,outer,label+' rolling',label+' rolling']):
  q=vendor('LYDL-A120-'+str(n))
  name=label+[' inner',' outer',' balls',' cage'][n]
  push(name,q.translate((PIVOT,0,z)),'LYDL-A120',label,'vendor assembly',g=254*q.volume/sum(vendor('LYDL-A120-'+str(j)).volume for j in range(4)))
  links[mode].append(name)
def seat(name,r,R,z,ang,t=18):
 if z in (355.7,454.35):
  # 0.8 mm straight underside rebate. The fixed land and cage must remain untouched.
  R=min(R,157.24)
  q=rail(r,R,-t/2,t/2,z,z+6.35)-cube(r-1,155.7,-t/2-1,t/2+1,z-.1,z+.8)
 else:q=rail(r,R,-t/2,t/2,z,z+6.35)
 saw(name,around(q,ang),'bond face to matching land, qualify pull and runout')
def lower_base():
 # Fixed inner race. Four 1/4 inch blocks bonded to the fixed land. Keep clear of rolling elements.
 for j in (-1,1):
  for side in (-1,1):
   x,X=sorted((PIVOT+j*23,PIVOT+j*35.9))
   y,Y=sorted((side*145.65,side*152))
   saw('Fixed race shoe '+str((j,side)),rail(x,X,y,Y,343,349.35),'weld on saddle, inner land bond')
 traction('Grip yaw',-1,349.35)
 traction('Launch yaw',1,448)
def feet():
 src=json.loads((E/'document.json').read_bytes())
 ledger={r['ID']:r for r in csv.DictReader((R3/'installed/scale.csv').open(encoding='utf-8-sig'))}
 for n in range(1,35):
  if n in [3,4,5,6,20,21,22,23]:continue
  key=f'BT{n:03}';r=src[key]
  file=W/r['cad'];assert hashlib.sha256(file.read_bytes()).hexdigest()==r['digest']
  push(r['label'],b.import_brep(file),key,'rear rail joint','retained R3 host foot',g=float(ledger[key]['g']))
 for side in [-1,1]:
  a,c=sorted((side*114,side*145.65))
  stock=rail(-355,-348.65,a,c,101.6,343)
  for zz in range(121,331,25):stock=stock-cyl(10,10,(-356,(a+c)/2,zz),(1,0,0))
  saw('Back flange '+str(side),stock,'butt to rail cap and vertical')
def carrier():
 # Lower grip in its load position. Local +X parallel to the incoming Seed's long axis.
 import servo_grip
 servo_grip.drives(push,around,seat,saw,rail)
 sys.path.insert(0,str(J/"centering"))
 import tips
 tips.install(push,around)
 # Paired short stock standpipes at four clock positions carry the next inner race.
 for j,deg in enumerate([27,-27,153,-153]):
  a=deg+90;tag='Riser '+str(j)+' '
  seat(tag+'foot',137.5,157.72,355.7,a,22)
  tube=vendor('WCP-1269')&cube(0,441.65-362.05,-12,12,-12,12)
  q=tube.solids()[0].rotate(b.Axis.Y,-90).translate((147.5,0,362.05))
  push(tag+'post',around(q,a),'WCP-1269','TIG both ends to horizontal shoes','cut stock')
  seat(tag+'cap',137.5,154.70,441.65,a,22)
def upper():
 for side in [-1,1]:
  tag=('Port' if side<0 else 'Starboard')+' turn'
  for deg in [69,105]:
   seat(tag+' shoe '+str(deg),139.4,157.72,454.35,180+side*deg,22)
  y,Y=sorted((side*136,side*147.35))
  saw(tag+' sill',around(rail(-49,52,y,Y,460.7,467.05),180))
  # Opposed rollers on 9 degree axes. Positive feed direction rises 81 degrees.
  def f(s):
   return around(s.translate((0,0,-FACE)).rotate(b.Axis.Y,99).translate((43,side*103,492)),180)
  booster.install(push,tag,side,lambda q:f(q.translate((0,0,FACE))))
  v,V=sorted((-side*15.0,side*38))
  blank=rail(-25.4,75,v,V,0,6.35)-cyl(11.125,9,(0,0,-1),(0,0,1))
  # Straight saw cut at the lower end, where the cheek meets the sill.
  bracket=f(blank)&cube(-400,0,-180,180,467.05,800)
  # One 45-degree saw cut. Keep the low inboard corner clear during receiver yaw.
  edge=[(-side*y,z) for y,z in ((65,455),(117.05,455),(65,507.05))]
  relief=b.Solid.extrude(b.Face(b.Wire.make_polygon([(-400,y,z) for y,z in edge],close=True)),(400,0,0))
  bracket=bracket-relief
  saw(tag+' motor rail',bracket.solids()[0])
  # Raked cut to match the rear plane of the 604 bank. No profiled side plate.
  # Weld the riser to a bridge behind the tires. Keep the 3 inch wheel out of the throat.
  y,Y=sorted((side*141,side*147.35))
  saw(tag+' stay',around(rail(12,52,y,Y,467.05,549),180))
  y,Y=sorted((side*122,side*147.35))
  saw(tag+' bridge',around(rail(12,69,y,Y,549,555.35),180))
  y,Y=sorted((side*123.5,side*129.85));s=rail(42,69,y,Y,555.35,682)
  top=lambda h:Z0+(REACH-64.35-h*math.cos(math.radians(RAKE)))/math.sin(math.radians(RAKE))
  shape=prism([(40,460),(83,460),(83,top(83)),(40,top(40))],y-1,8.35)
  saw(tag+' pillar',around((s&shape).solids()[0],180))
 crown()
def module(include_feed=False):
 print('feet',flush=True);feet()
 if include_feed:build()
 print('ground drives',flush=True);lower_base();group(set(),'fixed')
 print('lower carrier',flush=True)
 a=set(parts);carrier();group(a,'grip')
 print('upper',flush=True);a=set(parts);upper();group(a,'head')
 print('races',flush=True);race('Index LYDL',349.35,'fixed','grip')
 race('Aim LYDL',448,'grip','head')
 print('park',flush=True)
 for name in links['head']:
  s=parts[name]=azimuth(parts[name],PARK)
  bill[name]['limits']=box(s).tolist()
 for g,items in links.items():
  for name in items:bill[name]['group']=g
 (P/'motion.json').write_text(json.dumps(dict(park=PARK,groups=links),indent=1))
def publish(name):
 save(name)
if __name__=='__main__':
 module();publish(sys.argv[1] if len(sys.argv)>1 else 'B-yaw')
