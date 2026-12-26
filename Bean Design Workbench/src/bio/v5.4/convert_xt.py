"""Isolated OCP 7.9 bridge; parent CadQuery uses OCP 7.8."""

import sys
from pathlib import Path
from parasolid_kit import read_brep
from parasolid_kit.interop.occt import to_occt
from parasolid_kit.interop.occt.parametric import (
    ParametricTopologyBuilder,
    face_is_valid,
)
from OCP.BRepTools import BRepTools
from OCP.ShapeFix import ShapeFix_Shape
from OCP.TopoDS import TopoDS, TopoDS_Iterator

# A few periodic trims and planar wires in the supplier files need an OCCT
# face repair before the translator discards them. Never accept a failed face.
_check = ParametricTopologyBuilder._check_face


def check(self, face):
    try:
        _check(self, face)
    except ValueError as exc:
        if "OCCT parametric face" not in str(exc):
            raise
        shape = TopoDS.Face_s(self.context.Apply(self.face_shapes[face.id]))
        shape = self._cover_wire_crossings(shape)
        fix = ShapeFix_Shape(shape)
        fix.Perform()
        candidate = fix.Shape()
        if candidate.ShapeType() != shape.ShapeType() or not face_is_valid(candidate):
            raise
        self.face_shapes[face.id] = candidate


ParametricTopologyBuilder._check_face = check

# Newly split wires can lose a source FIN label. Keep a valid trimmed
# geometry face when the correspondence alone fails. Every finished solid
# is checked again as a whole after sewing in the parent process.
_drop = ParametricTopologyBuilder._drop_face


def drop(self, face_id, error):
    shape = self.face_shapes.get(face_id)
    if (
        "cannot be mapped to its final OCCT wire" in str(error)
        and shape is not None
        and face_is_valid(shape)
    ):
        print("Trim labels changed on", face_id, flush=True)
        return
    _drop(self, face_id, error)


ParametricTopologyBuilder._drop_face = drop

for name in sys.argv[1:]:
    src = Path(name)
    model = read_brep(src).brep
    assert len(model.bodies) == 10
    for inst in model.instances:
        t = inst.transform
        assert (
            t.rotation == ((1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 0.0, 1.0))
            and t.translation.x == t.translation.y == t.translation.z == 0
        )
    result = to_occt(model, source_unit="m", partial=True, measure=False)
    info = result.report.to_dict()
    assert info["source_complete"] and not info["partial"]["bodies_failed"]
    holes = info["partial"]["faces_dropped"]
    print(
        src.stem, [(h["body_id"], h["face_id"], h["reason"]) for h in holes], flush=True
    )
    idx = 0
    it = TopoDS_Iterator(result.shape)
    while it.More():
        BRepTools.Write_s(it.Value(), f"{src.stem}.{idx}.brep")
        it.Next()
        idx += 1
    assert idx == 10
