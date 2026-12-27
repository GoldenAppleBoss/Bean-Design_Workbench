"""Independently recover installed plate and motor dimensions from named STEP occurrences."""
from subset import subset
from loader import *
import re
step=Path(sys.argv[1]);out=Path(sys.argv[2]); m=Path(sys.argv[3])
r={'source':'STEP reimport, selected original OCCT AP214 occurrences','dims':'mm','model_sha256':hashlib.sha256(m.read_bytes()).hexdigest()}
with open(step,'rb') as f:r['step_sha256']=hashlib.file_digest(f,'sha256').hexdigest()
def log(): out.write_text(json.dumps(r,indent=1)+'\n')
p={q['id']:q for q in json.loads(m.read_text(encoding='utf8'))['parts']}
def over(shape1,shape2):
 a,b=axis_box(shape1),axis_box(shape2)
 return max(0,min(a[4],b[4])-max(a[1],b[1]))
keys={'i163','i188','i198','i201','i173','i176','s183','s158','cheekL','cheekR','pivot-guide-R','pivot-guide-L','Guard-tube','Lowerdrum','Upperdrum','bankL','bankR','s355','s336'}
keys.update(k for k in p if re.match(r'Hinge-.*-(?:drive|dog-?1|return)|launch-.*-(?:guard|saddle|carrier)$',k))
q=subset(step,keys)
r['bearings']={}
for side,plate,beam,stops in [('L','i188','s183',['i198','i201']),('R','i163','s158',['i173','i176'])]:
 a=q['cheek'+side];g=q['pivot-guide-'+side];fixed=q[plate]; h='Hinge-'+side+'-'
 d=r['bearings'][side]=dict(fixed_thickness=over(fixed,fixed),moving_thickness=over(a,a),sleeve_axial_overlap=over(a,g),radial_gap=distance(a,g),sleeve_to_fixed=distance(g,fixed),stationary_to_moving=distance(fixed,a))
 for i in stops:d['pin_gap_'+i]=distance(q[i],fixed)
 if h+'return' in q:
  d['return_to_beam']=distance(q[h+'return'],q[beam]);d['return_to_fixed']=distance(q[h+'return'],fixed)
 if h+'drive' in q:
  d['dogs']=[dict(cheek_overlap=over(q[h+'dog'+j],a),flange_overlap=over(q[h+'dog'+j],q[h+'drive']),gap=distance(a,q[h+'dog'+j])) for j in ('1','-1')]
 print(side,d,flush=True);log()
mot=subset(step,{'Uppermotor','Lowermotor'})
r['motors']={}
for side,ident,plate,s in [('L','Upper','s355','1'),('R','Lower','s336','-1')]:
 a=mot[ident+'motor'];bb=axis_box(a);h='launch-'+s+'-'
 d=r['motors'][ident]=dict(bounds=bb,side_margin=327.025-max(abs(bb[1]),abs(bb[4])),rear_margin=327.025-max(abs(bb[0]),abs(bb[3])),axial_overlap=over(a,q[ident+'drum']))
 print(ident,d,flush=True);log()
 if h+'guard' in q:
  d['guard_projection']=max(map(abs,axis_box(q[h+'guard'])[1::3]))-max(abs(bb[1]),abs(bb[4]))
  d['backbone_gap']=distance(a,q['bank'+side])
  d['guard_gap']=distance(a,q[h+'guard'])
 print(ident,d,flush=True);log()
