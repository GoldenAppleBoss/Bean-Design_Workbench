"""Extract genuine subassemblies from a conventional AP214/AP242 STEP file.

Usage: python split-assembly.py Robot.step staging/team-year [--compact] [--gzip-stage] [--validate]
Dependency-free extraction. Optional validation requires cadquery-ocp.

Each output has one PRODUCT_DEFINITION root, in that definition's own
coordinate frame. Internal occurrences, transforms, units and geometry retain
their source entity numbers. The manifest records the original assembly paths.
No guessing by part name, remeshing, flattening or duplicating shared parts.
"""

import argparse
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, as_completed
from contextlib import ExitStack, contextmanager
from functools import lru_cache
import gzip
from hashlib import sha256
import json
import math
import mmap
from pathlib import Path
import re
import shutil
import struct
import tempfile
import time


# A reference inside a quoted product name (e.g. "#10-32") is just text.
LITERAL = re.compile(rb"'(?:[^']|'')*'|/\*.*?\*/", re.S)
REFERENCE = re.compile(rb"#(\d+)")
RECORD = re.compile(
    rb"#(\d+)\s*=\s*((?:[^;'/]|'(?:[^']|'')*'|/\*.*?\*/|/(?!\*))*)\s*;", re.S
)
SPACE = re.compile(rb"(?:\s|/\*.*?\*/)*", re.S)
END = re.compile(rb"ENDSEC\s*;\s*END-ISO-10303-21\s*;\s*\Z", re.I)
USAGE = b"NEXT_ASSEMBLY_USAGE_OCCURRENCE"
PRESENTATION = b"MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION"
# Reverse edges needed in addition to direct STEP references. Importantly,
# never walk from a child to its incoming occurrence or from a transformed
# relationship to its parent representation.
ATTACH = {
    USAGE: 0,
    b"PRODUCT_DEFINITION_SHAPE": -1,
    b"CONTEXT_DEPENDENT_SHAPE_REPRESENTATION": -1,
    b"SHAPE_DEFINITION_REPRESENTATION": 0,
    b"SHAPE_REPRESENTATION_RELATIONSHIP": 0,
    b"STYLED_ITEM": -1,
}


def refs(record):
    if b"'" in record or b"/*" in record:
        record = LITERAL.sub(b"", record)
    return [int(i) for i in REFERENCE.findall(record)]


def strings(record):
    return [
        s[1:-1].replace(b"''", b"'").decode("utf8", "replace")
        for s in LITERAL.findall(record)
        if s.startswith(b"'")
    ]


class CompactIndex:
    """Disk-backed STEP offsets in sparse pages. Keep graph links in RAM."""

    PAGE = 1 << 17
    SLOT = struct.Struct("<QQ")

    def __init__(self, source, directory, stack):
        stream = stack.enter_context(source.open("rb"))
        self.data = stack.enter_context(
            mmap.mmap(stream.fileno(), 0, access=mmap.ACCESS_READ)
        )
        self.directory, self.stack = directory, stack
        self.pages, self.graph_keys, self.count = {}, [], 0

    def store(self, key, start, size):
        number, slot = divmod(key, self.PAGE)
        if number not in self.pages:
            n = self.PAGE * self.SLOT.size
            check_space(self.directory, n)
            handle = self.stack.enter_context(
                tempfile.TemporaryFile(dir=self.directory)
            )
            handle.truncate(n)
            self.pages[number] = self.stack.enter_context(mmap.mmap(handle.fileno(), n))
        page = self.pages[number]
        offset = slot * self.SLOT.size
        if self.SLOT.unpack_from(page, offset)[0]:
            raise ValueError(f"Duplicate entity #{key}")
        self.SLOT.pack_into(page, offset, start, size)
        self.count += 1

    def __len__(self):
        return self.count

    def __getitem__(self, key):
        number, slot = divmod(key, self.PAGE)
        page = self.pages.get(number)
        if page is not None:
            start, size = self.SLOT.unpack_from(page, slot * self.SLOT.size)
            if start:
                return self.data[start : start + size]
        raise KeyError(key)


class CompactSet:
    """One byte per entity in visited ID ranges. Iteration is already sorted."""

    def __init__(self):
        self.pages = {}

    def __contains__(self, key):
        page, slot = divmod(key, CompactIndex.PAGE)
        return page in self.pages and self.pages[page][slot]

    def add(self, key):
        page, slot = divmod(key, CompactIndex.PAGE)
        if page not in self.pages:
            self.pages[page] = bytearray(CompactIndex.PAGE)
        self.pages[page][slot] = 1

    def __iter__(self):
        for page in sorted(self.pages):
            flags = self.pages[page]
            i = flags.find(1)
            while i >= 0:
                yield page * CompactIndex.PAGE + i
                i = flags.find(1, i + 1)


def parse(data, compact=None):
    start = re.search(rb"(?im)^\s*DATA\s*;", data)
    if not start or not data[:128].lstrip().upper().startswith(b"ISO-10303-21;"):
        raise ValueError("Expected an ISO 10303-21 STEP file with a DATA section")
    records = {} if compact is None else compact
    offset = start.end()
    while True:
        offset = SPACE.match(data, offset).end()
        m = RECORD.match(data, offset)
        if not m:
            if END.match(data, offset):
                return data[: start.end()] + b"\n", records
            raise ValueError(f"Unsupported or incomplete STEP data at byte {offset}")
        key = int(m[1])
        if compact is not None:
            compact.store(key, m.start(2), m.end(2) - m.start(2))
            kind = m[2].partition(b"(")[0].strip().upper()
            if kind in ATTACH or kind in (
                PRESENTATION,
                b"APPLICATION_PROTOCOL_DEFINITION",
            ):
                compact.graph_keys.append(key)
        else:
            if key in records:
                raise ValueError(f"Duplicate entity #{key}")
            records[key] = m[2]
        offset = m.end()


class Assembly:
    def __init__(self, source, compact=None):
        data = source.read_bytes() if compact is None else compact.data
        self.source = dict(
            filename=source.name, sha256=sha256(data).hexdigest(), bytes=len(data)
        )
        self.header, self.records = parse(data, compact)
        self.outgoing = defaultdict(list)
        self.incoming = defaultdict(list)
        self.links = defaultdict(list)
        self.presentations = {}
        self.protocols = []
        self.occurrences = {}
        graph = (
            self.records.items()
            if compact is None
            else ((i, compact[i]) for i in compact.graph_keys)
        )
        for key, record in graph:
            kind = record.partition(b"(")[0].strip().upper()
            if kind in ATTACH:
                ids = refs(record)
                self.links[ids[ATTACH[kind]]].append(key)
                if kind == USAGE:
                    parent, child = ids[:2]
                    labels = strings(record)
                    label = next((s for s in labels[1:] + labels[:1] if s.strip()), "")
                    self.occurrences[key] = dict(
                        id=key, parent=parent, child=child, name=label
                    )
                    self.outgoing[parent].append(child)
                    self.incoming[child].append(key)
            elif kind == PRESENTATION:
                self.presentations[key] = refs(record)
            elif kind == b"APPLICATION_PROTOCOL_DEFINITION":
                self.protocols.append(key)
        self.roots = sorted(self.outgoing.keys() - self.incoming.keys())
        if not self.roots:
            raise ValueError(
                "No assembly roots found. Retain the original STEP, do not invent subsystems."
            )
        self.paths = defaultdict(list)
        for root in self.roots:
            self.trace(root, [])
        if self.outgoing.keys() - self.paths.keys():
            raise ValueError("Disconnected cycle in assembly hierarchy")

    def children(self, key):
        return sorted(set(self.outgoing[key]).intersection(self.outgoing))

    def trace(self, key, ancestors):
        if key in ancestors:
            raise ValueError(f"Cyclic assembly #{key}")
        path = ancestors + [key]
        self.paths[key].append(path)
        for child in self.children(key):
            self.trace(child, path)

    @lru_cache(maxsize=None)
    def leaves(self, key):
        if key not in self.outgoing:
            return 1
        return sum(self.leaves(child) for child in self.outgoing[key])

    def describe(self, key):
        # Onshape's HOOPS export often labels the PRODUCT itself '0'.
        # The occurrence carries the human-readable mechanism name.
        formation = refs(self.records[key])[0]
        product = refs(self.records[formation])[0]
        labels = strings(self.records[product])
        candidates = [
            re.sub(r"\s*<\d+>$", "", self.occurrences[i]["name"])
            for i in self.incoming[key]
        ]
        # Some exporters only put an ordinal in the usage ID. Prefer the
        # source PRODUCT name over an ordinal while retaining both in the data.
        candidates = (
            [s for s in candidates if not s.isdecimal()] + labels[1::-1] + candidates
        )
        name = next(
            (s.strip() for s in candidates if s.strip() not in ("", "0")), f"PD-{key}"
        )
        return dict(
            id=key,
            name=name,
            leaf_occurrences=self.leaves(key),
            children=self.children(key),
            parent_ids=sorted(
                {self.occurrences[i]["parent"] for i in self.incoming[key]}
            ),
            paths=self.paths[key],
            occurrences=[self.occurrences[i] for i in self.incoming[key]],
        )

    def extract(self, root):
        return b"".join(self.chunks(root))

    def chunks(self, root):
        compact = isinstance(self.records, CompactIndex)
        keep = CompactSet() if compact else set()
        pending = [root] + self.protocols

        def expand():
            while pending:
                i = pending.pop()
                if i in keep:
                    continue
                keep.add(i)
                try:
                    pending.extend(refs(self.records[i]))
                except KeyError as exc:
                    raise ValueError(
                        f"Missing reference #{i} in assembly #{root}"
                    ) from exc
                pending.extend(self.links.get(i, ()))

        expand()
        overrides = {}
        # Include only the retained styles in each global presentation list.
        for i, ids in self.presentations.items():
            styles = [b"#%d" % j for j in ids[:-1] if j in keep]
            if styles:
                overrides[i] = (
                    PRESENTATION + b"('',(" + b",".join(styles) + b"),#%d)" % ids[-1]
                )
                keep.add(i)
                pending.append(ids[-1])
        expand()
        actual = {i for i in self.occurrences if i in keep}
        expected = {
            i
            for i, occ in self.occurrences.items()
            if any(root in path for path in self.paths[occ["parent"]])
        }
        if actual != expected:
            raise ValueError(
                f"Cross-assembly references at #{root}: {sorted(expected ^ actual)[:10]}"
            )
        result = bytearray(self.header)
        for key in keep if compact else sorted(keep):
            record = overrides.get(key) or self.records[key]
            result.extend(b"#%d=" % key + record + b";\n")
            if len(result) >= 1 << 20:
                yield result
                result = bytearray()
        result.extend(b"ENDSEC;\nEND-ISO-10303-21;\n")
        yield result


@contextmanager
def checked_step(path, digest, size):
    """OCCT needs a plain file. Expand only this check's input, bounded by the
    declared STEP byte count. Clean up on malformed input and kernel errors."""
    with ExitStack() as cleanup:
        output = None
        raw = path
        compressed = path.suffix == ".gz"
        if compressed:
            if not isinstance(size, int) or not 0 < size <= 4 << 30:
                raise ValueError("Invalid staged STEP size")
            check_space(path.parent, size)
            scratch = cleanup.enter_context(
                tempfile.TemporaryDirectory(dir=path.parent)
            )
            raw = Path(scratch) / "validation.step"
        checksum = sha256()
        total = 0
        with ExitStack() as handles:
            if compressed:
                output = handles.enter_context(raw.open("xb"))
            stream = handles.enter_context(
                gzip.open(path, "rb") if compressed else path.open("rb")
            )
            for chunk in iter(lambda: stream.read(1 << 20), b""):
                total += len(chunk)
                if size is not None and total > size:
                    raise ValueError("Staged STEP exceeds declared size")
                checksum.update(chunk)
                if output is not None:
                    output.write(chunk)
        if (size is not None and total != size) or checksum.hexdigest() != digest:
            raise ValueError("Staged STEP digest mismatch")
        yield raw


def validate(path, digest, size=None):
    """Read through an independent kernel. This checks import, not manufacturability."""
    from OCP.Bnd import Bnd_Box
    from OCP.BRepBndLib import BRepBndLib
    from OCP.IFSelect import IFSelect_RetDone
    from OCP.STEPControl import STEPControl_Reader
    from OCP.TopAbs import TopAbs_FACE, TopAbs_SOLID
    from OCP.TopExp import TopExp_Explorer

    reader = STEPControl_Reader()
    with checked_step(path, digest, size) as raw:
        if reader.ReadFile(str(raw)) != IFSelect_RetDone or reader.TransferRoots() != 1:
            raise ValueError("Expected a single transferable assembly root")
    shape = reader.OneShape()
    if shape.IsNull():
        raise ValueError("Empty shape")
    exp = TopExp_Explorer(shape, TopAbs_SOLID)
    count = 0
    while exp.More():
        count += 1
        exp.Next()
    box = Bnd_Box()
    # Conservative bounds. Exact extrema on some vendor spline faces can
    # dominate read-back time, and these boxes are not machining dimensions.
    BRepBndLib.Add_s(shape, box, False)
    bounds = list(box.Get())
    # Surface-only vendor exports can be inspected but have no verified solid
    # volume. A point, standalone curve or empty assembly must still fail.
    result = dict(solids=count, bounds_mm=bounds, ok=all(map(math.isfinite, bounds)))
    if count == 0:
        exp = TopExp_Explorer(shape, TopAbs_FACE)
        faces = 0
        while exp.More():
            faces += 1
            exp.Next()
        result.update(
            geometryKind="surface" if faces else "empty",
            faces=faces,
            ok=result["ok"] and faces > 0,
        )
    return result


def check_space(directory, size):
    if shutil.disk_usage(directory).free < size + (32 << 20):
        raise OSError(f"Insufficient staging space in {directory}")


def write_chunks(path, chunks):
    digest = sha256()
    size = 0
    temp = tempfile.NamedTemporaryFile(dir=path.parent, delete=False)
    partial = Path(temp.name)
    try:
        with temp, ExitStack() as stack:
            stream = temp
            if path.suffix == ".gz":
                stream = stack.enter_context(
                    gzip.GzipFile(
                        filename="", fileobj=temp, mode="wb", compresslevel=3, mtime=0
                    )
                )
            for chunk in chunks:
                check_space(path.parent, len(chunk))
                stream.write(chunk)
                digest.update(chunk)
                size += len(chunk)
        # Sync clients may briefly hold a newly closed file on Windows.
        for attempt in range(7):
            try:
                partial.replace(path)
                break
            except PermissionError as exc:
                if getattr(exc, "winerror", None) not in (5, 32, 33) or attempt == 6:
                    raise
                time.sleep(0.05 * (2**attempt))
        return size, digest.hexdigest()
    finally:
        partial.unlink(missing_ok=True)


def write(path, data):
    write_chunks(path, [data])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument(
        "--compact",
        action="store_true",
        help="map source read-only and use a temporary disk-backed STEP index",
    )
    parser.add_argument(
        "--gzip-stage",
        action="store_true",
        help="stream each staged STEP to gzip, retaining uncompressed hashes and byte counts",
    )
    parser.add_argument(
        "--validate", action="store_true", help="read every split with cadquery-ocp"
    )
    parser.add_argument(
        "--validate-staged",
        action="store_true",
        help="check an existing manifest and write a copy to validated.json",
    )
    parser.add_argument(
        "--jobs",
        type=int,
        default=1,
        choices=range(1, 9),
        help="concurrent kernel readers, each may require substantial memory",
    )
    parser.add_argument(
        "--top-only", action="store_true", help="only write immediate subassemblies"
    )
    args = parser.parse_args()
    if args.validate or args.validate_staged:
        import OCP.STEPControl  # fail before extracting if missing
    target = args.destination
    target.mkdir(parents=True, exist_ok=True)
    if args.validate_staged:
        manifest = json.loads((target / "manifest.json").read_bytes())
        if sha256(args.source.read_bytes()).hexdigest() != manifest["source"]["sha256"]:
            raise ValueError("Staging manifest belongs to another source STEP")
        check_all(manifest, target, target / "validated.json", args.jobs, args.source)
        return
    with ExitStack() as stack:
        compact = CompactIndex(args.source, target, stack) if args.compact else None
        model = Assembly(args.source, compact)
        manifest = split(model, target, args.top_only, args.gzip_stage)
        model.leaves.cache_clear()
        del model
    if args.validate:
        check_all(manifest, target, target / "manifest.json", args.jobs, args.source)


def split(model, target, top_only, gzip_stage=False):
    manifest = dict(
        source=model.source,
        roots=model.roots,
        root_details=[model.describe(i) for i in model.roots],
        assemblies=[],
    )

    # A standalone mechanism can be a single explicit assembly of placed
    # components. Preserve its actual usages without generating part-level
    # assemblies. Rootless or flattened STEP files never enter this branch.
    if len(model.roots) == 1 and not manifest["root_details"][0]["children"]:
        root = model.roots[0]
        placements = list(model.occurrences.values())
        if not placements or any(o["parent"] != root for o in placements):
            raise ValueError("Incomplete direct-part assembly")
        for product in {root, *(o["child"] for o in placements)}:
            record = model.records[product]
            if not re.match(rb"PRODUCT_DEFINITION\s*\(", record, re.I):
                raise ValueError(f"Expected a product definition at #{product}")
        manifest["root_details"][0]["direct_placements"] = placements

    print(
        f"{len(model.records)} entities, {len(model.occurrences)} occurrences",
        flush=True,
    )
    for i in sorted(model.paths, key=lambda k: (min(map(len, model.paths[k])), k)):
        if i in model.roots or (
            top_only and not any(len(p) == 2 for p in model.paths[i])
        ):
            continue
        row = model.describe(i)
        if top_only:
            row["nested_children"] = row["children"]
            row["children"] = []
            row["parent_ids"] = [p for p in row["parent_ids"] if p in model.roots]
            row["paths"] = [p for p in row["paths"] if len(p) == 2]
        slug = re.sub("[^A-Za-z0-9.-]+", "-", row["name"]).strip(".-")[:70]
        filename = f"PD-{i}-{slug}.step" + (".gz" if gzip_stage else "")
        size, digest = write_chunks(target / filename, model.chunks(i))
        row.update(file=filename, bytes=size, sha256=digest)
        manifest["assemblies"].append(row)
        print(f"{filename}  {size} B", flush=True)
    write(target / "manifest.json", (json.dumps(manifest, indent=2) + "\n").encode())
    return manifest


def check_all(manifest, target, output, jobs, source=None):
    failed = []
    rows = manifest["assemblies"]
    if (
        not rows
        and len(manifest["root_details"]) == 1
        and manifest["root_details"][0].get("direct_placements")
    ):
        root = manifest["root_details"][0]
        root["validation"] = validate(
            source, manifest["source"]["sha256"], manifest["source"]["bytes"]
        )
        write(output, (json.dumps(manifest, indent=2) + "\n").encode())
        if not root["validation"]["ok"]:
            raise SystemExit("Standalone assembly read-back failed")
        return
    for row in rows:
        file = row["file"]
        if not re.fullmatch(r"PD-\d+-[A-Za-z0-9.-]*\.step(?:\.gz)?", file):
            raise ValueError("Expected a staged STEP file")
        row.pop("validation", None)
    write(output, (json.dumps(manifest, indent=2) + "\n").encode())
    with ProcessPoolExecutor(max_workers=jobs) as pool:
        running = {
            pool.submit(
                validate, target / row["file"], row["sha256"], row["bytes"]
            ): row
            for row in rows
        }
        for future in as_completed(running):
            row = running[future]
            try:
                result = future.result()
            except Exception as exc:
                result = dict(ok=False, error=str(exc))
            row["validation"] = result
            write(output, (json.dumps(manifest, indent=2) + "\n").encode())
            print(f"#{row['id']} {result}", flush=True)
            if not result["ok"]:
                failed.append(row["id"])
    if failed:
        raise SystemExit(f"Read-back failed for {failed}")


if __name__ == "__main__":
    main()
