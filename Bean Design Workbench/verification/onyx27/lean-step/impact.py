"""Build the dry mass revision of Onyx. Stock-only rows retain exact source geometry. All output goes to a scratch directory.

Run with Python 3.12, CadQuery 2.7.0 / OCP 7.8.1.1, Git and Node:
    python impact.py <workbench> <out> <manifest.json> ... [--preview]
The preview builds both viewers, CSVs and the occurrence plan without STEP
reconstruction. The full build adds the native STEP delta and integrity seal.
Source solids are millimetres in local coordinates. Manifest positions are
home-frame inches, rotations XYZ radians applied in order X then Y then Z.
An optional linkDef on the first occurrence of a new link supplies its parent,
type (slide or hinge), unit axis, home center and positive stroke in inches or
radians. This appends a real child joint to both viewer assemblies.
"""
import argparse
import csv
import hashlib
import json
import math
import subprocess
from pathlib import Path

BASE = '2f1e7cfedf37bc0d9ffa26b31fe18d01dfae9694'
HERE = Path(__file__).resolve().parent
MM = 25.4


def baseline(repo, name):
    return subprocess.check_output(['git', '-C', str(repo), 'show', f'{BASE}:./{name}'])


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False), encoding='utf-8')


def match_mesh(mesh, minimum=0):
    """Simplify the multi-robot viewer only, following src/crystal/facet-match.py."""
    import numpy as np
    import vtk
    from vtk.util.numpy_support import numpy_to_vtk, numpy_to_vtkIdTypeArray, vtk_to_numpy
    points = np.asarray(mesh[0], dtype=float).reshape(-1,3)
    faces = np.asarray(mesh[1], dtype=np.int64).reshape(-1,3)
    extent = np.ptp(points, axis=0)
    target = int(np.interp(extent.max(), [0,500,1000,2500,5000,12000,30000],
                           [28,62,86,136,202,360,560]))
    target = max(target, minimum)
    if len(faces) <= target:
        return mesh
    vertices, cells = vtk.vtkPoints(), vtk.vtkCellArray()
    vertices.SetData(numpy_to_vtk(points, deep=True))
    cells.SetData(3, numpy_to_vtkIdTypeArray(faces.ravel(), deep=True))
    poly = vtk.vtkPolyData()
    poly.SetPoints(vertices)
    poly.SetPolys(cells)
    weld = vtk.vtkCleanPolyData()
    weld.SetInputData(poly)
    weld.ConvertPolysToLinesOff()
    weld.ConvertLinesToPointsOff()
    dec = vtk.vtkQuadricDecimation()
    dec.SetInputConnection(weld.GetOutputPort())
    dec.VolumePreservationOn()
    dec.SetTargetReduction(1 - target/len(faces))
    dec.Update()
    proxy = dec.GetOutput()
    if not proxy.GetNumberOfPolys():
        return mesh
    p = vtk_to_numpy(proxy.GetPoints().GetData()).astype(float)
    t = vtk_to_numpy(proxy.GetPolys().GetConnectivityArray())
    span = np.ptp(p, axis=0)
    if not np.isfinite(p).all() or np.any(span < .85*extent):
        return mesh
    p = points.min(0) + (p-p.min(0))*extent/np.where(span>0, span, 1)
    assert t.max() < len(p) and t.min() >= 0
    return [p.round(2).ravel().tolist(), t.ravel().tolist()]


def mesh_step(path):
    import cadquery as cq
    bodies = cq.importers.importStep(str(path)).solids().vals()
    if len(bodies) != 1 or not bodies[0].isValid():
        raise ValueError(f'Expected one valid STEP solid in {path}')
    shape = bodies[0]
    if shape.Volume() <= 0:
        raise ValueError(f'Nonpositive solid volume {path}')
    v, f = shape.tessellate(.03, .1)
    xyz = [round(r/MM*1000, 3) for p in v for r in p.toTuple()]
    faces = [n for t in f for n in t]
    assert min(faces) >= 0 and max(faces) < len(v)
    return dict(mesh=[xyz, faces], volume=shape.Volume()/MM**3,
                area=shape.Area()/MM**2, faces=len(shape.Faces()))


def prepare(repo, out, manifests):
    rows, files = [], {}
    seen = set()
    for manifest in manifests:
        for row in json.loads(manifest.read_text(encoding='utf-8-sig')):
            key = row['id']
            if key in seen:
                raise ValueError(f'Duplicate edit {key}')
            seen.add(key)
            if row.get('stockOnly'):
                assert 'file' not in row and 'material' in row
                assert not set(row)&{'pos','rot','link','remove','source','contacts'}
                row['source']=key
            if 'file' in row:
                path = (manifest.parent / row.pop('file')).resolve()
                sig = hashlib.sha256(path.read_bytes()).hexdigest()
                row['shape'] = sig
                if sig not in files:
                    mesh = out / f'{sig}.json'
                    if not mesh.is_file():
                        print('Tessellating', path.name, flush=True)
                        save(mesh, mesh_step(path))
                    proxy = out/f'{sig}.lite.json'
                    if not proxy.exists():
                        # Keep the six spokes and tooth band on the 72T wrist gear.
                        # Aggressive decimation here can collapse the axial extent
                        # and trigger fallback to the entire 30k triangle BREP mesh.
                        save(proxy, match_mesh(json.loads(mesh.read_bytes())['mesh'],
                                               4000 if key=='V21-G72' else 0))
                    files[sig] = str(path)
            elif not row.get('remove') and not row.get('source'):
                raise ValueError(f'Missing shape or source for {key}')
            for field in ('pos', 'rot'):
                if field in row:
                    assert len(row[field]) == 3 and all(map(math.isfinite, row[field]))
            rows.append(row)
    save(out/'edits.json', rows)
    save(out/'sources.json', files)
    src = out/'base'
    src.mkdir(exist_ok=True)
    for name in ('src/crystal/onyx-r9.bin', 'src/play/onyx-match.bin',
                 'src/crystal/r9-parts.csv', 'dist/step/Onyx-27.csv', 'dist/step/Onyx-27.json'):
        check = src/Path(name).name
        if not check.exists():
            check.write_bytes(baseline(repo, name))
    subprocess.run(['node', str(HERE/'pack.cjs'), str(out)], check=True)


def write_csv(out):
    plan = json.loads((out/'plan.json').read_bytes())
    entries = {e['id']: e for e in plan['edits']}
    for name in ('r9-parts.csv', 'Onyx-27.csv'):
        with (out/'base'/name).open(encoding='utf-8-sig', newline='') as f:
            header, *rows = list(csv.reader(f))
        indexed = {r[0]: r for r in rows if r}
        with (out/name).open('w', encoding='utf-8', newline='') as f:
            writer = csv.writer(f, quoting=csv.QUOTE_ALL, lineterminator='\n')
            if name == 'Onyx-27.csv':
                f.write(','.join(header) + '\n')
            else:
                writer.writerow(header)
            for key in plan['ids']:
                if key not in entries:
                    writer.writerow(indexed[key])
                    continue
                e = entries[key]
                k, label, link, m, color, pos, rot, material, subsystem = e['item']
                if name == 'r9-parts.csv':
                    writer.writerow([k, label, subsystem, link, material, m, *pos, *rot, color])
                else:
                    src = indexed[e['source']][4] if 'source' in e else f'Onyx 27 / {m}.step'
                    writer.writerow([k, label, subsystem, m, src])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('repo', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('manifests', type=Path, nargs='+')
    parser.add_argument('--preview', action='store_true')
    args = parser.parse_args()
    dest = args.out.resolve()
    dest.mkdir(exist_ok=True, parents=True)
    prepare(args.repo.resolve(), dest, args.manifests)
    write_csv(dest)
    if not args.preview:
        from native import assemble
        assemble(args.repo.resolve(), dest)
