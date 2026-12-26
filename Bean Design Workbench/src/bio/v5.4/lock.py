"""Spring-engaged Barn latches. Run once per side from climb.py."""
import lockcam as cam
@lru_cache(None)
def spring_wire():
 path=cq.Wire.makeHelix(17/6,17,3.)
 wire=cq.Workplane('XZ').center(3.,0.).circle(.5).sweep(path,isFrenet=True).val()
 assert wire.isValid() and len(wire.Solids())==1
 idx=len(shapes);shapes.append(wire)
 return idx

def barn_locks(s,side,lead,front):
 global link
 for key in ['Lift','Tread']:
  lift=key=='Lift';base='Base' if lift else 'Truck'+side
  link=base
  name='Barn '+key.lower()+' lock '
  ax='x' if lift else 'y'
  origin=(0,s*267,240) if lift else (lead[0],s*lock_y,lead[1])
  forward=s if lift else -1
  def spot(u,v,q=0):
   X,Y,Z=origin
   return (X+q,Y+s*u,Z+v) if lift else (X-u,Y-s*q,Z+v)
  def profile(o):
   return affinity.scale(o,xfact=forward,yfact=1,origin=(0,0)) if forward<0 else o
  def holes(L):return [(forward*u,v,R) for u,v,R in L]
  def billet(n,o,t,q,c,mat=ST,H=(),**kw):
   return plane(name+n,profile(o),t,spot(0,0,q),c,mat,ax,holes(H),**kw)
  slot_r=16.5;t0=cam.LEG_RAD/2
  stop=lambda t:(slot_r*sin(t),slot_r*cos(t))
  # Registered directly on the existing rounded hex.
  link='Link0'+side if lift else base
  spin='' if lift else front
  rotor=poly(cam.cam_outline(key)).difference(hx())
  bearing_hole=[(*stop(-t0),4.50)] if lift else []
  billet('sector' if lift else 'wheel',rotor,18.6 if lift else 8.3,0,gray,H=bearing_hole,spin=spin)
  if lift:cyl(name+'stop dowel',spot(*stop(-t0)),4.50,36.8,steel,ST,'x')
  # Twin arc slots limit forward travel independently of the dog.
  link=base
  z=cam.SEAT[key]
  floor=29.2 if lift else 20.0
  release=(5.1 if lift else 3.5)
  lock_hole=z-6.
  port=(-4.56,lock_hole+release,1.7)
  fix=[(-13.5,floor+6,2.1),(5.,floor+6,2.1),(-13.5,z+12,2.1),(5.,z+12,2.1)]
  if lift:
   guide=rect(-20.4125,-32,25,z+22)
   arc=line([stop(t0*(j/40-1)) for j in range(81)],9.44)
   guide=guide.difference(arc)
   for q in [-14,14]:
    jaw=billet('stop cheek',guide,9.,q,blue,AL,[(0,0,8.),port]+fix)
    # Thread minor diameter. No decorative helix in the blind taps.
    k=('Barn jaw',s)
    if k not in std:
     taps=cq.Compound.makeCompound([cq.Solid.makeCylinder(2.0193,12.1,(-20.5125*s,h,0),(s,0,0)) for h in [-26,27,48]])
     jawsolid=shapes[jaw[3]].cut(taps)
     assert len(jawsolid.Solids())==1 and jawsolid.isValid()
     source(k,'',jawsolid.Solids()[0])
    jaw[3]=std[k]
    for h in [-26,27,48]:screw(spot(-23.5875,h,q),'y',-s,12.7,n=name+'tower screw')
  else:
   guide=rect(-18.5,9,10,z+22).difference(circle(0,0,13.15))
   billet('inner cheek',guide,4.6125,-6.60625,blue,AL,[port]+fix)
   billet('outer cheek',guide,3.,5.8,blue,AL,[port]+fix)
  # The spring seats the dog on the radial shoulder. Service pin removed.
  thick=19 if lift else 8.6
  guide=rect(-18.5,floor,10,z+22).difference(rect(-9.12,floor-1,0,z+18))
  billet('guide',guide,thick,0,steel,H=fix)
  for u,v,r in fix:
   q=0 if lift else -2.35625
   cyl(name+'guide pin',spot(u,v,q),2.095,37. if lift else 19.3125,gray,ST,ax)
  link=key+'Dog'+side
  billet('sliding dog',poly(cam.dog_outline(key)),thick-.25,0,gold,H=[(-4.56,lock_hole,1.7)])
  link=key+'Spring'+side
  add(name+'return spring',spring_wire(),spot(-4.56,z+.5),orange,ST)
  link=base
