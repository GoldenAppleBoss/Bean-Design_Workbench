"""Nominal internal fit of the two moving Barn cassettes, in millimetres.

Run after build.py. FCL tests the full-radius, full-width swept cylinder of
every rotating pulley and shaft retainer, plus the unscaled routed belt mesh
against fixed truck structure. External sweep and ratchet fit are separate.
"""
from functools import lru_cache
import math
import numpy as np
import fcl
from state import items, mesh, axes, state

M=state((0,0,0))
def label(j):
    return items[j][0]+' '+items[j][1]
def name(j):
    return items[j][1]
def axle(j):
    return np.asarray(axes[items[j][7]][0],float)
@lru_cache(None)
def world(j):
    v,_=mesh[items[j][3]]
    return v@M[j,:3,:3].T+M[j,:3,3]
@lru_cache(None)
def bounds(j):
    v=world(j)
    return v.min(0),v.max(0)
@lru_cache(None)
def solid(j):
    v,f=mesh[items[j][3]]
    b=fcl.BVHModel()
    b.beginModel(len(f),len(v))
    b.addSubModel(v,f)
    b.endModel()
    return fcl.CollisionObject(b,fcl.Transform(M[j,:3,:3],M[j,:3,3]))

def swept(j):
    c=axle(j).copy()
    r=np.linalg.norm((world(j)-c)[:,[0,2]],axis=1).max()
    lo,hi=bounds(j)
    c[1]=(hi[1]+lo[1])/2
    size=np.array([r,(hi[1]-lo[1])/2,r])
    rot=np.array([[1.,0.,0.],[0.,0.,1.],[0.,-1.,0.]])
    body=fcl.CollisionObject(fcl.Cylinder(r,hi[1]-lo[1]),fcl.Transform(rot,c))
    return body,c-size,c+size

def drive(j):
    n=name(j)
    if 'HTD' in n or n in ('Tandem belt','Barn relay belt','Barn traction loop'):
        if n.startswith('Tandem'):return 'triangle'
        if n.startswith('Barn relay'):return 'front relay' if bounds(j)[0][0]>0 else 'rear relay'
        return 'tread'
    if n in ('Barn shaft end disk','Barn shaft end SHCS','Pod keeper'):return 'retainer'
    return None
def fixture(j):
    n=name(j)
    return n.startswith(('Barn shield','Barn carrier','Barn motor','Barn clamp','Barn link',
        'Barn rear','Barn relay barrel','Barn relay cheek screw','Barn traction motor mount',
        'Crawler cheek','Pod cross spacer','Pod BHCS','Carrier strut','Walking yoke',
        'PlanetaryX output SHCS','No. 10 washer','Pod locking nut','Beam shim','10-32 SHCS'))

def check(ids):
    held=[j for j in ids if fixture(j)]
    movers=[j for j in ids if drive(j)]
    fails=0
    mins={}
    for i in movers:
        belt=not items[i][7]
        key=drive(i)+' '+('belt' if belt else 'rotation')
        body,a,b=(solid(i),*bounds(i)) if belt else swept(i)
        for j in held:
            u,v=bounds(j)
            limit=mins.get(key,(15.,))[0]
            if np.any((a>v+limit)|(b<u-limit)):continue
            other=solid(j)
            if fcl.collide(body,other,fcl.CollisionRequest(),fcl.CollisionResult()):
                print('ENVELOPE CONTACT',label(i),'vs',label(j),flush=True)
                fails+=1
                continue
            d=fcl.distance(body,other,fcl.DistanceRequest(),fcl.DistanceResult())
            if not np.isfinite(d) or d<=0:raise AssertionError((i,j,d))
            if key not in mins or d<mins[key][0]:mins[key]=(d,i,j)
    print('Fixtures',len(held),'moving envelopes',len(movers))
    for key,(d,i,j) in sorted(mins.items()):
        print('  %-23s %7.4f mm  %s vs %s'%(key,d,label(i),label(j)))
    return fails

def shoulder(j):
    a,b=bounds(j)
    return max(abs(a[1]),abs(b[1]))

def footprint(ids):
    # Positive margins are inboard. Distinguish the drive from individual
    # exposed stock fasteners. The bumper is not the frame datum.
    limit=355.6
    by_kind={
        'Tandem belt':lambda j:name(j)=='Tandem belt',
        'Front relay belt':lambda j:drive(j)=='front relay' and not items[j][7],
        'Rear relay belt':lambda j:drive(j)=='rear relay' and not items[j][7],
        'Tread loops':lambda j:name(j)=='Barn traction loop',
        'All pulley flanges':lambda j:'HTD' in name(j),
        'Tandem cover':lambda j:name(j).startswith(('Barn shield removable','Barn shield carrier','Barn shield perimeter')),
        'Relay covers':lambda j:name(j).startswith(('Barn shield rear','Barn shield relay')),
        'Tread guards':lambda j:name(j) in ('Crawler cheek','Barn shield tread return'),
        'Shaft retainers':lambda j:drive(j)=='retainer'
    }
    failures=0
    for group,condition in by_kind.items():
        j=max((j for j in ids if condition(j)),key=shoulder)
        y=shoulder(j)
        print('  %-20s %8.4f   margin %+8.4f  %s'%(group,y,limit-y,label(j)))
        if y>limit:failures+=1
    beyond={}
    for j in ids:
        if shoulder(j)>limit:
            beyond.setdefault(name(j),[]).append(shoulder(j))
    print('  Other truck hardware outside rail:' if beyond else '  All truck hardware within rail width.')
    for n,ends in sorted(beyond.items()):
        print('    %d x %s   |Y|max %.4f mm   beyond rail %.4f mm'%(len(ends),n,max(ends),max(ends)-limit))
    return failures

def pitch_path(js,t,teeth):
    # Equal-diameter external wrap: the length of straight runs is the
    # perimeter through pulley axes. The wrap arcs total one revolution.
    xy=np.array([axle(j)[[0,2]] for j in js])
    center=xy.mean(0)
    xy=xy[np.argsort(np.arctan2(*(xy-center).T[::-1]))]
    edges=np.roll(xy,-1,axis=0)-xy
    lengths=np.linalg.norm(edges,axis=1)
    unit=edges/lengths[:,None]
    cosine=np.einsum('ij,ij->i',unit,np.roll(unit,1,axis=0))
    wrap=np.arccos(cosine.clip(-1,1))
    length=float(sum(lengths)+sum(wrap)*5*t/(2*math.pi))
    assert abs(sum(wrap)-2*math.pi)<1e-6
    assert abs(length-5*teeth)<.002,(length,teeth)
    print('  %s  %dT pulleys, %dT belt, %.4f mm pitch length'%(name(js[0]),t,teeth,length))
    for (x,z),theta in zip(xy,wrap):
        print('    X %8.3f  Z %8.3f  wrap %8.3f deg  %.3f tooth pitches'%(x,z,math.degrees(theta),t*theta/(2*math.pi)))
    print('    Minimum nominal engagement %.3f tooth pitches'%(t*min(wrap)/(2*math.pi)))

def report():
    failed=0
    print('Barn fitted assembly. Stowed absolute Y in mm relative to the 355.6 mm rail edge.')
    print('Full 360-degree pulley/retainer cylinders, including the widest flange. Unscaled belt meshes.')
    print('Truck-fixed guards and mounting hardware only. Tooth engagement excludes preload and deflection.')
    for side in 'LR':
        group=[j for j,i in enumerate(items) if i[6]=='Truck'+side]
        print('Side',side)
        failed+=footprint(group)
        for stage,t,teeth in [('triangle',36,210),('front relay',24,70),('rear relay',24,70),('tread',30,110)]:
            pulleys=[j for j in group if drive(j)==stage and 'HTD' in name(j)]
            if stage=='tread':
                assert len(pulleys)==6
                for sign in (-1,1):
                    pitch_path([j for j in pulleys if sign*axle(j)[0]>0],t,teeth)
            else:
                assert len(pulleys)==(3 if stage=='triangle' else 2)
                pitch_path(pulleys,t,teeth)
        failed+=check(group)
    print('Drive/guard width and internal envelope failures:',failed)
    if failed:raise AssertionError('Investigate Barn drive or guard fit')
if __name__=='__main__':
    report()
