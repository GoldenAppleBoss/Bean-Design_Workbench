"""Gear train datums. p is the OUTPUT face, +s points toward the motor.
One 1476 kit split into its four CAD groups, one WCP gear set per stage.
Supplier simplified internals stay intact. All lengths in mm."""
px_ratio={'Barn traction':(5,5),'Lift drive':(3,), 'Upper index':(4,), 'Lower index':(4,),
          'Meter':(3,), 'Fold':(5,5), 'Pitch brake':(5,5),
          'Four bar drive':(4,4,5)}
px_weight={'PXout':.129,'PXsocket':.037,'PXin':.048,'PXcoupler':.506*.45359237-.214,
           '1473':.379*.45359237,'1474':.360*.45359237,'1475':.375*.45359237}
px_reach=11.8 # 12.7 mm blind socket, .90 end clearance, .254 face recess.
def motor(n,p,axis,s,typ='44',gear=0):
 at=lambda u:shift(p,axis,s*u)
 def part(name,id,dist,color,kg=None,clock=0,spin=''):
  rotor=gear and id in ('0940H','0941')
  if rotor:
   from clock import prepare
   prepare(id)
   kg=.54431 if typ=='60' else .34019
  i=purch(n+' '+name,id+'RX' if rotor else id,at(dist),color,xyz(axis,-s),kg,spin=spin)
  if rotor:reg(i,id,'Rephased STEP','Supplier housing held fixed. Exposed rotor clocked -6 deg at its circular shoulder for 15-spline engagement.'+(' Exterior repair per source register.' if typ=='60' else ''))
  if clock:i[8]=i[8]@T(r=(0,0,clock))
  return i
 d=0
 if gear:
  stages=px_ratio[n]
  def block(label,id,color,clock=0,spin=''):
   return part('PlanetaryX '+label,id,d,color,px_weight[id],clock,spin)
  block('output plate','PXout',gray)
  spin={'Lift drive':'Hinge input','Upper index':'Upper index','Lower index':'Lower index','Meter':'Meter drive 1'}.get(n,'')
  if n=='Barn traction':spin=reducerSpin
  if n=='Four bar drive':spin=pinionAxis
  sock=block('hex socket','PXsocket',steel,180,spin)
  if n in ('Fold','Lift drive','Pitch brake'):sock[6]='Pitch' if n=='Pitch brake' else 'Lift'
  for i,k in enumerate(stages):
   d+=19.05
   block(f'{k} to 1 stage {i+1}','147'+str(k),{3:blue,4:dark,5:gray}[k])
  d+=19.05
  block('input plate','PXin',gray)
  block('SplineXS coupler','PXcoupler',steel,18)
  d+=19.05
 # SplineXS has 15 grooves. The X44 export tooth is at 6 degrees relative
 # to the input axis, versus a 12-degree gap in the WCP socket.
 return part('Kraken X'+typ,'0940H' if typ=='60' else '0941',d+(31.241 if typ=='60' else 0),dark,clock=30 if typ=='44' else -29.12)

def pxholes(C):
 return [(C[0]+i*17.960512242,C[1]+j*17.960512242,2.4892) for i in [-1,1] for j in [-1,1]]
def pxfixed(C,y,ax='y',D=3.175,direction=0):
 s=direction or (1 if y>0 else -1)
 for u,v,r in pxholes(C):
  p=(u,y-s*D,v) if ax=='y' else (y-s*D,u,v)
  screw(p,ax,-s,9.525,n='PlanetaryX output SHCS')
def hx(clearance=.04):
 return poly(ring(6,(6.35+clearance)/cos(pi/6),pi/6))
def hexhub(n,p,r,d,c,ax='y',holes=(),mat=ST,**kw):
 return plane(n,circle(0,0,r).difference(hx()),d,p,c,mat,ax,holes,**kw)
def pxjournal(name,X,start,finish,spin=None):
 return hexrod(name,(X[0],(start+finish)/2,X[1]),12.7,abs(start-finish),steel,spin=spin)

def flange(n,C,s,web,y,planetary=True):
 """Fixed annular standoff clears the 1/2 in hex journal and 1 in collar OD."""
 x,z=C
 t=3.175 if planetary else 5.0
 bolt=pxholes((0,0)) if planetary else [(u,v,2.4892) for u,v in ring(4,25.4,rad(30.88))]
 span=y-t-web-1.5875
 pilot=[(u,v,2.1) for u,v in ring(4,16.3)]
 cyl(n+' stand',(x,s*(y-t-span/2),z),19.2,span,steel,AL,'y',13.35,pilot)
 plate=cham(0,0,47,47,5) if planetary else circle(0,0,31)
 plane(n+' mount',plate,t,(x,s*(y-t/2),z),blue,AL,'y',[(0,0,8 if planetary else 9.62)]+pilot+bolt)
 for u,v,r in pilot:cyl(n+' fitted stud',(x+u,s*(y+web-1.5875)/2,z+v),2.085,y-web+1.5875,gray,ST)
 if planetary:pxfixed(C,s*y,D=t)
 else:
  for u,v,r in bolt:screw((x+u,s*(y-t),z+v),'y',-s,12.7,n='X60 mount SHCS')
def pilots(C):
 return [(C[0]+u,C[1]+v,2.1) for u,v in ring(4,16.3)]
