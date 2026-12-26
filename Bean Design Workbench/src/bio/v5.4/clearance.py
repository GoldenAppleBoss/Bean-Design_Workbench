"""Report deployed and stowed underside gaps from the real CAD skin."""
from state import *
targets={'Swerve tire':lambda i:'wheel and tread' in i[1],
'Chassis excluding wheels':lambda i:i[2] in [1,3],
'Pan sheet':lambda i:'Flat bellypan' in i[1],
'Drive hardware except tire':lambda i:i[2]==2 and 'wheel and tread' not in i[1],
'Intake':lambda i:i[2]==4,'Barn mechanism':lambda i:i[2]==7,
'Kicker':lambda i:i[1]=='Lift roller silicone',
'Gear':lambda i:i[1]=='Lift gear','Left and right guard shells':lambda i:'guard' in i[1] and i[2]==4}
result={}
for tag,u in [('stowed',0),('deployed',1)]:
 a=state((u,0,0))
 rows=[(float(np.min(mesh[i[3]][0]@m[2,:3]+m[2,3])),i) for i,m in zip(items,a)]
 rec={}
 for k,test in targets.items():
  v,i=min(((v,i) for v,i in rows if test(i)),key=lambda row:row[0])
  rec[k]=[round(v,5),i[0],i[1]]
 assert min(v for v,i in rows if 'wheel and tread' not in i[1])>0
 result[tag]=rec
assert result['deployed']['Kicker'][0]>30
assert result['deployed']['Gear'][0]>24
assert result['deployed']['Intake'][0]>20
print(json.dumps(result,indent=2))
