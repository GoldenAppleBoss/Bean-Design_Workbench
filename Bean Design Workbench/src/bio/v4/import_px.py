"""Unpack WCP's factory assembly, preserving solid geometry. Run before build.py."""
import cadquery as cq, hashlib, pathlib, urllib.request
URL='https://wcproducts.info/files/frc/cad/PlanetaryX.STEP'
HASH='e3f49d999505f39d904e0f36777348ca51cc2ea69d51fc92c184f311aa17534b'
# CadQuery order follows the supplier's NEXT_ASSEMBLY_USAGE_OCCURRENCE
# tree. 1476 base contains output, bearings, input and SplineXS coupler.
# Put the datum of each block on its output-side mating plane.
PX={'PXout':([0,2,3,4],9.525),'PXsocket':([1],9.525),
    '1473':([5],-9.525),'1474':([6],-28.575),'1475':([7],-47.625),
    'PXin':([8],-66.675),'PXcoupler':([9],-66.675)}
def extract_px(path='PlanetaryX.STEP',directory='cache'):
 p=pathlib.Path(path)
 if not p.exists():urllib.request.urlretrieve(URL,p)
 if hashlib.sha256(p.read_bytes()).hexdigest()!=HASH:raise ValueError('PlanetaryX revision differs. Check source tree and mating datums before import.')
 dst=pathlib.Path(directory);dst.mkdir(exist_ok=True)
 solids=cq.importers.importStep(str(p)).val().Solids()
 assert [len(s.Faces()) for s in solids]==[1225,142,20,26,26,1352,1346,1352,1127,96]
 for key,(indices,z) in PX.items():
  block=cq.Compound.makeCompound([solids[j].translate((0,0,-z)) for j in indices])
  block.exportBrep(str(dst/(key+'.brep')))
if __name__=='__main__':extract_px()
