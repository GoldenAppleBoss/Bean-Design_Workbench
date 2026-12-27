"""Patch the generated inspector renderer. No simulation or geometry changes."""
from pathlib import Path
import base64
import gzip
import sys

def patch(path):
    html=path.read_bytes()
    start=html.index(b'id="asset-play">')+len(b'id="asset-play">')
    end=html.index(b'<',start)
    source=gzip.decompress(base64.b64decode(html[start:end])).decode()
    if 'function drawRanges28(' in source:
        return
    def sub(before,after):
        nonlocal source
        if source.count(before)!=1:
            raise ValueError(f'Unexpected viewer code near {before[:65]!r}')
        source=source.replace(before,after)
    sub('function render22(){',Path(__file__).with_name('ranges.js').read_text('utf8').rstrip()+'\nfunction render22(){')
    sub(' if(!ordinary||!globalThis.onyxData?.lod22){d.render(m,N);return}',
        ' if(q.edges||q.ghost.length||q.pose.explode||!globalThis.onyxData?.lod22||(!ordinary&&!d.getContext)){d.render(m,N);return}')
    sub(' const quick=!!(f?.playing22&&!close', ' const quick=!!(ordinary&&f?.playing22&&!close')
    sub('   for(let e of batches){\n     let dirty=false',
        '''   // Preserve the original expanded part objects for picking and export.
   const rangeView=!quick&&!!d.getContext&&(close||!ordinary)
   if(rangeView){
     N.updateMatrixWorld()
     proj28.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse)
   }
   for(let e of batches){
     let dirty=false''')
    sub('     e.visible=e.target.visible\n     if(!e.visible)continue',
        '''     e.visible=e.target.visible
     if(!e.visible)continue
     if(rangeView&&!(ordinary&&e.items[0].part.orig.transparent)){
       // Compound transparent geometry needs the per-part painter order when
       // inspected. Let Three handle those uncommon draws individually.
       if(!ordinary&&e.items[0].part.orig.transparent)continue
       drawRanges28(e,close)
     }else if(e.ranged28){
       e.geo.clearGroups()
       e.mesh.material=e.items[0].part.orig
       e.ranged28=false
     }''')
    path.write_bytes(html[:start]+base64.b64encode(gzip.compress(source.encode(),mtime=0))+html[end:])

if __name__=='__main__':
    patch(Path(sys.argv[1]))
