"""R103 weigh-in, separate from full match inertia. Units kg except as marked."""
import pickle,json,collections,csv
from pathlib import Path
from model import D
D.update({'7075':2.81,'Supplier STEP':2.7,'PU foam':.64,'PA6-CF pulley':1.11,'Ti-6Al-4V':4.43})
LB=.45359237
def classify(i):
 n=i[1]
 if n.startswith('Battery • MK ES17-12'):return 'battery'
 if n.startswith(('Bumper backer','Bumper cover','Bumper corner splice','Energy absorber','Upper welt','Lower welt','BEAN 1833 numeral','Backer captive through bolt','Corner splice SHCS')):return 'bumper'
 if n=='Frame washer' and max(abs(i[8][:2,3]))>355.6:return 'bumper'
 return 'counted'
def audit(path):
 items,_,props,_=pickle.load(open(path,'rb'))
 groups=collections.Counter();parts=collections.Counter()
 from model import assemblies
 for i in items:
  m=i[9] or props[i[3]][0]*D[i[5]]*1e-6
  k=classify(i);groups[k]+=m
  if k=='counted':parts[assemblies[i[2]],i[1]]+=m
 return groups,parts
if __name__=='__main__':
 import sys
 groups,parts=audit(sys.argv[1] if len(sys.argv)>1 else 'data.pkl')
 allowance=float(sys.argv[2]) if len(sys.argv)>2 else 2.0
 print('Group                         kg        lb')
 for k,v in [*groups.items(),('all modeled',sum(groups.values())),('unmodeled allocation',allowance),('inspection estimate',groups['counted']+allowance),('remaining to 115 lb',115*LB-groups['counted']-allowance)]:print('%-22s %9.4f %9.3f'%(k,v,v/LB))
 print('Includes sling, keepers, angles, rail sleeves and chassis hardware. Only the pack and removable bumpers with captive hardware are excluded.')
 print('The allocation is a budget, not a scale measurement.')
 with open('weigh-in.csv','w') as f:
  rows=csv.writer(f);rows.writerow(['System','Description','R103 category','kg'])
  for (a,b),v in sorted(parts.items()):rows.writerow([a,b,'counted',round(v,7)])
  for k in ('battery','bumper'):rows.writerow([k,k,'excluded',round(groups[k],7)])
 if len(sys.argv)==1:assert groups['counted']+allowance<=115*LB
