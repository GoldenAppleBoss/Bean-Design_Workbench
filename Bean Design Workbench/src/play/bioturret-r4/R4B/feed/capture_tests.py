from receive import *
from itertools import product
drive=dict(recvX=.101,recvZ=.384,gain=40.,ki=20.,kd=.25,ref=.4005)
rev=dict(recvX=.101,recvZ=.384,gain=48.,ki=20.,kd=.32,ref=.397)
base=dict(recvX=.104,recvZ=.400,gain=36.,ki=20.,kd=.30,ref=.406)
alt=dict(recvX=.101,recvZ=.384,gain=48.,ki=20.,kd=.32,ref=.401)
def cases():
 for m,layer in product([.17,.20],[1/7,.5]):
  for k,kw in [('nominal',{}),('halfstep',{'h':1/4800}),('power_loss',{'recvOff':.60}),('unpowered',{'recvOff':0.}),('no_feedback',{'gain':0,'kd':0,'ki':0}),('long',{'horizon':3.0})]:
   yield k,dict(m=m,layers=layer,**kw)
  for k,vals in dict(offset=[-.002,.002],recvI=[8e-5,25e-5],recvK=[.35,1.0],recvMu=[.2,.35,.75],recvCap=[.125,.25,.5],disturb=[-3.,3.],delay=[.010,.020],sensePeriod=[.010,.020],quant=[.001,.002]).items():
   for v in vals:yield k,{k:v,'m':m,'layers':layer}
  for y,b,mu,stiff,spin in product([-.018,.018],[.07166,.07566],[.42,.72],[1800.,3200.],[-7.,7.]):
   yield 'corner',dict(m=m,layers=layer,y=y,b=b,mu=mu,stiff=stiff,spin=spin)
def series(name,defaults):
 out=[]
 for label,kw in cases():
  trace=[] if label in ('nominal','unpowered','power_loss') else None
  q=simulate(**{**defaults,**kw},trace=trace)
  out.append(dict(name=label,inputs=kw,**q))
  if trace is not None:
   with (P/f"capture-{name}-{label}-{int(kw['m']*1000)}-{round(kw['layers']*10)}.csv").open('w',newline='') as f:
    w=csv.writer(f);w.writerow(['t_s','x_m','z_m','vx_m_s','vz_m_s','spin_y_rad_s','Fx_N','Fz_N','Ty_Nm','index_m_s','inner_m_s','inner_drive_Nm','inner_load_Nm','outer_m_s','outer_drive_Nm','outer_load_Nm','east_m_s','west_m_s','east_drive_Nm','west_drive_Nm','east_load_Nm','west_load_Nm','zobs_m','command_m_s','contact']);w.writerows(trace)
 sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
 paths=[Path(__file__),P/'receive.py',P.parents[1]/'R3/play/bioturret-contact.json',P.parents[1]/'R4/research/6800-wheel25.step']
 report=dict(inputs={p.name:sha(p)for p in paths},configuration=defaults,layout_mm=[[k,x*1e3,z*1e3,s]for k,x,z,s in rows()],cases=out)
 (P/f'capture-{name}.json').write_text(json.dumps(report,indent=1))
 print(name,len(out),flush=True)
 for typ in sorted(set(q['name'] for q in out)):
  g=[q for q in out if q['name']==typ]; c=[q for q in g if q['state']=='held']
  print(typ,len(c),'/',len(g),'open',sum(q['recv']['gapMs']>0 for q in g),round(max(q['recv']['gapMs'] for q in g),2),'ms',flush=True)
 for typ in ['nominal','corner']:
  g=[q for q in out if q['name']==typ]
  print(typ)
  for key in ['firstBoth','stableAfter','holdMin','holdMax','holdMaxRate','holdWorstX','springMm','loadN','outputNm','treadNm','holdNm','shaftJ']:
   print(key,round(min(q['recv'][key] or 0 for q in g),4),round(max(q['recv'][key] or 0 for q in g),4),flush=True)
if __name__=='__main__':
 for name in sys.argv[1:]:series(name,globals()[name])
