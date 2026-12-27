"""Compare a full inspector log against the two original clocks per pickup and all previous durations."""
import json
import sys
from pathlib import Path
import hashlib
import subprocess

root=Path(__file__).resolve().parents[3]
def release(file):
    return json.loads((root/file).read_bytes())
def baseline(file):
    return json.loads(subprocess.check_output(['git','-C',str(root),'show','2f1e7cf:./'+file]))
def sha(file):
    return hashlib.sha256((root/file).read_bytes()).hexdigest()

log='verification/onyx27/scoring-results.json'
current=release(log)
before=baseline(log)['browser']
runs=current['browser']
if len(sys.argv)>1:
    runs=[json.loads(line) for f in sys.argv[1:] for line in Path(f).read_text(encoding='utf-8-sig').splitlines() if line.startswith('{')]
assert len(runs)==len(before)==43
old={r['name']:r for r in before}
by_name={r['name']:r for r in runs}
assert len(old)==43 and by_name.keys()==old.keys()
assert current['inspector_sha256']==sha('src/crystal/Onyx-27.html')==sha('dist/play/Onyx-27.html')
assert current['cad_sha256']==sha('src/crystal/onyx-r9.bin')
assert current['step_sha256']==release('dist/step/Onyx-27.json')['stepHash']
pickup=baseline('src/onyx-intake/pickup-results.json')['results']
assert len(pickup)==31
assert release('src/onyx-intake/pickup-results.json')['results']==pickup
for n,row in by_name.items():
    assert row['done'] and not row['blocked'] and not row['skips'],n
    assert row['field']==old[n]['field'] and row['time']<=old[n]['time'],n
    if 'supported' in old[n]:
        assert row['supported'] and row['latch']==old[n]['latch'],n
        assert not row['failure'] and not row['clipped'] and abs(row['tray'])<.004,n
    elif 'placed' in old[n]:
        assert row['placed'] and not row['maxTray'] and not row['tray'],n
        assert row['peakTravel']>=old[n]['peakTravel']-.01,n
        if n.startswith('gem'):
            assert row['lockedSeconds']>.4 and row['pinErrorIn']<.0003 and row['released'],n
for scenario in pickup:
    key=scenario['start']
    r=by_name[key]
    assert r['handoff']==scenario['inspector_handoff_s']<1.3,key
    assert r['time']==scenario['inspector_completed_s'],key
    assert r['surfaceChecks']>0 and not r['escape'] and 0<=r['rise']<.25,key
print('43 simulations, 31 identical pickup times, 8 scoring and 4 climb cases')
