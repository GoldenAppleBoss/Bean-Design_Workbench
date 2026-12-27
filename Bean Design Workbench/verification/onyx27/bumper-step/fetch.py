"""Extract complete occurrence definitions in their local coordinate frames."""
from pathlib import Path
import argparse
import json
import re
import subprocess

from impact import HERE, baseline
from native import entity, index, isolated
from source import original


def placed(out, key):
    """Return one CadQuery solid in robot home-frame millimetres after extract()."""
    import cadquery as cq
    from OCP.gp import gp_Trsf
    tr = gp_Trsf()
    tr.SetValues(*json.loads((Path(out)/f'{key}.placement.json').read_bytes()))
    tr.SetScaleFactor(1.0)
    solids = cq.importers.importStep(str(Path(out)/f'{key}.step')).solids().vals()
    if len(solids) != 1 or not solids[0].isValid():
        raise ValueError(f'Expected one valid native solid for {key}')
    return solids[0].moved(cq.Location(tr))


def placement(raw, axis):
    import numpy as np
    # Explicit transform taken from the STEP assembly, avoiding rounded Euler angles.
    a, b = entity(raw, axis)
    refs = list(map(int, re.findall(br'#(\d+)',raw[a:b])))[1:]
    coords = []
    for n in refs:
        i, j = entity(raw,n)
        values = re.search(br",\s*\(([^)]+)\)",raw[i:j])[1]
        coords.append(np.array([float(r) for r in values.split(b',')]))
    pos, z, x = coords
    transform = np.array([[0.,1.,0.], [-1.,0.,0.], [0.,0.,1.]])
    mat = transform @ np.stack([x, np.cross(z,x), z, pos],axis=1)
    mat[0,-1] += 2.55*25.4
    return mat.flatten().tolist()


def extract(repo, out, names):
    repo, out = Path(repo).resolve(), Path(out).resolve()
    work = out/'base'
    work.mkdir(parents=True, exist_ok=True)
    meta = baseline(repo, 'dist/step/Onyx-27.json')
    (work/'Onyx-27.json').write_bytes(meta)
    with original(repo, out) as raw:
        head = raw[:json.loads(meta)['prefix']]
        table = index(raw)
        legacy = sorted({table[k][2] for k in names if table[k][2] < 20_000_000})
        if legacy:
            subprocess.run(['node', str(HERE/'archive.mjs'), str(repo), str(out),
                            *map(str,legacy)], check=True)
        for k in names:
            parent, pd, rep, _, origin, axis, a, b = table[k]
            product = raw[entity(raw, pd-2)[0]:entity(raw, pd+3)[1]]
            if origin != 11:
                assert rep == pd+5 and origin == rep+1
                i, j = isolated(raw, pd)
                geometry = raw[i:j]
                product = b''
            elif rep in legacy:
                geometry = (work/f'{rep}.data').read_bytes()
            else:
                i, j = entity(raw, rep)
                first = int(re.search(br'#11,\s*#(\d+)', raw[i:j])[1])
                geometry = raw[entity(raw,first)[0]:j]
                if b'= PRODUCT(' in geometry:
                    raise ValueError(f'Noncontiguous shape {k}')
            assert b'MANIFOLD_SOLID_BREP' in geometry or b'BREP_WITH_VOIDS' in geometry
            path = out/f'{k}.step'
            path.write_bytes(head+geometry+b'\n'+product+b'\nENDSEC;\nEND-ISO-10303-21;\n')
            (out/f'{k}.placement.json').write_text(json.dumps(placement(raw, axis)))
            print(k, 'rep', rep, 'bytes', path.stat().st_size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('repo', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('ids', nargs='+')
    parser.add_argument('--placed', action='store_true')
    a = parser.parse_args()
    extract(a.repo.resolve(), a.out.resolve(), a.ids)

    if a.placed:
        for k in a.ids:
            placed(a.out, k).exportStep(str(a.out/f'{k}-home.step'))
