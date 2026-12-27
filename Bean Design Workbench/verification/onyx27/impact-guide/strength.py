"""Equivalent static 5g horizontal load screen. See guide.md for boundaries."""
from pathlib import Path
import argparse, json, gzip, math
import numpy as np

G=9.80665
LBF=4.44822161526
C=1/math.hypot(1,.65)
S=.65*C
A=np.array([C,0,S])
Q=np.array([-S,0,C])
Y=np.array([0,1,0])
basis=np.array([A,Y,Q])
zero=np.array([5.085,0,16.86525])
# Three coefficients per load: gravity, acceleration along X, acceleration along Y.
# Every azimuth is covered by gravity + cos(angle)*X + sin(angle)*Y.
loads=-G/LBF*np.array([[0.,5,0],[0,0,5],[1,0,0]])
def peak(x):
    return abs(x[...,0])+np.hypot(x[...,1],x[...,2])

def lumped(d,parts):
    old={r['id']:r for r in parts}
    groups={}
    for key,name,link,mesh,_,pos,angle,mat,*_ in d['items']:
        grp=link
        while grp and grp not in ('Arm','Carriage','Wrist','Mast1','Mast2'):
            grp=d['links'][grp]['parent']
        if not grp:continue
        if key in old and not (key.startswith('IMP-') or key in ('S0826','S1061')):
            kg,p=old[key]['m'],old[key]['P']
        else:
            xyz,faces=d['mesh'][mesh]
            xyz=np.array(xyz).reshape(-1,3)*.001
            for i,a in enumerate(angle):
                j,h=(i+1)%3,(i+2)%3
                xyz[:,[j,h]]=xyz[:,[j,h]]@np.array([[math.cos(a),math.sin(a)],[-math.sin(a),math.cos(a)]])
            tri=xyz[np.array(faces).reshape(-1,3)]
            dv=np.einsum('ij,ij->i',tri[:,0],np.cross(tri[:,1],tri[:,2]))/6
            if abs(dv.sum())<1.e-8:continue
            p=pos+np.average(tri.sum(1)/4,axis=0,weights=dv)
            text=(name+' '+mat).lower()
            if '7075' in text:rho=2810
            elif '6061' in text:rho=2700
            elif any(q in text for q in ('polycarb','timing belt','tread','urethane','rubber','belt tooth')):rho=1200
            elif any(q in text for q in ('steel','bolt','screw','bearing','shaft','stud','pinion','journal','axle','nut ')):rho=7850
            else:rho=2700
            kg=abs(dv.sum())*rho*.0254**3
        groups.setdefault(grp,[]).append([kg,*p])
    for g in groups:
        m,*p=np.array(groups[g]).T
        groups[g]=(sum(m),np.average(np.stack(p),axis=1,weights=m))
    return groups

def trajectory(d,groups,rows):
    # Assume a full ring retained at every pose, including the unloaded reach.
    # All masses and coordinates use the released CAD. Arms move rigidly.
    angle=np.array([r['a'] for r in rows])
    pitch=np.array([r['p'] for r in rows])
    length=np.array([r['x'] for r in rows])/C
    travel=np.minimum(18.45,length)
    ext=(length-travel)/2
    def turn(p,a):
        return np.stack([p[0]*np.cos(a)-p[2]*np.sin(a),np.full_like(a,p[1]),p[2]*np.cos(a)+p[0]*np.sin(a)],1)
    origin=np.array(d['links']['Arm']['center'])
    wrist=np.array(d['links']['Wrist']['center'])
    w=origin+turn(wrist-origin,angle-d['home']['a'])
    frame,arm,hand,m1,m2=[groups[g] for g in ('Carriage','Arm','Wrist','Mast1','Mast2')]
    mass=frame[0]+arm[0]+hand[0]+1.746784
    r=frame[1]*frame[0]+arm[0]*(origin+turn(arm[1]-origin,angle-d['home']['a']))
    r+=hand[0]*(w+turn(hand[1]-wrist,d['home']['pitch']-pitch))
    r+=1.746784*(w+turn(np.array([6.65,0.,-3.35]),-pitch))
    yield 'Carriage',mass,r/mass-zero+8.99*A,np.full_like(ext,2.9),15.29,1.10
    span=(25.70-ext)*2/3
    r+=mass*travel[:,None]*A
    r+=m2[0]*m2[1]
    mass+=m2[0]
    yield 'Mast2',mass,r/mass-zero+ext[:,None]*A/2,span,16.86,0
    r+=mass*ext[:,None]*A+m1[0]*m1[1]
    mass+=m1[0]
    yield 'Mast1',mass,r/mass-zero+ext[:,None]*A/2,span,19.02,0

def ways(N,Y,span):
    # N and Y are signed load coefficients at each support. Treat one third
    # of the overlap as a loaded zone per end. Two parallel T sections.
    length=span/2
    fz,fy=N/2,Y/4
    def root(width,axial,shear,arm,side_arm):
        # Combined reversible bending over all azimuths. The larger of
        # abs(A+B) and abs(A-B) is abs(A)+abs(B) at any single azimuth.
        area=length*width
        normal=(1+6*side_arm/width)*axial
        bending=6*arm/width*shear
        sigma=np.maximum(peak(normal+bending),peak(normal-bending))/area
        return np.hypot(sigma,math.sqrt(3)*1.5*peak(shear)/area)
    return dict(
        bearing_normal=peak(N)/(2*.067*length),
        bearing_lateral=peak(Y)/(4*.024*length),
        male_root=root(.122,2*fy,fz,.1045,0),
        female_root=root(.089,fy,fz,.0355,.0585),
        flange=root(.067,0,fy,.016,0))

def evaluate(d,groups,rows):
    for code,mass,arm,span,width,offset in trajectory(d,groups,rows):
        force=loads*mass
        fx,fy,fz=basis@force
        ma,my,mq=(np.cross(arm[:,None,:],force.T)@basis.T).transpose(2,0,1)
        a,n,y,adiff=[],[],[],[]
        for s in (-1,1):
            a.append(peak(fx/2))
            adiff.append(peak(fx/2-s*mq/width))
            for u in (-1,1):
                n.append((fz/4+s*ma/(2*width)-u*(my+offset*fx)/(2*span[:,None])))
                y.append((fy/4+u*mq/(2*span[:,None])))
        N=np.array(n)
        Y=np.array(y)
        print(f'{code}: {mass:.3f} kg, peak normal {peak(N).max():.2f} lbf, lateral {peak(Y).max():.2f} lbf, balanced axial/side {max(a):.2f} lbf, full yaw reaction axial/side {np.max(adiff):.2f} lbf')
        if code=='Carriage':
            clamp(max(a)*LBF,np.max(adiff)*LBF)
        else:
            print('Minimum engagement (in)',1.5*span.min())
            print('Stress envelope (ksi)',{k:round(float(v.max())/1000,2) for k,v in ways(N,Y,span).items()})

def clamp(equal,unequal):
    # Independent load cases. Either the guides take yaw or all yaw goes into the belts.
    print('Equivalent drive demand, balanced (N, Nm, motor A)',equal*2,equal*2*.085/math.pi,equal*2*.085/math.pi/(7.09/366*9*.89))
    for peakN in (equal,unequal):
        # Clamp near one end creates unequal free spans. Use the farther
        # length / full loop as a conservative pretension factor.
        frac=1-((12.598425-9.56-.84)*25.4)/1450
        initial=peakN*frac+20
        tight=initial+peakN*frac
        # Four M3x8 ISO 4762 bolts. Report a two-bolt fault case and assume
        # the opening reaction equals the full tangential force.
        boltT=300+peakN/2
        boltShear=peakN/2
        boltVM=math.hypot(boltT,math.sqrt(3)*boltShear)/5.03
        print('One belt force, initial and peak tight-side (N)',peakN,initial,tight)
        print('Teeth N (8 share / 3 share / single)',peakN/8,peakN/3,peakN)
        print('M3 tensile (N), combined (MPa), tap shear (MPa)',boltT,boltVM,boltT/(math.pi*2.5*4.94*.5))
        print('Clamp bending (MPa)',1.5*peakN*(.858*25.4)/(1.68*25.4*(.12*25.4)**2))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('binary',type=Path)
    p.add_argument('results',type=Path)
    args=p.parse_args()
    d=json.loads(gzip.decompress(args.binary.read_bytes()))
    groups=lumped(d,json.loads((args.results/'masses.json').read_bytes()))
    print({k:round(v[0],3)for k,v in groups.items()})
    rows=json.loads((args.results/'whole.json').read_bytes())
    evaluate(d,groups,rows)
