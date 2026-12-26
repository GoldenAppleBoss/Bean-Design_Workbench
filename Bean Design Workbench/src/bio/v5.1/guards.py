"""Replaceable protective covers, in the unrotated Lift coordinate system."""
def guard_pattern():
 # Three through bolts on a widely spaced triangle. The first two pick
 # up the existing elbow brace. The third has a short integral tab.
 return [atdist(E,B,d) for d in (60.,217.)]+[(A[0]-49,A[1]+2)]
def guard_truss(o,holes):
 for x,z in guard_pattern():
  holes.append((x,z,2.4892))
 p=guard_pattern()[-1]
 o=o.union(line([p,(A[0]-25,A[1]+18)],17))
 return o
def fit_intake_guards():
 assert link=='Lift'
 posts=guard_pattern()
 # Opaque PA6-CF skins and a bonded unbroken PC perimeter.
 # A backing plate closes all of the active belt and gear runs from inside.
 for s in (-1,1):
  driven=s<0
  path=LineString([E,A,C,B] if driven else [E,A,B])
  radius=24.8 if driven else 16.6
  shell=path.buffer(radius,quad_segs=14)
  for p in posts:
   q=path.interpolate(path.project(Point(p))).coords[0]
   shell=shell.union(line([p,q],17))
  shell=shell.buffer(.8,quad_segs=4).buffer(-.8,quad_segs=4)
  inside=shell.buffer(-1.2,quad_segs=4)
  rim=shell.difference(inside)
  assert rim.is_valid and rim.geom_type=='Polygon'
  assert all(inside.contains(circle(*p,5.6)) for p in posts)
  outer=263.75 if driven else 227.25
  seat=217.475
  prefix='Transmission' if driven else 'Idler'
  if driven:
   plane('Transmission back',shell,1.,(0,-seat-.5,0),gray,PC,'y',
     [hole(X,13.6) for X in [E,A,C,B]]+[hole(X,5.7) for X in posts])
   seat+=1.
  plane(prefix+' guard return',rim,outer-seat,(0,s*(outer+seat)/2,0),sky,PC)
  plane(prefix+' guard face',shell,1.6,(0,s*(outer+.8),0),blue,NY,'y',[hole(p,2.4892) for p in posts])
  for x,z in posts:
   sleeve('Guard threaded standoff',(x,z),s*(outer+210.5875)/2,5.5,outer-210.5875,steel,2.0193,AL)
   screw((x,s*207.4125,z),'y',-s,9.525,n='Guard anchor SHCS')
   screw((x,s*(outer+1.6),z),'y',s,9.525,n='Guard cover SHCS')
