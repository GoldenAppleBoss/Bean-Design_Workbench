"""Guide mount for REV-41-3336. All inputs and outputs use native STEP millimeters."""
from pathlib import Path
from math import atan2
import hashlib
import build123d as bd

here=Path(__file__).resolve().parent
source=Path.cwd()/'REV-41-3336.STEP'
SHA='b74f0e0f6ed97ed1013bfedac3a195c72a9f85751469a2e7ced31348480a9959'
TIP=270.4

def load_servo():
    assert hashlib.sha256(source.read_bytes()).hexdigest()==SHA
    s=bd.import_step(source).solids()[0]
    assert abs(s.volume-25755.75704)<.01
    # Divide the supplied single solid across its cylindrical shaft neck, leaving
    # all original spline faces attached to the rotating portion of the model.
    tool=bd.Plane(origin=(0,-3.9,0),z_dir=(0,1,0))
    shaft,case=s.split(tool,bd.Keep.BOTH)
    shaft=shaft.solids()[0];case=case.solids()[0]
    assert shaft.volume<100 and abs(s.volume-shaft.volume-case.volume)<.05
    return shaft,case

def only(s):
    solids=s.solids()
    assert len(solids)==1 and solids[0].is_valid
    return solids[0]

def build(solids):
    remove=set();add=[]
    shaft,case=load_servo()
    for sg,side,inc in [(1,'L ',0),(-1,'R ',12)]:
        remove.update(range(365+inc,374+inc))
        def put(name,s,mat='aluminum',density=2700,group='input'):
            add.append((side+'Guide '+name,group,mat,density,only(s)))
        def box(lo,hi,y0,y1,z0,z1):
            return bd.Solid.make_box(hi-lo,y1-y0,z1-z0,bd.Plane(origin=(min(sg*lo,sg*hi),y0,z0)))
        def rod(x0,x1,y,z,r):
            return bd.Solid.make_cylinder(r,x1-x0,bd.Plane(origin=(sg*x0,y,z),z_dir=(sg,0,0)))
        pose=bd.Plane(origin=(sg*TIP,-633.55,152),x_dir=(0,0,sg),z_dir=(0,-1,0)).location
        housing=pose*case
        rotor=pose*shaft
        # Use the R1 swept arm seat. Replace old screw lands with a window
        # and four tab supports machined normal to the deployed servo axis.
        carrier=solids[370+inc]
        carrier=carrier-box(303,306.7,-628,-573,146,158)
        carrier=carrier+box(306.7,309.7,-628,-573,141,163)
        carrier=carrier-box(306,315.5,-621,-579,141.2,162.8)
        for i,y in enumerate((-575.30259329813,-624.80259329813)):
            for j,z in enumerate((147,157)):
                # Match the draft of the vendor lug, referenced directly from
                # the measured planar back. Bridge from there to the frame.
                lug=next(f for f in housing.faces() if f.geom_type==bd.GeomType.PLANE and 99<f.area<102 and f.center().X*sg>TIP+16 and abs(f.center().Y-y)<2)
                blank=rod(286,307,y,z,2.95)
                boss=blank.split(bd.Plane(origin=lug.center(),z_dir=lug.normal_at()),bd.Keep.TOP)
                carrier=carrier+boss
                carrier=carrier-rod(285,303,y,z,1.5)
                screw=rod(TIP+14.3,TIP+30.3,y,z,1.5)+rod(TIP+11.3,TIP+14.3,y,z,2.75)
                screw=screw-bd.Solid.extrude(bd.RegularPolygon(1.44337567,6).face(),(0,0,1.5)).moved(bd.Plane(origin=(sg*(TIP+11.3),y,z),z_dir=(sg,0,0)).location)
                put('M3 x 16 cap screw '+str(i*2+j),screw,'steel',7850)
        put('windowed carrier',carrier)
        # Original housing and spline retain all their supplier geometry.
        put('REV-41-3336 housing',housing,'servo estimate',2050)
        put('REV-41-3336 output spline',rotor,'steel',7850,'guide')
        # Recover the 25 teeth from the actual tooth flats; only the socket is cut.
        verts={}
        for v in rotor.vertices():
            r2=(v.Y+590)**2+(v.Z-152)**2
            if (abs(v.X*sg-TIP-3.5)<.0001 and abs(r2-2.6**2)<.001) or (abs(v.X*sg-TIP-3.3)<.0001 and abs(r2-9)<.001):
                verts[round(atan2(v.Z-152,v.Y+590),6)]=(sg*(TIP-.15),-590+(v.Y+590)*1.012,152+(v.Z-152)*1.012)
        assert len(verts)==75,len(verts)
        spline=bd.Face(bd.Wire.make_polygon([verts[k] for k in sorted(verts)]))
        hole=bd.Solid.extrude(spline,(sg*5,0,0))
        horn=solids[372+inc]-hole
        put('broached horn',horn,'aluminum',2700,'guide')
    return remove,add
