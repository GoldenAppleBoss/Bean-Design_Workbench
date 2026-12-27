"""Apply selected revision manifests in order, preserving original occurrence order."""
import sys,json
from pathlib import Path
dest=Path(sys.argv[1])
rows={}
for f in map(Path,sys.argv[2:]):
    edits=json.loads(f.read_text(encoding='utf-8-sig'))
    assert len(set(r['id'] for r in edits))==len(edits)
    for r in edits:
        if 'file' in r:
            src=(f.parent/r['file']).resolve()
            assert src.is_file(),src
            r['file']=str(src)
        rows[r['id']]=r
assert all(rows['DR-DOWEL'+s+'-0']['remove'] for s in 'LR')
assert not any(k.startswith(('BOX-S','BOND-S')) for k in rows)
dest.write_text(json.dumps(list(rows.values()),indent=1),encoding='utf8')
