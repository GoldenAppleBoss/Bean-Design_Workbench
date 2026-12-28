"""Historical comparison of the two constant-thickness arms, before ribbing.
Run from the Workbench root with python web_section.py [new onyx-r9.bin].
The earlier shape is read from the last released model in Git.
"""
import json,gzip,subprocess,sys
from pathlib import Path
import numpy as np
from shapely.ops import polygonize
from shapely.geometry import LineString
def geometry(blob):
    d=json.loads(gzip.decompress(blob))
    row=next(item for item in d['items'] if item[0]=='DR-LINKL-0')
    assert row[5]==[0]*3 and row[6]==[0]*3
    v,f=d['mesh'][row[3]]
    return (np.asarray(v).reshape(-1,3)*.001)[np.asarray(f).reshape(-1,3)]
def section(tri,h):
    side=tri[:,:,2]<h
    i,j=np.where(side!=np.roll(side,1,axis=1))
    u=tri[i,j];w=tri[i,j-1]-u
    v=u+w*((h-u[:,2])/w[:,2])[:,None]
    loops=list(polygonize([LineString(s) for s in v[:,:2].reshape(-1,2,2).round(7) if np.linalg.norm(s[1]-s[0])>1e-7]))
    pieces=[]
    for loop in loops:
        x,y,X,Y=loop.bounds
        assert abs(loop.area-(X-x)*(Y-y))<1e-6
        pieces.append((x,X,Y-y))
    area=sum((X-x)*t for x,X,t in pieces)
    cx=sum((X**2-x**2)*t/2 for x,X,t in pieces)/area
    Ix=sum((X-x)*t**3/12 for x,X,t in pieces)
    Iy=sum(((X-cx)**3-(x-cx)**3)*t/3 for x,X,t in pieces)
    return np.asarray([area,Ix,Iy,Ix/(pieces[0][2]/2),Iy/max(max(X-cx,cx-x) for x,X,t in pieces)])
if __name__=='__main__':
    ref=geometry(subprocess.check_output(['git','show','1c69d50:./src/crystal/onyx-r9.bin']))
    new=geometry(Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else subprocess.check_output(['git','show','b074d61:./src/crystal/onyx-r9.bin']))
    for h in (10.94,11.30,11.78,12.90,14.03,14.75035193,16.08595851):
        a,b=section(ref,h),section(new,h)
        label=('area_in2','Ix_in4','Iy_in4','Sx_in3','Sy_in3')
        print(json.dumps(dict(heightIn=h,original=dict(zip(label,a)),revised=dict(zip(label,b)),
                              ratio=dict(zip(label,b/a)))))
        assert np.all(b>a),h
