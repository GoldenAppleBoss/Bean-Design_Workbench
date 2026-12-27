"""Combine lightening passes and the final joint corrections in order, without duplicate occurrences."""
from pathlib import Path
import json,sys
dest=Path(sys.argv[1])
all_rows={}
for name in sys.argv[2:]:
    f=Path(name).resolve()
    rows=json.loads(f.read_text(encoding='utf-8-sig'))
    assert len({r['id'] for r in rows})==len(rows)
    for row in rows:
        k=row['id']
        if k in all_rows:
            assert k in ['V17R2P1','V17R2P2','S0615','S0850','S0686','S0921','S2354'],k
        if 'file' in row:
            path=(f.parent/row['file']).resolve()
            assert path.exists(),path
            row['file']=str(path)
        all_rows[k]=row
assert not any(k.startswith(('BOX-S','BOND-S')) for k in all_rows)
assert all(all_rows[k].get('remove') for k in ('S0685','S0756','S0920','S0991','H0447','H0448'))
dest.write_text(json.dumps(list(all_rows.values()),indent=1),encoding='utf-8')
