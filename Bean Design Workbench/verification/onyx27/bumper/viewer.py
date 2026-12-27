from pathlib import Path
import json,struct,re,base64,sys,gzip,subprocess,hashlib
here=Path(__file__).resolve().parent
repo=Path(sys.argv[1]).resolve()
p=Path(sys.argv[2]).resolve()
def script(name):return (here/name).read_text(encoding='utf8').rstrip()+'\n\n'
# Rebuild the same inspector from the pinned pre-change revision.
t=subprocess.check_output(['git','-C',str(repo),'show','f476378:./src/crystal/Onyx-27.html']).decode()
def asset(key):
 tag='id="asset-'+key+'">'
 return t.split(tag,1)[1].split('<',1)[0]
d=json.loads((p/'plan.json').read_bytes())
keys=[e['id'] for e in d['edits']]
s=gzip.decompress(base64.b64decode(asset('play'))).decode()
# Conservatively reserve the existing broad-phase grid in each parent frame.
# Only bounding dimensions and original order survive. No prior contact
# surfaces, pickup scenarios, event times or precomputed trajectories.

def fp(t):return struct.unpack('f',struct.pack('f',t))[0]
prior=set(json.loads(re.search(r'const current=new Set\((\[.*?\])\)',s)[1]))
keys=sorted((set(keys)|prior)-set(d['removed']))
grid=json.loads(re.search(r' const cells=(\[.*\])',s)[1])
for k,o in json.loads((p/'prior.json').read_bytes()).items():
 if k in prior:continue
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
 box=(k=='V21-RETURN' or max(e)<.024 and not re.search('belt|roller|guide|sleeve|gear|pulley',o['item'][1],re.I))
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
sub('    const drive26=e.chain26||{}',script('motion.js')+'    const drive26=e.chain26||{}')
sub('function drive21(f,dt){',script('lock.js')+'function drive21(f,dt){')
sub('f.peak21={};f.drag21={}', 'f.peak21={};f.lock27=null;f.drag21={}')
sub(' f.pose=check21(f,p)'," if(f.mode==='gem')lock27(f,p,dt)\n f.pose=check21(f,p)")
sub("if(i.drop<=.01)this.stage='return'","if(i.drop<=.01&&this.lock27?.clear)this.stage='return'")
sub('i.drop < 0.2 && (this.stage = "carry"', 'i.drop < 0.2 && this.lock27?.clear && (this.stage = "carry"')
sub('deploy:42,sx:4,gap:6','dogs0:4,dogs1:4,dogs2:4,deploy:42,sx:4,gap:6')
sub("const slide=key==='Carriage'", "const slide=key.startsWith('Hold')||key==='Carriage'")
sub("const dist=lift+step*", "const dist=lift+(key.startsWith('Hold')?.125:0)+step*")
sub("const lift=p=>['Carriage','Frame','Mast1','Mast2'].includes(p.cluster.key)","const lift=p=>['Carriage','Frame','Mast1','Mast2'].includes(p.cluster.key)||p.cluster.key.startsWith('Hold')")
sub('const surface=p=>!lift(p)?railTree(Gg,d,d.items[p.index][3],p.mat):p.surface??=railTree(Gg,d,d.items[p.index][3],p.local)',"""const surface=p=>{
         // Pins also move transverse to the lift. Rebuild on that coordinate.
         const local=lift(p)?p.local.clone():p.mat
         if(lift(p))local.elements[13]+=p.cluster.m.elements[13]
         if(!p.testFrame?.equals(local)){
           p.testFrame=local.clone()
           p.surface=railTree(Gg,d,d.items[p.index][3],local)
         }
         return p.surface
       }""")
sub('function check21(f,p){','const detail27=new Set('+json.dumps([e['id'] for e in d['edits']])+')\nfunction check21(f,p){')
sub("if(['S0826','S1061'", "if(detail27.has(a.id)||detail27.has(b.id)||['S0826','S1061'")
sub("if(!railOverlap(surface(a),surface(b),shift(a)-shift(b)))continue", """const rel=shift(a)-shift(b)
       const ta=surface(a),tb=surface(b)
       // Cache a paired triangle test only when its relative transform is unchanged.
       const key=a.id+' '+b.id
       const cache=t.geometry??=new Map
       let match=cache.get(key)
       if(!match||match.rel!==rel||match.ta!==ta||match.tb!==tb){
         match={rel,ta,tb,hit:railOverlap(ta,tb,rel)}
         cache.set(key,match)
       }
       if(!match.hit)continue""")
(p/'bumper.js').write_bytes(s.encode())
raw=(p/'onyx-r9.bin').read_bytes()
assert hashlib.sha256(raw).hexdigest()==d['sha']
for k,blob in [('play',gzip.compress(s.encode(),mtime=0)),('onyx-r9',raw)]:
 t=t.replace(asset(k),base64.b64encode(blob).decode())
t=re.sub(r"if\(meta.sha!=='[a-f0-9]{64}'","if(meta.sha!=='"+d['sha']+"'",t)
(p/'Onyx-27.html').write_bytes(t.encode())
