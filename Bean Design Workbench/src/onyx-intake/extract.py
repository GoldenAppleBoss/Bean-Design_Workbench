from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.XCAFDoc import XCAFDoc_DocumentTool, XCAFDoc_ShapeTool as S
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDF import TDF_LabelSequence, TDF_Label
from OCP.TDataStd import TDataStd_Name
from OCP.TopLoc import TopLoc_Location
import cadquery as cq, json
from pathlib import Path

doc = TDocStd_Document(TCollection_ExtendedString("XCAF"))
tool = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
rd = STEPCAFControl_Reader()
rd.SetNameMode(True)
rd.ReadFile(str(Path("Epsilon.step")))
rd.Transfer(doc)
roots = TDF_LabelSequence()
tool.GetFreeShapes(roots)


def name(l):
    n = TDataStd_Name()
    return n.Get().ToExtString() if l.FindAttribute(TDataStd_Name.GetID_s(), n) else "?"


data = []
seen = {}


def walk(l, path, loc):
    if S.IsReference_s(l):
        loc = loc.Multiplied(S.GetLocation_s(l))
        child = TDF_Label()
        S.GetReferredShape_s(l, child)
        path = path + [name(l)]
        l = child
    if S.IsAssembly_s(l):
        seq = TDF_LabelSequence()
        S.GetComponents_s(l, seq, False)
        if len(path) <= 1:
            print(path, name(l), seq.Length(), flush=True)
        for i in range(1, seq.Length() + 1):
            walk(seq.Value(i), path, loc)
    elif path and ("0800" in path[0] or "1200" in path[0] or "0700" in path[0]):
        s = cq.Shape.cast(S.GetShape_s(l)).moved(cq.Location(loc))
        b = s.BoundingBox()
        box = [
            round(getattr(b, k) / 25.4, 5)
            for k in ["xmin", "ymin", "zmin", "xmax", "ymax", "zmax"]
        ]
        i = len(data)
        data.append([path, name(l), box])
        if "0700" not in path[0]:
            s.exportBrep(str(i) + ".brep")


for i in range(1, roots.Length() + 1):
    walk(roots.Value(i), [], TopLoc_Location())
Path("data.json").write_text(json.dumps(data))
print(len(data))
