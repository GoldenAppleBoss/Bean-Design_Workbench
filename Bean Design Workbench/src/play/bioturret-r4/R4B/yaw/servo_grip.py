"""R4B grip, one 30-to-15 external gear drive for each side. All dimensions mm."""
import math
import build123d as b
from servo_yaw import build_axis, hex_bar, box, screw, polygon, cyl, mount, P, R4

def ann(r,R,a,c):
 return cyl(R,a,c).cut(cyl(r,a-.2,c+.2))

def spline(s):
 verts={}
 for v in s.vertices():
  radius=math.hypot(v.X,v.Y)
  if (abs(v.Z+3.5)<1e-4 and abs(radius-2.6)<1e-4) or (abs(v.Z+3.3)<1e-4 and abs(radius-3)<1e-4):
   verts[round(math.atan2(v.Y,v.X),6)]=(v.X*1.012,v.Y*1.012)
 assert len(verts)==75
 return polygon([verts[k]for k in sorted(verts)],-4,4)

def gears(degrees=0):
 return [(b.import_brep(P.parent/'vendor'/f'{number}.brep')
   .rotate(b.Axis.Z,6+scale*degrees).translate((x,0,34.5)))
   for number,x,scale in [(1331,0,2),(1332,-16.875,-1)]]

def kit():
 out=[]
 def add(label,q,src,kind,d=.0027,g=None):
  assert q.is_valid and len(q.solids())==(2 if src=='am-3945' else 1),label
  out.append((label,q,src,kind,g if g is not None else q.volume*d))
 def shaft(label,q,*args,**kw):
  add(label,q.moved(b.Location((0,101,384),(0,90,0))),*args,**kw)
 def motor(label,q,*args,**kw):
  add(label,q.moved(b.Location(b.Plane(origin=(43,101,400.875),x_dir=(0,1,0),z_dir=(-1,0,0)))),*args,**kw)
 for i in [-1,1]:
  tag='Outboard 'if i>0 else 'Inboard '
  bearing=b.import_brep(R4/'stock/WCP-2057.brep')
  if i>0:bearing=bearing.rotate(b.Axis.Y,180)
  shaft(tag+'bearing',bearing.translate((0,0,i*14.5)),'WCP-2057','shoulder seat',g=9.979)
  shaft(tag+'hub shim',ann(6.9,7.9,*sorted([i*12.7,i*14.5])),'6061 tube','face to length')
  spacer=ann(6.9,7.9,*sorted([i*21.64248,i*27]))
  shaft(tag+'spacer',spacer,'6061 tube','face to length')
  x,X=sorted((i*16.0875,i*22.4375))
  cheek=box(x,X,83.5,143,362.05,405).cut(cyl(11.125,x-.2,X+.2).rotate(b.Axis.Y,90).translate((0,101,384)))
  add(tag+'upright',cheek,'6061 quarter-inch flat','bore for flanged bearing, TIG to shoe')
 add('Motor gusset',box(22.4375,57.3,116.875,120.05,380,407),'6061 eighth-inch flat','TIG to upright and motor rail')
 hardware=build_axis()
 for label,q,src,kind,g in hardware[:9]:motor(label,q,src,kind,g=g)
 motor('Motor rail',mount(19.8).cut(box(-20,20,-45,-40.5,-18,-10)),'6061 1-1/4 x 1/8 flat','mill motor window and tap M3')
 pin=hex_bar(4.97,1,15).rotate(b.Axis.Z,-6).intersect(cyl(2.625,1,16))[0]
 stub=cyl(4.75,-3.5,1).fuse(pin).cut(cyl(1.65,-4,16.1)).cut(spline(hardware[0][1]))
 motor('Servo arbor',stub,'7075 3/8 round','turn, 25T broach, machine six flats and drill',.00281)
 motor('Servo washer',ann(1.65,4,16,16.8),'M3x8x0.8','nominal steel',.00785)
 tail=hardware[-1][1].cut(box(-10,10,-10,10,10,29))
 motor('Servo screw',tail.fuse(screw(0,0,16.8,7,-1)),'M3x22','nominal steel, matched male thread',.00785)
 # Machine a one-piece spindle from round stock. The six relieved corners register both 13.75 mm bores.
 q=hex_bar(12.65,-27,54).intersect(cyl(6.87,-27,27))[0]
 axle=q.fuse(hex_bar(4.97,27,15).rotate(b.Axis.Z,36).intersect(cyl(2.625,27,42))[0]).cut(cyl(1.5,32,43)).cut(cyl(2,-28,-16))
 shaft('Spindle',axle,'7075 round','turn bearing lands, six flats, tap M3 and M4',.00281)
 shaft('35A grip wheel',hardware[10][1].translate((0,0,-9.99375)),'am-3945','catalog',g=54.4310844)
 shaft('Spindle washer',ann(2.15,8,-28,-27),'M4x16x1','nominal steel',.00785)
 bolt=cyl(2,-28,-18).fuse(cyl(3.5,-32,-28)).cut(hex_bar(3,-32.1,2))
 shaft('Spindle screw',bolt,'M4x10','nominal steel',.00785)
 shaft('Pinion washer',ann(1.65,4,42,42.8),'M3x8x0.8','nominal steel',.00785)
 shaft('Pinion screw',screw(0,0,42.8,8,-1),'M3x8','nominal steel',.00785)
 for j,q in enumerate(gears()):
  shaft('15T'if not j else '30T',q,'REV-41-'+str(1331+j),'catalog',.00141)
 return out

def drives(push,around,seat,saw,rail):
 parts=kit()
 for prefix,a in [('East index ',90),('West index ',270)]:
  for angle,tag in [(-7.6,'Outboard '),(7.6,'Inboard ')]:
   seat(prefix+tag+'shoe',137.5,157.72,355.7,a+90+angle,18)
  for label,q,sku,kind,g in parts:
   h=q.moved(b.Location((-194,0,0),(0,0,a)))
   push(prefix+label,h,sku,'Opposed grip shaft',kind,g=g)
if __name__=='__main__':
 pieces=kit()
 print(len(pieces),2*sum(p[-1]for p in pieces))


