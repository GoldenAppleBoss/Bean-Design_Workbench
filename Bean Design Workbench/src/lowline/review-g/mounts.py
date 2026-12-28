"""Check the torque and reaction paths through the installed left gearbox."""
from math import atan2, degrees, dist, hypot
from OCP.TopAbs import TopAbs_VERTEX, TopAbs_SOLID
from OCP.TopoDS import TopoDS
from OCP.BRep import BRep_Tool
from OCP.GeomAbs import GeomAbs_Plane
from occurrences import distance, props
from routes import faces, subshapes, cylinders, width, xz

JOURNALS = {
    'A':  ('fold-input', 'i188'),
    'Bi': ('fold-jack', 'fold-back'),
    'Bo': ('fold-jack', 'i188'),
    'Ci': ('pivot-adapter-L', 'i199'),
    'Co': ('pivot-adapter-L', 'i188'),
}
HEXES = {'fold-input': ['fold-pinion', 'fold-race-A'],
         'fold-jack': ['fold-wheel', 'fold-counter', 'fold-race-Bi', 'fold-race-Bo'],
         'pivot-adapter-L': ['fold-sector', 'fold-race-Ci', 'fold-race-Co', 'Hinge-L-drive', 'i095']}
STACK = ['fold', 'fold-PX-in', 'fold-PX-first', 'fold-PX-second', 'fold-PX-output']
MOUNTS = {'fold-input', 'fold-jack', 'pivot-adapter-L', 'fold-back', 'fold-forward',
          'fold-return', 'i188', 'i199', 'Hinge-L-return', 's183', 'Hinge-L-drive',
          'Hinge-L-root', 'Hinge-L-dog-1', 'Hinge-L-dog1', 'K-seat', 'K-inner',
          'K-support', 'pivot-guide-L', 'pivot-guide-R', *STACK}
MOUNTS |= {'fold-'+piece+'-'+k for k in JOURNALS for piece in ('race', 'seat')}
MOUNTS |= {'fold-tie'+str(i) for i in range(3)}
MOUNTS |= {'Hinge-L-cross'+str(i)+'-screw' for i in range(3)}


def overlap(a, b):
    start, end = width(a)
    lo, hi = width(b)
    return min(end, hi)-max(start, lo)


def extents(shape):
    points = [BRep_Tool.Pnt_s(TopoDS.Vertex_s(v)).Y()
              for v in subshapes(shape, TopAbs_VERTEX)]
    return [min(points), max(points)]


def nearest_hole(shape, axis, diameter):
    return min(dist(p, axis) for p, r, _, __ in cylinders(shape) if abs(2*r-diameter) < .001)


def flats(shape, origin):
    out = []
    for face, surface in faces(shape):
        if surface.GetType() != GeomAbs_Plane:
            continue
        normal = surface.Plane().Axis().Direction()
        if abs(normal.Y()) > 1e-8:
            continue
        p = surface.Plane().Location()
        d = (p.X()-origin[0])*normal.X() + (p.Z()-origin[1])*normal.Z()
        if 6.33 < abs(d) < 6.40:
            vertex = next(subshapes(face, TopAbs_VERTEX))
            point = BRep_Tool.Pnt_s(TopoDS.Vertex_s(vertex))
            # Distant tooth flank planes can have the same offset from
            # the center. Only include planes actually bounding the socket.
            if hypot(point.X()-origin[0], point.Z()-origin[1]) < 8:
                out.append((abs(d), degrees(atan2(normal.Z(), normal.X())) % 60))
    return out


def inspect(shapes, report, check):
    report['fits'] = {}
    for key, ids in HEXES.items():
        shaft = shapes[key]
        origin = xz(shaft)
        profile = flats(shaft, origin)
        check(len(profile) == 6, key+' shaft flats')
        for k in ids:
            hub = shapes[k]
            face = width(hub)
            seat = overlap(shaft, hub)
            points = flats(hub, origin)
            angular_error = max(abs((v-profile[0][1]+30) % 60-30) for _, v in points)
            radial = min(d for d, _ in points)-max(d for d, _ in profile)
            report['fits'][key+'/'+k] = dict(axial_overlap=seat, radial_clearance=radial,
                                             phase_error_deg=angular_error)
            check(len(points) == 6 and angular_error < .001 and .02 < radial < .04 and
                  seat >= face[1]-face[0]-.001, k+' keyed fit')
    report['journals'] = {}
    for k, (shaft, plate) in JOURNALS.items():
        p = xz(shapes[shaft])
        bearing = shapes['fold-seat-'+k]
        race = shapes['fold-race-'+k]
        error = max(dist(p, xz(q)) for q in [race, bearing])
        error = max(error, nearest_hole(shapes[plate], p, 22.225))
        bore = min(r for _, r, *rest in cylinders(bearing))
        journal = max(r for _, r, *rest in cylinders(race))
        axial = overlap(bearing, shapes[plate])
        report['journals'][k] = dict(max_axis_error=error, axial_seat=axial,
                                     diametral_clearance=2*(bore-journal))
        check(error < .001 and axial > 3 and .01 < bore-journal < .03, k+' journal clearance')

    report['mounts'] = {}
    def bolt(name, pairs):
        item = shapes[name]
        checks = {}
        for k, d in pairs:
            plate = shapes[k]
            checks[k] = dict(axis_error=nearest_hole(plate, xz(item), d*25.4),
                             engagement=overlap(item, plate))
            check(checks[k]['axis_error'] < .001 and checks[k]['engagement'] > 1.3,
                  name+' to '+k)
        report['mounts'][name] = checks
    for side in ['-1','1']:
        bolt('Hinge-L-dog'+side, [('Hinge-L-drive', .125), ('Hinge-L-root', .125)])
    for i in range(3):
        bolt('Hinge-L-cross'+str(i)+'-screw', [('Hinge-L-root', .159), ('cheekL', .202)])
        bolt('fold-tie'+str(i), [('fold-back', .158), ('i188', .158),
             ('fold-return' if i == 0 else 'fold-forward', .158)])
    for k, plate in [('K-inner', 'K-support'), ('K-seat', 'cheekL')]:
        seat = overlap(shapes[k], shapes[plate])
        err = max(dist(xz(shapes[k]), xz(shapes['K-stub'])),
                  nearest_hole(shapes[plate], xz(shapes[k]), 22.225))
        report['mounts'][k] = dict(error=err, penetration=seat)
        check(err < .001 and seat > 4.6, k+' jackshaft support')
    for a, b in [('s183', 'Hinge-L-return'), ('Hinge-L-return', 'i188'),
                 ('i188', 'fold-forward'), ('fold-back', 'fold-forward')]:
        gap = distance(shapes[a], shapes[b])
        report['mounts'][a+'/'+b] = dict(gap=gap)
        check(gap < .001, a+'/'+b+' reaction path')

    report['cartridges'] = dict(
        sku='WCP-1474', rated_factor_per_stage=4,
        reference_sha256='878c22ae957287852d47d9b334530b97afbb91b9bb608202eeff82d6eed2fa8e',
        reference_volume_mm3=48228.04604,
        basis='Local WCP supplier STEP. Each cartridge is one consolidated solid. '
              '4:1 is the catalog assumption. External spur teeth are measured.')
    out = report['cartridges']
    ends = {k: extents(shapes[k]) for k in STACK}
    out['axial_extents'] = ends
    p = xz(shapes['fold-input'])
    # Register the largest coaxial arc of each actual housing. Vertex
    # envelopes can be asymmetric on a clipped circular rim.
    axes = {k: max(cylinders(shapes[k]), key=lambda x:x[1])[0] for k in STACK}
    out['axis_errors'] = {k:dist(point,p) for k,point in axes.items()}
    check(max(out['axis_errors'].values()) < .001, 'motor to cartridge coaxiality')
    for k in ['fold-PX-first', 'fold-PX-second']:
        shape = shapes[k]
        vol = props(shape).Mass()
        axis = axes[k]
        out[k] = dict(axis=axis, volume_mm3=vol, length=ends[k][1]-ends[k][0])
        check(abs(vol-out['reference_volume_mm3'])<1 and dist(axis,p)<.001 and
              abs(out[k]['length']-23.65)<.001 and len(list(subshapes(shape,TopAbs_SOLID)))==1,
              k+' supplier geometry')
    for a, b in zip(STACK[1:-1], STACK[2:]):
        engagement = ends[a][1]-ends[b][0]
        check(abs(engagement-4.6)<.001, a+'/'+b+' spline region overlap')
    out['motor_overlap'] = ends[STACK[0]][1]-ends[STACK[1]][0]
    out['gearbox_face_gap'] = width(shapes['fold-back'])[0]-ends[STACK[-1]][1]
    out['hex_insertion'] = ends[STACK[-1]][1]-width(shapes['fold-input'])[0]
    socket = shapes[STACK[-1]]
    socket_flats = flats(socket, p)
    input_flats = flats(shapes['fold-input'],p)
    aligned = max(abs((a-input_flats[0][1]+30)%60-30) for _,a in socket_flats)
    gap = min(d for d,_ in socket_flats) - max(d for d,_ in input_flats)
    check(len(socket_flats)==6 and .02 < gap < .04 and aligned < .001, 'PlanetaryX female hex clock')
    socket_planes = []
    for face, surface in faces(socket):
        if surface.GetType() != GeomAbs_Plane:
            continue
        normal = surface.Plane().Axis().Direction()
        u = surface.Plane().Location()
        offset = abs((u.X()-p[0])*normal.X()+(u.Z()-p[1])*normal.Z())
        if abs(normal.Y()) < 1e-8 and abs(offset-socket_flats[0][0]) < .001:
            socket_planes.append(extents(face))
    root = max(lo for lo,hi in socket_planes)
    lip = min(hi for lo,hi in socket_planes)
    tip = width(shapes['fold-input'])[0]
    out['socket'] = dict(root_gap=tip-root, flats_engaged=lip-tip, face_clearance=gap, phase_error=aligned)
    check(tip > root and lip-tip > 12, 'PlanetaryX socket axial engagement')
    check(out['motor_overlap'] > 30 and abs(out['gearbox_face_gap']) < .001 and
          11.5 < out['hex_insertion'] < 12.8, 'PlanetaryX housing placement')
    ratio = 4*4
    for k in ['fold-pinion/fold-wheel', 'fold-counter/fold-sector']:
        first, last = report['meshes'][k]['teeth']
        ratio *= last/first
    report['ratio'] = ratio
    check(ratio == 96, 'reduction')
