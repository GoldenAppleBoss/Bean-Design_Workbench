"""Barn ratchet kinematics. Angles in radians, translations in millimetres."""
import math

def tower_mount(s):
 return [(x,z,2.4892) for x in (-14.,14.) for z in (214.,267.,288.)]

# Local fixed spring cap datums before translating the crawler assembly.
CAP_Z={'LiftSpring':304.,'TreadSpring':376.4734012447073}
FREE_GAP=18.0
STROKE={'Lift':3.8,'Tread':2.2}
TEETH={'Lift':6,'Tread':24}
def stroke(k,leg=0.,track=0.):
 """Forward cam lift in mm. Track angle is signed about +Y, uphill negative."""
 lift=k.startswith('Lift')
 phase=(TEETH['Lift']*leg if lift else -TEETH['Tread']*track/math.tau)%1.
 return 0. if min(phase,1.-phase)<1.e-8 else STROKE['Lift' if lift else 'Tread']*phase

LEG_RAD=math.acos(1-258/218)
ROOT={'Lift':24.2,'Tread':16.5}
SEAT={'Lift':46.,'Tread':34.}
def cam_outline(key):
 """Canonical tangent u (forward at the top), radial v. Angular ramp."""
 islift=key=='Lift';n=TEETH[key];r0=ROOT[key];h=STROKE[key]
 p=(LEG_RAD if islift else math.tau)/n
 def pt(t,r):return r*math.sin(t),r*math.cos(t)
 points=[pt(-(k+j/12)*p,r0+h*j/12) for k in range(-1 if islift else 0,n) for j in range(13)]
 if islift:points.extend(pt(-LEG_RAD-j*(math.tau-p-LEG_RAD)/64,r0) for j in range(64))
 return points

def dog_outline(key):
 v=ROOT[key]+.09
 return [(-.12,v),(-4.92,v+4.8),(-9.,v+4.8),(-9.,SEAT[key]),(-.12,SEAT[key])]
