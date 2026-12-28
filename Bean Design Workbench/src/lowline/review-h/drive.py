"""Review the four installed SDS sets using their STEP solids, not the viewer.
The azimuth screen bounds the entire external wheel/fork rotation by a
measured cylinder and measures nearest distances to each installed rail.
"""
from math import dist, hypot
import motors
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakeEdge
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.BRep import BRep_Tool
from OCP.TopLoc import TopLoc_Location
from OCP.gp import gp_Pnt
from OCP.TopAbs import TopAbs_FACE
from OCP.TopoDS import TopoDS
from physical import U, bodies, props, axis_box, center, size, vertical, nearest, distance, challenge

RAILS = {'left':'f034', 'right':'f000', 'front':'f035', 'rear':'f001'}
CORNERS = {k+'mod': (sx,sy) for k,sx,sy in [('LF',1,1),('RF',1,-1),('LR',-1,1),('RR',-1,-1)]}
NAMES = set(CORNERS) | set(RAILS.values())


def sweep(shape, center_xy):
    # Use all faces, including interior rim and side fillets. The maximum
    # radial norm on any triangle is attained at one of its vertices.
    BRepMesh_IncrementalMesh(shape, .02, False, .13, False)
    peak = 0
    for s in bodies(shape, TopAbs_FACE):
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(TopoDS.Face_s(s), loc)
        if not tri:
            raise ValueError('Incomplete azimuth mesh')
        tr = loc.Transformation()
        for j in range(1, tri.NbNodes()+1):
            p = tri.Node(j).Transformed(tr)
            peak = max(peak, hypot(p.X()-center_xy[0], p.Y()-center_xy[1]))
    return peak


def line(xy):
    return BRepBuilderAPI_MakeEdge(gp_Pnt(*xy, -10), gp_Pnt(*xy, 190)).Edge()


def one_volume(records, expected):
    selected = [o for o,v in records if abs(v-expected) < 2]
    if len(selected)!=1:
        raise ValueError(('SDS volume signature', expected, [round(v, 2) for _,v in records]))
    return selected[0]


def inspect(shapes, parts, report, check):
    boxes = {i:axis_box(shapes[i]) for i in RAILS.values()}
    rail_holes = {i:vertical(shapes[i]) for i in boxes}
    report['modules'] = {}
    module_bolts = {}
    for key, (sx,sy) in CORNERS.items():
        row = report['modules'][key] = {}
        side = RAILS['left' if sy>0 else 'right']
        end = RAILS['front' if sx>0 else 'rear']
        # Measured source volume signatures distinguish the tread, fork,
        # lower strap, spacer, five identical screws and A/B housings.
        raw = [(s,props(s).Mass()) for s in bodies(shapes[key])]
        wheel = one_volume(raw,410862.534)
        strap = one_volume(raw,26479.955)
        spacer = one_volume(raw,2603.056)
        arm = one_volume(raw,131340.34)
        case = one_volume(raw,692407.84)
        motors.inspect(key,raw,case,row,check,test=key=='LFmod')
        screws = [s for s,v in raw if abs(v-1352.688)<.1]
        check(len(screws)==5, key+' SDS screw count')
        row['supplier_hand'] = 'A' if props(case).Mass()>692407.84 else 'B'
        check(parts[key]['vendor']=='mk5n'+row['supplier_hand'], key+' supplier hand')
        bounds = axis_box(wheel)
        xy = center(bounds)[:2]
        row['axle_xyz'] = center(bounds)
        row['tread_size'] = size(bounds)
        row['contact_height'] = bounds[2]
        check(dist(center(bounds), [sx*10.25*U,sy*10.25*U,2*U]) < .01, key+' axle')
        check(dist(parts[key]['center'], [*xy,bounds[2]]) < .01, key+' support datum')
        check(abs(bounds[2])<.005, key+' floor contact')
        check(dist(sorted(size(bounds)), [60.325,101.6,101.6])<.01, key+' wheel diameter')
        seat = axis_box(strap)
        strap_holes, spacer_holes = vertical(strap),vertical(spacer)
        for i in [side,end]:
            check(abs(boxes[i][2]-seat[5])<.002, key+' lower seat Z '+i)
            check(abs(boxes[i][5]-axis_box(spacer)[5])<.002, key+' upper seat Z '+i)
        row['mounts'] = []
        for x,y,d in [j for shaft in screws for j in vertical(shaft) if abs(j[2]-4.826)<.002]:
            q = (x,y)
            strap_error, drill, _ = nearest(strap_holes, q, 4.9784)
            candidates = [(dist(q,(a,b)),dia,i) for i in [side,end] for a,b,dia in rail_holes[i] if 4.85<dia<5.4]
            candidates.extend((dist(q,(a,b)),dia,'corner spacer') for a,b,dia in spacer_holes if abs(dia-5)<.001)
            error, diameter, source = min(candidates)
            radial = min((diameter-d)/2-error, (drill-d)/2-strap_error)
            check(error<.01 and strap_error<.01 and radial>0, key+' '+source+' mount interference')
            row['mounts'].append(dict(xy=q, station=source, diameter=d, drill=diameter,
                 axis_error=error, strap_error=strap_error, radial_gap=radial))
            module_bolts.setdefault(source,[]).append((q,d))
        check(sorted(a['station'] for a in row['mounts'])==sorted([side,side,end,end,'corner spacer']),
              key+' four rail screws and spacer')
        wheel_r = sweep(wheel,xy)
        fork_r = sweep(arm,xy)
        axis = line(xy)
        gaps = {i:distance(axis,shapes[i]) for i in [side,end]}
        # Full-height cylinder is conservative at the tire shoulders. Allow
        # five meshing deflections beyond the observed outermost sample.
        ext = max(wheel_r,fork_r)+.10
        row['azimuth'] = {'wheel_radius':wheel_r, 'fork_radius':fork_r,
                          'radial_allowance':.10, 'rail_distance':gaps, 'gap':min(gaps.values())-ext}
        check(row['azimuth']['gap']>0,key+' rail steering clearance')
        print('STEER',key,row['supplier_hand'],row['azimuth']['gap'],flush=True)
    for i in RAILS.values():
        check(len(module_bolts.get(i,[]))==4,i+' bolt count')
    # Move the front end of the left rail forward 10 mm in a disposable
    # STEP. It must lose all four registrations and close the LF sweep.
    key = RAILS['left']
    control = challenge(shapes[key], [0,0,0])
    fault = challenge(shapes[key], [10,0,0])
    wheel = report['modules']['LFmod']
    axis = line(wheel['axle_xyz'][:2])
    radial = wheel['azimuth']['wheel_radius']
    a = distance(axis, control)-radial
    b = distance(axis, fault)-radial
    shifted = [j for j in vertical(fault) if 4.85<j[2]<5.4]
    blocked = sum(min(dist(xy,(x,y))-(drill-d)/2 for x,y,drill in shifted)>0
                  for xy,d in module_bolts[key])
    check(a>0 and b<0 and blocked==4,'translated rail STEP sensitivity')
    report['rail_trial'] = dict(dx=10, control_gap=a, changed_gap=b, blocked=blocked)
