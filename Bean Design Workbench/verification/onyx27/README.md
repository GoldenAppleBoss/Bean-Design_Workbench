# Onyx v27 verification

Run these scripts in this directory with Node 22 or newer. The mechanism and climb harnesses load the solver embedded in the released inspector and the adjacent Onyx binary. They skip rendering. The inspector computes contacts in SI units. The CAD transforms use inches.

```sh
node chain-test26.cjs
node mechanisms.cjs mine 0 5.5 -5.5 3 -3 0/0 7/20 -7/20 6.2/14 -6.2/14 4.5/10 -4.5/10 5.8/19 -5.8/19 1/5 -1/5 0/20 low high slot gem
node climb.cjs low summit heavy sag heavysag off off-summit miss slip
node climb.cjs cut2.6 heavysagcut3 cut3.55 heavysagcut4.2 cut4.75 heavysagcut5 cut5.5 heavysagcut6 cut6.5 heavysagcut7.1 cut7.8 heavysagcut8.5 cut9 heavysagcut9.5 cut9.9 heavysagcut10.5 cut11.1 heavysagcut11.4 cut11.75 heavysagcut11.9 cut12
```

### Stowed intake

`V21-RETURN` now meets both plates. The old 0.073449 in opening was the distance between the flange edge and the end of the positive-Y bearing web. Extending the web by 0.200 in along −X provides a full seating face. The return is a straight 0.250 in plate cut from the same outside datum. Its additional thickness runs toward +X. It also closes the 0.0005 in rounding gap at the bulkhead. These are dimensional changes to two parts. No added solids, filler, or fasteners are included.

| Native STEP interface | Face separation (in) | Shared area (in²) | Interference volume (in³) |
|---|---:|---:|---:|
| Return to V21-BRIDGE1 | 0 | 0.339656 | 0 |
| Return to V21-MOUNT | 0 | 0.362502 | 0 |

The STEP generator reimports the machined solids and checks distance, common area and intersection volume, with tolerances of 0.000001 in, 0.000001 in² and 0.0000001 in³ respectively. It preserves the original assembly frames. The rotating S1200 hub clears the thicker return by 0.053 in unloaded. The fit check establishes face contact. It does not establish the strength of the physical joint.

From the Workbench root, run `python verification/onyx27/clearance.py .` with NumPy. This separately measures the contact footprints using the packed triangles. With the arm and wrist at home, extend each elevator part’s travel box from 0.5 in of horizontal rollback through unbounded positive travel. This includes the simulated overshoot on descent. Account for all roller spin angles using circumscribed cylinders. The closest of 642 × 144 pairs has at least 0.12445 in separation. The inspector also checks the articulated mechanism at each motion sample. See [loaded clearance and limitations](loads.md) and the [numerical results](deflection.json).

For repeatable ring contacts, the solver uses the main web section and a sheet blank for distant piece queries. Both are refined before the piece could touch any differing surface. For a nearby ring, the guard measures the 36 individual ball colliders and allows for translation, rotation and 0.5 in of extra distance. The Gemstone uses the finished parts. Robot self-contact always uses the complete solids. The reported `capGap` and `jointGap` are distances remaining **outside** the piece guard, not the roller-to-carriage clearance. Run `node verification/onyx27/joint.cjs` to verify refinement with the colliders both initially present and initially absent. This geometric probe is separate from timed runs.

To reproduce the solids, run `python <workbench>/src/onyx-intake/repack.py <workbench>` in an empty temporary directory with CadQuery and the pinned Git object available. From the Workbench root, copy the generated Onyx-27 STEP delta and manifest to `dist/step/`, retain both mesh JSON files in the temporary directory, and run `node src/onyx-intake/repack.cjs . <temporary-directory>`. Run `node src/onyx-vision/verify.mjs --seal` to hash and check all STEP references. Rebuild Playground and the Workbench to distribute the updated assets.

### CAD inspector regression

Run `node verification/onyx27/inspector.cjs` from the Workbench root with Chrome installed. It opens a fresh standalone inspector for each of 43 cases. The [Chrome results](scoring-results.json) include 31 pickup starts and field and floor runs of L1, L2, Classifier, Gemstone, Low and Summit. The checks require exact pickup handoff and completion times against the [original 31 starts](../../src/onyx-intake/pickup-results.json), a stowed tray throughout elevator motion, successful field placement or unloaded operation, and no blocked steps or skipped teeth. The baseline is the last public build before the joint revision. All 43 runs are checked against the same simulation clocks.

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
