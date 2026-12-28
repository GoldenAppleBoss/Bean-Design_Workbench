"""Re-specify removable fasteners and compression sleeves with the same fits."""
from pathlib import Path
import json,sys,csv
root,out=map(Path,sys.argv[1:])
out.mkdir(exist_ok=True,parents=True)
orig={k:(g,float(v),float(w),b) for k,g,v,w,b in list(csv.reader((root/'lean'/'2f1e7cf.csv').open()))[1:]}
sleeves=['H0625','H0626','H0629','H0630']
screws=['H%04d'%i for i in (508,509,511,512,514,515,517,518,526,527,528,529,540,541,542,543,537,538,551,552,113,114,118,119,871,872,874,875)]
screws+=['S1235','S1238','S1271','S1274']
screws+=['V17R2P1_B79','V17R2P1_B82','V17R2P2_B91','V17R2P2_B94']
for side,start in [('L',147),('R',116)]:
    screws+=[f'V17HTB_{side}_B{start+3*i}' for i in range(4)]
for side,start in [('L',31),('R',5)]:
    screws+=[f'V17K44_ST_{side}1_B{start+3*i}' for i in range(2)]
screws+=[f'V21-MPL-{i}' for i in range(4)]
assert len(set(screws))==len(screws)
edits=[]
saved=0
for k in sleeves+screws:
    g,v,w,b=orig[k]
    assert g in ('A01','A03','A07') and '7850' in b,(k,g,b)
    saved+=w-v*4430*.0254**3/.45359237
    review=('Finish both faces parallel after turning, preserve bore offset. Check full seating and preload loss.' if k in sleeves else
            'Certified Grade 5 socket screw to the original grip, thread, head and recess. Confirm torque with compatible anti-gall lubricant and test pull-through and preload.')
    edits.append(dict(id=k,stockOnly=True,material='Ti-6Al-4V Grade 5',density=4430,review=review))
print('Grade 5',len(edits),saved)
(out/'manifest.json').write_text(json.dumps(edits,indent=1)+'\n')
