"""Compare the same CAD revision with and without ranges.js applied."""
from pathlib import Path
from PIL import Image, ImageChops
import sys

for mode in 'full selected hidden cut measure coloured zoom'.split():
    before, after = (Image.open(Path(f'{prefix}-{mode}.png')).convert('RGB') for prefix in sys.argv[1:3])
    assert before.size==after.size, mode
    diff=ImageChops.difference(before,after)
    peak=max(hi for lo,hi in diff.getextrema())
    print(mode,before.size,'maximum channel difference',peak)
    # Allow at most one 8-bit quantization unit per channel.
    assert peak<=1, (mode,diff.getbbox(),diff.getextrema())
