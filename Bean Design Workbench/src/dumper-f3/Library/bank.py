"""Twelve equal-length WCP cores retain the original 1.25 in fuel contact OD."""
from rollers import *
stock=read('Bank243.step')
valid(stock)
assert np.allclose(bounds(stock),[-.5,-.5,-24.3,.5,.5,0])
Path('bank.json').write_text(json.dumps(facet(stock,-12.15),separators=(',',':')))
