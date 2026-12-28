"""Specify grade 5 pins, seat washers and socket screws on original datums.
python fittings.py <verification/onyx27> <output>
"""
import csv,itertools,json,sys
from pathlib import Path
root,out=map(Path,sys.argv[1:])
out.mkdir(exist_ok=True,parents=True)
src={k:(g,float(v),float(w),b) for k,g,v,w,b in list(csv.reader((root/'lean'/'2f1e7cf.csv').open()))[1:]}
pins=['S%04d'%(i+j) for i in (8,30,55,77) for j in (0,2,4,6)]
washers=['B%04d'%i for i in (35,38,41,49,52,55,63,66,69,77,80,83)]
screws=['B%04d'%i for i in (33,36,50,53,61,64,78,81)]
screws+=['H%04d'%i for i in (65,66,67,68,660,661,672,673,833,834)]
screws+=['V21-M3-'+''.join(t) for t in itertools.product('LR','GJ','AB','12')]
outset=[]
total=0
for group,keys,note in [
    ('Pins',pins,'Turn shoulder and finish to original grip and diameter after wear treatment. Check latch travel, galling, bearing wear and retention under a bumper proof load.'),
    ('Washers',washers,'Preserve seat OD, ID and grip. Inspect for dishing, fretting and embedding.'),
    ('Screws',screws,'Retain pitch, length, thread runout, drive and head form. Confirm certified proof load, lubricated torque, thread engagement and retained preload. Recheck loaded saddle slip.')]:
    delta=0
    for k in keys:
        g,v,w,b=src[k]
        assert g in ('A01','A05','A07') and '7850' in b and v>0 and w>0,k
        delta+=w-v*4430*.0254**3/.45359237
        outset.append(dict(id=k,stockOnly=True,material='Ti-6Al-4V Grade 5',density=4430,review=note))
    total+=delta
    print(group,len(keys),delta)
assert len(outset)==len({r['id'] for r in outset})==62
print('Total',len(outset),total)
(out/'manifest.json').write_bytes((json.dumps(outset,indent=1)+'\n').encode())
