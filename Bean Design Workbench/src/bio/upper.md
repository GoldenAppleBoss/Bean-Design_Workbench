# BioBean v5.7 upper roller

In Playground, open beforeCore and choose **BioBean v5.7 full assembly STEP**. **Export STEP** in the CAD inspector produces the same stowed file. The [download manifest](../../dist/play/BioBean-v5.7.step.json) lists all 43 volumes. The [parts list](../../dist/play/biobean5.7.csv) identifies the eleven new parts as 4401–4411.

## Geometry and drive

The upper roller spans 404 mm on the original powered Lead shaft. Eleven hollow TPU sections interleave with ten 15 mm Rise belts. Each section has a 12.90 mm across-flats hex bore and runs at the belt wrap diameter of 48.398 mm. The 0.6 mm seams let the belts leave the roller. Recesses clear the flanges and end skates. The 2.549 mm thick rims flex under load. The added mass estimate is 164 g using 1.16 g/cm³.

The original Lift drive turns the hex through the existing 3:1 reduction and 24-tooth belt pairs. The nominal 2.25 m/s tread speed corresponds to 888 rpm. Increasing the speed also speeds the transfer belts and lower roller. The model keeps their original timing. Both tapered plates and every other v5.6 part remain unchanged. The intake and shooter retain their 0.74 s and 0.34 s strokes.

## Open-field pickup trials

Hold F or LT about 4 m before the Seed. Each trial starts with a stationary Seed and an empty or half-full robot driving straight at full throttle. The 4.511 m/s capture speed was measured in the Playground match engine. Every passing trial requires load on a new roller section, beam entry, seating, compression below 20 mm and a conserved inventory.

| Lateral offset | Seed angles from broadside | Passed |
| --- | --- | ---: |
| 0, ±40, ±60, ±74 mm | −90° to 90° at 15° intervals | 182/182 |
| ±95 mm | ±45°, ±60°, ±75°, ±90° | 32/32 |
| ±125 mm | ±90° only | 8/8 |

The higher offsets apply only where the projected Seed clears the entrance. Aim within 74 mm for the tested range of orientations. All 624 slower approaches passed. The model uses estimated rim stiffness at 35% of the backed belt. At 55%, a late end-on approach near a corner exceeded the seating deadline in one of 24 near-corner trials. Measure this stiffness, shaft fit, belt tracking and loaded grip on hardware. Check axial retention and wear at the pulley flanges before release.

## Verification

Run `python upper.py --publish` in src/bio with Python 3.12 and cadquery-ocp-novtk 7.9.3.1.1. The generator verifies the v5.6 digest, round-trips the new STEP geometry, checks the new placements in a reduced assembly and preserves the original AP214 supplier geometry. The complete download is 517,163,442 bytes with 2,327 modeled solids. A full target-CAD import and hardware test remain outstanding.

Run `python upper_loads.py` for a low-voltage pivot load estimate. At 9.5 V, the 25:1 intake pivot has 0.49 N·m estimated margin under the original current assumptions. The 20:1 alternative misses by 1.67 N·m. The estimated 25:1 shooter margin is 3.84 N·m.

From src/play, run `node upper-checks.mjs` for roller coverage, animation, preservation of the v5.6 geometry and 101 sampled clearance poses. Run `node biobean-step-check.mjs 5.7` for download integrity, `node wing-live-checks.mjs` for full-speed pickups and `node biobean-checks.mjs` for scoring and full-match regression coverage.
