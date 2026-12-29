"""R2 stow-clearance corrections. Native STEP axes and 1-based order."""
from math import cos,sin,pi,tan,radians
import build123d as b

def one(shape):
    ss=shape.solids()
    assert len(ss)==1 and ss[0].is_valid
    return ss[0]

def build(solids):
    original,plate,spline=(solids[i-1] for i in (13,205,209))
    bb=original.bounding_box()
    assert abs(bb.max.X+283.3221)<.001
    y,z=(bb.min.Y+bb.max.Y)/2,(bb.min.Z+bb.max.Z)/2
    # Retain the delivered shank, thread, engagement and #65 tubular spacer.
    # R2 custom 100-degree countersunk head in the 1.5875 mm #205 cheek.
    face=-285.8875
    def plane(x):return b.Plane(origin=(x,y,z),x_dir=(0,1,0),z_dir=(1,0,0))
    slope=tan(radians(50))
    cut=face-1.30
    tool=b.Solid.make_cone(2.4892,2.4892+slope*2,2,plane(cut))
    cheek=one(plate-tool)
    start=cut-(2.4892-2.413)/slope
    end=face-.04
    blank=b.Solid.make_cone(2.413,2.413+(end-start)*slope,end-start,plane(start))
    shoulder=b.Solid.make_cylinder(2.413,start-(face-3),plane(face-3))
    screw=(original-b.Solid.make_box(10,20,20,b.Plane(origin=(face-2.5,y-10,z-10))))+shoulder+blank
    # 2.5 mm across flats socket; thread representation matches donor.
    r=2.5/3**.5
    poly=b.Wire.make_polygon([(end+.1,y+r*cos(i*pi/3),z+r*sin(i*pi/3)) for i in range(6)])
    screw=one(screw-b.Solid.extrude(b.Face(poly),(-1.75,0,0)))
    # #209 right spline. No mating part on the deleted inboard end.
    # Preserve drive profile, bearing journal and the untouched outboard tapped end.
    clip=b.Solid.make_box(50,30,30,b.Plane(origin=(-296,-493,187)))
    shaft=one(spline-clip)
    assert abs(shaft.bounding_box().max.X+296)<.001
    assert 0<plate.volume-cheek.volume<40
    assert abs(screw.bounding_box().max.X-end)<.001
    # The supplier screw was solid to its major OD where it enters an
    # unthreaded minor-diameter bore. Represent engagement at the same
    # root diameter on both parts. This is a display convention only.
    fastener=solids[89]
    tap=next(f for f in spline.faces() if f.geom_type==b.GeomType.CYLINDER
        and abs(f.radius-2.0193)<.0001 and f.bounding_box().min.X < -315)
    axis=tap.axis_of_rotation.position
    P=b.Plane(origin=(-315.25498,axis.Y,axis.Z),z_dir=(1,0,0))
    annulus=b.Solid.make_cylinder(6,14,P)-b.Solid.make_cylinder(2.0193,14,P)
    cap=one(fastener-annulus)
    return {13:screw,90:cap,205:cheek,209:shaft}

if __name__=='__main__':
    from pathlib import Path
    from tempfile import NamedTemporaryFile
    import gzip
    source=Path.cwd()/'Lowline-R1.step.gz'
    with NamedTemporaryFile(suffix='.step',delete_on_close=False) as f:
        f.write(gzip.decompress(source.read_bytes()))
        f.close()
        ss=b.import_step(f.name).solids()
    revised=build(ss)
    for k,s in revised.items():print(k,ss[k-1].volume,s.volume,s.bounding_box())
    for i,j in [(13,205),(13,65),(13,210),(205,65),(209,90),(209,64),(209,210)]:
        a=revised.get(i,ss[i-1]);b2=revised.get(j,ss[j-1])
        overlap=sum(x.volume for x in (a&b2).solids())
        print(i,j,'min mm',a.distance_to(b2),'overlap',overlap)
        assert overlap < .001
