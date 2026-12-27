"""Check the complete assembly clearances for both slotted pivot take-ups.
python check.py path/to/onyx-r9.bin path/to/manifest.json
"""
import gzip

import json
from pathlib import Path
import sys
from functools import lru_cache

import fcl
import numpy as np
from scipy.spatial.transform import Rotation
import cadquery as cq
from takeup import axis,MM,LOOPS

path,man=map(Path,sys.argv[1:3])
d=json.loads(gzip.decompress(path.read_bytes()))
rows={x['id']:x for x in json.loads(man.read_bytes())}
old={r[0]:r for r in d['items'] if r[0] not in rows}
@lru_cache(None)
def mesh(m):
    if type(m)==int:
        a,b=d['mesh'][m]
        return np.asarray(a).reshape(-1,3)/1000,np.asarray(b).reshape(-1,3)
    body,=cq.importers.importStep(str(man.parent/m)).solids().vals()
    vs,fs=body.tessellate(.018,.060)
    return np.array([v.toTuple() for v in vs])/MM,np.array(fs)
shapes={}
verts={}
bounds={}
def build(k,m,at,angles):
    a,b=mesh(m)
    world=a@Rotation.from_euler('xyz',angles).as_matrix().T+at
    verts[k]=world
    shapes[k]=(world,b)
    bounds[k]=np.array([world.min(0),world.max(0)])
for k,r in old.items():
    build(k,r[3],r[5],r[6])
for k,r in rows.items():
    build(k,r['file'],r['pos'],r['rot'])
@lru_cache(None)
def model(k):
    v,t=shapes[k]
    b=fcl.BVHModel()
    b.beginModel(len(t),len(v));b.addSubModel(v,t);b.endModel()
    return b
def offset(k,t):
    if k in rows and ('-LOW-' in k or '-HIGH-' in k):
        n=axis(k.split('-')[3].lower())[1]
        return -np.array([n[0],0,n[1]])*t
    return np.zeros(3)
def gap(i,j,t):
    a,b=[fcl.CollisionObject(model(k),fcl.Transform(offset(k,t))) for k in (i,j)]
    return fcl.distance(a,b,fcl.DistanceRequest(),fcl.DistanceResult())
def distance(i,j,t):
    aa,ab=bounds[i]+offset(i,t)
    ba,bb=bounds[j]+offset(j,t)
    return np.linalg.norm(np.maximum(np.maximum(aa-bb,ba-ab),0))
def welded(i,j):
    if i.startswith('S'):
        return j.startswith('V29-TAKE') and j.endswith('BASE')
    return j.endswith('BASE') and i.endswith(('NUT','PIN')) or 'BASE' in i and j.endswith(('NUT','PIN')) or i.rsplit('-',1)[0]==j.rsplit('-',1)[0] and not (i.endswith('ROLL') or j.endswith('ROLL'))
def rapid(k):
    a,b=[bounds[k]+offset(k,t) for t in [-.040,.432]]
    return np.array((np.minimum(a[0],b[0]),np.maximum(a[1],b[1])))
keys=list(bounds)
mins,maxs=np.asarray([rapid(k) for k in keys]).transpose(1,0,2)
checks=[]
for i in rows:
    a,b=rapid(i)
    m=np.max(np.maximum(a-maxs,mins-b),axis=1)<.085
    for idx in np.where(m)[0]:
        j=keys[idx]
        if i==j or (j in rows and i>=j):continue
        if j in rows:
            if welded(i,j):continue
        elif i.startswith('S') and j in ['S1534','S1726','H0057','H0058','H0059','H0060']:
            continue
        elif i.endswith('BASE') and j in ['S1534','S1726']:
            continue
        # Deflected chain follows its own roller. Check its neutral clearance
        # separately and sweep the adjacent chain in the stationary envelope.
        own=bool(j in old and 'Tsubaki' in old[j][7] and
                 (('-LOW-' in i and abs(old[j][5][1])==12.05) or
                  ('-HIGH-' in i and abs(abs(old[j][5][1])-12.52)<.0001)))
        trials=[0] if own or ('BASE' in i and j not in rows) or i.startswith('S') else [0,-.040,.432,*np.arange(0,.432,.012)]
        e=min((gap(i,j,t),round(t,4)) for t in trials)
        checks.append((round(e[0],6),i,j,e[1]))
for e in sorted(checks)[:28]:print(*e)
assert all(c[0]>0 for c in checks),[v for v in checks if v[0]<=0]
print('roller to correct spans')
for i in rows:
    if not i.endswith('ROLL'):continue
    hit=min(c for c in checks if i==c[1] and c[2] in old and 'Tsubaki' in old[c[2]][7])
    assert .0119<hit[0]<.0142,hit
    print(i,hit)
print('min to other chain')
for side in ['LOW','HIGH']:
    print(side,min([c for c in checks if side in c[1] and c[2] in old and 'Tsubaki' in old[c[2]][7] and abs(abs(old[c[2]][5][1])-LOOPS[side.lower()][2])>.1],default='outside .085 AABB'))
print('checks',len(checks))
assert len(rows)==30 and len(checks)>=100
