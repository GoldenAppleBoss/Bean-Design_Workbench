"""Read named assembly occurrences from the supplied OCCT STEP or .step.gz.
The AP214 subset retains the original entity text, transformation and parent tree.
The subset is re-imported through XCAF without writing an expanded robot to disk.
"""
from array import array
import gzip
import hashlib
from io import BytesIO
import re
from pathlib import Path
import sys

from OCP.IFSelect import IFSelect_RetDone
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.STEPControl import STEPControl_Reader, STEPControl_Writer, STEPControl_AsIs
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDF import TDF_Label, TDF_LabelSequence
from OCP.TDocStd import TDocStd_Document
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform
from OCP.gp import gp_Trsf, gp_Vec

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'review-e'))
from loader import axis_box, distance, penetration, props, name


def xcaf(stream):
    reader = STEPCAFControl_Reader()
    reader.SetColorMode(False)
    reader.SetNameMode(True)
    reader.SetLayerMode(False)
    assert reader.ReadStream('occurrences.step', stream) == IFSelect_RetDone
    doc = TDocStd_Document(TCollection_ExtendedString('XCAF'))
    assert reader.Transfer(doc)
    tool = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
    roots = TDF_LabelSequence()
    tool.GetFreeShapes(roots)
    assert roots.Length() == 1
    def children(parent):
        labels = TDF_LabelSequence()
        tool.GetComponents_s(parent, labels)
        for i in range(1, labels.Length()+1):
            link = labels.Value(i)
            shape = TDF_Label()
            assert tool.GetReferredShape_s(link, shape)
            yield link, shape
    parts = {}
    for group, parent in children(roots.Value(1)):
        for instance, _ in children(parent):
            key = name(instance).split()[0]
            assert key not in parts
            parts[key] = tool.GetShape_s(instance).Moved(tool.GetLocation_s(group))
    return parts


def read_step(path, names):
    # OCCT's assembly writer emits one continuous, monotonic entity block.
    # Fail visibly if the schema or ordering changes.
    with (gzip.open if path.suffix == '.gz' else open)(path, 'rb') as stream:
        data = stream.read()
    digest = hashlib.sha256(data).hexdigest()
    links = {}
    for match in re.finditer(
        rb"#(\d+)\s*=\s*NEXT_ASSEMBLY_USAGE_OCCURRENCE\s*\(\s*'[^']*'\s*,\s*'([^']+)'"
        rb"\s*,\s*''\s*,\s*#(\d+)\s*,\s*#(\d+)\s*,", data):
        key = match[2].split()[0].decode('ascii')
        assert key not in links, key
        links[key] = [int(match[j]) for j in (1, 3, 4)]
    assert set(names) <= links.keys(), set(names)-links.keys()
    by_child = {q[2]: q for q in links.values()}
    roots = set()
    for k in names:
        link = links[k]
        while link:
            row, parent, child = link
            roots.update([row-4, parent-2, child-2])
            link = by_child.get(parent)
    offsets = array('I', [0])
    offsets.extend(m.start()+1 for m in re.finditer(rb'\n#\d+ = ', data))
    offsets.append(len(data))

    def entity(i):
        t = data[offsets[i]:offsets[i+1]]
        assert t.startswith(b'#%d = ' % i), i
        return t

    todo = list(roots)
    done = set()
    while todo:
        i = todo.pop()
        if i in done:
            continue
        done.add(i)
        t = entity(i)
        if i in roots:
            assert b'_REPRESENTATION(' in t, t[:120]
        todo.extend(int(j) for j in re.findall(rb'#(\d+)', t.split(b' = ', 1)[1]))
    stream = BytesIO()
    stream.write(data[:offsets[1]])
    for i in sorted(done):
        stream.write(entity(i))
    stream.write(b'ENDSEC;\nEND-ISO-10303-21;\n')
    stream.seek(0)
    del data, offsets, done
    shapes = xcaf(stream)
    assert shapes.keys() == set(names), shapes.keys() ^ set(names)
    return digest, shapes


def challenge(shape, shift_mm):
    """Translate the installed BREP, serialize as STEP and re-read the trial."""
    move = gp_Trsf()
    move.SetTranslation(gp_Vec(*shift_mm))
    changed = BRepBuilderAPI_Transform(shape, move, True).Shape()
    writer = STEPControl_Writer()
    assert writer.Transfer(changed, STEPControl_AsIs) == IFSelect_RetDone
    stream = BytesIO()
    assert writer.WriteStream(stream) == IFSelect_RetDone
    stream.seek(0)
    reader = STEPControl_Reader()
    assert reader.ReadStream('trial.step', stream) == IFSelect_RetDone
    assert reader.TransferRoots() == 1
    return reader.OneShape()


if __name__ == '__main__':
    digest, shapes = read_step(Path(sys.argv[1]), sys.argv[2:])
    print(digest)
    for key, shape in sorted(shapes.items()):
        print(key, axis_box(shape))
