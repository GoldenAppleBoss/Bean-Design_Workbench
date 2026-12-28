"""Independent pivot joint fit and bearing-land checks, in inches.
python check_lap.py arms out/onyx-r9.bin

The STEP solids define pad thickness, bolt heads, screw reach and arm bores.
The installed viewer gives the placement and profile of the Citrus stack.
A geometric seat is not evidence of torque, preload, thread or laminate strength.
"""
import gzip
import hashlib
import json
import math
from pathlib import Path
import sys

import cadquery as cq
import numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union


MM = 25.4
ARMS, MODEL = map(Path, sys.argv[1:3])
data = json.loads(gzip.decompress(MODEL.read_bytes()))
rows = {r[0]:r for r in data['items']}
assert len(rows) == len(data['items'])


def installed(key):
    row = rows[key]
    assert row[2] == 'Tray'
    v = np.asarray(data['mesh'][row[3]][0]).reshape(-1,3)*.001
    for i, a in enumerate(row[6]):
        j,k = (i+1)%3,(i+2)%3
        c,s = math.cos(a),math.sin(a)
        v[:,[j,k]] = v[:,[j,k]] @ [[c,s],[-s,c]]
    return v + row[5]


def native(key):
    shape = cq.importers.importStep(str(ARMS/(key+'.step'))).val()
    assert shape.isValid() and len(shape.Solids()) == 1
    b = shape.BoundingBox()
    v = installed(key)
    # Quantized vertex coordinates in the viewer have a 0.001 in step.
    assert np.max(np.abs(np.r_[v.min(0),v.max(0)] -
                         np.array([b.xmin,b.ymin,b.zmin,b.xmax,b.ymax,b.zmax])/MM)) < .0012, key
    if key.startswith('DR-LINK'):
        tri = v[np.asarray(data['mesh'][rows[key][3]][1]).reshape(-1,3)]
        a,b,c = np.moveaxis(tri-v.mean(0),1,0)
        viewer = abs(np.sum(a*np.cross(b,c))/6)
        exact = shape.Volume()/MM**3
        assert abs(viewer/exact-1)<.005, (key,viewer,exact)
    return shape


def y_extent(shape, sign):
    b = shape.BoundingBox()
    return sorted([sign*b.ymin/MM,sign*b.ymax/MM])


def rim(v, x, z, radius, y):
    # Require sampled circumference on the expected plane. Also reject a
    # closed hole or a false center that happens to share the same bounds.
    p = v[:,[0,2]] - [x,z]
    r = np.linalg.norm(p, axis=1)
    near = (np.abs(r-radius)<.001)&(np.abs(np.abs(v[:,1])-y)<.001)
    assert near.sum() >= 15, (x,z,radius,y,near.sum())
    theta = np.sort(np.arctan2(p[near,1],p[near,0]))
    assert np.diff(np.r_[theta,theta[0]+2*math.pi]).max() < .20
    return float(r[near].min())


def verify_seat(block, name, x, z, seat, head):
    # The head must bear on a complete annulus at its actual location.
    t = np.asarray(data['mesh'][rows[name][3]][1]).reshape(-1,3)
    tri = block[t]
    coplanar = (np.abs(np.abs(tri[:,:,1])-seat)<.001).all(axis=1)
    p = tri[coplanar][:,:,[0,2]] - [x,z]
    # Trim .0015 from the nominal bore rim to exclude quantization.
    bearing = Point(0,0).buffer(head,96).difference(Point(0,0).buffer(.102,96))
    seat_surface = unary_union([Polygon(q) for q in p])
    missing = bearing.difference(seat_surface).area
    assert missing < 1e-6, (name,x,z,missing)
    return bearing.area


def side(code, sign, bracket, cheek, guard):
    arm = native('DR-LINK'+code+'-0')
    inside,outside = y_extent(arm,sign)
    assert abs(outside-inside-.375) < 1e-6
    outer = max((f for f in arm.Faces() if f.geomType()=='PLANE' and sign*f.normalAt().y>.999),
                key=lambda f:sign*f.Center().y)
    assert abs(sign*outer.Center().y/MM-outside) < 1e-6
    wires = outer.Wires()
    holes = [w for w in wires if len(w.Edges())==1 and w.Edges()[0].geomType()=='CIRCLE']
    assert len(holes)==5
    block = installed(bracket)
    web = installed(cheek)
    cover = installed(guard)
    assert rows[bracket][7] == '6061-T6'
    for left, right in ((block,web),(web,cover)):
        assert abs(max(sign*left[:,1])-min(sign*right[:,1])) < .001
    assert abs(max(sign*cover[:,1])-inside) < .001
    result = []
    for i,w in enumerate(sorted(holes,key=lambda q:q.Center().z)):
        circle = w.Edges()[0]
        x,_,z = np.asarray(circle.arcCenter().toTuple())/MM
        bore = circle.radius()/MM
        key = 'P30-SHCS-'+code+str(i)
        screw = native(key)
        head = .21875 if i<2 else .15625
        shaft = .125 if i<2 else .094
        assert abs(bore-(.1285 if i<2 else .094)) < 1e-6
        # All pockets open on the outer face. The nearest perimeter or
        # pocket edge gives the remaining full-depth ligament at this bore.
        ligament = min(w.distance(t) for t in wires if not t.isSame(w))/MM
        assert ligament > .20
        assert arm.distance(screw) < .00001*MM
        overlap = sum(b.Volume() for b in arm.intersect(screw).Solids())/MM**3
        assert overlap < 1e-8
        near,far = y_extent(screw,sign)
        head_planes = [sign*e.arcCenter().y/MM for e in screw.Edges()
                       if e.geomType()=='CIRCLE' and abs(e.radius()/MM-head)<1e-6]
        assert head_planes
        seat = min(head_planes) if i<2 else max(head_planes)
        expected = .1285 if i<2 else .0955
        radial = min(rim(web,x,z,expected,12.875),
                     rim(cover,x,z,expected,inside))-shaft
        assert radial > .0005
        line = dict(id=key,centerXZ=[x,z],fullDepthLigamentIn=ligament,
                    sampledRadialGapIn=radial)
        if i<2:
            assert abs(seat-outside)<1e-6 and abs(seat-near-1.125)<1e-6
            assert bore+ligament>head
            line['nominalHeadSeatIn2'] = math.pi*(head**2-bore**2)
        else:
            assert abs(seat-12.0-.375*(i-2))<1e-6
            assert .32 < far-inside < .33 and outside-far>.045
            assert rim(block,x,z,.1005,seat)>shaft
            assert rim(block,x,z,.1005,12.875)>shaft
            # The upper spotface opens at the sloped edge. Check the
            # actual bearing annulus separately from the .600 relief.
            line['verifiedSeatIn2'] = verify_seat(block,bracket,x,z,seat,head)
            line.update(threadOverlapIn=far-inside,tipRecessIn=outside-far,
                        nominalHeadSeatIn2=math.pi*(head**2-.1005**2))
        result.append(line)
    return result


print(json.dumps(dict(sha256=hashlib.sha256(MODEL.read_bytes()).hexdigest(),
    left=side('L',1,'DR-E248B10-0','DR-E248B21-0','DR-E248B14-0'),
    right=side('R',-1,'DR-E248B19-0','DR-E248B4-0','DR-E248B32-0')),indent=2))
