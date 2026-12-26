"""Rephase the exposed rotor of an imported Kraken while keeping its housing clocked."""
from pathlib import Path
import cadquery as cq
def rephase(s,k):
 parts=s.Solids()
 index,z=(0,0.) if k=='0941' else (3,31.241)
 body=parts[index];v=body.Volume()
 tool=cq.Solid.makeBox(80,80,40,(-40,-40,z+2.5))
 shaft=body.intersect(tool)
 assert len(shaft.Solids())==1
 base=body.cut(tool)
 # 15 splines, +18 degrees equivalent to -6. A free rotor can spin independently.
 # Retain the split interface. No material is removed from the shoulder.
 assert len(base.Solids())==1
 parts[index]=base.Solids()[0]
 parts.append(shaft.Solids()[0].rotate((0,0,0),(0,0,1),-6))
 err=abs(base.Volume()+shaft.Volume()-v)/v
 print(k, 'relative volume check',err,flush=True)
 assert err<.0002 and base.isValid() and shaft.isValid()
 return cq.Compound.makeCompound(parts)
def prepare(k):
 p=Path('cache/'+k+'.brep');dst=p.with_name(k+"RX.brep")
 if not dst.exists() or p.stat().st_mtime>dst.stat().st_mtime:
  rephase(cq.Shape.importBrep(str(p)),k).exportBrep(str(dst))
  dst.with_suffix('.pkl').unlink(missing_ok=True)
if __name__=='__main__':
 for k in ('0941','0940H'):prepare(k)
