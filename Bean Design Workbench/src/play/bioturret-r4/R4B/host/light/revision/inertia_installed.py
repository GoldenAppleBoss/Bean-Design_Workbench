"""R4F equivalent inertia by installed shaft, referenced to 25.95 mm."""
from components import *
from geo import pts,density
def run():
 ledger=json.loads((P/'parts.json').read_bytes())
 rows=(P/'host.csv')if (P/'host.csv').exists()else H/'host.csv'
 m={r['ID']:float(r['g'])/1000 for r in csv.DictReader(rows.open(encoding='cp1252'))}
 R=25.95
 head={'X60 reflected rotor':6e-5*(1.1/.02595)**2,'Drive fasteners and extra bearing allowance':.08}
 def add(k,o,spin,mass):
  r=pts[spin]if spin in pts else (207.44,223.82675102667)
  center=np.array(list(o.center()))
  d2=(center[0]-r[0])**2+(center[2]-r[1])**2
  r2=o.matrix_of_inertia[1][1]/o.volume+d2
  assert r2<800,(k,spin,r2,center)
  ratio=1 if spin=='N'else 1.09615384615 if spin=='JU'else 1.6
  head[spin]=head.get(spin,0)+mass*r2*(ratio/R)**2
 base=(P/'measured.step') if (P/'measured.step').exists() else P/'patch.step'
 for o in b.import_step(base).children:
  k=re.search(r'rigid-(\d+) ',o.label)[1]
  t=ledger[k]
  if t['spin']:add(k,o.rotate(b.Axis.Z,90),t['spin'],t['g']/1000)
  elif 'HTD' in t['label']:head['relay belts']=head.get('relay belts',0)+t['g']/1000*(24*5/(2*math.pi*R))**2
 for i in [135,242,419]:add(i,original(i),'JU' if i==135 else 'N',m['rigid-'+str(i)])
 head['N main loop']=m['rigid-153']*(22.8/R)**2
 print(head,'effective mass estimate',sum(head.values()))
 (P/'inertia.json').write_text(json.dumps(dict(kg=head,total=sum(head.values()),radius_mm=R),indent=2))
if __name__=='__main__':run()

