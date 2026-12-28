"""Weigh actual edited solids. Retain the existing component estimates elsewhere."""
from pathlib import Path
import csv,hashlib,sys,json,gzip,collections
from math import isclose
here=Path(__file__).resolve().parent
out=Path(sys.argv[1])
d=json.loads((out/'plan.json').read_bytes())
assert d['sha']==hashlib.sha256((out/'onyx-r9.bin').read_bytes()).hexdigest()
bom={r[0]:r for r in json.load(gzip.open(out/'onyx-r9.bin'))['items']}
edits={e['id']:e for e in d['edits']}
original={k:(s,float(w),float(v),b) for k,s,v,w,b in list(csv.reader((here/'2f1e7cf.csv').open()))[1:]}
previous=collections.Counter()
final=collections.Counter()
masses={}
allocations={'S0461':.517/.45359237,'S0513':.335/.45359237,'VIS-L00':.3,'VIS-R11':.3,
             'H0758':.060/.45359237,'H0773':.060/.45359237,'N0001':.044/.45359237}
chain={k for k,r in bom.items() if '#25 single' in r[1] and 'Tsubaki RS25' in r[7]}
assert len(chain)==734
assert set(bom)==set(d['ids'])==(set(original)|set(edits))-set(d['removed'])
for k,(s,w,v,b) in original.items():previous[s]+=w
with (out/'mass.csv').open('w',encoding='utf8',newline='') as f:
    writer=csv.writer(f,lineterminator='\n')
    writer.writerow(['ID','Group','Component','Material or source','Volume in3','Dry lb','Delta lb','Basis'])
    for k in sorted(set(original)|set(bom)):
        s,w,v,b=original.get(k,('',0,None,None))
        n,mat,m='','',w
        if k not in bom:
            assert k in d['removed']
            m,v,b=0,0,'Removed'
        else:
            _,n,_,_,_,_,_,mat,group=bom[k][:9]
            assert not s or s==group
            s=group
            if k in edits:
                t=edits[k]
                if 'shape' in t:
                    v=json.loads((out/(t['shape']+'.json')).read_bytes())['volume']
                    b='STEP'
                else:
                    assert t['stockOnly']
                    b='Retained mesh'
                rho=float(t['density'])
                m=v*rho*.0254**3/.45359237
                b+=f' at {rho:g} kg/m3'
                assert v>0 and m>0 and 'excluded' not in original.get(k,('',0,0,''))[3]
            if k in ('S1250','S1286'):
                # Zero signed volume in the archived open mesh. Use its full envelope as an upper estimate.
                v=.442*.378*.18
                m=v*1410*.0254**3/.45359237
                b='POM envelope allowance'
            if k in chain:
                m=.094/48
                b='Tsubaki RS25 single, .094 lb/ft per 48 pitches'
            if mat=='Polyester webbing':
                # The legacy ledger costed these eight strap segments as aluminum.
                assert k in {'H0519','H0520','H0521','H0522','H0523','H0524','S0486','S0538'} and b=='Aluminum estimate'
                m=v*1430*.0254**3/.45359237
                b='Solid polyester envelope at 1430 kg/m3'
            if k in allocations:
                m=allocations[k]
                b='Vendor specification'
            masses[k]=m
            assert m>0 or ('excluded' in b or 'motor' in b.lower() or s=='A02'),(k,n,b)
        final[s]+=m
        writer.writerow([k,s,n,mat,round(v,7),round(m,7),round(m-w,7),b])
print(len(bom),'occurrences',len(edits),'edits',len(d['removed']),'retired')
for s in sorted(previous):print(s,round(previous[s],4),round(final[s],4),'saves',round(previous[s]-final[s],4))
print('Previous lb',previous.total(),'Revised dry lb',final.total(),'Balance lb',110-final.total())
(out/'mass.json').write_text(json.dumps(dict(sha=d['sha'],dryLb=final.total(),byID=masses),indent=1)+'\n',encoding='utf8')
