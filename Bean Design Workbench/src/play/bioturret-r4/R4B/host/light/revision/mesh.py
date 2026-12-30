"""Rebuild the host geometry bank directly from the exported AP214 roller head."""
from geo import *
from patch import sha
import io,copy
def mesh():
 # Only the 120 changed solids are re-tessellated. Reuse the immutable, already
 # qualified bank for every other part and prune all orphaned old geometry.
 src=M/'host.bin'
 root=gzip.decompress(src.read_bytes())
 magic,n,num=struct.unpack_from('<4sII',root)
 metadata=json.loads(root[12:12+n]);data=memoryview(root)[12+((n+3)&~3):]
 assert len(data)==num and len(metadata['items'])==1713
 make()
 measured=b.import_step(P/'measured.step')
 print('measured',len(measured.children),flush=True)
 assert len(measured.children)==len(changed)
 active={k:v for k,v in a.items() if k not in {name(i)for i in removed}}
 CSV={k:v for k,v in m.items() if k in active}
 before=sum(float(v['g']) for v in m.values() if v['Kind']=='robot')
 assembled={};audit={}
 for k,o in zip(sorted(changed),measured.children):
  assert f'rigid-{k} ' in o.label,(k,o.label)
  q=o.rotate(b.Axis.Z,90)
  delta=max(abs(bb(q)-bb(changed[k])))
  volume=abs(q.volume-changed[k].volume)
  assert delta<0.0001 and volume<.005 and len(q.solids())==1 and q.is_valid,(k,delta,volume)
  assembled[name(k)]=q
 print('AP214 placement and volume comparisons passed.',flush=True)
 old=metadata['bank'];bank=[];new=[];seen={};body=io.BytesIO()
 materials=density
 templates={r[0]:r for r in metadata['items']}
 for i in sorted(changed):
  if i<=445:continue
  k=name(i);v=record[i]
  ref={'6061':'rigid-33','CFRP':'rigid-1','Elastomer':'rigid-238','Steel':'rigid-2','Polycarbonate':'5036'}[v['material']]
  row=copy.deepcopy(templates[ref]);row[0]=k
  ann=active[k]=copy.deepcopy(active[name(1)])
  ann['id']=k;ann['info']['studyId']=k
  csvrow=CSV[k]=dict(m[name(1)]);csvrow['ID']=k
  metadata['items'].append(row)
 notes={i:v['basis'] for i,v in record.items()}
 labels={i:v['label'] for i,v in record.items()}
 for row in metadata['items']:
  k=row[0]
  if k not in active:continue
  if k in ('5011','5015'):
   msg='Installed receiver belt, 229.81 mm centers, 36T and 24T nominal. 122T HTD 5 mm pitch estimate. Confirm measured wrap, actual stock and tension.'
   row[8]=[msg,'','',''];active[k]['info']['review']=row[8]
   CSV[k].update(Basis=msg,SKU='')
  if k not in assembled:
   source=row[-2]
   if source not in seen:
    lo,vertices,faces,size,scale=old[source]
    hi=old[source+1][0] if source<len(old)-1 else len(data)
    assert hi>=lo+((6*vertices+3)&~3)+faces*size
    seen[source]=len(bank)
    bank.append([body.tell(),vertices,faces,size,scale]);body.write(data[lo:hi])
   row[-2]=seen[source]
  else:
   i=int(k.split('-')[-1]);q=assembled[k];ann=active[k]
   v=record[i];sku=v.get('sku','')
   row[6]=v['material']
   g=q.volume*materials[row[6]]/1000
   assert abs(g-v['g'])<.0002
   station=v.get('stationary')
   row[3]='fixed'if station else 'input'
   row[4]='in.'+v['spin'] if v['spin']else ''
   row[10]='supplier'if sku and not (v['sku'] in ('WCP-0914','WCP-1271','WCP-1272')or 'bored' in v['basis']) else 'fabricated'
   row[11]=sku
   tag='R4F / '+(sku+' / ' if sku else '')+row[6]
   t=ann['info'];t.update(label=labels[i],assembly=row[2],link=row[3],joint='base'if station else 'intake',spin=row[4],mat=row[6],g=g,review=[tag,notes[i],v.get('file',''),v.get('sha256','')])
   ann.update(type='fixed' if station else 'moving',color=row[5])
   CSV[k].update(Name=labels[i],g=round(g,6),SKU=sku,Basis=v.get('file','R4F roller head')+', '+notes[i])
   vertex,tri=q.tessellate(.035,.115)
   v=np.array([list(w)for w in vertex]);bounds=bb(q)
   ann.update(name=labels[i],lo=bounds[:3].tolist(),hi=bounds[3:].tolist(),nv=v.size,nt=len(tri)*3)
   mid=(v.min(0)+v.max(0))/2
   scale=min(160,int(32766/max(abs(v-mid).max(),.1)))
   coords=np.rint((v-mid)*scale).astype('<i2')
   idx=np.array(tri,dtype='<u2')
   assert len(coords)<65535 and idx.max()<len(coords)
   err=max(abs(np.r_[coords.min(0)/scale+mid,coords.max(0)/scale+mid]-bounds))
   assert err<.052,(k,err)
   row[1]=labels[i];row[7]=g;row[8]=t['review'];row[12]='R4F / intake / '+k;row[13]=len(bank);row[14]=mid.tolist()
   audit[k]=dict(name=row[1],material=row[6],g=g,bbox_mm=vec(bounds),center_mm=vec(list(q.center())),triangles=len(idx),mesh_delta_mm=float(err),source=row[12],connection=notes[i],sku=record[i].get('sku',''),sha256=record[i].get('sha256',''))
   assert body.tell()%4==0
   bank.append([body.tell(),len(coords),idx.size,2,scale])
   body.write(coords.tobytes());body.write(b'\0'*(-body.tell()%4))
   body.write(idx.tobytes());body.write(b'\0'*(-body.tell()%4))
  new.append(row)
 assert len(new)==len(active)==len(CSV)==1754
 metadata['bank']=bank;metadata['items']=new
 axes=metadata['motion']['inputAxes']
 for axis in ['H','W']:del axes[axis]
 for axis in ['A1','C','A2','E']:axes[axis]=[*pts[axis],1.6]
 assert not [v[:5]for v in new if v[4]in ('in.H','in.W')]
 (P/'active.json').write_text(json.dumps(list(active.values()),separators=(',',':')),encoding='utf8')
 with (P/'host.csv').open('w',newline='',encoding='cp1252')as f:
  w=csv.DictWriter(f,fieldnames=list(next(iter(CSV.values()))));w.writeheader();w.writerows(CSV.values())
 digest={k:sha(P/k) for k in ['frame.step.gz','host.csv','active.json','measured.step','patch.step']}
 provenance={'retained/host.bin':sha(src),**digest}
 metadata['source']=provenance
 hdr=json.dumps(metadata,separators=(',',':')).encode()
 payload=struct.pack('<4sII',magic,len(hdr),body.tell())+hdr+b'\x00'*(-len(hdr)%4)+body.getvalue()
 (P/'host.bin').write_bytes(gzip.compress(payload,compresslevel=5,mtime=0))
 after=sum(float(v['g']) for v in CSV.values() if v['Kind']=='robot')
 totals=json.loads((H/'verified.json').read_bytes())
 totals['summary'].update(frame_sha256=digest['frame.step.gz'],source_sha256=sha(H/'frame.step.gz'),massDryG=after,occurrences=len(new))
 totals['summary']['drop']+=sorted(name(i) for i in removed)
 totals.update(rollerHead=dict(parts=audit,minimumBraceGap_mm=changed[512].distance_to(original(425)),removed=sorted(name(i) for i in removed),host_sha256=sha(P/'host.bin'),delta_g=after-before,inputs=provenance))
 (P/'verified.json').write_text(json.dumps(totals,indent=1)+'\n')
 print('host',len(new),before,after,after-before,sha(P/'host.bin'),flush=True)
if __name__=='__main__':mesh()

