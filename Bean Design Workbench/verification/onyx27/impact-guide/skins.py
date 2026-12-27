"""Separate the bonded lightening-bay lids from the two finished guide envelopes.

Run python skins.py <guide-output> after guide.py. This only writes extra
fabrication bodies and does not change the assembly manifest.
"""
from pathlib import Path
import argparse
import cadquery as cq

def block(x, X, y, Y, z, Z):
    return cq.Solid.makeBox((X-x)*25.4, (Y-y)*25.4, (Z-z)*25.4,
                            (x*25.4, y*25.4, z*25.4))

def split(folder, name, sign):
    rail=cq.importers.importStep(str(folder/(name+'.step'))).val()
    # Coordinates local to each Mast2 occurrence. Leave the outboard edge
    # open, flush with the rail wall, for trimming after bond cure.
    pocket=block(-11.335,11.335,-.265,.470,.835,.9035)
    lid=block(-11.332,11.332,-.262,.470,.838,.9035)
    if sign==-1:
        pocket=pocket.mirror('XZ')
        lid=lid.mirror('XZ')
    base=rail.cut(pocket).clean()
    bond=pocket.cut(lid).clean()
    parts=[base,lid,bond]
    assert len(base.Shells())==1
    for tag,s in zip(['body','skin','bond'],parts):
        assert len(s.Solids())==1 and s.isValid()
        cq.exporters.export(s,str(folder/(name+'-'+tag+'.step')))
    assert abs(sum(s.Volume() for s in parts)-rail.Volume())/25.4**3 < 1.e-7
    assert pocket.cut(rail).Volume()/25.4**3 < 1.e-7
    print(name,'finished volume vs split volumes (in^3)',rail.Volume()/25.4**3,
          [s.Volume()/25.4**3 for s in parts])

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('directory',type=Path)
    args=parser.parse_args()
    for name,sign in [('S0757',-1),('S0992',1)]:
        split(args.directory,name,sign)
