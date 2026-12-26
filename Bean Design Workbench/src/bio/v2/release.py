from state import *
from pathlib import Path
import gzip,csv,hashlib,re
poses={'stowed':(0,0,0),'pickup':(1,0,0),'silo':(0,1,0),'barn':(0,0,1)}
def step(mode):
 root=cq.Assembly(name='1833-26o-0000 BioBean v2')
 libs=[cq.Shape.importBrep('brep/%s.brep'%i) for i in range(len(mesh))]
 name='BioBean-v2'+('' if mode=='stowed' else '-'+mode)+'.step'
 mats=state(poses[mode])
 for a in range(1,9):
  sub=cq.Assembly(name=f'1833-26o-{a}000 '+assemblies[a])
  for i,m in zip(items,mats):
   if i[2]!=a:continue
   M=T(r=(0,0,-90))@m
   r=Rotation.from_matrix(M[:3,:3]).as_rotvec()
   d=float(np.linalg.norm(r));axis=(r/d if d>1e-7 else [0,0,1])
   loc=cq.Location(cq.Vector(*M[:3,3]),cq.Vector(*axis),deg(d))
   color=cq.Color(*(x/255 for x in bytes.fromhex(i[4][1:])),.48 if i[5]==PC else 1)
   sub.add(libs[i[3]],name='1833-26o-'+i[0]+' '+i[1].replace('×','x').replace('•','-'),color=color,loc=loc)
  root.add(sub)
 root.save(name)
 print(name,Path(name).stat().st_size,flush=True)
def verify(name):
 solids=cq.importers.importStep(name).solids().vals()
 print(name,len(solids),'solids',flush=True)
 bad=sum(not x.isValid() for x in solids)
 print('invalid',bad,'ratio',sum(s.Volume() for s in solids)/sum(props[i[3]][0] for i in items),flush=True)
 assert not bad and len(solids)==len(items)
refs=json.load(open('refs.json'))
def note(i):
 n=i[1];mat=i[5];a=i[2]
 spec=next((k for rx,k in [('Kraken X60','Kraken X60 Brushless Motor'),('Kraken X44','Kraken X44 Brushless Motor'),('Bearing|race','Flanged Radial Bearing'),('PDH','Power Distribution Hub (PDH)'),('roboRIO','roboRIO'),('Battery •','Robot Battery'),('10-32','#10-32 Bolt (WCP)'),('hex|Hex|stub|Synchronizer','Hex Shaft (WCP)'),('pulley','HTD 5mm Pulley - 1/2" Hex Bore (WCP)'),('tube •','Aluminum Box Tube (WCP)'),('belt|Bend|Rise|Rear meter$','Generic Belt'),('collar','Shaft Collar (WCP)')] if re.search(rx,n)), 'SDS MK5n' if a==2 else '')
 msg=['','Check joint access and punch phase before cutting tube.','Validate the complete steer sweep and fastener pattern with vendor CAD.','Check the mating connector, pull path and strain relief.','Check the return span, roller runout and 160° cable loop.','Gauge with two loaded Seeds. Verify independent braking at the split.','Check 33° sweep, loaded tire diameter and retained axle length.','Check link spacing, clutch direction and ramp contact under load.','Verify sight line, mounting holes and clearance to the moving stack.'][a]
 if mat==ASS:msg='Envelope only. Confirm shaft, bolt circle and terminals. '+msg
 if mat==PC:msg='Allow for bends and slotted mounts. '+msg
 return [msg,spec,refs.get(spec,'')]
def pack():
 path=Path('BioBean-v2.step')
 data={'source':hashlib.sha256(path.read_bytes()).hexdigest(),'mesh':[[np.rint(v*100).astype(int).flatten().tolist(),f.flatten().tolist()] for v,f in mesh],'parts':[],'assemblies':assemblies,'axes':axes,'tracks':json.load(open('tracks.json')),'review':{}}
 with open('BOM.csv','w',encoding='utf-8-sig') as stream:
  w=csv.writer(stream);w.writerow(['Occurrence','Description','System','Profile','Material','Link','Axis','Mass estimate g','Review','Family only','Reference'])
  for i in items:
   id,n,a,k,c,mat,link,spin,m,kg=i;g=round(mass(i)*1000,3)
   data['parts'].append([id,n,a,k,c,mat,link,spin,m[:3].flatten().round(7).tolist(),g])
   data['review'][n]=note(i)
   w.writerow(['1833-26o-'+id,n,assemblies[a],k,mat,link,spin,g,*note(i)])
 Path('biobean2.bin').write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),6))
 Path(path.name+'.gz').write_bytes(gzip.compress(path.read_bytes(),6))
if __name__=='__main__':
 for arg in sys.argv[1:] or ['stowed','pack']:
  if arg=='pack':pack()
  elif arg.endswith('.step'):verify(arg)
  else:step(arg)
