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
# The sleeves moved from the arm manifest to the tower manifest. Keep
# their installed mesh order for the inspector's contact traversal.
order=list(rows)
for side in 'LR':
    for key in ('DR-BUSH'+side+'-0','P30-OUT-'+side):
        order.remove(key)
        order.insert(order.index('P30-SHCS-'+side+'0'),key)
dest.write_text(json.dumps([rows[k] for k in order],indent=1),encoding='utf8')
