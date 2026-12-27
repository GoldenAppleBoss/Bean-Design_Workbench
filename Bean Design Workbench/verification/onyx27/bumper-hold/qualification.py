"""Stop sizing and electromechanical requirements. Inch/lbf, N, SI for coils."""
import argparse,json,math
from pathlib import Path
from math import pi,hypot,sqrt,sin,cos,tan,asin,radians
K=4.448221615
IN=.0254
def section(flat):
    r=.140
    b=.096 if flat else r
    phi=asin(b/r)
    area=r*r*(2*phi+sin(2*phi))
    iy=r**4*(phi/2-sin(4*phi)/8)
    # Remaining tangential width at the flat. Round seats use projected diameter.
    width=2*sqrt(r*r-b*b) if flat else 2*r
    return area,iy/b,width

def check(part,F):
    flat=(part in ('Mast1','Mast2'))
    area,Z,width=section(flat)
    contact={'Mast1':.076,'Mast2':.076,'Carriage':.117,'Arm':.104}[part]
    lever={'Mast1':.085,'Mast2':.085,'Carriage':.119,'Arm':.119}[part]
    # Worst contact at the furthest point of the tip. Refer bending to the
    # center of the guide length. Bound shear with 1.5 times mean stress.
    bend=F*(lever+.0825)/Z
    shear=1.5*F/area
    # Seat edge tearout along the load. A slot has a .320 in long return
    # from the center to the nearest end of the lip along the rail.
    edge=.319-.0965 if flat else (.33-.142 if part=='Arm' else .30)
    ligament=.059 if flat else contact  # relief behind the journal
    return dict(load_lbf=F,dog_vm_ksi=hypot(bend,sqrt(3)*shear)/1000,
        seat_bearing_ksi=F/(width*contact)/1000,
        seat_tearout_ksi=F/(2*edge*ligament)/1000,
        pilot_mean_ksi=F/(.165*width)/1000,
        thread_bearing_ksi=F/(.125*.46)/1000)

def coil():
    # Two finite solenoids with reverse sense. Air-core centerline estimate
    # for an ideal uniformly magnetized plunger, ignoring keeper/shell iron.
    mu=4.e-7*pi
    J=1.22
    turns=72
    R=.205*IN
    L=.194*IN
    amps=7
    def field(x):
        def norm(z):
            return z/hypot(z,R)
        def B(start):
            return mu*turns*amps/(2*L)*(norm(x-start*IN)-norm(x-start*IN-L))
        return B(.168)-B(.368)
    def pull(x):
        return abs(field(x)-field(x+.225*IN))*pi*(.174*IN)**2*J/mu
    F=[pull((.19+.125*i/100)*IN) for i in range(101)]
    length=2*turns*2*pi*R
    area=.0509
    R20=.01724*length/area
    mass=length*area*1.e-6*8960
    return dict(aircore_min_N=min(F),aircore_max_N=max(F),R20_ohm=R20,V=R20*amps,
                pulse_W=R20*amps**2,pulse_dT_K=R20*amps**2*.015/(mass*385))

def requirements(data):
    cases=[v for k,v in data.items() if '_' not in k]
    pickup={k:max(v['opposed_axial'][k]['with_yaw_row_lbf'] for v in cases) for k in ('Mast1','Mast2')}
    pickup['Carriage']=max(v['normal_plus_axial_bound_lbf']['Carriage'] for v in cases)
    pickup['Arm']=max(v['arm_single_dog_lbf'] for v in cases)
    plate={k:check(k,F) for k,F in pickup.items()}
    # One pin taking all of one row, or a single arm pin taking the full torque.
    print('Worst row/arm single-pin sensitivity, separate maxima over 5g pulses')
    for k,v in plate.items():print(k,{t:round(w,3) for t,w in v.items()})
    # Full-width annular root at the arm boss, force on one dog. This is a
    # nominal section; the connection into the web requires separate testing.
    F=pickup['Arm']
    Z=pi*(.341**4-.25**4)/(4*.341)
    print('Single arm boss nominal root stress at .484 in (ksi)',round(F*.484/Z/1000,2))
    # Full 0.0015 in reversal lash is an independent start from rest with a
    # constant gravity + lateral step across the gap and a linear reaction.
    # Do not combine this idealized step with the modal peak a second time.
    P=data['static']['opposed_axial']['Mast1']['with_yaw_row_lbf']/2
    for k in [5.e4,2.e5,5.e5]:
        demand=P+sqrt(P*P+2*k*P*.0015)
        print('Opposed step, equal pin sharing, k (lbf/in), peak contact lbf, projected ksi',
              k,round(demand,2),round(check('Mast1',demand)['seat_bearing_ksi'],2))
    P*=2
    single=P+sqrt(P*P+2*5.e5*P*.0015)
    print('One pin first, 500 kip/in, projected ksi',round(check('Mast1',single)['seat_bearing_ksi'],2))
    print('Electromagnetic screen',coil())
    # Upper mass bound for the 0.284 in round plunger, including spacer
    # and magnet. The double-D version is lighter.
    m=pi*(.140**2*.284*8190+.174**2*(.025*8190+.225*7600+.025*2810))*IN**3
    acc=max(max(v['outboard_g'].values()) for v in cases)
    reject=9.80665*m*acc+K*max(pickup.values())*tan(radians(.010))
    drive=1.60+.20+.30*1.0+4*m*.125*IN/.015**2
    print('Moving kg, peak acceleration g, ejection demand N, transfer requirement N',
          m,acc,reject,drive)
    print('Bench acceptance 1.25..1.60 N end retention, >=2.60 N driven over full stroke')
if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('loads',type=Path)
    requirements(json.loads(a.parse_args().loads.read_bytes()))
