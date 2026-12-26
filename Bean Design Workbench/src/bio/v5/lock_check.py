"""Re-run after audit.py. Check exact CAD profiles and idealized holding loads."""
from pathlib import Path
import math,json
from shapely import Polygon,Point,LineString,box
from shapely.affinity import rotate,translate
import lockcam as cam
from math import sin,cos,pi
def sweep(key):
 lift=key=='Lift';N=cam.TEETH[key];span=cam.LEG_RAD if lift else 2*pi
 tooth=span/N
 wheel=Polygon(cam.cam_outline(key));pawl=Polygon(cam.dog_outline(key))
 assert wheel.is_valid and pawl.is_valid
 minimum=10.;maximum=0.;count=N*160
 for i in range(count+1):
  q=i/count;d=cam.stroke(key,q,-span*q)
  w=rotate(wheel,-span*q,origin=(0,0),use_radians=True)
  g=w.distance(translate(pawl,yoff=d))
  minimum=min(g,minimum);maximum=max(g,maximum)
  assert g>0 and d<cam.FREE_GAP-7
  if i%160==0:
   assert d==0
   reverse=rotate(w,.01,origin=(0,0),use_radians=True)
   assert reverse.intersection(pawl).area>0,'dog missed blocking face'
  held=translate(pawl,yoff=5.1 if lift else 3.5)
  assert not w.intersects(held)
 return dict(samples=count+1,ramp_gap_mm=[minimum,maximum],
  terminal_backlash_bound_degrees=math.degrees(.01),pitch_degrees=math.degrees(tooth))
def stop_slots():
 # Same dowel and arc-cut profile as lock.py. Check both endpoint walls.
 t0=cam.LEG_RAD/2
 def pt(t):return (16.5*sin(t),16.5*cos(t))
 slot=LineString([pt(t0*(i/40-1)) for i in range(81)]).buffer(4.72,quad_segs=6)
 cheek=box(-20.4125,-32,25,68).difference(slot)
 def gap(t):return Point(pt(t)).distance(cheek)-4.5
 clearance=min(gap(t0*(i/480-1)) for i in range(961))
 assert clearance>0 and max(gap(s*(t0+pi/180)) for s in (-1,1))<0
 return dict(samples=961,min_pin_clearance_mm=clearance,overtravel_1deg_blocked=True)
def margins(mass,share=.65,impact=1.5):
 # Stress screening targets are design assumptions. No fatigue credit.
 N=mass*9.81*share
 # Bound a horizontal platform and the full inclined hold separately.
 T=N*.218
 F=T*1000/24.2
 Fs=T*1000/16.5
 Fb=N*.60*.150/(2*pi)*1000/16.5
 k=79000/(8*6**3*6)
 result={}
 def record(name,f,area,allowable):
  stress=f*impact/area
  result[name]={'MPa':stress,'assumed_limit_MPa':allowable,'ratio':allowable/stress}
 record('lift stop pin double shear',Fs,2*pi*4.5**2,375.)
 record('twin cheek bearing',Fs,2*9*9,230.)
 record('lift dog radial bearing',F,18.6*3.5,400.)
 record('lift dog guide pin pair',F,4*pi*2.095**2,375.)
 record('lift tooth nominal bending',6*F*3.8,18.6*5.5**2,500.)
 record('traction tooth nominal bending',6*Fb*2.2,8.3*3.6**2,500.)
 record('traction dog bearing',Fb,8.3*1.9,400.)
 record('six 10-32 tower screws direct shear',F,6*pi*2.0193**2,300.)
 pin_clearance=4.72-4.5
 return dict(loaded_mass_kg=mass,side_share=share,assumed_load_factor=impact,
   lift_peak_static_Nm=T,traction_static_Nm=Fb*.0165,
   lift_static_dog_force_N=F,tread_static_dog_force_N=Fb,
   spring_rate_N_mm=k,preload_N=k,peak_running_spring_N=k*4.8,
   stop_freeplay_deg=math.degrees(pin_clearance/16.5),screen=result,
   max_one_tread_pitch_mm=150/24,static_min_grip=.75)
def report(path):
 mass=json.loads(path.read_bytes())['stowed']['kg']
 return {'lift':sweep('Lift'),'tread':sweep('Tread'),'stops':stop_slots(),'adverse':margins(mass+6)}
if __name__=='__main__':
 print(json.dumps(report(Path(__file__).with_name('metrics.json')),indent=2))
