# BioBean v5.5 powered slapdown

In Playground, open beforeCore and choose **BioBean v5.5 full assembly STEP**. The inspector's **Export STEP** produces the same stowed AP214 file. Both assemble the [43 compressed volumes](../../dist/play/BioBean-v5.5.step.json) into one 517,177,342-byte file with 1,898 occurrences and 2,338 modeled solids. The [BOM](../../dist/play/biobean5.5.csv) identifies the new parts as 4301–4322.

## Pickup geometry

The continuous foam tread is 590 mm long and 60 mm in diameter. Its axis is 780 mm forward of the robot center and 169 mm above the carpet. The rotor turns the carbon shell around hollow fixed spindles. A nominal 147.32 mm Seed sees 8.32 mm of squeeze under the drum. The two arms have 600 mm between their inside faces.

Both internal vanes sit between the arms. The tips stop at X = 734 and 744 mm, behind the drum's rear tangent at 750 mm. The 570 mm entrance narrows to the original 404 mm transfer opening. The previous external leaves are excluded. The existing powered belts and lower roller take over behind the drum.

Hold F or LT early enough to deploy before contact. The drum tracks approach speed with a 2.0 m/s minimum and 4.6 m/s maximum, about 1,464 rpm. The simulator estimates traction, compression and yaw along a prescribed vertical path. Wall starts inside the throat use a simplified contact model.

## Verification

Run these commands in src/play with the project dependencies installed.

- `node biobean-step-check.mjs 5.5` verifies download size and SHA-256 using the browser assembly code.
- `node drum-checks.mjs` checks the roller span, guide containment and mesh intersections at 81 pickup poses and 20 shooter poses.
- `node wing-live-checks.mjs` exercises 182 straight open-field approaches at 4.511 m/s, seven offsets through ±150 mm, 13 angles and both pocket states. It requires drum contact before belt contact and a seated Seed.
- `node passive-checks.mjs` exercises 624 slower approaches plus control and scoring checks.
- `node biobean-checks.mjs` checks the model, BOM, motion and full match.

Regenerate with Python 3.12 and cadquery-ocp-novtk 7.9.3.1.1 using `python drum.py --publish` in src/bio. The generator checks each new solid and pairwise overlaps, reimports the new STEP geometry for the viewer, tests the new parent placements in a reduced assembly, and verifies the original v5.4 digest while retaining its existing supplier geometry. The full file still needs a target-CAD import test.

## Hardware limits

This is a simulation and packaging model. The motor and bearings use simplified envelopes. Verify motor selection, spindle retention, wiring through the fold, bonded socket loads, impact strength and tread traction on hardware before fabrication.

The new pickup adds an estimated 0.956 kg to the original assembly, leaving 1.336 kg against the project's weight budget. The intended 2 kg installation reserve is short by 0.664 kg.

Run `python drum_loads.py` for the adverse 9.5 V screen. At 25:1 the loaded 0.74 s intake stroke estimates 82.1 A stator and 57.3 A supply, above the modeled 65 A and 35 A limits. The first passing time in 0.01 s increments is 1.05 s. Playground retains the requested fast timing. The 0.34 s shooter pivot passes the same screen. No physical current limits were changed.
