from pathlib import Path
import json,struct,re,base64,sys,gzip,subprocess,hashlib
here=Path(__file__).resolve().parent
repo=Path(sys.argv[1]).resolve()
p=Path(sys.argv[2]).resolve()
def script(name):return (here/name).read_text(encoding='utf8').rstrip()+'\n\n'
# Rebuild the same inspector from the pinned pre-change revision.
t=subprocess.check_output(['git','-C',str(repo),'show','64fba74:./src/crystal/Onyx-27.html']).decode()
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
grid=[]
for k,o in json.loads((p/'prior.json').read_bytes()).items():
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
def edit(start,end,t):
 global s
 a=s.index(start);b=s.index(end,a);s=s[:a]+t+s[b:]
s=s.replace('function install20(f){',script('surface.js')+'function install20(f){')
edit('   let finish\n   if(id===\'V21-RETURN\')','   const q=We(...rot)', '')
s=s.replace('desc,c,finish,on:false','desc,c,on:false')
edit(' f.cadPhysics={links:Object.values(links),parts,count,byID}',' const movable=new Map()',script('cache.js').replace('GRID',json.dumps(grid,separators=(',',':')))+' f.cadPhysics={links:Object.values(links),parts,count,byID}\n')
s=s.replace('if(/#25 (single|duplex) (Inner|Outer) link/.test(b.name))','if(!b.cell&&/#25 (single|duplex) (Inner|Outer) link/.test(b.name))')
edit('      let refine=false\n      if(at&&box.finish)','      if(near!==box.on)',script('near.js'))
s=s.replace('  if(fit21(a,b))continue',script('self.js')+'  if(fit21(a,b))continue')
s=s.replace('E[r] = E.HoistOut * (r.startsWith("Frame") ? 1 : 0.5)','E[r] = r.startsWith("Mast2Pulley") ? -E.Carriage*Math.PI*25.4/85 : E.HoistOut * (r.startsWith("Frame") ? 1 : 0.5)')
s=s.replace(' const links={},parts=[],byID=new Map()', ' const current=new Set('+json.dumps(keys)+')\\n const links={},parts=[],byID=new Map()'.replace('\\n',chr(10))).replace('else if(simple&&!/#25','else if(simple&&!current.has(id)&&!/#25')
s=s.replace(" else if(pair==='V21-STUB V21-MOUNT')margin=.21-.147\\n".replace('\\n',chr(10)),'').replace("j=pair==='V21-STUB V21-MOUNT'?4:8","j=8")
edit(" if(pair==='V21-STUB V21-MOUNT'){"," let dot=x*B[8]",'')
assert "V21-STUB" not in s
s=s.replace("if(link.key==='Tray'||link.key==='Carriage')p.vertices", "if(link.key==='Tray'||link.key==='Carriage'||id==='S1200')p.vertices")
s=s.replace("if((a.id==='S0826'||a.id==='S1061'||b.id==='S0826'||b.id==='S1061'))", "if(['S0826','S1061','S1200','T0165'].includes(a.id)||['S0826','S1061','S1200','T0165'].includes(b.id))")
(p/'impact.js').write_bytes(s.encode())
raw=(p/'onyx-r9.bin').read_bytes()
assert hashlib.sha256(raw).hexdigest()==d['sha']
for k,blob in [('play',gzip.compress(s.encode(),mtime=0)),('onyx-r9',raw)]:
 t=t.replace(asset(k),base64.b64encode(blob).decode())
t=re.sub(r"if\(meta.sha!=='[a-f0-9]{64}'","if(meta.sha!=='"+d['sha']+"'",t)
(p/'Onyx-27.html').write_bytes(t.encode())
