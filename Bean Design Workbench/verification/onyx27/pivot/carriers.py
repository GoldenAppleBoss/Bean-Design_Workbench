"""Restore both metal Onyx backplates from their original, unrelieved STEP models.

Usage: python carriers.py <workbench> <output>
Replace the two legacy VIS-L01 and VIS-R12 rows in the trim manifest.
"""
from pathlib import Path
import json, sys, shutil
import cadquery as cq

def generate(repo, out):
    out.mkdir(parents=True, exist_ok=True)
    entries = []
    for k, side, sign, name in [('VIS-L01','L',1,'carrier.step'),
                                ('VIS-R12','R',-1,'carrier-right.step')]:
        src = repo/'src/onyx-vision'/name
        q, = cq.importers.importStep(str(src)).solids().vals()
        volume = q.Volume()/25.4**3
        assert q.isValid() and abs(volume-2.958934)<1e-5
        shutil.copyfile(src, out/name)
        entries.append(dict(id=k, file=name, description='Optical carrier '+side,
                            pos=[16.62,sign*8.65,15.45], rot=[0,0,0],
                            material='6061-T6',density=2700,volume=volume,keepContacts=True,
                            review='Tap eight #10-32 locations per carrier. Seat the camera back and brace clamp before tightening. Hole geometry shows nominal thread envelopes.'))
    (out/'manifest.json').write_text(json.dumps(entries,indent=2)+'\n', encoding='utf8')
    return entries

if __name__=='__main__':
    generate(*map(Path,sys.argv[1:]))
