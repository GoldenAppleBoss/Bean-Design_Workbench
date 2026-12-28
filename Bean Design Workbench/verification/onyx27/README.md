# Onyx v27 verification

The [WCP jaw and chain guide revision](jaw/README.md) supersedes the earlier mass, gripper, STEP and scoring records below. Its installed part ledger and load sweep are in the same folder.

The current Onyx CAD omits the external stage boxes and incomplete return reels. The [remaining bearing mounts](tidy/fit.md), [four pivot chain adjusters](tidy-chain/TAKEUP.md), [inspector drawing changes](tidy-perf/README.md) and [collision measurements](tidy-perf/refit.md) are documented separately. The previous lateral deflection targets are exceeded at 5g with the elevator extended.

See the [dry mass revision](lean/README.md) for the current assembly, native checks and component weights. The [current structural checks](lean/loads.md) use the lighter parts. Earlier calculation reports and assembly counts below document their original revisions. The earlier [CAD inspector runs](scoring-results.json) retain their original hashes.

See the [stationary, fully extended impact study](bumper/README.md), [mast](bumper-mast/mast.md), [locks](bumper-hold/README.md) and [assembly regeneration](bumper-step/README.md) for the ribbed mast release. Earlier impact, guide and reducer reports refer to their original CAD revisions.

Run these scripts in this directory with Node 22 or newer. The mechanism and climb harnesses load the solver embedded in the released inspector and the adjacent Onyx binary. They skip rendering. The inspector computes contacts in SI units. The CAD transforms use inches.

```sh
node chain-test26.cjs
node mechanisms.cjs mine 0 5.5 -5.5 3 -3 0/0 7/20 -7/20 6.2/14 -6.2/14 4.5/10 -4.5/10 5.8/19 -5.8/19 1/5 -1/5 0/20 low high slot gem
node climb.cjs low summit heavy sag heavysag off off-summit miss slip
node climb.cjs cut2.6 heavysagcut3 cut3.55 heavysagcut4.2 cut4.75 heavysagcut5 cut5.5 heavysagcut6 cut6.5 heavysagcut7.1 cut7.8 heavysagcut8.5 cut9 heavysagcut9.5 cut9.9 heavysagcut10.5 cut11.1 heavysagcut11.4 cut11.75 heavysagcut11.9 cut12
```

### Carriage, guides and impact clearance

The [engineering review](loads.md) covers Onyx's loaded clearance, the limits of the 5g calculation and checks that need hardware. [Build instructions](impact-reducer/README.md) describe the current generator sequence. The original V21 web, studs, return and mount are retired. The old web generator in src/onyx-intake is historical.

Run `python verification/onyx27/clearance.py .` from the Workbench root to check the rigid stroke and centers. The [full sweep](impact-load/clearance.txt) covers 659 elevator components against 152 intake components. The [guide analysis](impact-guide/guide.md) covers engagement and the belt clamps. The [load model](impact-load/impact.md) covers supported, backdriven and elevated poses.

The inspector uses the installed triangle surfaces to resolve ambiguous contacts between the reinforced web, output, fixed drum and guides. To keep unrelated contacts repeatable in Rapier, the broad phase reserves spatial cells with zero collision groups. Those cells cannot apply contact forces. The physical meshes load when the ring approaches within a one-step motion allowance plus a 0.24 in guard. Run `node verification/onyx27/joint.cjs` from the Workbench root to move the ring to every changed mesh in turn, compare loaded vertices with the CAD and confirm the cells cannot interact. This probe runs separately from Play.

### CAD inspector regression

Run `node verification/onyx27/inspector.cjs` from the Workbench root with Chrome installed. It opens a fresh standalone inspector for each of 43 cases. The [Chrome results](scoring-results.json) include 31 pickup starts and field and floor runs of L1, L2, Classifier, Gemstone, Low and Summit. The checks require exact pickup handoff and completion times against the [original 31 starts](../../src/onyx-intake/pickup-results.json), a stowed tray throughout elevator motion, successful field placement or unloaded operation, and no blocked steps or skipped teeth. The baseline is the pre-change main at 64fba74. All 43 runs are checked against the same simulation clocks.

For a full-robot STEP check after the Workbench build, run `node verify-onyx.mjs`. The inspector’s export check and the STEP manifest must use the same packed CAD digest.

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
