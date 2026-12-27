# BioBean v5.8 continuous upper drum

The intake keeps the v5.6 truss, ten belts and tapered black guides (4131 and 4137). One 404 × Ø45 mm foam tread runs uninterrupted between the supports, ahead of the belt wrap. Its center in the deployed frame is x = 679.302 mm, z = 159.4 mm. The new nose reaches 701.802 mm, about 48 mm farther forward. Folded height stays at 686.923 mm.

The internal drive spins the drum independently of the 2.25 m/s belts. The simulated tread runs 0.25 m/s above approach speed, limited to 2–3.5 m/s (about 1,485 rpm maximum). The upper limit reduces end-on compression. Fourteen new parts add 168.5 g to v5.6. The motor and bearings are simplified design envelopes. Validate drive torque, traction, support bonds, wiring and clearances on hardware before fabrication.

## Verification

From src/bio, run `python continuous.py --publish` with the v5.6 assembly volumes available and cadquery-ocp-novtk 7.9.3.1.1 installed. The generator checks solid validity and interference and reimports the new STEP geometry for the Playground mesh. Run `python continuous_loads.py` to check pivot loads.

From src/play, run each check with Node.

- `biobean-step-check.mjs 5.8` reconstructs the full 516,939,051-byte assembly from its volumes and checks the digest. The model has 2,330 solids. Full assembly import in a downstream CAD system remains unverified.
- `continuous-checks.mjs` checks the retained geometry, single tread and sampled motion through 101 poses.
- `wing-live-checks.mjs` exercises the match engine at 4.51 m/s with an unobstructed approach to a stationary Seed and both pocket states. All 222 trials passed with drum contact before belt engagement and less than 20 mm peak compression.

| Lateral offset (mm) | Seed orientation tested |
| --- | --- |
| 0, ±40, ±60, ±74 | −90° through +90° in 15° steps |
| ±95 | ±45°, ±60°, ±75°, ±90° |
| ±125 | ±90° only (end-on) |

These samples describe simulated pickups. They do not establish performance at untested angles or on a physical robot.
