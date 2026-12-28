"""Low-load shield and transfer fasteners, 61330eb CAD.
Usage: python light_fasteners.py <verification/onyx27/lean/2f1e7cf.csv> <output-directory>.
Only existing envelopes are retained. Verify head profile, thread form, preload and
anti-galling treatment against physical hardware before release.
"""
import csv,json,sys
from pathlib import Path
source,dst=Path(sys.argv[1]),Path(sys.argv[2])
dst.mkdir(exist_ok=True,parents=True)
if source.is_dir():source=source/'lean'/'2f1e7cf.csv'
archive={k:(g,float(v),float(m)) for k,g,v,m,_ in list(csv.reader(source.open(encoding='utf-8-sig')))[1:]}
sets={
 'A04':['T%04d'%i for i in [*range(95,107),*range(109,121)]],
 'A03':['V20-C-BOLT'+s+'-'+str(i) for s in ['-1','1'] for i in range(2)]+['V20-F-BOLT-1','V20-F-BOLT1']
}
rows=[]
for group,keys in sets.items():
 old=new=stock=0.
 for key in keys:
  subsystem,v,w=archive[key]
  assert subsystem==group and v>0 and w>v*.0254**3*4430/.45359237,key
  if group=='A04':
   assert abs(v-({95:.004434,96:.013475,102:.101679,104:.101679}.get((int(key[1:])-95)%14+95,.004434 if int(key[1:])%2 else .013475)))<.00001,key
  else: assert abs(v-.023616)<.00001,key
  old+=w
  stock+=v*.0254**3*7850/.45359237
  new+=v*.0254**3*4430/.45359237
  rows.append(dict(id=key,stockOnly=True,material='Ti-6Al-4V Grade 5',density=4430,
      review='Specify certified Grade 5 titanium. Preserve original bearing surface, head height, thread and grip as applicable. Qualify preload and anti-galling process against the actual mating stock. Check shield pull-through and bracket slip.'))
 print(group,len(keys),'old lb',round(old,6),'new lb',round(new,6),'ledger saving',round(old-new,6),'vs steel by volume',round(stock-new,6))
assert len(set(r['id'] for r in rows))==30
(dst/'manifest.json').write_bytes((json.dumps(rows,indent=1)+'\n').encode())
