# BioBean v6.3 powered handoff

Both polycarbonate inlet shoes, the saddles, their rails, spacers and dedicated fasteners are removed. The tapered side liners and fixed indexer wear pad remain. The intake has four continuous treads. Its three revised side drives use equal pulleys in each pair.

| Axis | Deployed X, Z (mm) | Drive |
| --- | --- | --- |
| Upper front | 629.302, 153.400 | 660-5M-09 from upper rear, 270 mm centers |
| Lower front | 499.933, 46.000 | Existing reversing stage |
| Lower transfer | 455.000, 137.570 | 276-3M-06 from lower front, 102 mm centers |
| Upper rear | 411.475, 312.934 | 270-5M-09 from pivot, 85 mm centers |

The pickup model follows a prescribed centerline. The previous intake coast allowances are removed. The normal reaction during foam unloading now decays continuously with elastic load. The lower transfer and rear roller both contact a nominal Seed from approximately X 438 to 425 mm. Single-sided driven contact carries it through portions of the path. Continuous geometric overlap does not prove continuous grip under gravity or shock.

The geometry check samples 680 to 302.3 mm at 0.1 mm intervals and ±28.4 mm lateral displacement at 0.2 mm intervals. It counts powered rollers and index belts only. The minimum overlap is 2.128 mm. The dynamic tests count ticks without a loaded roller from first contact to transfer at 1200 Hz. The live pickup tests cover both pockets at 4.511 m/s. Offsets are limited by the projected width of the Seed at each yaw.

Regenerate from v5.6 with relay.py --publish. From src/play run relay-checks.mjs, biobean-step-check.mjs 6.3, biobean-physics-checks.mjs, wing-live-checks.mjs, transfer-checks.mjs and approach-checks.mjs using Node. The geometry checks cover changed solids, the exported mesh, recovery and sampled motion. Verify the full STEP in the intended downstream CAD tool and test foam grip, belt fit, retention, and motor load on hardware before fabrication.
