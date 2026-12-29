"""Validate the delivered BioTurret prototype without suppressing failed controls."""
from pathlib import Path
import hashlib, csv, json, math, io, itertools
from collections import Counter
D=Path(__file__).resolve().parent
site=D/'site'
if not site.exists():site=D.parents[3]/'dist/play/bioturret-r4'
def read(f):return json.loads((D/f).read_bytes())
def rows(f):
 b=(D/f).read_bytes()
 try:s=b.decode('utf8')
 except UnicodeError:s=b.decode('cp1252')
 return list(csv.DictReader(io.StringIO(s)))
def sha(f):
 with (D/f).open('rb') as src:return hashlib.file_digest(src,'sha256').hexdigest()
weight={}
devices={}
for f in ('host/light/host.csv','host/light/drive.csv','cad/B-fixed.csv','cad/B-yaw.csv','panels/R4B-sponsors.csv'):
 a=rows(f)
 weight[f]={'parts':len(a),'g':sum(float(q['g']) for q in a if q.get('Kind','robot')=='robot')}
 for r in a:
  if r.get('Channel',''):
   devices[int(r['Channel'])]=r['Name']
  if r.get('source','')=='WCP-0941':
   devices[len(devices)]=r['name']
assert len(devices)==20 and sorted(devices)==list(range(20))
allowances={'main harness':745,'CAN and low-current':150,'feedback and sensing':150,'guards, retention, adhesion':255,'two additional REV-11-1855':88}
g=sum(q['g'] for q in weight.values())+sum(allowances.values())
assert 51000<g<=115*453.59237
assert sum(v['parts'] for v in weight.values())==2401
fixed=read('cad/references-final.json')
assert fixed['occurrencesIncludingAssemblyNodes']==2407 and fixed['unresolved']==fixed['duplicates']==0
manifest=read(site/'step/manifest.json')
sha256=hashlib.sha256()
for row in manifest['files']:
 b=(site/'step'/row['name']).read_bytes()
 assert hashlib.sha256(b).hexdigest()==row['sha256'] and len(b)==row['bytes']
 sha256.update(b)
assert sha256.hexdigest()==manifest['sha256']==read('cad/package.json')[manifest['name']]
capture=read('feed/capture-drive.json')['cases']
stats={}
for c in capture:
 n=stats.setdefault(c['name'],[0,0])
 n[0]+=int(c['state']=='held')
 n[1]+=1
assert stats['corner']==[128,128] and stats['nominal']==[4,4]
rot=read('feed/rotated-tests.json')
counts={'rows':1444,'delta':24,'ingress':24,'converge':24,'waiting':36}
release={}
for k,n in counts.items():
 rs=rot[k]
 assert len(rs)==n and all(t['exit'] and t['contactBits']==7 and not t['lost'] and t['bore']>0 for t in rs)
 release[k]={'passed':n,'delay_ms':[min(t['t'] for t in rs)*1000,max(t['t'] for t in rs)*1000],'bore_mm':min(t['bore'] for t in rs)*1000}
for k in ['delta','ingress']:
 assert {(x['m'],x['layer'],round(x['delta']*1000))for x in rot[k]}==set(itertools.product([.17,.20],[1,5],[-18,-10,-5,5,10,18]))
def aim(f):return read('aim/trace2/'+f+'.json')
r=rows('aim/trace2/crossings.csv')
assert len(r)==1444 and {(int(t['deg']),int(t['mass_g']),int(t['layer'])) for t in r}==set(itertools.product(range(-180,181),[170,200],[1,5]))
assert all(t['outcome']=='hit' and float(t['drive_m_s'])==1.2 and min(float(t[x]) for x in ('min_upper_mm','min_lower_mm','rim_mm','bore_mm'))>0 for t in r)
for cases,n in [(aim('base'),16),(aim('offset'),24),(aim('offset-turn')['reverse'],24),(aim('offset-turn')['angular'],240),(aim('convergence'),60)]:
 assert len(cases)==n and all(t['outcome']=='hit' for t in cases)
assert len(aim('negative'))==8 and all(t['outcome']=='miss' for t in aim('negative'))
assert read('viewer/evidence/heading-slider.json')==list(range(-180,181))
review=read('viewer/evidence/results.json')
assert review['module']==sha(site/'r4.bin') and review['js']==sha(site/'review.js') and review['replay']['digest']==sha(site/'traces.json')
assert review['host']==sha(site/'host.bin') and review['total']=='2,401'
out=dict(dry_g=g,dry_lb=g/453.59237,margin_g=115*453.59237-g,weight=weight,allowance_g=allowances,highCurrent=devices,auxiliary={'20':'roboRIO','21':'Servo Hub A','22':'Servo Hub B','23':'radio'},servoHub_6V_stall_A=round(3*2.9+2.1,2),receiving_held_total=stats,release=release,heading_trials=len(r),adverse_shots=dict(Counter(x['outcome'] for x in aim('adverse'))),step=manifest['sha256'],viewer=review['module'])
(D/'verification.json').write_text(json.dumps(out,indent=2)+'\n')
print('PASS',out['dry_lb'],out['margin_g'],len(devices),len(r),out['adverse_shots'])
