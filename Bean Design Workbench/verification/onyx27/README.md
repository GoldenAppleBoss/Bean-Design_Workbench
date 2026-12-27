# Onyx v27 verification

Run these scripts in this directory with Node 22 or newer. The mechanism and climb harnesses load the solver embedded in the released inspector and the adjacent Onyx binary. They skip rendering. The inspector computes contacts in SI units. The CAD transforms use inches.

```sh
node chain-test26.cjs
node mechanisms.cjs mine 0 5.5 -5.5 3 -3 0/0 7/20 -7/20 6.2/14 -6.2/14 4.5/10 -4.5/10 5.8/19 -5.8/19 1/5 -1/5 0/20 low high slot gem
node climb.cjs low summit heavy sag heavysag off off-summit miss slip
node climb.cjs cut2.6 heavysagcut3 cut3.55 heavysagcut4.2 cut4.75 heavysagcut5 cut5.5 heavysagcut6 cut6.5 heavysagcut7.1 cut7.8 heavysagcut8.5 cut9 heavysagcut9.5 cut9.9 heavysagcut10.5 cut11.1 heavysagcut11.4 cut11.75 heavysagcut11.9 cut12
```

### Scoring regression

From the Workbench root, run `node verification/onyx27/inspector.cjs low high slot low-floor high-floor slot-floor gem gem-floor` in Chrome. Without arguments the script also tests all 31 pickups. It checks the actual post or bin position after release, watches the pivot during carriage travel and requires zero blocked steps and tooth skips. On open carpet it checks that the released ring reaches the floor. See [Chrome scoring results](scoring-results.json).

Run `python verification/onyx27/clearance.py . .075 .12` with NumPy from the same root. This computes a conservative lower bound on the separation of the roller assembly and carriage meshes at each fixed intake angle, over the entire outward slide. The time-dependent check remains active in the inspector. The original pickup-only results in src/onyx-intake identify the earlier build used for the 31-case Chrome baseline.

For the seven open-floor routines, set the environment variable **FLOOR** to **1** and run `node mechanisms.cjs flat low high slot gem climb summit`. Remove the variable before running field routines.

Pickup arguments are lateral offset in inches and optional pitch in degrees. Each RESULT row shows simulated time, carpet contact, first intake contact, time to secure handoff, outcome, end flag, greatest sampled wheel overlap in millimeters, ring coordinates in robot inches, and piece heights in world meters. The sweep row includes guideMM, peak load in newtons per strand, tooth skips and the blocked count.

- [Engineering notes](../../src/onyx.md)
- [Full simulation output](../../onyx27-tests.json)
- [Mechanical checks](details26-review.md)
- [Wrist fit](wrist26-review.md)
- [Climb study](climb27-review.md)
- [Independent chain cases](chain-results27.json)

For the assembly digest, run `node verify-onyx.mjs` from the Workbench root.

## Intake and mounting

Run **node routing.cjs** to check both ends of each hose, the change in outside diameter, torque sign, stroke and return. Run **node tread.cjs** to check loaded wheels, bonded sleeves, hub restraint and replay against the installed inspector. For the four additional power-loss starts run **node climb.cjs cut2.31667 heavysagcut2.33333 heavysagcut2.35000 cut2.30000**. A cut is applied on the first solver tick at or after its requested time.

- [Mounting order and mates](tube27-review.md)
- [Tube sweep](tube-sweep.json) and [hardware interference](tube-installed.json)
- [Battery mounting checks](battery.json) and [swerve contact checks](corners.json)
- [Low winch geometry](lock-fit.json) and [power-loss matrix](climb27-results.json)
