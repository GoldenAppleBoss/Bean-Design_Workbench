from surface import *
def host(path):
 raw=gzip.decompress(path.read_bytes());n=struct.unpack_from('<I',raw,4)[0];h=json.loads(raw[12:12+n]);start=12+n+(-n)%4
 for item in h['items']:
  idx,org=item[-2:]
  off,nv,nidx,t,q=h['bank'][idx]
  v=np.frombuffer(raw,'<i2',3*nv,offset=start+off).reshape((-1,3))/q+org
  if v[:,2].max()<338:continue
  faces=np.frombuffer(raw,'<u%d'%t,nidx,offset=start+off+nv*6+(-nv*6)%4).reshape((-1,3))
  yield item[0]+' '+item[1],'host',item[11],v[faces]
def screen():
 data={}
 for items in (tris(),host(P.parents[4]/'dist/play/bioturret-r4/host.bin'),host(P.parents[4]/'dist/play/bioturret-r4/panels.bin')):
  for name,g,sku,t in items:
   if t[:,:,2].max()<338 or name.startswith(('Index LYDL','Aim LYDL')):continue
   u=t[:,:,:2]+np.array([194,0]);w=np.roll(u,1,axis=1)-u
   a=(-(u*w).sum(2)/np.maximum(1e-16,(w*w).sum(2))).clip(0,1)
   near=np.linalg.norm(u+w*a[:,:,None],axis=2).min(1)
   far=np.linalg.norm(u,axis=2).max(1)
   lo=t[:,:,2].min(1);hi=t[:,:,2].max(1)
   if near.min()>350:continue
   # Conservatively include both adjacent 1mm bands.
   table=np.full((2,1050),[10000.]);table[1]=0
   start=lo.astype(int);end=hi.astype(int)
   for j in range(max(end-start)+1):
    m=end-start>=j
    np.minimum.at(table[0],start[m]+j,near[m]);np.maximum.at(table[1],start[m]+j,far[m])
   data[name]=(g,table)
 overlaps=[]
 for k,(g,t) in data.items():
  if g not in ['head','grip']:continue
  for n,(h,u) in data.items():
   if h==g or h=='head':continue
   d=np.minimum(u[1],t[1])-np.maximum(u[0],t[0])
   if d.max()>.0001:overlaps.append([k,n,round(float(d.max()),2),int(np.argmax(d))])
 # Resolve overlap of conservative rectangular bands at the intake motor by
 # clipping each triangle to the motor's top plane. Radius is convex.
 motor=next(t for name,g,sku,t in host(P.parents[4]/'dist/play/bioturret-r4/host.bin') if name.startswith('rigid-187 '))
 top=math.ceil(motor[:,:,2].max())
 r0=np.hypot(motor[:,:,0].min()+194,-motor[:,:,1].max())
 checks={}
 for name,g,sku,t in tris():
  if name not in ('Miter 3','Miter 5'):continue
  a=t.reshape(-1,3);b=np.roll(t,1,axis=1).reshape(-1,3)
  q=(a[:,2]<top)&(b[:,2]>=top)
  cut=a[q]+(b[q]-a[q])*((top-a[q,2])/(b[q,2]-a[q,2]))[:,None]
  r=np.linalg.norm(np.vstack((a[a[:,2]<top],cut))[:,:2]+[194,0],axis=1).max()
  checks[name]=float(r0-r)
 assert all(v>5 for v in checks.values()) and len(checks)==2
 pending=[i for i in overlaps if i[0] not in checks or not i[1].startswith('rigid-187 ')]
 out=dict(azimuth='full circular mesh bands, deployed host, jaws open',excluded='rolling interfaces and contacts within one rigid group',bands=len(data),motor_clearance_lower_bound_mm=checks,pending=pending)
 print(out)
 (P.parent/'audit/orbits.json').write_text(json.dumps(out,indent=2))
 assert not pending
if __name__=='__main__':screen()
