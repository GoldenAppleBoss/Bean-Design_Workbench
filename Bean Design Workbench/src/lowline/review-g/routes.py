"""Independent measurements on the installed STEP. Units mm, degrees.
The subset keeps the original placement. No sweep labels or register distances
are used to reconstruct pulley tooth counts, belt planes or pitch lengths.
"""
from collections import defaultdict
from functools import lru_cache
from math import atan2, degrees, dist, hypot, pi, radians, tau
from OCP.BRep import BRep_Tool
from OCP.BRepAdaptor import BRepAdaptor_Surface, BRepAdaptor_Curve
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepTools import BRepTools, BRepTools_WireExplorer
from OCP.GeomAbs import GeomAbs_Cylinder, GeomAbs_Plane, GeomAbs_Line
from OCP.TopAbs import TopAbs_FACE, TopAbs_SOLID, TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS
from shapely.geometry import Polygon
from occurrences import axis_box, distance, props, challenge

# Belt occurrence, pulleys, pitch (drawing spec), expected ratio and teeth.
DRIVES = {
    'i115': ('i113', 'i114', 5, 18, 18),
    'i133': ('i131', 'i132', 5, 18, 18),
    'i151': ('i149', 'i150', 5, 18, 18),
    'B-belt-1': ('B-P0', 'B-P1', 5, 18, 18),
    'K-belt-1': ('K-P0', 'K-P1', 5, 18, 18),
    'i097': ('i095', 'i096', 2, 32, 25),
}
ROUTES = {s for k, (a, b, *_) in DRIVES.items() for s in (k, a, b)}
SHAFTS = {'i114': 'nose', 'i131': 'nose', 'i132': 'bend', 'i149': 'bend',
          'i150': 'crest', 'B-P0': 'crest', 'B-P1': 'bridge',
          'K-P0': 'K-stub', 'K-P1': 'kick', 'i096': 'tie'}


def subshapes(shape, kind):
    explorer = TopExp_Explorer(shape, kind)
    while explorer.More():
        yield explorer.Current()
        explorer.Next()


def faces(shape):
    for current in subshapes(shape, TopAbs_FACE):
        item = TopoDS.Face_s(current)
        yield item, BRepAdaptor_Surface(item)


@lru_cache(maxsize=100)
def xz(shape):
    l, _, t, r, _, b = axis_box(shape)
    return ((l+r)/2, (t+b)/2)


@lru_cache(maxsize=140)
def width(shape):
    _, a, _, _, b, _ = axis_box(shape)
    return a, b


@lru_cache(maxsize=60)
def section(shape):
    # Project the largest flat face orthogonal to the shaft. This returns the
    # OUTLINE including edge notches. Through holes are a separate hazard.
    choices = []
    for face, surface in faces(shape):
        if surface.GetType() != GeomAbs_Plane:
            continue
        if abs(surface.Plane().Axis().Direction().Y()) < .999999:
            continue
        wire = BRepTools.OuterWire_s(face)
        it = BRepTools_WireExplorer(wire)
        loop = []
        while it.More():
            edge = it.Current()
            a = BRepAdaptor_Curve(edge)
            lower, upper = a.FirstParameter(), a.LastParameter()
            if edge.Orientation() == TopAbs_REVERSED:
                lower, upper = upper, lower
            count = 1 if a.GetType() == GeomAbs_Line else 256
            for j in range(count):
                p = a.Value(lower+(upper-lower)*j/count)
                loop.append((p.X(), p.Z()))
            it.Next()
        if len(loop) >= 3:
            choices.append(Polygon(loop))
    outer = max(choices, key=lambda q: q.area)
    assert outer.is_valid
    return outer


def cylinders(shape):
    for face, surface in faces(shape):
        if surface.GetType() == GeomAbs_Cylinder:
            cylinder = surface.Cylinder()
            if abs(cylinder.Axis().Direction().Y()) < .999999:
                continue
            x, _, z = cylinder.Location().Coord()
            yield (x, z), cylinder.Radius(), surface.LastUParameter()-surface.FirstUParameter(), face


@lru_cache(maxsize=24)
def pulley(shape):
    # The greatest rotational symmetry of one repeated off-axis blend
    # family equals the tooth count. Two blends per tooth are common.
    u, v = xz(shape)
    groups = defaultdict(dict)
    for (x, z), r, arc, f in cylinders(shape):
        radius = hypot(x-u, z-v)
        if radius < 2 or r > 4.5:
            continue
        w = width(f)
        if w[1]-w[0] < 6:
            continue
        key = round(radius, 3), round(r, 3)
        groups[key][(round(x, 4), round(z, 4))] = w
    repeats = []
    for group in groups.values():
        angles = [atan2(z-v, x-u) for x, z in group]
        n = len(angles)
        for k in range(n, 5, -1):
            if n%k:
                continue
            rotation = tau/k
            error = max(min(abs((a+rotation-b+pi) % tau-pi) for b in angles)
                        for a in angles)
            if error < 3e-5:
                repeats.append((k, max(a for a, _ in group.values()),
                                min(b for _, b in group.values())))
                break
    assert repeats, 'no regular tooth pattern'
    assert len({k for k, _, _ in repeats}) == 1, repeats
    return repeats[0]


def route(shape, left, right, pitch_mm, cheeks):
    a, b = xz(left), xz(right)
    y0, y1 = width(shape)
    face = [pulley(left), pulley(right)]
    tooth = [q[0] for q in face]
    spans = [min(y0-low, high-y1) for _, low, high in face]
    wrap = []
    misses = []
    supporting_radii = []
    for axis in [a, b]:
        arcs = sorted(cylinders(shape), key=lambda v: dist(v[0], axis))[:2]
        misses.append(max(dist(p, axis) for p, *_ in arcs))
        supporting_radii.append(min(t[1] for t in arcs))
        wrap.append(min(d for _, _, d, _ in arcs))
    d = dist(a, b)
    r, s = (n*pitch_mm/tau for n in tooth)
    pitch_length = 2*(d*d-(r-s)**2)**.5+r*wrap[0]+s*wrap[1]
    low, high = cheeks
    return dict(teeth=tooth, center_distance=d, pitch_length=pitch_length,
                pitch_residual=pitch_length-pitch_mm*round(pitch_length/pitch_mm),
                axial_band=[y0, y1], edge_margins=spans, wrap_deg=list(map(degrees, wrap)),
                wrap_axis_errors=misses, inside_radii=supporting_radii,
                pulley_inset=min(min(width(o)[0]-low, high-width(o)[1]) for o in (left, right)),
                belt_inset=min(y0-low, high-y1))


def inspect(shapes, report, check, perturb=True):
    report['routing'] = {}
    cheeks = width(shapes['cheekR'])[1], width(shapes['cheekL'])[0]
    report['inner_faces'] = cheeks
    report['motion_basis'] = ('Rotation about Y preserves every measured axial inset. '
                              'Outline coverage excludes windows and is separate from impact testing.')
    plates = {'cheek'+s: section(shapes['cheek'+s]) for s in 'LR'}
    for k, (a, b, pitch, t, u) in DRIVES.items():
        belt, left, right = [shapes[i] for i in (k, a, b)]
        assert len(list(subshapes(belt, TopAbs_SOLID))) == 1
        assert BRepCheck_Analyzer(belt).IsValid()
        r = route(belt, left, right, pitch, cheeks)
        report['routing'][k] = r
        check(r['teeth'] == [t, u], k+' tooth count')
        check(max(r['wrap_axis_errors']) < .001, k+' concentricity')
        check(abs(sum(r['wrap_deg'])-360) < .001 and min(r['wrap_deg']) > 170, k+' wrap')
        check(min(r['edge_margins']) > .01, k+' tooth support')
        check(abs(r['pitch_residual']) < .5, k+' pitch fit')
        check(min(r['belt_inset'], r['pulley_inset']) > .001, k+' external route')
        shield = 'cheekL' if sum(r['axial_band']) > 0 else 'cheekR'
        if k == 'i097' and 'Shield-apron-cover' in shapes:
            shield = 'Shield-apron-cover'
            plates[shield] = section(shapes[shield])
        if k == 'K-belt-1' and 'Shield-kick-strip' in shapes:
            combined = shield+' + Shield-kick-strip'
            plates[combined] = plates[shield].union(section(shapes['Shield-kick-strip']))
            shield = combined
        footprint = section(belt)
        r['shield'] = shield
        r['outside_outline_mm2'] = footprint.difference(plates[shield]).area
        r['outer_edge_margin'] = footprint.distance(plates[shield].boundary)
        check(r['outside_outline_mm2'] < .01, k+' outside '+shield+' outline')
        print(k, r['teeth'], 'inset', round(r['belt_inset'],3),
              'outline spill', round(r['outside_outline_mm2'],3), flush=True)
        if perturb:
            # Before running, predict at least 2 mm axial overhang beyond
            # the available tooth face and at least 3.9 mm axis error.
            # A control re-export must preserve both within .001 mm.
            control = challenge(belt, (0, 0, 0))
            shift = (4, (1 if sum(r['axial_band'])>0 else -1)*12, 0)
            changed = challenge(belt, shift)
            trials = [route(q, left, right, pitch, cheeks) for q in (control, changed)]
            base, fault = trials
            check(abs(base['belt_inset']-r['belt_inset']) < .001 and
                  max(base['wrap_axis_errors']) < .001, k+' round trip')
            check(min(fault['wrap_axis_errors']) > 3.9 and max(fault['edge_margins']) < -2 and
                  fault['belt_inset'] < 0, k+' translated belt should miss pulley and leave channel')
            report['faults'][k] = dict(shift_mm=shift, control_inset=base['belt_inset'],
                shifted_inset=fault['belt_inset'], shifted_axis_error=fault['wrap_axis_errors'],
                shifted_support=fault['edge_margins'])
    report['shaft_fit'] = {}
    for pulley_id, axle_id in SHAFTS.items():
        shaft = shapes[axle_id]
        drive = shapes[pulley_id]
        a, b = width(shaft)
        c, d = width(drive)
        offset = dist(xz(shaft), xz(drive))
        contact = min(b, d)-max(a, c)
        report['shaft_fit'][pulley_id] = dict(shaft=axle_id, error=offset, overlap=contact, face=d-c)
        check(offset < .001 and contact >= (d-c)*.8, pulley_id+' shaft engagement')
