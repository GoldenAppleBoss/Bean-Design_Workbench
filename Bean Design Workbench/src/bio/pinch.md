# BioBean v6.4 compression check

The v6.3 prescribed centerline could keep a Seed moving with only one loaded surface. The two upper rollers were 270 mm apart. Their contact radii with a broadside Seed summed to 194.019 mm.

The new assembly retains the four powered shafts and the pivot drive. Three 62 mm bands span the pickup and elbow. Two 46 mm bands run from the elbow to the hinge between the index belts. Two passive 24 mm diameter idlers support the Seed over the bumper. The existing index bridge supports the short transition onto the lower index belt. The ramp stays out. The side drive center distances are 185, 210 and 79.5 mm. The part lists specify estimated lightweight materials including cellular urethane, coated fabric and CFRP idlers.

## Stowed envelope

The intake folds 155° about the existing hinge. The rear support idler is at (395, 164) mm in deployed X/Z. Its shortened tabs and the relieved transmission cover clear the frame and the tread lock during folding. At rest the frontmost moving surface is the hinge band at X = 353.2 mm. The front rail is at 355.6 mm. The 2.4 mm nominal margin excludes manufacturing tolerances, flex and stop error.

## What was checked

Playground passes the loose Seed’s height and relative velocity into passive.mjs. Gravity, contact normals, traction, guide reactions and yaw torque advance its position at 1200 Hz. The solver checks positive loads on both sides from the first roller pinch to index belt engagement. The tests also reject nonopposing normals. Capture on carpet before the lower roller engages is a separate phase. The static balance curve is used for inspection, clearance checks and purge. Forward pickup joins the pocket conveyor only after reaching the indexer.

Run node pinch-trace.mjs in src/play to reproduce [the contact log](pinch-trace.csv). Coordinates refer to the beginning of each force calculation. At 4.511 m/s the smaller of the two contact deflections reached the following minima.

| Initial offset | Samples | Minimum overlap | Minimum normal force |
| ---: | ---: | ---: | ---: |
| −74 mm | 262 | 1.185 mm | 0.862 N |
| Center | 265 | 0.624 mm | 0.175 N |
| +74 mm | 264 | 0.218 mm | 0.754 N |

The minimum includes first contact. Margins are small. With the two upper spans disabled in a separate control run, the same three entries lost compression and stalled. The dynamic sweep in biobean-physics-checks.mjs passed 1,235 combinations. A 2400 Hz repeat of the 247 full-speed cases also passed. The match test wing-live-checks.mjs seated 222 full-speed entries in both pockets, including angled entries with offsets up to 125 mm where the opening allows. A free-fall test checks vertical motion independent of the inspection curve.

Peak combined deflection in the sweep was 22.41 mm. The assumed series stiffness allocates 80% to the Seed. The model uses an ellipsoid with yaw, a dominant contact per side, estimated friction, a 14 N tangential force limit and critical damping. It does not resolve belt sag, tension, pitch dynamics or material hysteresis in detail. Grip, shaft flex, belt tracking and actual compression need bench validation. A positive modeled reaction is not a fabrication tolerance.

Run pinch.py --publish with the v5.6 source assembly to generate the STEP chunks, mesh and BOM. Run node pinch-checks.mjs and node biobean-step-check.mjs 6.4 to check the mesh, 101 sampled poses and STEP reassembly. The generator reimports changed B-reps and the added solids. A complete import into the target CAD system remains a release check.
