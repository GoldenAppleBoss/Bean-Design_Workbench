# BioBean v6 roller intake

The supplied Citrus 2024 views show an open pickup center, full-width rollers and belt stages at the side plates. [Citrus Circuits' 2024 robot page](https://www.citruscircuits.org/2024-robot) describes a single powered over-bumper intake. BioBean uses that arrangement with its own Seed path, bumper, rear magazine and pivot drive. The dimensions and roller count are specific to BioBean.

## Drive path

The fixed Kraken X44 at the hinge turns the upper bank. The second X44 folds the arm. Both motor bodies stay on the chassis. The ten Rise belts, five Bend belts, thirty matching pulleys and two corner skates have been removed. The separate magazine retains its index belts behind the pivot.

| Drive | Side from the driver's seat facing forward | Belt and pulleys |
| --- | --- | --- |
| Pivot to Crest B | Left | 225-5M-09, 20T pair |
| Crest B to Crest A | Right | 204-3M-09, 24T pair |
| Crest A to elbow | Left | 225-5M-09, 20T pair |
| Elbow to Rise B | Right | 225-5M-09, 20T pair |
| Elbow to lead | Right, outside the plate | Existing 24T HTD pair |
| Lead to Rise A | Left | 225-5M-09, 20T pair |
| Lead to nose | Left, outside the plate | 162-3M-06, 24T to 15T |

The original side transmission reverses the lower lift roller. The 404 mm nose tread feeds five 374 mm continuous working surfaces. The bare elbow tube transfers torque across the arm. The new short belts run at ±194 mm, leaving the entire tread widths open. Center distances are 62.5 mm for the 5M pairs and 66 mm for the equal 3M pair. The deployed guides stay inboard. The lead radius increases from 24.099 to 24.299 mm across the sleeve. This small cone supplies a lateral reaction to a precisely end-on Seed. Check its sensitivity to wear and foam tolerances.

The arm now folds 136° to clear the indexer. The small crest sleeve has a 16.5 mm radius. Folded height is 725.427 mm, with the arm inside the bumper footprint. The 0.64 s triangular fold profile screens at 50.53 A stator, 27.34 A supply and 2.67 N·m torque margin at 25:1 under the existing adverse assumptions. The 20:1 comparison has 0.50 N·m margin. The shooter pivot remains at 0.34 s.

## Reproduction and checks

Run `python rollers.py --publish` from src/bio with the v5.6 volumes present and cadquery-ocp-novtk 7.9.3.1.1. Run `python rollers_loads.py` for the pivot screen. The generator reimports the new parts and modified trusses and tests the added assembly links in a reduced STEP. The 507,252,390-byte full AP214 file passed digest and entity reference checks. A full import in a separate CAD program remains unverified.

From src/play use Node to run `biobean-step-check.mjs 6`, `rollers-checks.mjs`, `biobean-physics-checks.mjs`, `transfer-checks.mjs`, `wing-live-checks.mjs` and `edge-checks.mjs`. The inspector and recovery path both loaded 1,915 bodies. Motion sampling covers 101 poses. The 1,235-case simulated sweep peaked at 19.63 mm opposed compression. All 222 unobstructed pickups passed at 4.511 m/s with both pocket states. The test samples offsets through ±74 mm at 15° increments, ±95 mm at absolute angles 45–90°, and ±125 mm end-on.

The simulation resolves individual roller contacts in the throat and checks support along a prescribed handoff path. It assumes traction and nominal transport rates. Bearing rings, bonded hubs and timing tooth profiles are simplified. Confirm shaft retention, belt tension, guard clearance, motor torque under combined load and actual pickup performance before fabrication.
