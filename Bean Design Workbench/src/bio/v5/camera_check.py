"""Post-build camera support and motion checks. Run python camera_check.py."""
from state import *
from structure_check import one, bore, origin
import fcl


def entries(name):
    return [row for row in items if row[1] == name]


def hardware(name, sku, point, axis=None):
    row = one([i for i in entries(name) if np.linalg.norm(i[8][:3, 3] - point) < .001])
    assert origin[row[0]][0] == sku and row[6] == 'Pitch', row[0]
    if axis is not None:
        assert np.allclose(row[8][:3, 2], axis), row[0]
    return row


def bounds(i):
    M = i[8]
    v = mesh[i[3]][0] @ M[:3, :3].T + M[:3, 3]
    return v.min(0), v.max(0)


def camera_seats():
    bridge = one(entries('Formed aluminum camera bridge'))
    bracket = one(entries('LL4 window bracket'))
    camera = one(entries('Rear aim camera'))
    stays = entries('Camera bridge stay')
    assert len(stays) == 2 and all(i[5] == AL for i in [bridge, bracket, *stays])
    assert all(i[6] == 'Pitch' for i in [camera, bridge, bracket, *stays])
    assert origin[camera[0]][0] == 'LL4'
    # Use real cylindrical CAD faces, not just assembly origins.
    xdir, ydir, zdir = np.eye(3)
    base, top = 482., 483.5875
    assert abs(bounds(bridge)[1][2] - top) < .001
    assert abs(bounds(bracket)[0][2] - top) < .001
    for s in (-1, 1):
        stay = one([i for i in stays if s * np.mean(bounds(i), 0)[1] > 0])
        cheek = one([i for i in entries('Pitch cheek') if s * i[8][1, 3] > 0])
        lo, hi = bounds(stay)
        assert abs(hi[2] - base) < .001
        assert abs(max(s*lo[1], s*hi[1]) - 166.4125) < .001
        for z in (506.053, 546.053):
            def loc(x):
                return np.array((x, s * 36., z))
            for part in [camera, bracket]:
                bore(part, loc(-266.95), xdir, 2.5527)
            hardware('LL4 through screw', '0258', loc(-296.3154), -xdir)
            hardware('Camera lock nut', '0326', loc(-254.2501))
            for x in (-293.35, -257.025):
                hardware('Camera washer', '0197', loc(x))
        for x, z in [(-211.31894, 391.235534), (-239.285627, 397.468241)]:
            p = np.array([x, s * 170.39, z])
            hardware('10-32 SHCS', '0265', p)
            bore(cheek, p, ydir, 2.4892)
            bore(stay, p, ydir, 2.413)
        for x in (-298., -221.):
            p = np.array([x, s*160.0625, top])
            bore(bridge, p, zdir, 2.5527)
            bore(stay, p, zdir, 2.413)
            hardware('No. 10 washer', '0197', p + .4*zdir)
            hardware('Bridge stay screw', '0266', p + 31.993*zdir, -zdir)
        for x in (-260.6, -244.6):
            p = np.array([x, s*31., base])
            bore(bridge, p, zdir, 2.5527)
            bore(bracket, p, zdir, 2.413)
            hardware('No. 10 washer', '0197', p - .4*zdir)
            hardware('Camera foot screw', '0266', p - 31.993*zdir, zdir)
    projection = 44.45 - 26. - 9.525 - 2*.8 - 4.7498
    assert projection > 2 * 25.4 / 32
    print('Four camera, four foot, four bridge and four cheek stations aligned.')
    print(f'LL4 bolt projection past locknut {projection:.4f} mm, nominal.')
    # An illustrative midspan normal load. Omit both bend arcs. Use 80 mm
    # of the top web to allow for holes and cutouts. Local plate bending,
    # fastener compliance, vibration and side flex require a bench check.
    t = 1.5875
    h = 16 - 2.5*t
    A, B = 80*t, 2*h*t
    centroid = (A*t/2 + B*(16-h/2))/(A+B)
    I = A*(t*t/12 + (centroid-t/2)**2) + B*(h*h/12 + (centroid-16+h/2)**2)
    package = [r for r in items if r[2] == 8 and r[6]=='Pitch'] + [bridge]
    load = sum(mass(r) for r in package)
    L = 2*160.0625
    sag = 9.81*load*L**3/(48*68900*I)
    print(f'Bridge assembly incl. camera {load:.3f} kg. Beam estimate for entire mass')
    print(f'at midspan, 1 g normal, 68.9 GPa, I={I:.1f} mm^4, sag={sag:.4f} mm.')
    print('Excludes local flex, joint compliance and vibration. Measure on hardware.')


def motion():
    # Each moving link is swept relative to the camera bridge. All other
    # cassette members rotate with it. Their relative poses are constant.
    cams = [j for j, i in enumerate(items) if i[1]=='Formed aluminum camera bridge'
            or (i[2]==8 and i[6]=='Pitch')]
    keep = [j for j,i in enumerate(items) if j not in cams]
    @lru_cache(None)
    def model(k):
        v, f = mesh[k]
        b = fcl.BVHModel()
        b.beginModel(len(f),len(v))
        b.addSubModel(v, f)
        b.endModel()
        return b
    raw = np.array([[v.min(0),v.max(0)] for v,f in mesh])[[i[3] for i in items]]
    centers, half = raw.mean(1), (raw[:,1]-raw[:,0])*.5
    for t in np.linspace(0, 1, 61):
        # Pitch sweep with the intake folded. Separate full intake and barn
        # sweeps run on the fixed pitch cassette.
        for q in [(0,t,0), (t,0,t)]:
            mat=state(q)
            A=mat[:,:3,:3]
            p=np.einsum('ijk,ik->ij',A,centers)+mat[:,:3,3]
            r=np.einsum('ijk,ik->ij',np.abs(A),half)
            obj={}
            def f(j):
                if j not in obj:
                    i=items[j]
                    obj[j]=contact_mesh(fcl,i,mat[j],model(i[3]))
                return obj[j]
            for j in cams:
                candidates=np.flatnonzero(np.all(np.abs(p-p[j])<r+r[j]-.02,axis=1))
                for k in candidates:
                    if k not in keep:
                        continue
                    if items[k][6]=='Pitch':
                        if t or (items[k][1]=='10-32 SHCS' and items[j][1]=='Camera bridge stay'):
                            continue
                    assert not fcl.collide(f(j),f(k),fcl.CollisionRequest(),fcl.CollisionResult()),(items[j][:2],items[k][:2],q)
    print('No camera-package clash against other mechanisms in the two 61-position sweeps.')


if __name__ == '__main__':
    camera_seats()
    motion()
