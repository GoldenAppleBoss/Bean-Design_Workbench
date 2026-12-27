"""Create a diagnostic HTML with both overlap queries evaluated on every test."""
from pathlib import Path
import base64,gzip,sys
from refit import rewrite

src,dest=map(Path,sys.argv[1:])
if src.resolve()==dest.resolve():
    raise ValueError("Use a separate output for diagnostics")
html=src.read_bytes()
tag=b'id="asset-play">'
i=html.index(tag)+len(tag)
j=html.index(b'<',i)
s=rewrite(gzip.decompress(base64.b64decode(html[i:j])).decode())
a='p.surface=railTree(Gg,d,d.items[p.index][3],local,p.surface)'
b='match={rel,ta,tb,hit:railOverlap(ta,tb,rel)}'
assert s.count(a)==s.count(b)==1
s=s.replace(a,'''const profile=globalThis.refitTest??={checks:0,hits:0,changed:0,refits:0,refitMs:0,rebuildMs:0}
           const repeated=!!p.surface,start=performance.now()
           '''+a+'''
           const t=performance.now()
           p.surface.rebuilt=railTree(Gg,d,d.items[p.index][3],local)
           if(repeated){
             profile.refits++;profile.refitMs+=t-start;profile.rebuildMs+=performance.now()-t
           }''')
s=s.replace(b,b+'''
          const profile=globalThis.refitTest
          profile.checks++
          if(match.hit)profile.hits++
          if(match.hit!==railOverlap(ta.rebuilt,tb.rebuilt,rel))profile.changed++''')
dest.write_bytes(html[:i]+base64.b64encode(gzip.compress(s.encode(),mtime=0))+html[j:])
