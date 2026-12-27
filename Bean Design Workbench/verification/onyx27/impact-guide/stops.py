"""Sizing targets for a simultaneous two-sided stop, not measured PU data."""
import math

WORK_MM=.030*25.4
LBF=4.44822161526
TARGET_J=2.50
PAIR_K=2*TARGET_J*1000/WORK_MM**2
PEAK=PAIR_K*WORK_MM/2
A1=(7.604-7.447)*.264
A2=(7.701-7.604)*.596
AREA=A1+A2
Y=(A1*(7.447+7.604)+A2*(7.604+7.701))/(2*AREA)
pressure=PEAK/(AREA*25.4**2)
print('Linear target pair N/mm, single pad peak N, psi, MPa',PAIR_K,PEAK,PEAK/LBF/AREA,pressure)
print('Pad area (in^2), secant modulus target (MPa)',AREA,pressure*.072/.030)
# A confined pad must have somewhere to bulge. This is an area bound,
# excluding the entire backup bosses, not a large-deformation solution.
room=.140*.496+.170*.860-2*.154*.083
for s in (.030,.034):
    demand=AREA*.072/(.072-s)
    print('stroke, incompressible area demand, slot area (in^2)',s,demand,room)
    assert demand<room
# A provisional sustained inward force acts in addition to impact energy.
force=133.50
energy=2.0
mm=(force+math.sqrt(force**2+2*PAIR_K*energy*1000))/PAIR_K
print('2 J plus 133.5 N compression (in)',mm/25.4)
assert mm<WORK_MM
# The end keys load the rear rail shoulders in bearing. Subtract the
# entire open T slot. Take only the two reinforced edge webs for shear.
P=PEAK/LBF
rear=.686*1.412-.133*.496-.170*.860
webs=2*.686*(11.449-11.366)
boss=2*.154*.083
print('Rear bearing, edge shear, backup shoulder bearing at nominal load (ksi)',
      P/rear/1000,P/webs/1000,P/boss/1000)
for width in (.86,.596):
    # Idealized strip, pressure centroid to outer edge of the T slot.
    moment=(7.730-Y)*P
    bending=6*moment/(width*.074**2)
    shear=1.5*P/(width*.074)
    print('Effective height (in), bending, shear and equivalent stress (ksi)',
          width,bending/1000,shear/1000,math.hypot(bending,math.sqrt(3)*shear)/1000)
