"""Bound the revised upper against the stationary host throughout the fold.
Does not include the turret or independent changing poses of the Barn lift.
"""
from pathlib import Path
import numpy as np
import gzip,json,struct
from itertools import product
P=Path(__file__).resolve().parent
with gzip.open(P/'host.bin','rb') as stream:
    _,n,_=struct.unpack('<4sII',stream.read(12))
    j=json.loads(stream.read(n))
data={k['id']:k for k in json.loads((P/'active.json').read_bytes())}
rev=json.loads((P/'verified.json').read_bytes())['rollerHead']['parts']
index={k[0]:k for k in j['items']}
fixed=[k for k,v in index.items() if v[3]!='input']
updated=set(rev)
rev={k for k in rev if index[k][3]=='input'}
insert=[k for k in index if index[k][3]=='input'and k not in rev]
plates=list(updated-rev)
J=np.r_[j['motion']['J'][0],0,j['motion']['J'][1]]
step=.25
theta=np.deg2rad(np.arange(0,101.5001,step))
co,si=np.cos(theta),np.sin(theta)
def mat(c,s):return [[c,0,-s],[0,1,0],[s,0,c]]
T=np.array([mat(c,s)for c,s in zip(co,si)])
flo,fhi=[np.array([data[k][w]for k in fixed]) for w in ['lo','hi']]
def clear(k):
    d=data[k]
    if k in ('rigid-13','rigid-1'):
        C=[541,297.3919339975867];A=[582,228.69695601520434];B=[482.5,319.3919339975867];E=[424,341.3919339975867];H=[601,274];G=[640,261]
        segments=[(np.array([[x,0,z],[u,0,v]])-J,16) for (x,z),(u,v) in [(E,B),(B,C),(C,H),(H,G),(A,C),(A,H)]]
    elif index[k][4].startswith("in.") and k in updated:
        x,z,_=j['motion']['inputAxes'][index[k][4][3:]]
        r=max(np.abs(np.array([d['lo'][0]-x,d['lo'][2]-z,d['hi'][0]-x,d['hi'][2]-z])))
        segments=[(np.array([[x,0,z]])-J,r+.2)]
    else:
        segments=[(np.array(list(product(*zip(d['lo'],d['hi']))))-J,0)]
    for pts,r in segments:
        rot=pts@T.transpose((0,2,1))+J
        # All intermediate positions are bounded by maximum radial speed times
        # the half-interval in radians. Add 0.1 mm against tessellation error.
        pad=r+np.linalg.norm(pts[:,[0,2]],axis=1).max()*np.deg2rad(step/2)+.1
        low=rot.min(axis=1)[:,[0,2]]
        high=rot.max(axis=1)[:,[0,2]]
        ids=np.where((fhi[:,1]>=d['lo'][1]-.1)&(flo[:,1]<=d['hi'][1]+.1))[0]
        margin=np.maximum(low[:,None]-fhi[ids][:,[0,2]],flo[ids][:,[0,2]]-high[:,None]).clip(0)
        bound=np.linalg.norm(margin,axis=2).min(axis=0)-pad
        for i in np.where(bound<=0)[0]:
            yield (k,fixed[ids[i]],round(float(bound[i]),4))
bad=[row for k in rev for row in clear(k)]
coarse=[row for k in insert for row in clear(k) if row[1] in plates]
# AABB in a rotated pose combines X and Z corners from different points.
# Compare radial intervals on all unresolved pairs. Every possible position
# remains at the same pivot radius throughout the fold.
def radial_bounds(k):
    lo,hi=[np.array(data[k][w])[[0,2]]-J[[0,2]] for w in ('lo','hi')]
    return np.linalg.norm(np.clip(0,lo,hi)),np.linalg.norm(np.maximum(np.abs(lo),np.abs(hi)))
extra=[];radial=[]
for moving,plate,over in coarse:
    lo,hi=radial_bounds(moving);a,b=radial_bounds(plate)
    gap=max(lo-b,a-hi)
    radial.append([moving,plate,round(float(gap),6)])
    if gap<=.1:extra.append((moving,plate,round(gap,5)))
out=dict(plateCandidates=extra,radialGaps_mm=radial,retainedMoving=len(insert),revised=len(rev),restingHost=len(fixed),degrees=[-101.5,0],intervals=len(theta)-1,possibleOverlaps=bad)
print(out)
(P/'sweep.json').write_text(json.dumps(out,indent=2)+'\n')
assert not bad and not extra
