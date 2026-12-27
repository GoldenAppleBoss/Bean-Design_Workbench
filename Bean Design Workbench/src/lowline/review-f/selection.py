"""Extract a named subset from OCCT's AP214 export without rebuilding any selected geometry."""
import mmap,re,array,tempfile,os,sys
from pathlib import Path
from loader import read,axis_box
def subset(path,names):
 with open(path,'rb') as stream:
  with mmap.mmap(stream.fileno(),0,access=mmap.ACCESS_READ) as buf:
   links={}
   for m in re.finditer(rb"#(\d+)\s*=\s*NEXT_ASSEMBLY_USAGE_OCCURRENCE\s*\(\s*'[^']*'\s*,\s*'([^']+)'\s*,\s*''\s*,\s*#(\d+)\s*,\s*#(\d+)\s*,",buf):
    key=m[2].split()[0].decode('ascii',errors='replace')
    links[key]=[int(m[j]) for j in (1,3,4)]
   assert set(names)<=links.keys(),set(names)-links.keys()
   by_child={v[2]:v for v in links.values()}
   roots=set()
   for key in names:
    link=links[key]
    while link is not None:
     i,parent,child=link
     roots.update([i-4,child-2,parent-2])
     link=by_child.get(parent)
   offsets=array.array('I',[0])
   offsets.extend(m.start()+1 for m in re.finditer(rb'\n#\d+ = ',buf))
   offsets.append(len(buf))
   def entity(i):
    t=buf[offsets[i]:offsets[i+1]]
    assert t.startswith(b'#%d = '%i),i
    return t
   todo=list(roots); done=set()
   while todo:
    i=todo.pop()
    if i in done:continue
    done.add(i)
    t=entity(i)
    if i in roots:assert b'_REPRESENTATION(' in t,(i,t)
    todo.extend(int(j) for j in re.findall(rb'#(\d+)',t.split(b' = ',1)[1]))
   size=sum(offsets[i+1]-offsets[i] for i in done)
   assert size<11000000,size
   with tempfile.NamedTemporaryFile(dir=Path.cwd(),delete=False,suffix='.step') as tmp:
    tmp.write(buf[:offsets[1]])
    for i in sorted(done):tmp.write(entity(i))
    tmp.write(b'ENDSEC;\nEND-ISO-10303-21;\n')
 try:
  data=read(tmp.name)
  assert set(data)==set(names),(set(data)-set(names),set(names)-set(data))
  return data
 finally:
  os.unlink(tmp.name)
if __name__=='__main__':
 s=subset(sys.argv[1],{'Guard-tube','cheekL','Lowerdrum'})
 for k,v in s.items():print(k,axis_box(v))
