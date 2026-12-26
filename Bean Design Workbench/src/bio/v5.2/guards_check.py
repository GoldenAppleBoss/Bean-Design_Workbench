"""Validate the deployed intake covers after build.py. Run inside CAD source."""
from state import *
from shapely.geometry import LineString,Point
def xyz(i):
 return mesh[i[3]][0]@i[8][:3,:3].T+i[8][:3,3]
def axial(i):
 y=xyz(i)[:,1]
 return [float(min(y)),float(max(y))]
def strength():
 # Local handling check only. Simply supported strip plus worst long
 # standoff as a cantilever. Assumed moduli in MPa, dimensions in mm.
 P=5.;b=20.;t=1.6;L=64.;E=4000.
 I=b*t**3/12
 stress=(P*L/4)*(t/2)/I
 tip=P*L**3/(48*E*I)
 arm=263.75-210.5875
 J=math.pi*(11**4-4.0386**4)/64
 post=P*arm*5.5/J;flex=P*arm**3/(3*69000*J)
 return dict(local_load_N=P,strip_width_mm=b,span_mm=L,skin_thickness_mm=t,assumed_PA6CF_modulus_MPa=E,
  nominal_bending_MPa=round(stress,3),nominal_skin_sag_mm=round(tip,4),
  post_bending_MPa=round(post,3),post_tip_mm=round(flex,4),
  limits='Simply supported local strip, bonded returns assumed. No qualification for impacts, bond failure, print defects, abuse, pinch protection or belt whip.')
def guard_report():
 names=('Transmission guard','Transmission back','Idler guard','Guard ')
 group=[i for i in items if i[1].startswith(names)]
 assert len(group)==23 and all(i[6]=='Lift' for i in group)
 def one(n):
  found=[i for i in group if i[1]==n]
  assert len(found)==1,n
  return found[0]
 face,back=one('Transmission guard face'),one('Transmission back')
 xlo,xhi=axial(face)[1],axial(back)[0]
 core=[i for i in items if i[1] in ('Reversing pinion','Lift gear') or i[1].startswith(('Lift input •','Elbow to pickup •'))]
 assert len(core)==6
 checks=[]
 posts=[q[8][[0,2],3] for q in group if q[1]=='Guard threaded standoff' and q[8][1,3]<0]
 assert len(posts)==3
 runs={}
 for i in core:
  v=xyz(i);axis=i[8][[0,2],3];r=np.max(np.linalg.norm(v[:,[0,2]]-axis,axis=1))
  if ' •' in i[1]:runs.setdefault(i[1],[]).append(axis)
  side=min(np.linalg.norm(p-axis)-r-5.5 for p in posts)
  a,b=axial(i)
  # Worst case for a full shaft turn. Guard nominal radius less wall
  # thickness and conservative chordal error of the faceted return.
  radial=24.8*math.cos(math.pi/56)-1.2-r
  assert min(a-xlo,xhi-b,side,radial)>.2,(i[1],a,b,side,radial)
  checks.append(dict(part=i[1],face_mm=round(a-xlo,3),back_mm=round(xhi-b,3),
            radial_mm=round(float(radial),3),post_mm=round(float(side),3)))
 belt=min(LineString(pair).distance(Point(p))-24*5/(2*pi)-1.1-5.5 for pair in runs.values() for p in posts)
 assert belt>0
 z=math.inf
 for q in np.linspace(0,1,161):
  M=pose('Lift',float(q),0,0)
  for i in group:
   z=min(z,float(np.min(xyz(i)@M[2,:3]+M[2,3])))
 assert z>19
 tips=max(axial(i)[1] for i in items if i[1] in ('Lead rounded hex','Elbow rounded hex','Sleeve lift hex stub'))
 idle=axial(one('Idler guard face'))[0]-tips
 assert idle>=2.
 washers=[items[i-1] for i,r in enumerate(items) if r[1] in ('Guard anchor SHCS','Guard cover SHCS')]
 assert len(washers)==12 and all(i[1]=='No. 10 washer' for i in washers)
 return dict(handling= strength(),inspection='Facet and rotating radial envelopes, millimetres. Excludes deflection and belt whip.',
   components=len(group)+len(washers),guard_mass_kg_with_bolts=round(sum(mass(i) for i in group+washers),5),
   pickup_poses=161,min_floor_mm=round(z,4),minimum_belt_to_post_mm=round(belt,3),
   idle_axle_to_face_mm=round(idle,3),parts=checks)
if __name__=='__main__':print(json.dumps(guard_report(),indent=2))
