"""Measure SDS captive screws and #10-32 minor-diameter motor taps.

The threaded envelopes overlap by design. Report axial engagement, shoulder
separation, radial registration and bottom margin instead of treating a
screw's major diameter as a rigid press fit into an untapped hole.
"""
from math import dist, pi
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.GeomAbs import GeomAbs_Cylinder, GeomAbs_Torus
from OCP.TopAbs import TopAbs_FACE
from OCP.TopoDS import TopoDS
from physical import axis_box, bodies, challenge, nearest, props, size, vertical


def z_features(shape, diam):
    out = set()
    for f in bodies(shape, TopAbs_FACE):
        surf = BRepAdaptor_Surface(TopoDS.Face_s(f))
        if surf.GetType()!=GeomAbs_Cylinder:
            continue
        c = surf.Cylinder()
        loc = c.Axis().Location()
        if abs(c.Axis().Direction().Z())<.999999 or abs(c.Radius()*2-diam)>.001:
            continue
        a,b = sorted(surf.Value(surf.FirstUParameter(),v).Z() for v in (
            surf.FirstVParameter(), surf.LastVParameter()))
        out.add(tuple(round(q,6) for q in (loc.X(),loc.Y(),a,b)))
    # Two longitudinal half-cylinder faces can be 1 nm apart at the
    # rounded STEP seam. Count a land once if its full XY and Z interval
    # coincide to within 10 nm, while retaining the shorter engagement.
    lands = []
    for feature in sorted(out):
        match = next((j for j,q in enumerate(lands) if dist(q,feature)<1e-5),None)
        if match is None:
            lands.append(feature)
        else:
            u,v,a,b = lands[match]
            lands[match] = (u,v,max(a,feature[2]),min(b,feature[3]))
    return lands


def clock_trials(can, studs, point):
    """Check for a shared interior witness at every screw-compatible clock.
    Rotate the probe backwards around the STEP pilot. This is the same
    solid classification as rotating the casing forwards. The three
    captive screw axes stay fixed. No CAD is shaved or shifted off-axis.
    """
    from math import atan2, cos, sin, degrees, radians
    from OCP.BRepClass3d import BRepClass3d_SolidClassifier
    from OCP.TopAbs import TopAbs_IN
    from OCP.gp import gp_Pnt
    cx, cy, *_ = z_features(can,19.05)[0]
    holes = [(x-cx,y-cy) for x,y,*_ in z_features(can,4.0386)]
    screws = [(x-cx,y-cy) for x,y,*_ in studs if
              min(dist((x-cx,y-cy),p) for p in holes)<.001]
    if len(screws)!=3:
        raise ValueError('Expected three registered screw axes')
    theta = atan2(screws[0][1],screws[0][0])
    angles = {round(degrees(theta-atan2(y,x)),4)%360 for x,y in holes}
    probe = BRepClass3d_SolidClassifier(can)
    valid, blocked = [], []
    for angle in sorted(angles):
        c,s = cos(radians(angle)),sin(radians(angle))
        def inverse(x,y):
            return (c*x+s*y,-s*x+c*y)
        if any(min(dist(inverse(*q),p) for p in holes)>.001 for q in screws):
            continue
        valid.append(round(angle,4))
        dx,dy = inverse(point[0]-cx,point[1]-cy)
        probe.Perform(gp_Pnt(dx+cx,dy+cy,point[2]),.0001)
        if probe.State()==TopAbs_IN:
            blocked.append(round(angle,4))
    return {'registered_deltas_deg':valid, 'witness_inside_deltas_deg':blocked}


def inspect(corner, records, housing, row, check, test=False):
    # Housing-supplied screw shanks are six vertical lands on this interface.
    studs = [(x,y,a,b) for x,y,a,b in z_features(housing,4.826) if a<116<b and b-a>10]
    check(len(studs)==6, corner+' captive shank count')
    tip = z_features(housing,19.05)
    row['motor_mounts'] = {}
    seen = set()
    cases = []
    for motor, diameter, expected in [('X60',57.6,195725.62),('X44',42.4,112107.31)]:
        label = corner+' '+motor
        # Identify the thin disc by OD, thickness, pilot and punch volume.
        nominal = pi/4*(diameter**2-19.4**2-3*5.20**2)*.127
        shims = [o for o,v in records if abs(v-nominal)<.02]
        cans = [o for o,v in records if abs(v-expected)<10]
        if len(shims)!=1 or len(cans)!=1:
            raise ValueError((label,'body selection',len(shims),len(cans)))
        shim, can = shims[0], cans[0]
        valid = BRepCheck_Analyzer(can).IsValid()
        check(valid,label+' imported casing topology')
        cases.append(can)
        blank = axis_box(shim)
        punch = vertical(shim)
        check(dist(size(blank),[diameter,diameter,.127])<.002,label+' shim')
        check(len([1 for _,_,d in punch if abs(d-5.2)<.001])==3,label+' shim hole count')
        center = z_features(can,19.05)
        if len(center)!=1:
            raise ValueError((label,'motor register',center))
        cx,cy,face,end = center[0]
        tx,ty,seat,back = min(tip,key=lambda s:dist(s[:2],(cx,cy)))
        bore_gap = nearest(punch,(cx,cy),19.40)[0]
        check(max(dist((tx,ty),(cx,cy)),bore_gap)<.001,label+' bore position')
        check(abs(seat-blank[5])<.001 and abs(face-blank[2])<.001,label+' face contacts')
        check(end-seat>4 and back-end>1,label+' pilot seating')
        taps = z_features(can,4.0386)
        matches = []
        for x,y,lo,hi in studs:
            dx,dy,low,high = min(taps,key=lambda s:dist(s[:2],(x,y)))
            error=dist((dx,dy),(x,y))
            if error > .001:
                continue
            dr = nearest(punch,(x,y),5.2)[0]
            grip = min(high,hi)-max(low,lo)
            margin = lo-low
            check(grip>5 and margin>.4 and dr<.001,label+' engagement')
            matches.append(dict(axis=[x,y],tap_error=error,punch_error=dr,engagement=grip,
                                full_pitch_equivalents=grip*32/25.4,bottom_margin=margin))
            seen.add((x,y))
        check(len(matches)==3,label+' registered shanks')
        out = row['motor_mounts'][motor] = dict(imported_casing_valid=valid, gauge=blank[5]-blank[2],pilot_z_overlap=end-seat,
              register_clearance_to_back=back-end,minor_diameter=4.0386,major_diameter=4.826,threads=matches)
        if test:
            # Shift the stamped pattern by 1 mm. The 0.187 mm radial
            # outside clearance cannot absorb this offset at any screw.
            q = vertical(challenge(shim,[1,0,0]))
            misses = [nearest(q,p['axis'],5.2)[0]-(5.2-4.826)/2 for p in matches]
            check(len(misses)==3 and min(misses)>.80,label+' shim substitution')
            out['1mm_shim_shift_interference'] = misses
    check(len(seen)==6,corner+' screw assignment')
    # Separate from the six intentional male/female thread envelopes.
    # Keep any residual visible as a hardware fit hold, even for a very
    # small nominal common volume. There is no tolerance allowance here.
    from OCP.BRepAlgoAPI import BRepAlgoAPI_Common
    op = BRepAlgoAPI_Common(*cases)
    if not op.IsDone():
        raise RuntimeError('Failed casing intersection: '+corner)
    common = props(op.Shape())
    volume = common.Mass()
    row['motor_case_fit'] = {
        'common_volume_mm3': volume,
        'centroid_mm': list(common.CentreOfMass().Coord()) if volume>1e-8 else None,
        'requires_bench_clearance_check': True,
        'nominal_intersection': bool(volume>1e-8),
        'scope': 'X60 can vs X44 can only. Separate from captive screws and motor shims. '
                 'Confirm running and assembly clearance on hardware before release.'}
    # Measure the actual mating faces of the common body. The fillet's
    # equator, not just its adjoining tapered wall, sets the peak radius.
    if volume>1e-8:
        torus, wall = [], []
        for f in bodies(op.Shape(), TopAbs_FACE):
            surf = BRepAdaptor_Surface(TopoDS.Face_s(f))
            if surf.GetType()==GeomAbs_Torus:
                t = surf.Torus()
                torus.append(t)
            if surf.GetType()==GeomAbs_Cylinder:
                wall.append(surf.Cylinder())
        if len(torus)==1 and len(wall)==1:
            t, c = torus[0], wall[0]
            z = t.Axis().Location().Z()
            box = axis_box(op.Shape())
            axes = [t.Axis(), c.Axis()]
            if box[2]<z<box[5] and min(abs(a.Direction().Z()) for a in axes)>.999999:
                spacing = dist(*[a.Location().Coord()[:2] for a in axes])
                rho = t.MajorRadius()+t.MinorRadius()
                row['motor_case_fit']['radial_at_fillet_equator_mm'] = {
                    'X60_fillet_outer_radius': rho, 'X44_radius': c.Radius(),
                    'axis_spacing': spacing, 'signed_gap': spacing-rho-c.Radius()}
                # One common point inside both bodies disproves clearance.
                # Absence of a shared point alone cannot prove clearance.
                if spacing<rho+c.Radius():
                    witness = []
                    frac = (rho+spacing-c.Radius())/(2*spacing)
                    for i in range(2):
                        u,v = [a.Location().Coord()[i] for a in axes]
                        witness.append(u+(v-u)*frac)
                    witness.append(z)
                    trials = {kind:clock_trials(can,studs,witness)
                              for kind,can in zip(('X60','X44'),cases)}
                    from math import prod
                    row['motor_case_fit']['clocking'] = {
                        'witness_xyz':witness, 'by_motor':trials,
                        'registered_pairs':prod(len(r['registered_deltas_deg']) for r in trials.values()),
                        'pairs_with_shared_interior_point':prod(
                            len(r['witness_inside_deltas_deg']) for r in trials.values())}
    print(corner, 'casing common volume mm3', volume, flush=True)
