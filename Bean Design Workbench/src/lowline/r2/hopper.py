"""R2 keeper in native STEP axes (left, -forward, up), all in mm."""
import build123d as bd

def build(solids):
    # Recut the rear plate from one piece. The extra strip shares a full
    # edge with the existing profile. Fuse and unify faces, no butt joint.
    rear = solids[213]
    b = rear.bounding_box()
    assert max(abs(a-b) for a,b in zip([b.min.X,b.max.X,b.min.Y,b.max.Y,b.min.Z,b.max.Z],
             [-200.025,200.025,17,68.58,447.802,450.977])) < .005
    width = b.max.X-b.min.X
    gain = b.min.Y+26
    extension = bd.Solid.make_box(width, gain, b.max.Z-b.min.Z,
                                  bd.Plane(origin=(b.min.X,-26,b.min.Z)))
    # Machine two 40 mm wide reliefs for the transfer belts and side cheeks.
    # R3 at the slot roots allows a 6 mm end mill instead of sharp inside corners.
    for left in (-182,142):
        tool=bd.Solid.make_box(40,44,6,bd.Plane(origin=(left,-27,447)))
        edges=[e for e in tool.edges() if abs(e.length-6)<.001 and e.center().Y>16]
        assert len(edges)==2
        tool=tool.fillet(3,edges)
        extension=(extension-tool)
    sheet=rear.fuse(*extension.solids()).clean()
    assert len(sheet.solids()) == 1 and sheet.is_valid
    assert abs(sheet.volume-rear.volume-extension.volume)<.001
    solids[213] = sheet.solids()[0]
    # The front-right standoff formerly intersected the meter motor and pinion.
    # Recut the right rail, do not leave an abandoned bore under the shaft.
    rail=bd.Solid.make_box(17.526,315.104,2.794,bd.Plane(origin=(-201.676,-245,413.258)))
    for x in (-30.48,143):
        rail=rail-bd.Solid.make_cylinder(5.159375/2,7,bd.Plane(origin=(-192.405,-x,412)))
    assert rail.is_valid and len(rail.solids())==1 and abs(rail.volume-solids[211].volume)<.001
    solids[211]=rail.solids()[0]
    # Retain the complete spring shoe land (Y +/-165). The right jogged
    # bridge takes the clamp reaction rather than an unsupported plastic ear.
    trimmer=bd.Solid.make_box(51,26,6,bd.Plane(origin=(-220,-177,447)))
    front=solids[214]-trimmer
    assert front.is_valid and len(front.solids())==1
    assert abs(front.bounding_box().min.X+169)<.001
    solids[214]=front.solids()[0]
    return set(), []
