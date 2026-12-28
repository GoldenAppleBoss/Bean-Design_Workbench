"""Independent installed-part and physical-response checks for Summit H.

From the Workbench root, use Python with OCP and a Node executable on PATH.
python -B src/lowline/review-h/audit.py dist/assets/lowline/Lowline-Summit-H.step.gz dist/assets/lowline/summit-h.json checks-h-packaging.json

All CG and dynamics calculations are software estimates. None certify hardware.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import drive
import retainer
from physical import read_step

HERE = Path(__file__).resolve().parent


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def main():
    if not __debug__:
        raise ValueError('Use Python without optimization so the STEP checks run')
    step, register, output = map(Path, sys.argv[1:4])
    source = register.read_bytes()
    data = json.loads(source)
    parts = {p['id']:p for p in data['parts']}
    if len(parts) != len(data['parts']) or data['revision'] != 'summit-h':
        raise ValueError('Expected unique Summit H parts')
    needed = drive.NAMES | retainer.NAMES
    if not needed <= parts.keys():
        raise ValueError(sorted(needed-parts.keys()))
    signature, shapes = read_step(step, needed)
    print('Imported', len(shapes), 'named occurrences from',signature,flush=True)
    result = dict(step_sha256=signature, register_sha256=hashlib.sha256(source).hexdigest(), names=sorted(shapes),
        units='Lengths in millimeters unless specified. Dynamic times in seconds.',
        open=[], release_holds=[], scope='STEP mounted wheel and fork sweep against frame rails, fasteners and keeper, '
        'plus independent sheet contact reconstruction. Excludes manufacturing tolerances, '
        'thermal growth, shaft retention and dynamic impacts.')
    result['instruments'] = {f.name:digest(f) for f in HERE.iterdir() if f.suffix in ('.cjs','.py')}

    def check(value, message):
        if not value:
            result['open'].append(message)
            print('OPEN',message,flush=True)

    for mod in [drive,retainer]:
        mod.inspect(shapes,parts,result,check)
        print(mod.__name__,len(result['open']),'findings',flush=True)
    replay = subprocess.check_output(['node',str(HERE/'replay.cjs'),str(register)],
                                    input=json.dumps(result['keeper']).encode())
    result['physics'] = json.loads(replay)
    result['open'].extend(result['physics']['open'])
    # A correctly detected fault confirms the instrument works. Retain
    # actual hardware and operating limitations separately from test errors.
    nominal = [k for k,row in result['modules'].items()
               if row['motor_case_fit']['nominal_intersection']]
    if nominal:
        result['release_holds'].append({
            'corners':nominal, 'issue':'Nominal motor casing interference',
            'evidence':'See motor_case_fit. A point interior to both solids proves interference. '
                       'The clocking test uses every yaw that registers all three captive screws.',
            'actions':[
                'Keep the original motor and housing geometry. Confirm motor revisions, '
                'register spacing and tolerances with the module supplier.',
                'Gauge actual clearance on an unpowered, fully seated assembly. Check shaft, '
                'pilot, temperature and fastener margins before release.',
                'If clearance is insufficient, verify a supplier-approved motor pairing or '
                'repackage the chassis for a different module and repeat the installed checks. '
                'Equal shims move both motors axially and preserve their center spacing.']})
    misses = [k for k,v in result['physics']['trials'].items()
              if '_offset_' in k and v['crossings']<6]
    if misses:
        result['release_holds'].append({'trials':misses, 'issue':'Off-center pickup failure',
            'actions':['Measure alignment sensitivity and verify recentering before pickup.']})
    result['physics']['limits'] = (
        'Recomputed forces check implementation consistency. Contact constants need bench data. '
        'Compare half_step with nominal before using peak force estimates for sizing.')
    check(digest(register)==result['register_sha256'],'Register changed during review')
    print('Roof force peaks, N', {k:v['peak_N'] for k,v in result['physics']['trials'].items()})
    output.write_bytes((json.dumps(result,indent=1,allow_nan=False)+'\n').encode())
    print('Complete. Findings',result['open'], 'Release holds', [h['issue'] for h in result['release_holds']])
    return bool(result['open'])


if __name__ == '__main__':
    sys.exit(main())
