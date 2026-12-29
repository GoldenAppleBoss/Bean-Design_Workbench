# BioTurret R2C

R2C changes the transfer controller on the R2B assembly. The 2910 intake geometry, Barn climber, fixed fallback and three-position hood remain in place. Open the BioTurret R2 project and choose **Four Seeds**. In CAD Inspector select **170 g** or **200 g** and a shooter heading. Set the hood to center. The two STEP downloads and parts register are on the project page.

## What passed

| Test | 170 g | 200 g |
| --- | ---: | ---: |
| Four-Seed runs in CAD Inspector | 361/361 | 361/361 |
| Consecutive stationary Silo shots | 1,444/1,444 | 1,444/1,444 |
| Entry pairs including the fixed fallback | 84/84 | 84/84 |
| Fourth exit from start of approach | 8.72–17.78 s | 9.25–18.23 s |
| Minimum broadside clearance in a second flight calculation | 146.69 mm | 40.63 mm |

[Four-Seed results](dist/play/bioturret-results.csv) · [Entry matrix](dist/play/bioturret-entries.csv) · [Installed parts](dist/play/bioturret-inspection.csv)

The four-Seed run preserves the original failure fixture. Broadside Seeds approach at 1 m/s relative to the robot. As possession drops below two, another Seed enters the approach lane at least 1.68 m forward of the preceding center and at least 0.87 m forward of the chassis center. Each release retains its state and the same controller continues. The head stays aimed while the lower shuttle returns. Each integer heading from −180° through +180° is tested, including both travel limits. Both masses use the same commands.

The stationary shot check places the Silo on that bearing 2.17947 m from the turret axis. The same trajectory is also transformed to the actual field port and checked with the existing Beforecore scorer. This measures an already aligned shot. Driving at 1 m/s through the shot, acquiring the target, and arbitrary orientations are outside this fixture. The 84 additional pairs per mass exercise two spacings, seven lateral offsets up to ±18 mm and five turret headings plus the fixed fallback.

Chrome selected each heading and both masses in the built Inspector, scrubbed to completion and checked exits, Silo counts and end times against the direct solver. It also replayed both entry matrices. Both variants exercised single pickup, hold and queue, power loss, fold and climb. The last two are joint previews.

## Controller and power

R2B fed the following Seed straight into the passive tie near x = 401 mm while the shared index was busy. In a separate 200 g failure the lead Seed stalled near z = 517 mm as the servo faces reached their torque limits. The design follows the separate staging function in the 2022 179 collector and the controlled transfer principle in the 2024 3847 record. It retains the existing 2910 path. Neither historical piece establishes the foam properties used here.

* The head meters the following Seed in the vertical pinch around z = 108 mm. A height estimate sampled every 20 ms with 2 mm resolution drives the speed command. The index accelerates the leading Seed to a 2.8 m/s maximum, then tapers the command to 0.32 m/s by z = 510 mm. It updates every 2.5 ms. The shared drive can resume staging after the shuttle catches the leader and clears z = 525 mm.
* The two intake motors share a bounded acceleration command. Signed contact forces and reflected inertias constrain the head and kicker to 1.00 N·m each with 75% assumed transmission efficiency. A 40 A stator limit failed to restart some loaded passes. The new controller assumes up to 60 A stator on the X60s. The estimated peak stator demands in the four-Seed sample were 57.73 A head, 38.42 A kicker and 38.59/26.74 A upper/lower index. The largest estimated branch supply was 31.25 A on a 10 V bus at 90% controller efficiency. These are component screens, without a full electrical or thermal model.
* Each shuttle servo retains its 0.09906 N·m ceiling. The shooter retains the 2,750 rpm command and 0.48 N·m ceiling. Disabled feed produced no releases. At 2,000 rpm all four shots missed. Shifting the port 400 mm sideways in the independent check missed every first shot.
* Playground limits a jam recovery to two reverse pulses for the current lead Seed. A waiting follower cannot start the timer. A persistent jam remains visible. In one mixed match the turret scored 14/14 releases with two rejected pickups. The fixed fallback scored 7/8. All 60 Seeds were accounted for.

## What still needs hardware evidence

The 254 × 147.32 mm profile, foam stiffness of 2,500 N/m, friction and drag are modeled. Both masses use the original 0.057 per meter drag in the project scorer. A separate integration scaling drag inversely with mass also cleared all 1,444 heavy shots. The model integrates yaw and spin with the long axis horizontal. At 200 g the conservative enclosing sphere cannot certify clearance in every case. The broadside shape matters.

The position controller uses estimated piece state. The two installed indexer sensors have no demonstrated view of both the intake pinch and upper handoff. Validate sensing or an encoder-based observer, latency, grip, belt tension, current, braking and foam deformation on a bench before relying on these results. The dry estimate is 114.75 lb with only 112 g margin. No new physical hardware is charged. The estimate and simulations do not confer fabrication approval.

## Reproduction

From the Workbench directory with the project dependencies installed, run these commands using Node 22 or later. Use a fresh output directory for each revision.

~~~sh
node src/play/bioturret-series-checks.mjs results
node src/play/bioturret-flight-checks.mjs results
node src/play/bioturret-checks.mjs results
node src/play/bioturret-match-checks.mjs
~~~

The series check can run in parallel with a zero-based shard number and a shard count after the output directory. Use every shard once before running the independent flight check. The entry checker also preserves the older centered two-Seed sweep and low-power controls.
