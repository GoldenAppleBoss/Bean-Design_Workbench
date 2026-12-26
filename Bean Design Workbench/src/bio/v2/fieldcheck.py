import cadquery as cq
import numpy as np
import sys
from collections import Counter
field=cq.importers.importStep(sys.argv[1])
print('Field solids',len(field.solids().vals()))
planes=Counter()
for f in field.faces().vals():
 if f.geomType()!='PLANE' or f.Area()<100000:continue
 n=np.array(f.normalAt().toTuple());b=f.BoundingBox()
 if .02<abs(n[2])<.998:
  planes[tuple(np.round(np.r_[abs(n),b.xlen,b.ylen,b.zlen],3))]+=1
for k,v in planes.most_common(60):print(v,*map(float,k))
