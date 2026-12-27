"""Reuse a partâ€™s collision hierarchy while recomputing every moved vertex and bound."""
import gzip,base64,sys
from pathlib import Path

def rewrite(s):
    def sub(old,new):
        nonlocal s
        assert s.count(old)==1,old[:80]
        s=s.replace(old,new)
    if 'function refitRail28(' in s:return s
    sub('function railTree(T,d,k,m){', '''// Reuse only the triangle grouping, never the previous coordinates or hit.
function refitRail28(t){
 if(t.n===1){
   for(let j=0;j<3;j++){
     t.lo[j]=Math.min(t.a[j],t.b[j],t.c[j])
     t.hi[j]=Math.max(t.a[j],t.b[j],t.c[j])
   }
 }else{
   refitRail28(t.l);refitRail28(t.r)
   for(let j=0;j<3;j++){
     t.lo[j]=Math.min(t.l.lo[j],t.r.lo[j])
     t.hi[j]=Math.max(t.l.hi[j],t.r.hi[j])
   }
 }
}
function railTree(T,d,k,m,prior){''')
    sub('const [v,faces]=d.mesh[k],u=d.links.Carriage.axis,P=[]','const [v,faces]=d.mesh[k],u=d.links.Carriage.axis,P=prior?.points28??[]')
    sub('   P.push([p.x*u[0]+p.z*u[2],p.y,p.z*u[0]-p.x*u[2]])\n }\n const leaves=[]','''   if(prior){
     const a=P[i/3]
     a[0]=p.x*u[0]+p.z*u[2];a[1]=p.y;a[2]=p.z*u[0]-p.x*u[2]
   }else P.push([p.x*u[0]+p.z*u[2],p.y,p.z*u[0]-p.x*u[2]])
 }
 if(prior){
   // One hierarchy per moving part. The new root identity invalidates
   // cached pair tests even when the relative slide offset is unchanged.
   refitRail28(prior)
   return {...prior}
 }
 const leaves=[]''')
    sub(' return build(leaves)\n}\nfunction nearRail',''' const tree=build(leaves)
 if(arguments.length===5)tree.points28=P
 return tree
}
function nearRail''')
    sub('p.surface=railTree(Gg,d,d.items[p.index][3],local)','p.surface=railTree(Gg,d,d.items[p.index][3],local,p.surface)')
    return s

def patch(path):
    html=path.read_bytes()
    start=html.index(b'id="asset-play">')+len(b'id="asset-play">')
    end=html.index(b'<',start)
    source=gzip.decompress(base64.b64decode(html[start:end])).decode()
    after=rewrite(source)
    if after!=source:
        path.write_bytes(html[:start]+base64.b64encode(gzip.compress(after.encode(),mtime=0))+html[end:])

if __name__=='__main__':
    patch(Path(sys.argv[1]))
