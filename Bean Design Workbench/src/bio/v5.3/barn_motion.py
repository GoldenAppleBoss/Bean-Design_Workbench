"""Sweep both Barn trucks against all other links in the assembled robot.

Run after build.py. Units are mm. Uses the unscaled build meshes and the
assembly's independent pose axes. The Tread dog and spring move with the
truck and are checked against external parts, not against their own drive.
Internal fits, shaft rotation, belt deflection and load are separate checks.
"""
from state import items, mesh, state, contact_mesh
from functools import lru_cache
import fcl
import numpy as np

@lru_cache(None)
def shape(k):
    v,f=mesh[k]
    b=fcl.BVHModel()
    b.beginModel(len(f),len(v))
    b.addSubModel(v,f)
    b.endModel()
    return b

def label(i):
    return items[i][0]+' '+items[i][1]

# Ignore only the journal running through the corresponding knee bearing.
# Its outer envelope does not resolve the fitted bore and inner race.
def knee_fit(i,j):
    a,b=items[i],items[j]
    return (a[1]=='Flanged bearing' and b[1]=='Upper knee'
            and a[6][-1]==b[6][-1] and b[6].startswith('Link')
            and abs(abs(a[8][0,3])-81.03125)<1e-6 and a[8][2,3] in (412,458)
            and abs(b[8][0,3])==99 and a[8][0,3]*b[8][0,3]>0
            and np.allclose(a[8][1:3,3],b[8][1:3,3],atol=1e-6,rtol=0))

# Local bounds transformed rigidly or, for springs, by the actual axial scale.
boxes=np.array([(v.min(0),v.max(0)) for v,f in mesh])[[i[3] for i in items]]
centers=boxes.mean(1)
radii=(boxes[:,1]-boxes[:,0])/2
links=np.array([i[6] for i in items])
def groups(side):
    own=np.isin(links,['Truck'+side,'TreadDog'+side,'TreadSpring'+side])
    return np.where(own)[0],np.where(~own)[0]
def protected(i):
    name=items[i][1]
    return (name.startswith(('Tandem','Barn relay','Barn shield','Barn motor',
            'Barn traction','Barn shaft','Barn tread','Barn link','Barn carrier',
            'Barn clamp','Pod keeper','Carrier strut','PlanetaryX output')))
guarded=np.array([protected(i) for i in range(len(items))])
groups_by_side={s:groups(s) for s in 'LR'}

def pairs(lo,hi,side,gap):
    # Conservative broad phase. None of the meshes are shrunken for testing.
    truck,other=groups_by_side[side]
    area_min=lo[truck].min(0)-gap
    area_max=hi[truck].max(0)+gap
    other=other[np.all((lo[other]<=area_max)&(hi[other]>=area_min),axis=1)]
    if not len(other):return ()
    x,y,z=lo[truck].T
    X,Y,Z=hi[truck].T
    a,b,c=lo[other].T
    A,B,C=hi[other].T
    ia,ib=np.nonzero((x[:,None]<=A+gap)&(X[:,None]>=a-gap)&
                     (y[:,None]<=B+gap)&(Y[:,None]>=b-gap)&
                     (z[:,None]<=C+gap)&(Z[:,None]>=c-gap))
    return zip(truck[ia],other[ib])

def sweep(count=181):
    assert count>=181
    assert {'Lift','Pitch','TruckL','TruckR','Base'}.issubset(set(links)), 'Full assembly required'
    print('Unshrunk FCL mesh clearance in mm. All three axes sampled independently.')
    print('Only the eight upper knee shaft-to-bearing fits are excluded.')
    print('Drive subset includes transmission, tread, ratchet, guards, motor and support struts.')
    print('Moving parts',[(side,len(own)) for side,(own,other) in groups_by_side.items()])
    hits={}
    excluded=set()
    # Pose-invariant pairs are evaluated only at zero. Moving links always
    # use their full transforms, including the two spring compression axes.
    for axis,description in [(2,'climb'),(0,'pickup'),(1,'pitch')]:
        # All positive minima are found within the broad-phase radius or
        # reported explicitly as lower bounds instead of invented distances.
        best={(side,k):(12.,None) for side in 'LR' for k in ('truck','drive')}
        for t in np.linspace(0,1,count):
            q=[0.,0.,0.]
            q[axis]=float(t)
            mats=state(q)
            rot=mats[:,:3,:3]
            mid=np.einsum('ijk,ik->ij',rot,centers)+mats[:,:3,3]
            radius=np.einsum('ijk,ik->ij',abs(rot),radii)
            lo=mid-radius
            hi=mid+radius
            @lru_cache(None)
            def body(i):
                return contact_mesh(fcl,items[i],mats[i],shape(items[i][3]))
            for side in 'LR':
                for i,j in pairs(lo,hi,side,best[side,'drive'][0]):
                    if t and axis!=2 and links[j]!=('Lift' if axis==0 else 'Pitch'):continue
                    if (i,j) in hits:continue
                    if knee_fit(i,j):
                        excluded.add((i,j))
                        continue
                    threshold=best[side,'drive' if guarded[i] else 'truck'][0]
                    if np.any((lo[i]>hi[j]+threshold)|(lo[j]>hi[i]+threshold)):continue
                    a,b=body(i),body(j)
                    if fcl.collide(a,b,fcl.CollisionRequest(),fcl.CollisionResult()):
                        hits[i,j]=(description,t)
                        print('CONTACT',side,label(i),'vs',label(j),description,round(t,6),flush=True)
                        continue
                    d=fcl.distance(a,b,fcl.DistanceRequest(),fcl.DistanceResult())
                    if not np.isfinite(d) or d<=0:
                        raise ValueError(('Nonpositive FCL distance',label(i),label(j),q,d))
                    for k in ('truck','drive') if guarded[i] else ('truck',):
                        if d<best[side,k][0]:best[side,k]=d,(i,j,t)
            body.cache_clear()
        print(description,count,'positions, normalized travel 0 to 1')
        for (side,k),(d,event) in best.items():
            if event is None:
                print(side,k,'minimum >=',d,'mm')
                continue
            i,j,t=event
            print(side,k,'min positive %.4f mm at %.6f'%(d,t),label(i),'vs',label(j),flush=True)
    print(len(excluded),'upper knee journal pairs excluded.',len(hits),'external pairs with contact.')
    assert len(excluded)==8, 'Check the four upper knee journals on each side.'
    if hits:raise AssertionError('External Barn contacts require review')
if __name__=='__main__':
    sweep()
