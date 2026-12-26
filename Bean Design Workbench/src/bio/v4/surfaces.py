from pathlib import Path
import cadquery as cq, numpy as np,fast_simplification as simp,pickle,os,sys,time
def surface(s,key):
 path=Path('cache/'+key+'.pkl')
 if path.exists():return pickle.load(path.open('rb'))
 cap={'0940':12500,'0941':9500,'MK5nA':31000,'MK5nB':31000,'MK5nAF':13000,'MK5nBF':13000,'MK5nAW':6300,'MK5nBW':6300,'am-3000a':17000,'1701':35000,'1701W':6500,'1361':3100,'2057':950,'0799':1250,'0264':320,'0265':320,'0266':320,'0197':172,'1420':1700,'0564':2550,'0992':2550,'0707':2600,'1238':750,'1239':750,'1754':1900,'1281':1350}.get(key,9000)
 start=time.time()
 from OCP.BRepMesh import BRepMesh_IncrementalMesh
 BRepMesh_IncrementalMesh(s.wrapped,.135,False,.33,True)
 # CadQuery extracts the face triangulations from the existing mesh.
 v,f=s.tessellate(.20,.35)
 v=np.array([p.toTuple() for p in v]);f=np.array(f,dtype=np.int32)
 nv,idx=np.unique(np.round(v,4),axis=0,return_inverse=True)
 f=idx.reshape(-1)[f].astype(np.int32)
 orig=len(f)
 if len(f)>cap:nv,f=simp.simplify(nv,f,target_count=cap,agg=6)
 v=np.array(nv)
 from trimesh import Trimesh
 m=Trimesh(v,f,process=False)
 cent=m.center_mass
 if np.any(cent<v.min(0)) or np.any(cent>v.max(0)):cent=(v.max(0)+v.min(0))*.5
 result=([v,np.asarray(f,dtype=int)],(abs(m.volume),cent),len(s.Solids()))
 print('Vendor',key,orig,len(f),result[-1],round(time.time()-start,1),flush=True)
 pickle.dump(result,path.open('wb'))
 return result
if __name__=='__main__':
 for k in sys.argv[1:]:
  path=Path('cache/'+k+'.brep')
  if path.exists():surface(cq.Shape.importBrep(str(path)),k)
