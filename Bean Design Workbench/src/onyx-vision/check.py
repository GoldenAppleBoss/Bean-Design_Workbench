"""Screen v27 triangles against both complete kit envelopes, connector space and forward viewing cones."""
import json,gzip,sys,numpy as np
from pathlib import Path
def rotate(ang,xyz):
    for i,angle in enumerate(ang):
        a,b=(i+1)%3,(i+2)%3
        c,s=np.cos(angle),np.sin(angle)
        xyz[:,[a,b]]=xyz[:,[a,b]]@np.array([[c,s],[-s,c]])
    return xyz
root=Path(__file__).parent
model=json.loads(gzip.decompress(Path(sys.argv[1] if len(sys.argv)>1 else root.parent/'crystal/onyx-r9.bin').read_bytes()))
kit=json.loads((root/'vision.json').read_text())
assert len(model['items'])==3821
envelopes=[]
for sign in (1,-1):
    vertices=np.vstack([np.reshape(v,(-1,3)) for name,s,c,v,t in kit if s==sign])
    lo,hi=vertices.min(0),vertices.max(0)
    print('Kit',lo,hi)
    assert hi[0]<18.1 and abs(vertices[:,1]).max()<13.765
    envelopes.append((lo,hi))
    envelopes.append((np.array([15.4,sign*12.72-.36,14.13]),np.array([17.08,sign*12.72+.36,15.17])))
blocked=set()
hits=set()
seen=set()
context=[]
def overlaps(tri,a,b):
    # Separating axis theorem. Include the triangle normal and nine edge cross products.
    edges=np.roll(tri,1,axis=0)-tri
    axes=np.vstack([np.eye(3),np.cross(edges[0],edges[1]),*[np.cross(edges,d) for d in np.eye(3)]])
    dots=(tri-(a+b)/2)@axes.T
    radius=np.abs(axes)@((b-a)/2+.001)
    return not np.any((dots.min(0)>radius)|(dots.max(0)<-radius))
for item in model['items']:
    key,name,link,mesh,c,pos,ang=item[:7]
    v,t=model['mesh'][mesh][:2]
    xyz=rotate(ang,np.reshape(v,(-1,3))*.001)+pos
    lo,hi=xyz.min(0),xyz.max(0)
    if hi[0]<12 or hi[2]<6: continue
    if hi[0]>13 and hi[2]>8 and lo[2]<21 and max(abs(xyz[:,1]))>9.3:
        context.append([name,int(np.sign(pos[1])),xyz.round(4).flatten().tolist(),t])
    if hi[0]<15.39: continue
    tris=xyz[np.reshape(t,(-1,3))]
    low,high=tris.min(1),tris.max(1)
    for a,b in envelopes:
        if any(overlaps(t,a,b) for t in tris[((high>a-.001)&(low<b+.001)).all(1)]):
            if key in ['S0610','S0845']:
                seen.add(key)
                assert np.allclose([lo[0],hi[0],hi[1]-lo[1]],[17.08,17.84,.55],atol=.001)
            else: hits.add(key)
    # Overbound sight pyramid from the entrance pupil allowance.
    x=high[:,0]-(17.08+4/25.4)
    for side in [-1,1]:
        y=side*12.72
        if np.any((x>0)&(low[:,1]<=y+x*.71)&(high[:,1]>=y-x*.71)&(low[:,2]<=14.65+x*.46)&(high[:,2]>=14.65-x*.46)):
            blocked.add(key)
print('Brace contacts',seen,'extra candidates',hits,'vision candidates',blocked)
assert len(seen)==2 and not hits and not blocked
print(len(context),'context parts')




if '--preview' in sys.argv:
    import base64
    data=base64.b64encode(gzip.compress(json.dumps([kit,context],separators=(',',':')).encode(),mtime=0)).decode()
    lib=(Path.cwd()/'src/dumper-f3/three.js').read_text(encoding='utf8')
    template=(root/'preview.html').read_text(encoding='utf8')
    (root/'Onyx-Vision.html').write_text(template.replace('/*THREE*/',lib).replace('DATA64',data),encoding='utf8')
