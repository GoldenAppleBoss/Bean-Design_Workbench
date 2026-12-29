"""604 wheel layout with short vendor hubs. Local +X downrange, +Z toward the upper motor. mm."""
from build import *
REACH=145.
Z0=580.
RAKE=36
PIVOT=-194.
RADIUS=112.
FACE=26.19375
def local(row,ang,side):
 return row.rotate(b.Axis.X,side*90).translate((0,side*FACE,RADIUS)).rotate(b.Axis.X,ang)
def world(q):
 return q.translate((REACH,0,0)).rotate(b.Axis.Y,-RAKE).rotate(b.Axis.Z,180).translate((PIVOT,0,Z0))
def shoot(bank,ang,side):
 # 1 inch hub across flats. TTB integral shoulder and screw clamp the z stack.
 head=motor.build()
 wheel=vendor('stealth50').rotate(b.Axis.X,90).translate((0,0,FACE))
 head[12:16]=[dict(shape=wheel,name='Stealth 50A',material='Rubber',sku='7769 4in Stealth wheel 50A',source='stock/stealth50.json',g=wheel.volume*.00122,spin=True)]
 for n,h in enumerate(head):
  push(bank+str(n)+' '+h['name'].replace('feed motor','shooter motor'),world(local(h['shape'],ang,side)),h['sku'],bank+(' output' if h['spin'] else ' seat'),'donor' if 'Stealth' in h['name'] else 'catalog',g=h['g'])
 plateX=plate(-58,25.4,-25.4,25.4,0,6.35)
 for (x,y),r in [((0,0),9.6)]+[(p,2.60)for p in motor.MOUNTS]:
  plateX=plateX-cyl(r,10,(x,y,-1),(0,0,1))
 push(bank+' motor rail',world(local(plateX,ang,side)),'WCP-1317',bank+' seat','straight stock with five holes')
def octagon():
 # Straight rails with 22.5 degree mitre cuts make the cross-frame.
 # The original scalloped carrier, carrier tabs and truss plates are absent.
 w=math.tan(math.pi/8)
 r0=114.0;r1=137.4
 corners=[(-64.35,sign*r*w,r) for sign,r in [(-1,r0),(1,r0),(1,r1),(-1,r1)]]
 blank=plate(-64.35,-58,-57,57,114.0,137.4)
 profile=b.Solid.extrude(b.Face(b.Wire.make_polygon(corners,close=True)),(6.35,0,0))
 blank=(blank & profile).solids()[0]
 for yy in (-40,-24,-8,8,24,40):blank=blank-cyl(6.25,10,(-66,yy,125.7),(1,0,0))
 for j in range(8):push('Miter '+str(j),world(blank.rotate(b.Axis.X,j*45)),'WCP-1317','butt seam '+str((j+1)%8),'mitered straight stock')
def crown():
 for name,a,side in [('Upper',0,1),('Left',-135,-1),('Right',135,1)]:
  shoot(name,a,side)
 octagon()
if __name__=='__main__':
 crown()
 for n in ['Upper12 Stealth 50A','Left12 Stealth 50A','Right12 Stealth 50A']:
  print(n,bill[n]['limits'])
 save('R4-Quixshot-short')

