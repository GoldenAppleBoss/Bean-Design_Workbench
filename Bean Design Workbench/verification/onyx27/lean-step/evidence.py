"""Summarize the sealed STEP graph, the paired CAD models and native re-import checks."""
import csv
import hashlib
import json
from pathlib import Path
import sys


def checksum(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def summarize(folder):
    read=lambda name: json.loads((folder/name).read_bytes())
    meta, plan, solids = read('Onyx-27.json'), read('plan.json'), read('native.json')
    assert meta['sha']==plan['sha']==checksum(folder/'onyx-r9.bin')
    assert len(meta['stepHash'])==64 and meta['parts']==meta['analytic']==len(plan['ids'])
    assert meta['compressed']==(folder/'Onyx-27.delta.bin').stat().st_size
    by_id={row['id']:row for row in plan['edits']}
    def items(name):
        with (folder/name).open(encoding='utf-8-sig',newline='') as f:
            return list(csv.reader(f))[1:]
    for name in ('r9-parts.csv','Onyx-27.csv'):
        old=items('base/'+name)
        current=items(name)
        assert [row[0] for row in current]==plan['ids']
        unchanged=retained=0
        assert len({r[0] for r in current})==len(current)
        by_key={r[0]:r for r in current}
        for i,row in enumerate(old):
            key=row[0]
            if key in plan['removed']:
                continue
            retained+=1
            assert key in by_key
            if key not in by_id:
                unchanged+=1
                assert row==by_key[key]
        assert retained==len(old)-len(plan['removed'])
        assert unchanged==retained-sum(bool(e['replace']) for e in by_id.values())
    assert len(solids)==len({e['shape'] for e in plan['edits'] if 'shape' in e})
    for row in plan['edits']:
        if 'shape' not in row:
            assert row.get('source')
            continue
        part=solids[str(row['item'][3])]
        assert part['faces']>0 and part['volumeIn3']>0 and part['areaIn2']>0
        assert Path(part['source']).name==part['source']
    return dict(sha256={name:checksum(folder/name) for name in (
        'onyx-r9.bin','onyx-match.bin','r9-parts.csv','Onyx-27.csv','Onyx-27.delta.bin')},
        stepSHA256=meta['stepHash'], stepBytes=meta['length'], stepNativeSolids=meta['solids'],
        occurrenceCount=meta['parts'], subsystems=meta['subsystems'], productDefinitions=meta['definitions'],
        unchanged=unchanged, retained=retained, retired=plan['removed'],
        replaced=sorted(k for k,e in by_id.items() if e['replace']),
        additions=sum(not e['replace'] for e in plan['edits']), nativeReimport=solids)


if __name__=='__main__':
    folder=Path(sys.argv[1])
    data=summarize(folder)
    (folder/'evidence.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
    print('Verified both CSV occurrence lists and',len(data['nativeReimport']),'rebuilt native shapes.')
