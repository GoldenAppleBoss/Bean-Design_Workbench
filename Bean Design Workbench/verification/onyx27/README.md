# Onyx v27 verification

Run these scripts in this directory with Node 22 or newer. The mechanism and climb harnesses load the solver embedded in the released inspector and the adjacent Onyx binary. They skip rendering. The inspector computes contacts in SI units. The CAD transforms use inches.

```sh
node chain-test26.cjs
node mechanisms.cjs mine 0 5.5 -5.5 3 -3 0/0 7/20 -7/20 6.2/14 -6.2/14 4.5/10 -4.5/10 5.8/19 -5.8/19 1/5 -1/5 0/20 low high slot gem
node climb.cjs low summit heavy sag heavysag off off-summit miss slip
node climb.cjs cut2.6 heavysagcut3 cut3.55 heavysagcut4.2 cut4.75 heavysagcut5 cut5.5 heavysagcut6 cut6.5 heavysagcut7.1 cut7.8 heavysagcut8.5 cut9 heavysagcut9.5 cut9.9 heavysagcut10.5 cut11.1 heavysagcut11.4 cut11.75 heavysagcut11.9 cut12
```

### Stowed intake

From the Workbench root, run `python verification/onyx27/clearance.py .` with NumPy. With the arm and wrist at home this bounds clearance over **continuous** positive elevator travel. The three collinear slides can only increase the axial coordinate. For each elevator descendant, extend its bounding box to positive infinity along that axis. Compare it to each stowed intake box, enclosing spinning rollers in cylinders. The minimum across 642 × 144 pairs is 0.12445 in. During operation the CAD inspector also checks the moving arm, carriage and other mechanisms at each sweep sample.

The limiting pair is the rear full-width roller and the upper carriage edges. In home-frame inches, trim V21-MOUNT and both V21-BRIDGE webs to `z ≤ 0.65 x + 22.62859`. Cut V21-RETURN square at `z = 16.315`. The original axis, bores, gear train, fasteners, travel and Citrus installation stay in place. Overlapping contact boxes receive an extra separating-axis test against the actual transformed mesh vertices, with 0.010 in reserved for rounding and tessellation. The test cannot dismiss an overlap unless those projected solids separate.

The torque return retains its original 0.0005 in gap to the bulkhead. Its opposite edge retains the original 0.07345 in root opening to the bearing web over 1.355 in of height. Weld filler is absent from this model. Confirm fit, weld detail, loaded deflection and the actual roller clearance before fabrication.

Rapier uses an iterative contact solver. Even a distant change to a box can alter the processing order of unrelated ring contacts. The return uses its original 1.650 in sheet blank for distant game-piece queries. Before a ring could touch the removed material, the simulation switches to the finished 1.450 in box. The guard includes the ring’s 5.5 in radius, half an inch of reserve and a step of motion. The Gemstone always uses the finished shape. A positive `capGap` in every pickup confirms the piece stayed outside that guard. The elevator collision test always uses the cut parts.

To reproduce the solids, run `python <workbench>/src/onyx-intake/repack.py <workbench>` in an empty temporary directory with CadQuery and the pinned Git object available. The script reimports the four cut solids and checks the joint geometry. From the Workbench root, copy both generated Onyx-27 files to `dist/step/`, run `node src/onyx-intake/repack.cjs . <temporary-directory>` on the original meshes and then `node src/onyx-vision/verify.mjs --seal`. Rebuild Playground and the Workbench to publish the regenerated assets.

### CAD inspector regression

Run `node verification/onyx27/inspector.cjs` from the Workbench root with Chrome installed. It opens a fresh standalone inspector for each of 43 cases. The [Chrome results](scoring-results.json) include 31 pickup starts and field and floor runs of L1, L2, Classifier, Gemstone, Low and Summit. The checks require exact pickup handoff and completion times against the [original 31 starts](../../src/onyx-intake/pickup-results.json), a stowed tray throughout elevator motion, successful field placement or unloaded operation, and no blocked steps or skipped teeth. The summit baseline in the previous build lost the top seat. Its time limit comes from the earlier successful loaded run.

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
