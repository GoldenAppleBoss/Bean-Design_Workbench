from pathlib import Path
import math,json,gzip,collections,csv,hashlib
v=Path(__file__).resolve().parent
a=v.parent
r=a.parents[1]
file=r/'src/crystal/onyx-r9.bin'
d=json.load(gzip.open(file))
m=json.load(open(a/'lean/mass.json'))['byID']
M=json.load(open(v/'map.json'))
oldvol=json.load(open(a/'wrist-drive/volume-cm3.json'))
vol=json.load(open(v/'vol.json'))
active={}
rows=[]
for item in d['items']:
 id,name,j,key=item[:4]
 k=M['changes'].get(id)
 if k:
  mass=m['S2397'] if k=='wheel' else vol[k]*(2.81 if k.startswith('guide') else 2.70)/453.59237
 elif 2088<=key<2100:
  k={2088:'dog-1',2089:'reg-1',2090:'wheel22_-1',2093:'inner',2094:'outer',2095:'dog1',2096:'reg1',2097:'wheel22_1'}[key]
  mass=oldvol[k]*(7.85 if k in ['inner','outer'] else 2.81)/453.59237
 else:mass=m[id]
 active[id]=mass
 rows.append([id,name,item[8],k or 'lean/mass.json',mass])
print(len(active),sum(active.values()),hashlib.sha256(file.read_bytes()).hexdigest())
with open(v/'installed.csv','w',encoding='utf8',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['ID','Name','Group','Source','lb']);w.writerows(rows)
original=list(csv.reader(open(a/'wrist-drive/gripper.csv',encoding='utf8')))
o={row[0]:row for row in original[1:]}
classes=collections.Counter()
with open(v/'audit.csv','w',encoding='utf8',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['ID','Previous','Current','Installed','Source'])
 for id in list(o)+[x for x in M['changes'] if x.startswith('JAW-W')]:
  old=o[id][1] if id in o else 'New'
  k=M['changes'].get(id)
  t=next((x for x in d['items'] if x[0]==id),None)
  label='Removed' if not t else 'Supplier STEP' if k in ['wheel','washer'] else 'Custom mandrel' if k=='mandrel' else 'Machined supplier stock' if k else old
  classes[old,label]+=1
  w.writerow([id,old,label,t[1] if t else '',d['partReview'].get(id,[''])[0] if t else ''])
print(classes)
