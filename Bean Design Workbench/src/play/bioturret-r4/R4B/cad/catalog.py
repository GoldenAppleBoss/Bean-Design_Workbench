from build import *
for sku in ['1331','1332','1337','1558']:
 q=b.import_step(J/'vendor'/('REV-41-'+sku+'.STEP'))
 print(sku,len(q.solids()),box(q),round(q.volume,2))
 print('planes',[(round(f.area,2),np.round(list(f.center()),2).tolist(),np.round(list(f.normal_at()),2).tolist())for f in sorted([f for f in q.faces() if f.geom_type==b.GeomType.PLANE],key=lambda t:-t.area)[:4]],flush=True)
 b.export_brep(q,J/'vendor'/(sku+'.brep'))
