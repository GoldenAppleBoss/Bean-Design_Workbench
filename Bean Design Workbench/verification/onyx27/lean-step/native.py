"""Integrate lightweight structures, retaining native analytic STEP bodies."""
from collections import defaultdict
import csv
import gzip
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import unicodedata

from impact import HERE, MM, save
from source import original


def load(path):
    return json.loads(path.read_bytes())


def index(raw):
    records = {}
    marker = b"NEXT_ASSEMBLY_USAGE_OCCURRENCE('"
    at = raw.find(marker)
    while at >= 0:
        a = raw.rfind(b'\n', 0, at) + 1
        k = raw.find(b"'", at + len(marker))
        name = raw[at + len(marker):k].decode('latin1')
        b = raw.find(b';', raw.find(b'CONTEXT_DEPENDENT_SHAPE_REPRESENTATION', at)) + 1
        if b < at or b-at > 2000:
            raise ValueError(f'Unrecognized STEP occurrence {name}')
        block = raw[a:b]
        parent = re.search(br',#(\d+),#(\d+),\$', block)
        rel = re.search(br"REPRESENTATION_RELATIONSHIP\('','',#(\d+),#(\d+)", block)
        trans = re.search(br"ITEM_DEFINED_TRANSFORMATION\('','',#(\d+),#(\d+)", block)
        if parent and rel and trans:
            records[name] = tuple(int(x) for m in (parent, rel, trans) for x in m.groups()) + (a, b)
        at = raw.find(marker, at + len(marker))
    return records


# The delta contains millions of analytic entities. Keep one seek point
# per run and per 2048 entities, without retaining a copy of the STEP.
def entity(buf,n):
    if getattr(entity,'source',None) is not buf:
        entity.source=buf
        previous=-1
        starts=entity.starts={}
        for m in re.finditer(br'\n#(\d+) =',buf):
            k=int(m[1])
            if k!=previous+1 or k%2048==0:
                starts.setdefault(k//2048,[]).append((k,m.start()))
            previous=k
        for v in starts.values():v.sort()
    a=-1
    for k,at in reversed(entity.starts.get(n//2048,())):
        if k<=n:
            a=buf.find(b'\n#%d ='%n,at)
            break
    if a < 0:
        raise ValueError(f'Missing local STEP entity #{n}')
    return a+1, buf.find(b';', a)+1


def xyz(pos, rot):
    # STEP uses millimetres in the assembly frame (-Y, X - 2.55, Z).
    p = [-pos[1]*MM, (pos[0]-2.55)*MM, pos[2]*MM]
    sa, sb, sc = map(math.sin, rot)
    ca, cb, cc = map(math.cos, rot)
    z = [cc*sa-sc*sb*ca, cc*sb*ca+sc*sa, cb*ca]
    x = [-sc*cb, cc*cb, -sb]
    return p, z, x


def label(s):
    asc = unicodedata.normalize('NFKD', s).encode('ascii', 'replace').decode()
    return asc.replace("'", "''").replace(';', ',').replace('#', 'no.').replace('\n', ' ')


def isolated(raw, pd):
    """A full OpenCascade product with its own units, origin and representation."""
    first = entity(raw, pd-4)[0]
    if b' = APPLICATION_PROTOCOL_DEFINITION(' not in raw[first:first+90]:
        raise ValueError(f'Unrecognized independent STEP definition {pd}')
    category = raw.find(b' = PRODUCT_RELATED_PRODUCT_CATEGORY(', first)
    assert category > first
    return first, raw.find(b';',category)+1


class Builder:
    def __init__(self, repo, out, raw):
        self.repo, self.out, self.raw = repo, out, raw
        self.meta = load(out/'base/Onyx-27.json')
        self.header = raw[:self.meta['prefix']]
        self.nr = self.meta['highestEntity']
        self.extra = bytearray()
        self.edits = []
        self.occ = index(raw)
        self.host = {}
        self.original = {}
        with (out/'base/r9-parts.csv').open(encoding='utf-8-sig') as f:
            for row in list(csv.reader(f))[1:]:
                k, sub = row[0], row[2]
                parent, pd, rep, assembly, ori, ax, a, b = self.occ[k]
                self.host.setdefault(sub, (parent, assembly))
                self.original[k] = (pd, rep, ori)
        self.add_axes = defaultdict(list)
        self.drop_axes = defaultdict(set)
        self.parts = {}
        self.report = {}

    def emit(self, text):
        self.nr += 1
        self.extra.extend(f'#{self.nr} = {text};\n'.encode('ascii'))
        return self.nr

    def product(self, name, description, rep):
        desc = label(name+' '+description)
        p = self.emit(f"PRODUCT('{desc}','{desc}','',(#20000003))")
        form = self.emit(f"PRODUCT_DEFINITION_FORMATION('1','',#{p})")
        pd = self.emit(f"PRODUCT_DEFINITION('design','',#{form},#20000004)")
        shape = self.emit(f"PRODUCT_DEFINITION_SHAPE('','',#{pd})")
        self.emit(f'SHAPE_DEFINITION_REPRESENTATION(#{shape},#{rep})')
        self.emit(f"PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,(#{p}))")
        return pd

    def add_part(self, sig, path, item):
        from OCP.STEPControl import STEPControl_Reader
        from OCP.BRepCheck import BRepCheck_Analyzer
        from OCP.BRepGProp import BRepGProp
        from OCP.GProp import GProp_GProps
        from OCP.TopExp import TopExp_Explorer
        from OCP.TopAbs import TopAbs_SOLID, TopAbs_FACE
        src = path.read_bytes()
        if hashlib.sha256(src).hexdigest() != sig:
            raise ValueError(f'Input changed during build {path}')
        entities = {int(n): e for n,e in re.findall(br'#(\d+)\s*=\s*([^;]+);', src)}
        body, = [n for n,e in entities.items() if e.startswith((b'MANIFOLD_SOLID_BREP', b'BREP_WITH_VOIDS'))]
        keys, todo = {body}, [body]
        while todo:
            children = set(map(int, re.findall(br'#(\d+)', entities[todo.pop()]))) - keys
            todo.extend(children)
            keys |= children
        order = [body] + sorted(keys - {body})
        mapping = {n: self.nr+1+i for i,n in enumerate(order)}
        start = len(self.extra)
        for n in order:
            e = re.sub(br'#(\d+)', lambda m: b'#%d' % mapping[int(m[1])], entities[n])
            self.emit(e.decode('ascii').replace('\r', ''))
        rep = self.emit(f"ADVANCED_BREP_SHAPE_REPRESENTATION('',(#11,#{mapping[body]}),#20000009)")
        pd = self.product(item[0], item[1], rep)
        self.parts[sig] = pd, rep, 11
        # Independent re-import of the exact remapped STEP subgraph.
        checked = self.out/(str(item[3])+'.step')
        checked.write_bytes(self.header + self.extra[start:] + b'ENDSEC;\nEND-ISO-10303-21;\n')
        reader = STEPControl_Reader()
        if int(reader.ReadFile(str(checked))) != 1 or reader.TransferRoots() != 1:
            raise ValueError(f'Cannot read remapped BREP {path.name}')
        part = reader.OneShape()
        def count(kind):
            n = 0
            explorer = TopExp_Explorer(part,kind)
            while explorer.More():
                n += 1
                explorer.Next()
            return n
        if count(TopAbs_SOLID) != 1 or not BRepCheck_Analyzer(part).IsValid():
            raise ValueError(f'Invalid integrated BREP {path.name}')
        source = load(self.out/(sig+'.json'))
        if count(TopAbs_FACE) != source['faces']:
            raise ValueError(f'Face count changed during integration {item[0]}')
        g = GProp_GProps()
        BRepGProp.VolumeProperties_s(part,g)
        vol = g.Mass()/MM**3
        BRepGProp.SurfaceProperties_s(part,g)
        area = g.Mass()/MM**2
        if not math.isclose(vol, source['volume'], abs_tol=1e-7, rel_tol=1e-8):
            raise ValueError(f'Volume changed during integration {item[0]}')
        if not math.isclose(area, source['area'], abs_tol=1e-6, rel_tol=1e-8):
            raise ValueError(f'Area changed during integration {item[0]}')
        self.report[item[3]] = dict(firstOccurrence=item[0], source=path.name, volumeIn3=vol,
                                    areaIn2=area, faces=count(TopAbs_FACE), representation=rep)

    def place(self, e):
        name, desc, link, m, color, pos, rot, material, sub = e['item']
        pd, rep, ori = self.parts[e['shape']] if 'shape' in e else self.original[e['source']]
        parent, assembly = self.host[sub]
        if e['replace']:
            assert self.occ[name][0] == parent
        formats = ['CARTESIAN_POINT','DIRECTION','DIRECTION']
        coords = []
        for tag, point in zip(formats, xyz(pos,rot)):
            values = ','.join(f'{v:.12f}' for v in point)
            coords.append(self.emit(f"{tag}('',({values}))"))
        ax = self.emit("AXIS2_PLACEMENT_3D('',"+','.join(f'#{n}' for n in coords)+")")
        self.add_axes[assembly].append(ax)
        desc += ' ['+material+']'
        use = self.emit(f"NEXT_ASSEMBLY_USAGE_OCCURRENCE('{name}','{name} {label(desc)}','',#{parent},#{pd},$)")
        ps = self.emit(f"PRODUCT_DEFINITION_SHAPE('','',#{use})")
        tr = self.emit(f"ITEM_DEFINED_TRANSFORMATION('','',#{ori},#{ax})")
        rr = self.emit(f"(REPRESENTATION_RELATIONSHIP('','',#{rep},#{assembly})"
                       f"REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#{tr})"
                       "SHAPE_REPRESENTATION_RELATIONSHIP())")
        self.emit(f'CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#{rr},#{ps})')
        return pd, rep, ori

    def retire_occurrence(self, name):
        parent, pd, rep, assembly, ori, ax, a, b = self.occ[name]
        self.edits.append((a,b,b''))
        self.drop_axes[assembly].add(ax)
        # Each original occurrence has its own point and two directions.
        i, j = entity(self.raw, ax)
        if (b"#%d = AXIS2_PLACEMENT_3D('',#%d,#%d,#%d);" % (ax,ax-3,ax-2,ax-1)
                == self.raw[i:j]):
            self.edits.append((entity(self.raw,ax-3)[0],j,b''))

    def retire_product(self, pd, rep, drop_rep):
        if rep > pd:
            assert drop_rep
            a, b = isolated(self.raw, pd)
            self.edits.append((a,b,b''))
            return
        first = entity(self.raw, pd-2)[0]
        end = entity(self.raw, pd+3)[1]
        assert self.raw[first:first+60].find(b'= PRODUCT(') >= 0
        assert b'PRODUCT_RELATED_PRODUCT_CATEGORY' in self.raw[first:end]
        if drop_rep and rep >= 20_000_000:
            a, b = entity(self.raw, rep)
            heads = re.findall(br'#(\d+)', self.raw[a:b])
            assert int(heads[0]) == rep and int(heads[1]) == 11
            begin = entity(self.raw, int(heads[2]))[0]
            assert re.search(br'(MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS)', self.raw[begin:begin+90])
            assert b'PRODUCT(' not in self.raw[begin:b]
            self.edits.append((begin,b,b''))
        self.edits.append((first,end,b''))

    def host_lists(self):
        for key in set(self.add_axes) | set(self.drop_axes):
            a,b = entity(self.raw,key)
            span = self.raw[a:b]
            assert b'SHAPE_REPRESENTATION(' in span
            found = set()
            def keep(m):
                ax = int(m[1])
                if ax in self.drop_axes[key]:
                    found.add(ax)
                    return b''
                return m[0]
            updated = re.sub(br',\s*#(\d+)', keep, span)
            assert found == self.drop_axes[key], (key, self.drop_axes[key]-found)
            extra = b''.join(b',#%d' % n for n in self.add_axes[key])
            updated = updated.replace(b'(#11,', b'(#11'+extra+b',', 1)
            self.edits.append((a,b,updated))

    def render(self, plan, paths):
        self.meta['sha'] = plan['sha']
        new = dict(self.original)
        for name in plan['removed']:
            self.retire_occurrence(name)
            del new[name]
        for e in plan['edits']:
            if e.get('stockOnly'):
                # Retain the analytic shape, assembly transform and product graph.
                # Record material per occurrence: shared solids can have different stock.
                key=e['id']
                assert e['replace'] and e['source']==key
                a,b=self.occ[key][-2:]
                use=self.raw[a:b]
                start=use.index(b"NEXT_ASSEMBLY_USAGE_OCCURRENCE('")
                prefix=use[:start]
                tail=use.index(b",#",start)
                desc=label(key+' '+e['item'][1]+' ['+e['material']+']')
                new_name=f"NEXT_ASSEMBLY_USAGE_OCCURRENCE('{key}','{desc}',''".encode('ascii')
                self.edits.append((a,b,prefix+new_name+use[tail:]))
                continue
            if e['replace']:
                self.retire_occurrence(e['id'])
            if 'shape' in e and e['shape'] not in self.parts:
                self.add_part(e['shape'], Path(paths[e['shape']]), e['item'])
            new[e['id']] = self.place(e)
        assert set(new) == set(plan['ids'])
        from vision_axes import place_vision
        place_vision(self, plan, new)
        self.host_lists()
        old_defs = {p:r for p,r,_ in self.original.values()}
        new_defs = {p:r for p,r,_ in new.values()}
        removed = old_defs.keys() - new_defs.keys()
        dropped = set(old_defs.values()) - set(new_defs.values())
        legacy = {r for r in dropped if r < 20_000_000}
        if legacy:
            subprocess.run(['node', str(HERE/'archive.mjs'), str(self.repo), str(self.out),
                            *map(str,sorted(legacy))],check=True)
            for r in legacy:
                span = load(self.out/f'base/{r}.span')
                self.meta['ranges'].remove(span)
                self.meta['length'] -= span[1]-span[0]
        for pd in sorted(removed):
            r = old_defs[pd]
            self.retire_product(pd, r, r in dropped)
            dropped.discard(r)
        assert not dropped
        for field in ('parts','analytic'):
            self.meta[field] = len(new)
        self.meta['sourceR14'] += sum(r<20_000_000 for p,r,o in new.values()) - sum(
            r<20_000_000 for p,r,o in self.original.values())
        self.meta['custom'] = len(new)-self.meta['sourceR14']
        self.meta['definitions'] += len(self.parts)-len(removed)
        self.meta['highestEntity'] = self.nr
        self.meta['stepHash'] = None
        last = self.raw.rfind(b'ENDSEC;')
        self.edits.append((last,last,self.extra))
        target = self.out/'Onyx-27.delta.bin'
        with target.open('wb') as f:
            with gzip.GzipFile(filename='', mode='wb', fileobj=f, compresslevel=6, mtime=0) as g:
                cursor = 0
                for a,b,data in sorted(self.edits):
                    assert cursor <= a <= b
                    g.write(memoryview(self.raw)[cursor:a])
                    g.write(data)
                    cursor = b
                g.write(memoryview(self.raw)[cursor:])
                self.meta['length'] += g.tell()-len(self.raw)
        self.meta['compressed'] = target.stat().st_size
        save(self.out/'Onyx-27.json',self.meta)
        save(self.out/'native.json',self.report)


def assemble(repo, out):
    with original(repo,out) as raw:
        Builder(repo,out,raw).render(load(out/'plan.json'),load(out/'sources.json'))
    subprocess.run(['node', str(HERE/'seal.mjs'), str(repo), str(out)], check=True)
