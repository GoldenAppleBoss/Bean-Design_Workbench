"""Shared independent measurements on located TopoDS shapes. Units mm."""
from math import dist
from pathlib import Path
import sys
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform
from OCP.GeomAbs import GeomAbs_Cylinder
from OCP.TopAbs import TopAbs_FACE, TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS
from OCP.gp import gp_Trsf, gp_Vec

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'review-g'))
from occurrences import read_step, challenge, axis_box, distance, props

U = 25.4


def bodies(s, what=TopAbs_SOLID):
    it = TopExp_Explorer(s, what)
    while it.More():
        yield it.Current()
        it.Next()


def vertical(s):
    """Locate cylinder axes from analytic faces independently of drill records."""
    coords = set()
    for f in bodies(s, TopAbs_FACE):
        surface = BRepAdaptor_Surface(TopoDS.Face_s(f))
        if surface.GetType() != GeomAbs_Cylinder:
            continue
        cylinder = surface.Cylinder()
        axis = cylinder.Axis()
        if abs(axis.Direction().Z()) > .999999:
            x, y, _ = axis.Location().Coord()
            coords.add(tuple(round(t, 6) for t in (x, y, 2*cylinder.Radius())))
    return sorted(coords)


def center(box):
    return [(box[k]+box[k+3])/2 for k in range(3)]


def size(box):
    return [box[k+3]-box[k] for k in range(3)]


def nearest(circles, xy, diameter, tol=.001):
    candidates = [(dist(xy, (x, y)), d, (x, y)) for x, y, d in circles if abs(d-diameter) <= tol]
    if not candidates:
        raise ValueError('No %.4f mm feature at %s' % (diameter, xy))
    return min(candidates)


def translated(shape, offset):
    tr = gp_Trsf()
    tr.SetTranslation(gp_Vec(*offset))
    return BRepBuilderAPI_Transform(shape, tr, False).Shape()
