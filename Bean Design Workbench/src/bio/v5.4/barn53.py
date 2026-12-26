"""Moving Barn transmission. Internal units in mm. Included by climb.py."""
deck=319.18125 # two #10 washer seats on each 3/16 strut
rearface=deck+3.175
relay_i=272.
relay_o=307.
lock_y=relay_i-8.9125
y_belt=336.4
y_relay=289.5
outer_cap=354.
relay_thk=3.175
def saddle(u):
 return [(u*117.5,265),(u*117.5,308)]
def horn(u):
 return [(u*164.5,251.5),(u*176,335)]
def through_hex(n,s,c,lo,hi,spin):
 # Stock 1/2 hex. Axial holes use the major envelope of the 10-32 tap.
 d=hi-lo
 part=hexrod(n,(c[0],s*(lo+hi)*.5,c[1]),12.7,d,steel,spin=spin)
 key=('Tapped shaft',d)
 if key not in std:
  solid=shapes[part[3]].cut(cq.Solid.makeCylinder(2.413,d+2,(-d/2-1,0,0),(1,0,0)))
  assert solid.isValid() and len(solid.Solids())==1
  source(key,'0914',solid.Solids()[0])
 part[3]=std[key]
 reg(part,'0914','Machined stock',f'{d:.3f} mm. Tap ends 10-32, model shows through clearance.')
def button(s,c,y,j,reverse=False):
 # Wide washer bears on rotating hub only. End screw seats against hex.
 d=-s if reverse else s
 x,z=c
 cyl('Barn shaft end disk',(x,s*y+d*.4,z),9.5,.80,steel,ST,'y',2.55,spin=j)
 purch('Barn shaft end SHCS','0266',(x,s*y+d*(.8+31.193),z),dark,xyz('y',-d),spin=j)
def top_axle(s,u,c,j):
 low=lock_y-5 if u>0 else 293.25
 through_hex('Tandem output',s,c,low,355.45,j)
 button(s,c,low,j,True)
 # Flanged outboard pulley bearing. Retain with split collar against inner face.
 if u>0:purch('Pod keeper','0799',(c[0],s*313.47,c[1]),blue,xyz('y',s),spin=j)
def drive_cassette(s,side,lead,rear,front):
 global reducerSpin
 def at(p,Y):return p[0],s*Y,p[1]
 def plate(n,o,y,t,holes=(),mat=AL):
  if o.geom_type=='MultiPolygon':
   assert not holes
   return [plate(n,f,y,t,(),mat) for f in o.geoms if f.area>.005]
  return plane(n,o,t,(0,s*y,0),gray,mat,'y',holes)
 def stand(n,p,y0,y1,r,b):
  cyl(n,at(p,(y0+y1)/2),r,y1-y0,gray,AL,'y',b)
 def tap(n,p,Y,d):
  screw(at(p,Y),'y',s*d,9.525 if n=='Barn link screw' else 12.7,n=n)
 span=149.
 z=lead[1]-math.sqrt(115**2-(257.5-span)**2)
 # Two 115 mm centers. Solve the third pulley on an ellipse.
 a0=(210*5-36*5-2*span)/2
 mx=-80.
 mz=z+math.sqrt(a0*a0-span*span)*math.sqrt(1-(mx/a0)**2)
 inp=(mx,mz);ends=[(-span,z),(span,z)]
 core=MultiPoint(ends+[inp]).convex_hull
 assert abs(core.length+180-1050)<1e-6
 reducerSpin=J('Tandem input '+side,(mx,0,mz),'y','track',1)
 motor('Barn traction',at(inp,312),'y',-s,'44',1)
 pxfixed(inp,312*s,D=3.175,direction=-s)
 mbolts=[(mx+i*38,mz+j*16) for i in [-1,1] for j in [-1,1]]
 plate('Barn traction motor mount',cham(mx,mz,92,53,7),313.5875,3.175,[hole(inp,9)]+pxholes(inp)+[hole(k,2.55) for k in mbolts])
 for p0 in mbolts:
  stand('Barn motor boss',p0,315.175,deck,6,2.55)
  # Steel flush-barrel nut. 7.9 OD in an 8.1 clearance bore. 4.72 mm
  # nominal thread engagement with the 1/2 inch screw and washer.
  if 'motor barrel' not in std:
   tub=cq.Solid.makeCylinder(3.95,3.175)
   flange=cq.Solid.makeCylinder(5.6,4,(0,0,3.175))
   nut=tub.fuse(flange).cut(cq.Solid.makeCylinder(2.413,9,(0,0,-.5)))
   assert nut.isValid() and len(nut.Solids())==1
   source('motor barrel',None,nut.Solids()[0])
  add('Barn motor nut',std['motor barrel'],at(p0,deck),gray,ST,xyz('y',s))
  tap('Barn motor mount screw',p0,312,-1)
 shafts=[]
 for u,p,spin in zip([-1,1],ends,[rear,front]):
  hub=(u*257.5,lead[1])
  j=J('Barn relay '+side+str(u),(p[0],0,p[1]),'y','track',1)
  shafts.append(j)
  if u<0:
   # The rear flywheel sweeps out to 285.90 on the right. The narrow
   # secondary pulley rides between the inboard plate and the pod bearing.
   rout('Barn relay',p,hub,[s*308.6],j,spin,24,24,70,9,'0619')
   through_hex('Barn relay shaft',s,p,293.25,347.67,j)
   button(s,p,293.25,j,True)
   ties=[(-211,272),(-218,345),(-152,323)]
   shape=line([p,hub],52)
   for k in ties+horn(u):
    nearest=LineString([p,hub]).interpolate(LineString([p,hub]).project(Point(*k))).coords[0]
    shape=shape.union(line([nearest,k],14))
   # Clip near the Y=316 diagonal and clear the two through-bolts.
   relief=unary_union([circle(-q,lead[1]-44,6.8) for q in (247.5,267.5)])
   shape=shape.difference(relief)
   plate('Barn shield rear bridge',shape,296.8875,3.175,[hole(p),hole(hub)]+[hole(c,2.55) for c in ties+horn(u)])
   for c in [p,hub]:bearing(at(c,296.8875),sign=-s)
   # 1/16 router-cut outer seal. Upper shaft passes through the original inner bearing.
   outer=shape
   plate('Barn shield rear seal',outer,317.175,1.5875,[hole(p,14),hole(hub,14)]+[hole(c,2.55) for c in horn(u)])
   ret=line([p,hub],52).difference(line([p,hub],48)).difference(relief)
   plate('Barn shield rear return',ret,(316.38125+298.475)/2,316.38125-298.475,mat=NY)
   for c in ties:
    stand('Barn rear pillar',c,298.475,316.38125,5.5,2.413)
    tap('Barn rear screw',c,295.30,-1)
   for c in horn(u):
    stand('Barn rear pillar',c,298.475,316.38125,5.5,2.413)
    stand('Barn rear shim',c,317.96875,deck,5.5,2.55)
    tap('Barn rear screw',c,295.30,-1)
    tap('Barn link screw',c,rearface,1)
  else:
   rout('Barn relay',p,hub,[s*y_relay],j,spin,24,24,70,15,'0645')
   through_hex('Barn relay shaft',s,p,relay_i-2.10,347.67,j)
   button(s,p,relay_i-2.10,j,True)
   # Both cheeks positively locate the relay. Inner bearing shares the
   # reinforced pawl seat with the inboard wall.
   ties=[(u*202,270),(u*213,344),(u*232,277),(u*153,325)]
   shape=line([p,hub],55)
   for r in ties:shape=shape.union(line([LineString([p,hub]).interpolate(LineString([p,hub]).project(Point(*r))).coords[0],r],14))
   pilot=[hole(p),hole(hub)]
   for d,v in [(-1,relay_i+1.5875),(1,relay_o-1.5875)]:
    o=shape;holes=pilot+[hole(k,2.55) for k in ties]
    if d<0 and u>0:
     o=o.union(line([hub,(hub[0]+4,hub[1]+46)],35))
     holes=holes+[(hub[0]-X,hub[1]+Z,2.10) for X in [-13.5,5.] for Z in [26.,46.]]
    if d>0:
     o=unary_union([o]+[line([p,k],16.) for k in horn(u)])
     holes=holes+[hole(k,2.55) for k in horn(u)]
    plate('Barn shield relay cheek',o,v,3.175,holes)
    for c in [p,hub]:bearing(at(c,v),sign=s*d)
   railpath=line([p,hub],52).difference(line([p,hub],48))
   for c in ties:
    stand('Barn relay barrel',c,relay_i+3.175,relay_o-3.175,5.52,2.413)
    tap('Barn relay cheek screw',c,relay_i,-1)
    tap('Barn relay cheek screw',c,relay_o,1)
   plate('Barn shield relay return',railpath,(relay_i+relay_o)/2,relay_o-relay_i-6.35,mat=NY)
   for c in horn(u):
    stand('Barn link spacer',c,relay_o,deck,5.46,2.413)
    tap('Barn link screw',c,relay_o-3.175,-1)
    tap('Barn link screw',c,rearface,1)
  for c in saddle(u):
   purch('Barn carrier seat','0197',at(c,deck-.4),steel,ydir('y',s))
   stand('Barn clamp boss',c,rearface,rearface+8,5.7,2.413)
   tap('Barn carrier clamp',c,313.61875,-1)
 # Common hub plane. All three pulleys are the same diameter.
 through_hex('Tandem input axle',s,inp,300.2,347.67,reducerSpin)
 for p,j in zip(ends+[inp],shafts+[reducerSpin]):
  purch('Tandem • 36T HTD','0994',at(p,y_belt),green,(90,0,0),spin=j)
  button(s,p,347.67,j)
 pitchline=pitch(36)
 path=core.buffer(pitchline+1.1,quad_segs=48).difference(core.buffer(pitchline-.48,quad_segs=48))
 belt=plate('Tandem belt',path,y_belt,15,mat='Cord')
 reg(belt,'1785','Routed belt','WCP-1785, 210T, 1050 mm neutral, three 36T pulleys with equal external tangency.')
 lengths.append(dict(run='Tandem '+side,count=1,part='WCP-1785',pulleys=[36]*3,teeth=210,pitch_length_mm=1050,width_mm=15,centers_mm=[298,math.dist(inp,ends[0]),math.dist(inp,ends[1])]))
 for c in ends:bearing(at(c,deck+1.5875),sign=-s)
 # Open the center to pass the stationary pitch motor and the pit pin.
 outline=core.buffer(36,quad_segs=16)
 inside=core.buffer(-17).buffer(14,quad_segs=10)
 anchors=[(-78,274),(0,274),(78,274),(-102,432),(26,398)]
 for k in anchors+sum([saddle(i)+horn(i) for i in [-1,1]],[]):
  edge=core.exterior.interpolate(core.exterior.project(Point(*k)))
  if core.contains(Point(*k)):inside=inside.difference(line([edge.coords[0],k],18))
 inside=inside.difference(unary_union([circle(*k,41) for k in ends+[inp]]))
 frame=outline.difference(inside)
 holes=[hole(i) for i in ends]+[hole(inp,14)]+[hole((x,z0),4.7) for x,z0,r in pxholes(inp)]
 for c in mbolts:
  frame=frame.union(line([inp,c],16))
  holes.append(hole(c,4.05))
 for u in [-1,1]:
  for c in horn(u)+saddle(u):
   frame=frame.union(line([(u*span,z),c],17))
   holes.append(hole(c,2.55))
 for p in anchors:
  holes.append(hole(p,2.55))
  stand('Barn shield standoff',p,rearface,outer_cap,5.35,2.413)
  tap('Barn shield screw',p,deck,-1)
 plate('Barn shield carrier web',frame,deck+1.5875,3.175,holes)
 wrap=outline
 for c in mbolts+horn(1)+horn(-1):
  wrap=wrap.union(line([core.exterior.interpolate(core.exterior.project(Point(*c))).coords[0],c],17))
 plate('Barn shield removable face',wrap.difference(inside),outer_cap+.5,1.0,mat=AL)
 walls=wrap.difference(wrap.buffer(-2.)).union(inside.buffer(1.8).difference(inside))
 for c in anchors+mbolts: walls=walls.difference(circle(*c,5.75))
 # Four printable quadrants, joined at the seams by the common sheet.
 for x0,x1 in [(-220,0),(0,220)]:
  for z0,z1 in [(240,405),(405,580)]:
   wall=walls.intersection(rect(x0,z0,x1,z1))
   if wall.area>.01:plate('Barn shield perimeter',wall,(rearface+outer_cap)/2,outer_cap-rearface,mat=NY)
