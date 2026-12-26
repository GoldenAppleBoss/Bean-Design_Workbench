"""Outboard belt-drive shaft cuts. Place WCP-0914, -1142 and -1317 STEP files together."""
from transfer import *

# Existing face planes are 12.230 at the reduction, 12.65625 at the
# driven roller pulley and 13.38125 at the new outer pulley face.
for name,length in [('driver',1.15125),('driven',2.095)]:
    put(name,tap(length),'X')
for name,length in [('motorSpacer',.58875),('rollerSpacer',.1625)]:
    put(name,trim('1142',length),'X')
# Two 1/4 in plates preserve the outer edge of the original stanchion.
# The inner edge clears the new 3/4 OD collar by .0455 in.
put('plate',common(stock('1317'),box(-1.26,-1,-.33,1.26,1,.33)))

Path('bankdrive.json').write_text(json.dumps(cache,separators=(',',':')))
