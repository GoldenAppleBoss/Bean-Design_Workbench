"""Measure the installed straight spur meshes directly from STEP face profiles."""
from math import dist, sqrt, radians, degrees, cos, sin, tan, atan2, pi
from shapely.affinity import rotate
from occurrences import challenge
from routes import section, xz, width

MESHES = [
    ('fold-pinion', 'fold-wheel', 20, 60),
    ('fold-counter', 'fold-sector', 20, 40),
    ('K-reverse0', 'K-reverse1', 40, 40),
]


def profile(shape):
    outline = section(shape)
    origin = xz(shape)
    radius = [dist(origin, p) for p in list(outline.exterior.coords)[:-1]]
    rmax = max(radius)
    # Each tooth of these polygonal involutes has two equal-radius addendum
    # ends. Count separated tips, independently of tessellation of the flanks.
    tips = [rmax-r < .002 for r in radius]
    n = sum(b and not a for a, b in zip(tips[-1:]+tips[:-1], tips))
    assert n >= 6, (n, rmax)
    return outline, origin, n, rmax, min(radius)


def measure(first, second, poses):
    u, a, t, ra, fa = profile(first)
    v, b, s, rb, fb = profile(second)
    start, end = width(first)
    lo, hi = width(second)
    common = min(end, hi)-max(start, lo)
    d = dist(a, b)
    module_a, module_b = 2*ra/(t+2), 2*rb/(s+2)
    pitch = (module_a*t+module_b*s)/2
    # For axially constant straight teeth these are transverse profiles
    # from the actual STEP. The swept common volume is planar area times
    # overlap. Sample one full tooth period with conjugate shaft rotation.
    gap, collisions, volume = float('inf'), 0, 0
    for j in range(poses):
        q = j*360/(poses*t)
        one = rotate(u, q, origin=a)
        two = rotate(v, -q*t/s, origin=b)
        g = one.distance(two)
        gap = min(gap, g)
        if g < .00001 and common > 0:
            overlap = one.intersection(two).area * common
            if overlap > .001:
                collisions += 1
            volume = max(volume, overlap)
    return dict(axes=[a, b], teeth=[t, s], tip_radii=[ra, rb], root_radii=[fa, fb],
                module=[module_a, module_b], axial_overlap=common, axial_ends=[start, end, lo, hi],
                center_distance=d, pitch_error=d-pitch, depth=ra+rb-d,
                root_clearance=d-max(ra+fb, rb+fa), sampled_profile_gap=gap,
                poses=poses, clashes=collisions, peak_overlap_mm3=volume)


def inspect(shapes, report, check):
    report['meshes'] = {}
    for one, two, t, s in MESHES:
        a, b = shapes[one], shapes[two]
        row = measure(a, b, 120)
        report['meshes'][one+'/'+two] = row
        print(one, two, row['teeth'], 'gap', round(row['sampled_profile_gap'], 5),
              'peak common', round(row['peak_overlap_mm3'], 6), flush=True)
        check(row['teeth'] == [t, s], one+' count')
        check(max(abs(q-1.27) for q in row['module']) < .001, one+' pitch')
        check(row['axial_overlap'] > 3, one+' working face')
        check(abs(row['pitch_error']) < .001 and row['root_clearance'] > 0, one+' pitch alignment')
        check(row['clashes'] == 0 and 0 < row['sampled_profile_gap'] < .2, one+' profile engagement')
        # A +20 mm axial shift should separate each mesh. A 1 mm shift
        # towards the opposite axis should cause interference in at least
        # one sample. Use both control and perturbed native STEP reimports.
        p, q = row['axes']
        dx, dz = ((z-y)/dist(p, q) for y, z in zip(p, q))
        faults = {}
        for label, shift in [('control', (0, 0, 0)), ('separate', (0, 20, 0)),
                             ('tighten', (dx, 0, dz))]:
            moved = challenge(a, shift)
            trial = measure(moved, b, 12)
            faults[label] = dict(shift_mm=shift, pitch_error=trial['pitch_error'],
                axial_overlap=trial['axial_overlap'], collisions=trial['clashes'],
                peak_overlap_mm3=trial['peak_overlap_mm3'])
        check(abs(faults['control']['pitch_error']) < .001 and
              faults['control']['collisions'] == 0, one+' spur control')
        check(faults['separate']['axial_overlap'] < 0, one+' separation challenge')
        check(faults['tighten']['collisions'] > 0, one+' mesh interference challenge')
        report['faults'][one] = faults
