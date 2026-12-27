# BioBean v5.9 intake

[Citrus Circuits' 2024 robot description](https://www.citruscircuits.org/2024-robot) identifies a one-motor over-bumper intake. The supplied reference views show supported rollers and a transmission beside the pickup opening. The dimensions, timing ratio and retention scheme below are BioBean design choices. The ten Rise belts still carry the Seed up and over the bumper.

## Torque path and assembly

1. Retain the chassis-mounted Kraken X44 (4234) coaxial with the fold pivot. It drives hinge input 4001. Motor wiring stays on the stationary side. The other X44 (4205) moves the arm.
2. The existing Bend stage feeds elbow 4002. The existing 24T pair 4056/4057 and belt 4058 turn lead shaft 4003. The right-side transmission remains undisturbed.
3. On the left, driver 4615 replaces the outer shaft collar. Its 12.78 mm across-flats bore engages the 12.7 mm rounded hex. Retain the driver axially with retaining compound. The 15T driven hub (4616) and live plug bond to the 8 mm stub. Check torque capacity, bond gaps and axial retention on a test assembly.
4. Fit the 54-tooth 3 mm pitch belt 4617 before closing the two trusses. Belt center is Y = 216.65 mm. Both flanged pulleys have 6.5 mm between flanges for the 6 mm belt. At 51.571 mm shaft spacing the nominal open path is 162 mm. The smaller pulley has 170.44° of wrap, or 7.1 teeth engaged. The pitch geometry assumes fixed centers. Confirm available belt length, preload, deflection and supplier tooth form before cutting the plates.
5. The two extended 6061 trusses carry 8 × 16 × 5 mm bearing envelopes in nominal 16.05 mm retaining-compound seats. The left guard return clears the belt and the outer cover extends over both pulleys. The 404 × Ø45 mm continuous tread and both internal tapered liners retain their working widths.

At 2.25 m/s nominal belt speed and a 24.199 mm lead radius, the drum runs at about 1,421 rpm or 3.35 m/s. Reversing the lead reverses the drum. The speed ratio stays at 1.6 throughout the fold. The new assembly adds 114.897 g relative to v5.6 including the plate and guard changes and collar removal.

## Checks and limitations

- From src/bio run `python side.py --publish` with the v5.6 volumes and cadquery-ocp-novtk 7.9.3.1.1. The generator reimports new parts and modified B-reps, checks added solids for mutual overlap and verifies the new assembly links on a reduced STEP. The full STEP passed digest and entity reference checks. Full downstream CAD import remains unverified.
- `python side_loads.py` screens the 0.74 s fold and 0.34 s pitch under the existing adverse load assumptions. At 25:1 the fold has 0.67 N·m calculated margin. At 20:1 it falls short by 1.49 N·m. This calculation covers pivot motion. It does not validate available traction torque on the shared roller drive.
- From src/play run `node side-checks.mjs` for recovery equivalence, drive geometry, ratio and sampled mesh intersections through 101 poses. Run `node biobean-step-check.mjs 5.9` to reconstruct the full download.
- `node wing-live-checks.mjs` tests 222 unobstructed pickups at 4.511 m/s, covering both pocket states. Offsets through ±74 mm were sampled every 15° from −90° to 90°. At ±95 mm the tests cover absolute angles 45°, 60°, 75° and 90°. The ±125 mm trials are end-on only. All passed.
- The bearing rings and timing profiles are simplified envelopes. The simulation assumes grip and compliance, with no belt slip or skipped teeth. Validate those assumptions, guard flex, belt life, motor current and jams on hardware before fabrication release.
