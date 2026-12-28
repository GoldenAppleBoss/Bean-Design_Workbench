from pathlib import Path
import json,struct,re,base64,sys,gzip,subprocess,hashlib
here=Path(__file__).resolve().parent
repo=Path(sys.argv[1]).resolve()
p=Path(sys.argv[2]).resolve()
def script(name):return (here/name).read_text(encoding='utf8').rstrip()+'\n\n'
# Rebuild the same inspector from the pinned pre-change revision.
t=subprocess.check_output(['git','-C',str(repo),'show','2f1e7cf:./src/crystal/Onyx-27.html']).decode()
def asset(key):
 tag='id="asset-'+key+'">'
 return t.split(tag,1)[1].split('<',1)[0]
d=json.loads((p/'plan.json').read_bytes())
keys=[e['id'] for e in d['edits'] if not e.get('stockOnly') and not e.get('nativeOnly')]
s=gzip.decompress(base64.b64decode(asset('play'))).decode()
# Conservatively reserve the existing broad-phase grid in each parent frame.
# Only bounding dimensions and original order survive. No prior contact
# surfaces, pickup scenarios, event times or precomputed trajectories.

def fp(t):return struct.unpack('f',struct.pack('f',t))[0]
prior=set(json.loads(re.search(r'const current=new Set\((\[.*?\])\)',s)[1]))
keys=sorted((set(keys)|prior)-set(d['removed']))
grid=json.loads(re.search(r' const cells=(\[.*\])',s)[1])
# Discard retired return reels, including cells of any obsolete hinge.
joints={'Spring0684','Spring0755','Spring0919','Spring0990'}
grid=[r for r in grid if r[1] not in joints]
for k,o in json.loads((p/'prior.json').read_bytes()).items():
 if k in prior or k in d["removed"]:continue
 v=o['mesh'][0]
 _,_,j,_,_,pt,r,*_=o['item']
 lo=[fp(min(v[i::3])*.0000254) for i in range(3)]
 hi=[fp(max(v[i::3])*.0000254) for i in range(3)]
 if k=='V21-BRIDGE1':lo[0]=fp(-9.512*.0254)
 if k=='V21-RETURN':
    lo=[fp(-.062*.0254),fp(-.771*.0254),fp(-.825*.0254)]
    hi=[fp(.063*.0254),fp(.771*.0254),fp(.825*.0254)]
 e=[max(.00003,(b-a)/2) for a,b in zip(lo,hi)]
 c=[(a+b)/2 for a,b in zip(lo,hi)]
 mesh=o['mesh']
 if k=='V21-BRIDGE1':mesh=json.load(gzip.open(p/'base/onyx-r9.bin'))['webSection']
 box=(re.match('^DR-(RUN|CARRY)|^TR-RIB|^V20-(ROOF|CARRY|LEAD|SKID|TOE|LIP|LAND|EDGE|STOP)',k) or k=='V21-RETURN' or max(e)<.024 and not re.search('belt|roller|guide|sleeve|gear|pulley',o['item'][1],re.I))
 if not box:
    corners=[[min(mesh[0][j::3]),max(mesh[0][j::3])] for j in range(3)]
    mesh=[[corners[j][(i>>j)&1] for i in range(8) for j in range(3)],[0,2,3,0,3,1,4,5,7,4,7,6,0,1,5,0,5,4,2,6,7,2,7,3,0,4,6,0,6,2,1,3,7,1,7,5]]
 grid.append([o['index'],j,pt,r,e,c,None if box else mesh])
def sub(a,b):
 global s
 assert s.count(a)==1,a[:50]
 s=s.replace(a,b)
sub(re.search(r'const current=new Set\(\[.*?\]\)',s)[0],'const current=new Set('+json.dumps(keys,separators=(',',':'))+')')
sub(re.search(r' const cells=\[.*\]',s)[0],' const cells='+json.dumps(grid,separators=(',',':')))
# Each gear rotates on its own shaft. Frame clustering freezes the idlers in the contact sweep.
sub("'Elbow','Tray','Low','High'","'Elbow','Tray','TrayInput','TrayIdler','GearA','GearB','Low','High'")
l=re.search(r'const detail27=new Set\((\[.*?\])\)',s)
detail=sorted((set(json.loads(l[1]))|set(keys))-set(d['removed']))
# Only the output sprocket touches the machined end stop. Constrain
# outgoing velocity at each integration substep, preserve chain stretch,
# motor inertia, gear backlash and reverse travel.
sub(' chainModel26.run(s,tau,load,dt)', ''' if(id==='tray'&&f.mode==='intake')s.upperStop=2.445*s.R
 chainModel26.run(s,tau,load,dt)''')
sub('   for(let i=0;i<4;i++)x[i]+=h*v[i]', '''   for(let i=0;i<4;i++)x[i]+=h*v[i]
   if(s.upperStop!=null&&x[3]>=s.upperStop){
     s.stopImpulse=(s.stopImpulse||0)+Math.max(0,v[3])/inv[3]
     x[3]=s.upperStop
     v[3]=Math.min(0,v[3])
   }''')
sub(l[0],'const detail27=new Set('+json.dumps(detail,separators=(',',':'))+')')
(p/'lean.js').write_bytes(s.encode())
raw=(p/'onyx-r9.bin').read_bytes()
assert hashlib.sha256(raw).hexdigest()==d['sha']
for k,blob in [('play',gzip.compress(s.encode(),mtime=0)),('onyx-r9',raw)]:
 t=t.replace(asset(k),base64.b64encode(blob).decode())
t=re.sub(r"if\(meta.sha!=='[a-f0-9]{64}'","if(meta.sha!=='"+d['sha']+"'",t)
(p/'Onyx-27.html').write_bytes(t.encode())
