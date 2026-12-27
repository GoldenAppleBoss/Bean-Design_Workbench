"""Validate the installed v27 vision set and generate its self-contained close-up."""
from pathlib import Path
import gzip,json,numpy as np,base64,hashlib
root=Path(__file__).resolve().parent
cad=Path('src/crystal/onyx-r9.bin').read_bytes()
model=json.loads(gzip.decompress(cad))
html=Path('dist/play/Onyx-27.html').read_text(encoding='utf8')
assert base64.b64decode(html.split('id="asset-onyx-r9">')[1].split('<')[0])==cad
assert Path('dist/assets/robots/onyx-r9.bin').read_bytes()==cad
meta=json.loads(Path('dist/step/Onyx-27.json').read_bytes())
assert meta['sha']==hashlib.sha256(cad).hexdigest() and meta['sha'] in html
assert len(model['items'])==meta['parts']==3843
assert json.loads(gzip.decompress(Path('dist/play/onyx-match.bin').read_bytes()))['items']==model['items']
def rotate(ang,xyz):
    for i,angle in enumerate(ang):
        a,b=(i+1)%3,(i+2)%3
        c,s=np.cos(angle),np.sin(angle)
        xyz[:,[a,b]]=xyz[:,[a,b]]@np.array([[c,s],[-s,c]])
    return xyz
kit,context=[],[]
for i,p,a in json.loads(Path('dist/step/onyx-stowed.json').read_bytes()):
    model['items'][i][5:7]=[p,a]
for key,name,link,m,c,pos,ang,*_ in model['items']:
    v,t=model['mesh'][m]
    xyz=rotate(ang,np.reshape(v,(-1,3))*.001)+pos
    lo,hi=xyz.min(0),xyz.max(0)
    sign=int(np.sign(pos[1]))
    if key.startswith('VIS-'):
        assert link=='Frame' and hi[0]<18.1
        kit.append([name,sign,c,xyz.round(4).flatten().tolist(),t])
    elif hi[0]>13 and hi[2]>8 and lo[2]<21 and max(abs(xyz[:,1]))>6:
        context.append([name,sign,xyz.round(4).flatten().tolist(),t])
assert len(kit)==22 and len([p for p in kit if p[0]=='Limelight 4'])==2
print(len(kit),'vision parts and',len(context),'surrounding parts')
data=base64.b64encode(gzip.compress(json.dumps([kit,context],separators=(',',':')).encode(),mtime=0)).decode()
lib=Path('src/dumper-f3/three.js').read_text(encoding='utf8')
template=(root/'preview.html').read_text(encoding='utf8')
(root/'Onyx-Vision.html').write_text(template.replace('/*THREE*/',lib).replace('DATA64',data),encoding='utf8',newline='\n')
