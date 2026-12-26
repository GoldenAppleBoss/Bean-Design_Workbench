from state import *
from pathlib import Path
import gzip,csv,hashlib,re
meta=json.load(open('provenance.json'))
expected=sum(meta['solids'][i[3]] for i in items)
poses={'stowed':(0,0,0),'pickup':(1,0,0),'silo':(0,1,0),'barn':(0,0,1)}
def step(mode):
 root=cq.Assembly(name='1833-26o-0000 BioBean v5.4')
 libs=[cq.Shape.importBrep('brep/%s.brep'%i) for i in range(len(mesh))]
 name='BioBean-v5.4'+('' if mode=='stowed' else '-'+mode)+'.step'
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
 print('Writing',len(libs),'definitions',expected,'solids',flush=True)
 root.save(name)
 print(name,Path(name).stat().st_size,flush=True)
def verify(name):
 solids=cq.importers.importStep(name).solids().vals()
 print(name,len(solids),'solids',flush=True)
 assert len(solids)==expected
def pack():
 docs=json.load(open('sources.json'))
 path=Path('BioBean-v5.4.step')
 data={'source':hashlib.file_digest(path.open('rb'),'sha256').hexdigest(),'mesh':[[np.rint(v*100).astype(int).flatten().tolist(),f.flatten().tolist()] for v,f in mesh],'parts':[],'assemblies':assemblies,'axes':axes,'tracks':json.load(open('tracks.json')),'review':{},'solids':expected}
 data['service']=json.load(open('service.json'))
 stats=collections.Counter();parts=collections.defaultdict(int)
 with open('BOM.csv','w',encoding='utf-8-sig') as stream:
  w=csv.writer(stream);w.writerow(['Occurrence','Description','System','Profile','Material','Link','Axis','Mass estimate g','Type','SKU','Description from source','Treatment','STEP solids','STEP or ZIP','Drawing','Source SHA256','FRCDesign family','FRCDesign id','Onshape'])
  for i in items:
   id,n,a,k,c,mat,link,spin,m,kg=i;g=round(mass(i)*1000,3)
   key,kind,detail=meta['origin'][id]
   doc=docs[key] if key else {}
   if key=='0940H' and kind!='Rephased STEP':kind='Repaired STEP'
   if key=='am-0282':kind='Repaired STEP'
   if key=='PDH':kind='STEP subset'
   if doc.get('operation')=='planetaryx':kind='STEP subassembly'
   stats[kind]+=1;parts[key or kind]+=1
   if not detail:detail=doc.get('geometry') or ('Space reservation. Final component selection and fits pending.' if kind=='Envelope' else 'BEAN geometry. Check interfaces before manufacture.')
   ref=(doc.get('sku','')+' '+doc.get('description','')).strip()
   url=doc.get('step_url') or doc.get('drawing_url') or ''
   data['parts'].append([id,n,a,k,c,mat,link,spin,m[:3].flatten().round(7).tolist(),g])
   data['review'][id]=[kind+' · '+detail,ref,url,doc.get('onshape_url') or '']
   w.writerow(['1833-26o-'+id,n,assemblies[a],k,mat,link,spin,g,kind,doc.get('sku'),doc.get('description'),detail,meta['solids'][k],doc.get('step_url'),doc.get('drawing_url'),doc.get('sha256'),doc.get('family'),doc.get('id'),doc.get('onshape_url')])
 Path('biobean5.4.bin').write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),6,mtime=0))
 with path.open('rb') as f, gzip.GzipFile(path.name+'.gz','wb',compresslevel=7,mtime=0) as g:
  import shutil
  shutil.copyfileobj(f,g)
 print(len(items),expected,stats,parts,flush=True)
 json.dump(dict(occurrences=len(items),solids=expected,types=stats,qty=parts,source=data['source']),open('counts.json','w'),indent=2)
if __name__=='__main__':
 for arg in sys.argv[1:] or ['stowed','pack']:
  if arg=='pack':pack()
  elif arg.endswith('.step'):verify(arg)
  else:step(arg)
