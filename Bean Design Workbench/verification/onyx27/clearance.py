"""Conservative full-stroke clearance of the Onyx carriage with the intake stowed.

Run python verification/onyx27/clearance.py . to check the full inspector mesh.
The input can also be a path to a packed onyx-r9.bin. All distances are inches.
Rigid, nominal geometry only. Wheels spin around their Y axes and the other
hinges remain at their home orientation. This does not model impact flex.
"""
import gzip
import json
import math
import sys
from pathlib import Path

import numpy as np


def read_cad(path):
    # Keep the large arrays in packed form until a participating part needs them.
    with gzip.open(path, 'rb') as src:
        raw = src.read()
    assert raw.startswith(b'{"mesh":[')
    items = raw.index(b',"items":')
    end = raw.index(b',"followers":', items)
    data = json.loads(b'{' + raw[items+1:end] + b'}')
    return data, raw[9:items-1].split(b']],')


def rotation(angles):
    m = np.eye(3)
    for i, angle in enumerate(angles):
        b, c = (i+1)%3, (i+2)%3
        a, s = math.cos(angle), math.sin(angle)
        m[[b,c]] = np.array([[a,-s],[s,a]]) @ m[[b,c]]
    return m


def section(v, faces, axis, at):
    """Surface crossing coordinates along an axis through the given point."""
    t = v[faces]
    j, k = (axis+1)%3, (axis+2)%3
    p, u, w = t[:,0,:], t[:,1,:]-t[:,0,:], t[:,2,:]-t[:,0,:]
    a, b = at[j]-p[:,j], at[k]-p[:,k]
    det = u[:,j]*w[:,k] - u[:,k]*w[:,j]
    ok = np.abs(det) > 1.e-12
    i = np.divide(a*w[:,k]-b*w[:,j], det, out=np.zeros_like(a), where=ok)
    h = np.divide(b*u[:,j]-a*u[:,k], det, out=np.zeros_like(b), where=ok)
    inside = ok & (i>=-1.e-8) & (h>=-1.e-8) & (i+h<=1+1.e-8)
    marks = (p[:,axis] + i*u[:,axis] + h*w[:,axis])[inside]
    return np.unique(np.round(marks,7))


def evaluate(path):
    data, mesh = read_cad(path)
    items = {r[0]:r for r in data['items']}
    links = data['links']
    axis = np.array(links['Carriage']['axis'])
    assert all(np.allclose(axis,links[l]['axis']) for l in ('Mast1','Mast2'))
    basis = np.array([axis,[0,1,0],np.cross(axis,[0,1,0])])
    assert np.allclose(basis @ basis.T,np.eye(3))

    def geometry(k, with_faces=False):
        _,_,_,m,_,pos,r,*_ = items[k]
        packed = mesh[m]
        split = packed.index(b'],[')
        xyz = np.fromstring(packed[2:split],sep=',').reshape(-1,3)
        v = xyz*.001 @ rotation(r).T + pos
        if with_faces:
            faces = np.fromstring(packed[split+3:].rstrip(b']'),dtype=np.int32,sep=',')
            return v, faces.reshape(-1,3)
        return v

    def ancestors(k):
        while k:
            yield k
            k = links[k]['parent']

    def bounds(k,link):
        v = geometry(k)
        # Enclose each rolling shape at every spin phase in a Y-axis cylinder.
        if link in {'Roll0','Roll1','Bridge1','Bridge2','Relay'}:
            center = np.array(links[link]['center'])
            radius = np.linalg.norm((v-center)[:,[0,2]],axis=1).max()
            p = basis @ center
            return [p[0]-radius,v[:,1].min(),p[2]-radius],[p[0]+radius,v[:,1].max(),p[2]+radius]
        q = v @ basis.T
        low, high = q.min(0), q.max(0)
        # Include the complete lateral movement between released and engaged.
        # A projected interval remains conservative at every intermediate point.
        for ancestor in ancestors(link):
            if not ancestor.startswith('Hold'):
                continue
            joint = links[ancestor]
            assert joint['type'] == 'slide'
            offset = basis @ np.array(joint['axis']) * joint['stroke']
            low += np.minimum(offset, 0)
            high += np.maximum(offset, 0)
        return low, high

    tray, car, fixed = {}, {}, {}
    for branch, parent in [('Frame','Frame'), ('Mast1','Mast1'),
                           ('Mast2','Mast2'), ('Arm','Carriage')]:
        for side, sign in [('P', -1), ('N', 1)]:
            joint = links['Hold'+branch+side]
            assert joint['parent']==parent and joint['type']=='slide'
            assert np.allclose(joint['axis'],[0,sign,0])
            assert np.isclose(joint['stroke'],.125)
    for k,(_,name,link,*_) in items.items():
        chain = set(ancestors(link))
        if 'Mast1' in chain:
            car[k] = bounds(k,link)
        elif k.startswith(('DR-', 'P30-', 'P31-', 'P32-', 'P33-', 'PIV-')) or 'Tray' in chain or link in {'GearA','GearB','Bridge2'}:
            tray[k] = bounds(k,link)
        elif k.startswith('HOLD-'):
            fixed[k] = bounds(k,link)
    print(f'{len(car)} elevator parts x {len(tray)} stowed intake parts, {len(car)*len(tray)} pairs')
    lo, hi = np.array(list(tray.values())).transpose(1,0,2)
    # Use an unbounded uphill ray, including the entire stroke and a further
    # half-inch horizontal overrun below the home position on return.
    travel = np.array([np.inf,0.,0.])
    rollback = np.array([.5/axis[0],0.,0.])
    names = list(tray)
    nearest = {}
    for k,(a,b) in car.items():
        sep = np.linalg.norm(np.maximum(0,np.maximum(a-hi-rollback,lo-b-travel)),axis=1)
        j = np.argmin(sep)
        nearest[k] = (float(sep[j]),k,names[j])
    print('Hold hardware to stowed intake, released through full engagement')
    holds = [row for k,row in nearest.items() if k.startswith('HOLD-')]
    for k,(a,b) in fixed.items():
        sep = np.linalg.norm(np.maximum(0,np.maximum(a-hi,lo-b)),axis=1)
        j = np.argmin(sep)
        holds.append((float(sep[j]),k,names[j]))
    for gap,k,j in sorted(holds)[:4]:
        print(f'{gap:.6f}  {k:16} / {j:18} {items[k][1]}')
    assert min(holds)[0]>.123
    res = sorted(nearest.values())
    print('Nearest nominal lower bounds')
    for gap,k,j in res[:10]:
        print(f'{gap:.6f}  {k:16} / {j:18} {items[k][1]}')
    # The journal towers and their feet are fixed to the chassis. Check them
    # separately as well as including them in the full intake inventory.
    print('Fixed stow supports')
    for k in ('DR-MOUNTL-0','DR-MOUNTR-0','DR-FOOTL-0','DR-FOOTR-0'):
        index = names.index(k)
        gap, part = min((np.linalg.norm(np.maximum(0,np.maximum(
            a-hi[index]-rollback,lo[index]-b-travel))), key) for key,(a,b) in car.items())
        print(f'{gap:.6f}  {part:16} / {k}')
    print('Reducer tie screws')
    fasteners = sorted(row for k,row in nearest.items() if k.startswith('IMP-R-'))
    for gap,k,j in fasteners:
        print(f'{gap:.6f}  {k:16} / {j:18} {items[k][1]}')
    assert {'S0686','S0921','S0757','S0992'} <= car.keys()
    assert not any(k.startswith(('BOX-S','BOND-S')) for k in items)
    assert not any(k in links for k in ['Spring0684','Spring0755','Spring0919','Spring0990'])
    assert len(car) == 695 and len(tray) == 217, 'Unexpected sweep inventory'
    assert len(items) == len(data['items']) == 3597
    assert {'T0165','S1200'} <= nearest.keys()
    assert not {'T0172','V21-STUB','S1203'} & items.keys()
    assert len([k for k in car if k.startswith('IMP-G-Pad-')]) == 4
    assert res[0][0] > .123, res[0]
    assert {'S1061','S0826','S1080'} <= nearest.keys()
    assert not {'V21-RETURN','V21-MOUNT','V21-BRIDGE1','V21-BRIDGE-1'} & items.keys()
    assert {k for _,k,_ in fasteners} == {f'IMP-R-{n}' for n in range(1,5)}
    # Include the screw caps, not just a shank or axis.
    for _, k, _ in fasteners:
        span = np.ptp(geometry(k), axis=0)
        assert np.allclose(span, [.312,1.815,.312], atol=.001, rtol=0), (k,span)
    # Check all four Citrus centerlines in their original zero-deploy pose.
    positions = {
        'DR-SKIN-0': (-8.093774673,25.433184994),
        'DR-UPPER-0': (-8.268493826,18.148585753),
        'DR-MID-0': (-11.266083287,20.881342788),
        'DR-KICK-0': (-11.580870405,24.509713371)
    }
    for k, center in positions.items():
        link = links[items[k][2]]
        assert link['parent']=='Tray' and k in tray
        assert np.allclose(np.array(link['center'])[[0,2]], center, atol=1e-7, rtol=0)
    # Measure the two machined webs, the integral reaction path and bulkhead
    # directly in the shipping triangles. Each interval is a ray inside stock.
    v, f = geometry('S1061', True)
    wall = section(v, f, 0, (0,6.4265,15.69))
    bridge = section(v, f, 1, (-9.6,0,15.5))
    bulk = section(v, f, 1, (-9,0,15.65))[:2]
    assert wall.shape==(2,) and abs(np.ptp(wall)-.25) < 1.e-5
    assert bridge.shape==(2,) and np.allclose(bridge,[5.53,7.8225],atol=1e-5,rtol=0)
    assert bulk.shape==(2,) and abs(np.ptp(bulk)-.125)<1.e-5
    print(f'S1061 return {np.ptp(wall):.6f} in, bulkhead {np.ptp(bulk):.6f} in')
    print(f'S1061 section at X=-9.6, Z=15.5 has continuous Y {bridge[0]:.6f} to {bridge[1]:.6f} in')
    for key, sign in [('S1061',1), ('S0826',-1)]:
        v, f = geometry(key, True)
        seat = section(v, f, 0, (0,sign*7.31,15.689991))
        # Mesh chords undershoot nominal bore diameter. Exact fit uses STEP.
        edges = sorted(seat, key=lambda x: abs(x+8.29244895))[:2]
        assert len(edges)==2 and abs(np.ptp(edges)-1.841)<.002
        print(f'{key} bearing pocket across mesh chords {np.ptp(edges):.6f} in')
    # Measure the integral carrier shaft in the cheek and the broach in the
    # pivot boss. Widths use the intersections nearest the nominal shaft axis.
    center = links['Arm']['center']
    x, z = center[0], center[2]
    sizes = []
    for key, y, axis_i in [('S1061',5.60,0), ('T0165',5.60,0),
                            ('S1200',6.40,2), ('T0165',6.40,2)]:
        v, f = geometry(key, True)
        marks = section(v, f, axis_i, (x,y,z))
        nearest_edges = sorted(marks, key=lambda u: abs(u-center[axis_i]))[:2]
        assert len(nearest_edges)==2, (key, marks)
        sizes.append(float(np.ptp(nearest_edges)))
    bore, journal, socket, spindle = sizes
    print(f'Housing bore {bore:.6f}, journal {journal:.6f}, '
          f'hex socket {socket:.6f}, spindle {spindle:.6f} in')
    assert np.allclose(sizes, [.563,.523,.4385,.4375], atol=.001, rtol=0), sizes
    assert bore>journal and socket>spindle
    print('Four stowed Citrus centerlines and four reducer screw extents verified.')
    return res


if __name__ == '__main__':
    root = Path(sys.argv[1]) if len(sys.argv)>1 else Path.cwd()
    model = root/'src/crystal/onyx-r9.bin' if root.is_dir() else root
    evaluate(model)
