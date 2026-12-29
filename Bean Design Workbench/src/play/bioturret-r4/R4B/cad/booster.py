"""REV .75 module internal handoff gear pair. Millimetres, reference at tread centre."""
from build import *
sys.path.insert(0,str(J/"yaw"))
import servo_yaw as sy
C=39.375; OFF=13.25; X=-sqrt(C*C-OFF*OFF); G=-34.45; S=G-8.30
def phase(angle,z=0):
 return b.Location((0,0,z),(0,0,angle))
@lru_cache(None)
def catalog(name):return b.import_brep(J/'vendor'/(name+'.brep'))
def gearset(side):
 tilt=math.degrees(atan2(side*OFF,X))
 # REV CAD 15t crest at 6°, 90t crest at 0°. Point a small gap at a large tooth.
 a=tilt+6;b0=tilt+180
 small=catalog('1331').moved(phase(a,G))
 large=catalog('1337').moved(b.Location((X,side*OFF,G),(0,0,b0)))
 return small,large,a,b0
def install(push,tag,side,orient):
 def add(name,q,src,kind='saw, drill and turn',density=.0027,g=None):
  push(tag+' '+name,orient(q),src,tag+' transmission',kind,g=q.volume*density if g is None else g)
 def cylZ(r,a,c):return sy.cyl(r,a,c)
 small,large,a,b0=gearset(side)
 add('15T output',small,'REV-41-1331','catalog',.00141)
 add('90T input',large,'REV-41-1337','catalog',.00141)
 servo=b.Location((X,side*OFF,S),(0,0,-90))
 for j,(name,q,src,kind,g) in enumerate(sy.build_axis()):
  if j<9:add(name,q.moved(servo),src,kind,g=g)
  if name=='35A compliant wheel':wheel=q.translate((0,0,-sy.FACE));add(name,wheel,src,kind,g=g)
  if name=='Spline axle':
   # Cut stock to the mating spline, then 5 mm AF through the 90t gear.
   hub=(q & cylZ(11,-4,0)).solids()[0]
   hub=hub.fuse(cylZ(6,0,.8).cut(cylZ(1.65,-.5,1)),(sy.hex_bar(4.97,.8,15)&cylZ(2.625,.8,15.8)).solids()[0].moved(phase(b0+120)).cut(cylZ(1.65,0,16)))
   add('stepped hub',hub.moved(servo),'7075 spline to 5mm AF')
   add('gear washer',cylZ(5,15.8,16.8).cut(cylZ(1.65,15,17)).moved(servo),'M3 fender washer','nominal',.00785)
   bolt=sy.screw(0,0,16.8,22,-1).cut(sy.axis_parts()[0][1])
   add('spline screw',bolt.moved(servo),'M3 x 22','nominal steel threaded',.00785)
 plate=sy.mount(21.).moved(servo)
 add('servo carrier',plate,'6061 31.75 x 3.175')
 # The output axle carries a shoulder against the bearing inner race. The gear is pinned by the M2.5 endcap.
 bearing=vendor('WCP-2057').translate((0,0,-19.05))
 add('flanged bearing',bearing,'WCP-2057','catalog',g=9.979)
 shoulder=cylZ(7.95,-26.95,-26.19248)
 carrier=(sy.hex_bar(12.65,-26.19248,54.89248)&cylZ(6.865,-26.19248,28.7)).solids()[0]
 end=(sy.hex_bar(4.97,-41.95,15.)&cylZ(2.625,-41.95,-26.95)).solids()[0].moved(phase(a+30))
 arbor=shoulder.fuse(carrier,end).cut(cylZ(1.25,-43,-31.95),cylZ(2,17.5,29.5))
 add('output axle',arbor,'7075 stepped hex stock')
 add('pinion screw',cylZ(3.5,-43.45,-41.95).fuse(cylZ(1.25,-41.95,-31.95)),'M2.5 x 10','nominal',.00785)
 add('inner spacer',cylZ(7.95,-19.05,-12.7).cut(sy.hex_bar(12.76,-19.06,6.4)),'1/2 hex spacer')
 # The steel ring and radial web are one turned blank. Size from the polar moment, including the actual wheel.
 def massJ(q,grams):return q.matrix_of_inertia[2][2]/q.volume*grams*1e-9
 desired=.00015-massJ(wheel,54.4310844)-massJ(arbor,arbor.volume*.0027)-massJ(small,small.volume*.00141)
 r=29.0;z0=12.7;inner=22.5
 tweb=2.0
 web=cylZ(inner,z0,z0+tweb).cut(sy.hex_bar(12.76,12.69,2.1))
 residual=desired-web.matrix_of_inertia[2][2]*.00785e-9
 thick=residual/(pi*(r**4-inner**4)/2*.00785e-9)
 ring=cylZ(r,z0,z0+thick).cut(cylZ(inner,z0-.1,z0+thick+.1))
 boss=cylZ(9,z0+tweb,28.7).cut(sy.hex_bar(12.76,14,15))
 fly=web.fuse(ring,boss)
 add('balance ring',fly,'58mm steel round','turn, bore and broach',.00785)
 add('flywheel screw',cylZ(8,28.7,31.4).fuse(cylZ(2,18.7,28.7)),'M4 x 10','nominal flange',.00785)
 # Weld the motor mounting bar to the bracket outside the 90-tooth swept rim.
 railY=side*(OFF+15.875)
 def block(label,x,X,y,Y,z,Z):
  l,h=sorted([y,Y]);add(label,sy.box(x,X,l,h,z,Z),'6061 bar')
 block('lug',-20,-16,railY,side*52,S-14.30,S-11.125)
 block('return',-20,-16,side*48.5,side*52,S-11.125,-23)
 block('heel',-20,-16,side*38,side*48.5,-26,-23)
 print(tag,'inertia',desired+massJ(wheel,54.4310844)+massJ(arbor,arbor.volume*.0027)+massJ(small,small.volume*.00141),'fly mass',fly.volume*.00785, 'thickness',thick, flush=True)
if __name__=='__main__':
 import stack
 stack.upper()
 print('mass',sum(q['g']for q in bill.values()))
 (J/'audit/upper.json').write_text(json.dumps(bill))

