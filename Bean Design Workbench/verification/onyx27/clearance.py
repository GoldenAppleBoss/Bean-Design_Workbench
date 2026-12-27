"""Check stowed Onyx intake against every elevator descendant (inch units).
python verification/onyx27/clearance.py <workbench> [path/to/exported/meshes.json]
Sweeps every descendant from its home pose along the entire positive stage
axis. Bounds rotating intake parts at all spins. Other hinges stay home.
"""
import json, gzip, sys, math
from pathlib import Path
import numpy as np

def rot(angles):
    m = np.eye(3)
    for i, a in enumerate(angles):
        b,c=(i+1)%3,(i+2)%3
        m[[b,c]]=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]]) @ m[[b,c]]
    return m

def ancestors(k):
    while k:
        yield k
        k=links[k]['parent']

def geom(k):
    if k in pending:
        m=pending[k]
        return np.array(m['vertices']), np.array(m['triangles'])
    _,_,_,mesh,_,pos,r,*_=items[k]
    v,f=data['mesh'][mesh]
    return np.array(v).reshape(-1,3)*.001 @ rot(r).T+pos, np.array(f).reshape(-1,3)

def bbox(k,link):
    v,_=geom(k)
    # All intake drives are parallel to y. A spun mesh fits a cylinder.
    if link in {'Roll0','Roll1','Bridge1','Bridge2','Relay'}:
        center=np.array(links[link]['center'])
        radius=np.linalg.norm((v-center)[:,[0,2]],axis=1).max()
        p=basis @ center
        return [p[0]-radius,v[:,1].min(),p[2]-radius],[p[0]+radius,v[:,1].max(),p[2]+radius]
    q=v @ basis.T
    return q.min(0),q.max(0)

def check_fit():
    # Two pre-existing joint openings. These solid bodies do not include filler.
    flange, _ = geom('V21-RETURN')
    mount, _ = geom('V21-MOUNT')
    web, _ = geom('V21-BRIDGE1')
    y_gap = flange[:,1].min() - mount[:,1].max()
    x_gap = web[:,0].min() - flange[:,0].max()
    print(f'Return fit to mount {y_gap:.6f} in, to web {x_gap:.6f} in')
    assert abs(y_gap - .0005) < 1e-5 and abs(x_gap - .07344894711) < 1e-5


data=json.loads(gzip.decompress((Path(sys.argv[1])/'src/crystal/onyx-r9.bin').read_bytes()))
pending=json.loads(Path(sys.argv[2]).read_bytes()) if len(sys.argv)>2 else {}
items={r[0]:r for r in data['items']}
links=data['links']
axis=np.array(links['Carriage']['axis'])
assert all(np.allclose(axis,links[l]['axis']) for l in ['Mast1','Mast2'])
basis=np.array([axis,[0,1,0],np.cross(axis,[0,1,0])])
assert np.allclose(basis @ basis.T,np.eye(3))
tray={}; car={}
for k,(_,nm,l,*_) in items.items():
    chain=set(ancestors(l))
    if 'Mast1' in chain: car[k]=bbox(k,l)
    elif 'Tray' in chain or l in {'GearA','GearB','Bridge2'}: tray[k]=bbox(k,l)
print('%d elevator parts x %d stowed intake parts, %d pairs'%(len(car),len(tray),len(car)*len(tray)))
lo,hi=np.array(list(tray.values())).transpose(1,0,2)
travel=np.array([np.inf,0.,0.])
res=[]
for k,(a,b) in car.items():
    sep=np.linalg.norm(np.maximum(0,np.maximum(a-hi,lo-b-travel)),axis=1)
    j=np.argmin(sep)
    res.append((float(sep[j]),k,list(tray)[j]))
res.sort()
screws=[row for row in res if any(word in items[row[1]][1].lower() for word in ('screw','nut','bolt','washer','rivet'))]
for gap,k,j in res[:9]+screws[:3]: print('%.6f  %-15s / %-15s %s'%(gap,k,j,items[k][1]))
assert len(car) == 642 and len(tray) == 144
assert res[0][0] > .123
check_fit()
