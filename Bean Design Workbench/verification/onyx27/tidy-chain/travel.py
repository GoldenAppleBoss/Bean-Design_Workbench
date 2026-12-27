"""Conservative axis-aligned envelopes of adjacent mechanisms through travel.
Run with check.py arguments after repacking the complete robot.
"""
import gzip
import json
import sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation

path,manifest=map(Path,sys.argv[1:3])
d=json.loads(gzip.decompress(path.read_bytes()))
rows={r['id']:r for r in json.loads(manifest.read_bytes())}
old={r[0]:r for r in d['items'] if r[0] not in rows}
verts={}
for k,_,link,m,_,pos,rot,src,sub in d['items']:
    if k not in rows and (link=='Frame' or sub not in ('A05','A08','A09','A10')):continue
    points=np.array(d['mesh'][m][0]).reshape(-1,3)/1000
    verts[k]=points@Rotation.from_euler('xyz',rot).as_matrix().T+pos

def rapid(k):
    points=verts[k]
    lo=points.min(0)
    hi=points.max(0)
    if '-LOW-' in k or '-HIGH-' in k:
        # Conservatively overbound the .472 in slot with an X-Z square.
        lo-=np.array([.433,0,.433])
        hi+=np.array([.433,0,.433])
    return lo,hi
from itertools import product

def corners(lo,hi):
    return np.array(list(product(*zip(lo,hi))))

def sweep(k):
    link=old[k][2]
    points=verts[k]
    # Climb swing is bounded conservatively at +/- 70 degrees.
    # Both telescoping sections can retract 1 in from neutral. Extension
    # increases Z throughout this angular interval.
    if link in ('Low','Low1','Low2'):
        stage=0 if link=='Low' else int(link[-1])
        th=np.radians(70.)
        dx,dy,dz=(points-np.array(d['links']['Low']['center'])).T
        z=dz-stage
        rise=np.where(z>=0,np.cos(th)*z-np.sin(th)*abs(dx),-np.hypot(z,dx))
        return np.array([-1e5,dy.min(),16.35+rise.min()]),np.array([1e5,dy.max(),1e5])
    while link!='Frame':
        j=d['links'][link]
        axis=np.array(j['axis'])
        if j['type']=='slide':
            if 'stroke' in j:
                delta=j['stroke']*axis
                points=corners(points.min(0)+np.minimum(delta,0),points.max(0)+np.maximum(delta,0))
            elif abs(axis[1])<1e-8:
                # Slide in XZ with subsequent Y-axis hinges only.
                while link!='Frame':
                    j=d['links'][link]
                    if j['type']=='hinge':assert abs(j['axis'][1])>.99999,link
                    if j['type']=='slide':assert abs(j['axis'][1])<1e-8,link
                    link=j['parent']
                return np.array([-1e5,points[:,1].min(),-1e5]),np.array([1e5,points[:,1].max(),1e5])
            else:raise ValueError(link)
        elif j['type']=='hinge':
            origin=np.array(j['center'])
            # Rotate every vertex through 2 pi. The projection onto any world
            # direction covers the circle extremities, including intermediate poses.
            direction=axis/np.linalg.norm(axis)
            centre=origin+np.outer((points-origin)@direction,direction)
            amplitudes=np.outer(np.linalg.norm(points-centre,axis=1),np.sqrt(np.maximum(0,1-direction**2)))
            lo=(centre-amplitudes).min(0)
            hi=(centre+amplitudes).max(0)
            if link=='Tray':
                # The actual stow-to-deploy angle is negative. Bound the entire
                # forward 180 degrees. max(x cos(a) + z sin(a)) on [-pi,0]
                # is |x| for z>=0 and hypot(x,z) for z<0.
                dx,_,dz=(points-origin).T
                hi[0]=origin[0]+np.max(np.where(dz>=0,np.abs(dx),np.hypot(dx,dz)))
            points=corners(lo,hi)
        else:raise ValueError(link)
        link=j['parent']
    return points.min(0),points.max(0)

targets={k:rapid(k) for k in rows}
checks=[]
for k,r in old.items():
    if r[2]=='Frame' or r[8] not in ('A05','A08','A09','A10'):continue
    a,b=sweep(k)
    for i,(c,e) in targets.items():
        dist=np.linalg.norm(np.maximum(0,np.maximum(a-e,c-b)))
        if dist<=0 and r[2]=='Low':
            c0=np.array(d['links']['Low']['center'])
            R=np.linalg.norm((verts[k]-c0)[:,::2],axis=1).max()
            # Separation from the sweep disk in XZ. A support plane never
            # credits a through-hole in the take-up plate.
            a0=np.linspace(0,2*np.pi,90,endpoint=False)
            shell=(verts[i]-c0)[:,::2]@np.vstack([np.cos(a0),np.sin(a0)])
            outer=shell.min(axis=0).max()
            if '-LOW-' in i or '-HIGH-' in i:outer-=.433
            dist=max(0,outer-R)
        if dist<.10 and r[2] in ('Low','LowPivotDrive'):
            c0=np.array(d['links'][r[2]]['center'])
            moving=(verts[k]-c0)[:,::2]
            fixed=(verts[i]-c0)[:,::2]
            if '-LOW-' in i or '-HIGH-' in i:
                span,dz,s=(15.25,-7.92,-1) if '-LOW-' in i else (13.25,-5.97,1)
                n=s*np.array([-dz,np.sqrt(span*span-dz*dz)])/span
                fixed=np.vstack([fixed+n*.040,fixed-n*.432])
            # The projected convex hull is sufficient on the mounting plane.
            from scipy.spatial import ConvexHull
            fixed=fixed[ConvexHull(fixed).vertices]
            moving=moving[ConvexHull(moving).vertices]
            R=np.linalg.norm(moving,axis=1).max()
            dirs=np.linspace(0,np.pi,36,endpoint=False)
            axes=np.vstack([np.cos(dirs),np.sin(dirs)])
            envelope=fixed@axes
            # Single plane bound against a full revolution first.
            dist=max(dist, max(np.maximum(envelope.min(0),-envelope.max(0)))-R)
            if dist<.10 and r[2]=='Low':
                # Half of a 1/4 degree step times the largest radius is
                # deducted as a conservative bound between samples.
                clearance=1e6
                for th in np.radians(np.linspace(-70,70,561)):
                    x,y=np.cos(th),np.sin(th)
                    projected=moving@np.array([[x,-y],[y,x]])@axes
                    gap=np.maximum(projected.min(0)-envelope.max(0),envelope.min(0)-projected.max(0))
                    clearance=min(clearance,gap.max())
                dist=max(dist,clearance-R*np.radians(.125))
        checks.append((round(float(dist),5),k,r[2],i))
print('Travel',len(checks),'pairs, nearest bounds')
for c in sorted(checks)[:20]:print(*c)
print('Potential overlaps',len([c for c in checks if c[0]<=0]),sorted(set(c[1] for c in checks if c[0]<=0))[:28])

assert len(checks)>38000 and min(checks)[0]>.030
