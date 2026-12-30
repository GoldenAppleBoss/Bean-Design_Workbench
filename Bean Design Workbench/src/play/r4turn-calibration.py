"""Re-run the 178 gram receiving and launch benches from src/play."""
from pathlib import Path
import csv
import subprocess
import sys

root = Path(__file__).resolve().parent
feed = root / 'bioturret-r4' / 'R4B' / 'feed'
sys.path.insert(0, str(feed))
from receive import simulate

samples = []
state = simulate(
    m=.178, layers=1/7, recvX=.101, recvZ=.384,
    gain=40, ki=20, kd=.25, ref=.4005, trace=samples,
)
if state['state'] != 'held':
    raise RuntimeError('Failed to hold reference mass')
header = (feed/'capture-drive-nominal-170-1.csv').read_text().splitlines()[0]
fixture = feed / 'capture-drive-nominal-178-1.csv'
with fixture.open('x', newline='') as out:
    writer = csv.writer(out, lineterminator='\n')
    writer.writerow(header.split(','))
    writer.writerows(samples)
try:
    subprocess.run(['node', str(root/'r4turn-calibration.mjs')], check=True)
finally:
    fixture.unlink()

