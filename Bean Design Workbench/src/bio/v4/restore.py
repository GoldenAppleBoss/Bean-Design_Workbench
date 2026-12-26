"""Restore BioBean's vendor geometry using the pinned sources.json.

Run python restore.py, then python build.py in this directory. Use --offline
for locally archived source files, or --check to verify without writing.
The optional --drawings includes the two reference PDFs for routed belts.
Generated belt paths use the dimensions in flow.py and need no STEP input.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import time
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent
HEADERS = {
    'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                   '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),
    'Accept': '*/*',
}


def check_bytes(raw, expected, label):
    if not expected or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError(f'{label} differs from the recorded supplier file. '
                         'Use the archived revision or review the new part before updating sources.json.')


def fetch(url):
    if not url.startswith('https://'):
        raise ValueError(f'Expected an HTTPS supplier link, got {url!r}')
    for retry in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS),
                                        timeout=180) as response:
                return response.read()
        except OSError:
            if retry == 2:
                raise
            time.sleep(2 ** retry)


def archived_step(raw, row):
    check_bytes(raw, row['archive_sha256'], row['step_url'])
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        matches = [n for n in archive.namelist() if Path(n).name == row['member']]
        if len(matches) != 1:
            raise ValueError(f"Missing or ambiguous STEP in {row['sku']} archive")
        return archive.read(matches[0])


def acquire(row, folder, offline=False):
    drawing = row['operation'] == 'routed'
    if drawing:
        checksum = row['drawing_sha256']
        name = 'drawings/' + checksum + '.pdf'
        url = row['drawing_url']
    else:
        name, checksum, url = row['local_file'], row['sha256'], row['step_url']
    path = folder / name
    if Path(name).is_absolute() or '..' in Path(name).parts:
        raise ValueError(f'Invalid relative path {name}')
    new = not path.is_file()
    if new:
        if offline:
            raise FileNotFoundError(f'Archived source missing at {path}')
        print('Fetching', row['sku'], url, flush=True)
        raw = fetch(url)
        if row.get('member'):
            raw = archived_step(raw, row)
    else:
        raw = path.read_bytes()
    check_bytes(raw, checksum, name)
    if drawing:
        if not raw.startswith(b'%PDF-'):
            raise ValueError(f'Invalid PDF at {path}')
    elif row['operation'] == 'mk5n':
        if b'**PARASOLID' not in raw[:256]:
            raise ValueError(f'Invalid Parasolid at {path}')
    elif b'ISO-10303-21' not in raw[:256] or b'END-ISO-10303-21' not in raw[-512:]:
        raise ValueError(f'Invalid or truncated STEP at {path}')
    if new:
        path.parent.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=path.parent) as tmp:
            written = Path(tmp) / path.name
            written.write_bytes(raw)
            written.replace(path)
    return path


def restore(rows, vendor, output):
    import cadquery as cq
    from repair import x60
    from import_electric import load as electrical_part
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as temp:
        tmp = Path(temp)
        stage = tmp / 'cache'
        stage.mkdir()
        module = False
        expected = []
        for key, row in rows.items():
            operation = row['operation']
            if operation in ('routed','dimensioned'):
                continue
            if not key.replace('-', '').isalnum():
                raise ValueError(f'Invalid component key {key}')
            path = vendor / row['local_file']
            expected.append(key)
            print('Importing', key, row['description'], flush=True)
            if operation == 'mk5n':
                if not module:
                    from import_mk5n import load
                    load(vendor, stage)
                    module = True
                continue
            if operation == 'planetaryx':
                if not (stage / 'PXout.brep').exists():
                    from import_px import extract_px
                    extract_px(path, stage)
                continue
            if operation == 'electric':
                shape = electrical_part(key, row, vendor)
            elif operation in ('import', 'repair', 'stock'):
                shape = cq.importers.importStep(str(path)).val()
                if operation == 'repair':
                    if key != '0940H':
                        raise ValueError(f'Unrecognized repair for {key}')
                    shape = x60(shape)
                    if not shape.isValid():
                        raise ValueError('Invalid X60 after shell repair')
            else:
                raise ValueError(f'Unknown operation {operation}')
            if not shape.Solids():
                raise ValueError(f'No solids imported from {path}')
            shape.exportBrep(str(stage / (key + '.brep')))
            del shape
        if any(not (stage / (key + '.brep')).stat().st_size for key in expected):
            raise ValueError('Empty output from CAD import')
        output.mkdir(parents=True, exist_ok=True)
        for key in expected:
            (stage / (key + '.brep')).replace(output / (key + '.brep'))
            (output / (key + '.pkl')).unlink(missing_ok=True)
    print('Restored', len(expected), 'BREP entries. Run python build.py next.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--vendor', type=Path, default=HERE.parent / 'vendor')
    parser.add_argument('--offline', action='store_true', help='Use only files already present')
    parser.add_argument('--drawings', action='store_true', help='Include optional belt drawings')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true', help='Read-only verification of existing sources')
    mode.add_argument('--download-only', action='store_true', help='Acquire and verify without CAD import')
    args = parser.parse_args()
    rows = json.loads((HERE / 'sources.json').read_text(encoding='utf-8'))
    seen = {}
    for key, row in rows.items():
        if row['operation']=='dimensioned' or (row['operation']=='routed' and (not args.drawings or not row.get('drawing_sha256'))):
            continue
        dest = row.get('local_file', row['drawing_url'])
        digest = row['sha256'] or row['drawing_sha256']
        if dest in seen:
            if seen[dest] != digest:
                raise ValueError(f'Conflicting digest for {dest}')
            continue
        acquire(row, args.vendor, args.offline or args.check)
        seen[dest] = digest
    print('Verified', len(seen), 'distinct supplier files.', flush=True)
    if not (args.check or args.download_only):
        restore(rows, args.vendor, HERE / 'cache')


if __name__ == '__main__':
    main()
