"""Onyx intake drive gravity and current screen. Inputs: onyx-r9.bin mass.json.
Motor data follows bean-better-cad mechanism-calc, standard X44 (non-FOC).
Static screening only. No transient, shock, fatigue, heat or fit validation.
"""
from pathlib import Path
from math import pi,cos,sin,atan2,hypot,radians
import numpy as np, gzip, json, sys
def component(qmesh,row):
    xyz,faces=qmesh
    vertices=np.asarray(xyz,dtype=float).reshape(-1,3)*.001
    for i,a in enumerate(row[6]):
        j,k=(i+1)%3,(i+2)%3
        vertices[:,[j,k]]=vertices[:,[j,k]]@np.array([[cos(a),sin(a)],[-sin(a),cos(a)]])
    vertices+=np.asarray(row[5])-[-12.36,0,10.94]
    lower,upper=vertices.min(0),vertices.max(0)
    mid=(lower+upper)*.5
    a,b,c=((vertices-mid)[np.asarray(faces).reshape(-1,3)]).transpose(1,0,2)
    volumes=(a*np.cross(b,c)).sum(axis=1)
    center=mid+np.average((a+b+c)*.25,axis=0,weights=volumes) if abs(volumes.sum())>1.e-8 else mid
    if np.any(center>upper) or np.any(center<lower):center=mid
    return center[[0,2]],np.max(np.hypot(vertices[:,0],vertices[:,2]))
def amps_needed(nm):
    # X44 torque-share table in mechanism-calc. Motor current, not battery current.
    table=[(0,1),(30,.94),(40,.94),(60,.90),(80,.85),(100,.79)]
    def torque(amps):
        return 4.11/279*amps*np.interp(amps,*zip(*table))
    lo,hi=0.,100.
    assert torque(hi)>=nm
    for _ in range(40):
        test=(lo+hi)*.5
        if torque(test)<nm:lo=test
        else:hi=test
    return hi
def load(f,m):
    d=json.load(gzip.open(f))
    mass=json.loads(Path(m).read_bytes())['byID']
    assert len(d['items'])==len(mass)
    assert d['followers']['H0796s1carrier']==['Output796',1]
    assert d['followers']['Output796']==['TrayInput',1]
    assert d['followers']['TrayInput']==['Tray',1]
    assert d['followers']['TrayIdler']==['Tray',-1]
    total=0.
    moment=np.zeros(2)
    bound=0.
    count=0
    for row in d['items']:
        link=row[2]
        while link not in ('Frame','Tray'):
            link=d['links'][link]['parent'] or 'Frame'
        if link!='Tray':continue
        center,rmax=component(d['mesh'][row[3]],row)
        wt=mass[row[0]]
        total+=wt
        moment+=wt*center
        bound+=wt*rmax
        count+=1
    # Tray deploy angle is negative around +Y. Positive alpha runs 0 -> 2.445 rad.
    x,z=moment
    alpha=pi-atan2(z,x)
    assert 0<alpha<2.445
    peak=hypot(x,z)
    Nm=.112984829
    eff=.90**2*.97*.98**4
    R=.25/(2*sin(pi/16))
    def screen(t):
        # t=lbf in at the pivot. Assume .98 per spur and .97 chain stage.
        tooth=t/(10/24)/.98**4
        chain=t/R/.98**4/.97
        pin_reaction=2*tooth/cos(radians(20))
        # Two supported ends. Sum both tooth forces. Use the full span
        # between the blind seat ends as a conservative point-load beam.
        def bend(moment,d,di=0.):
            return moment*32*d/(pi*(d**4-di**4))/1.e3
        return dict(pivotNm=t*Nm,chainDeltaLbf=chain,worstMeshLbf=tooth,
                    approxLewisKsi=tooth*24/(.16*.32)/1.e3,
                    worstIdlerJournalKsi=bend(pin_reaction*(10.545-10.015)/4,.1875),
                    pivotHexTorsionKsi=.5*bend(t,.375,.19),
                    # Overhung chain and pinion on a two-bearing input. Bound each
                    # end with the smaller tapped hex.
                    inputSpindleBendingKsi=bend(max(chain*(13.11-12.75),
                        tooth*(10.49-10.28)/cos(radians(20))),.375,.19))
    return dict(trayParts=count,movingLb=total,cgInRelativeToHinge=([x/total,z/total]),
                peakGravityLbIn=peak,peakAtDegrees=alpha*180/pi,extendedGravityLbIn=abs(x*cos(2.445)-z*sin(2.445)),
                outerRadiusBoundLbIn=bound,assumedEfficiency=eff,idealGravityA=amps_needed(peak*Nm/16),
                estimatedGravityA=amps_needed(peak*Nm/(16*eff)),outerRadiusBoundA=amps_needed(bound*Nm/(16*eff)),
                gravity=screen(peak),at60StatorA=screen(60*4.11/279*.90*16*eff/Nm))
if __name__=='__main__':
    print(json.dumps(load(*sys.argv[1:3]),indent=2))
