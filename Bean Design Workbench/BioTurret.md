# BioTurret R2D

Open **BioTurret R2 → Shoot on the move** to compare a 2 m/s crossing with and without lead. **Powered hood** shows the actuator, the three settings and the measured exit from a staged Seed. **Four Seeds** tests continuous loading at a held shooter angle. The two STEP downloads contain the complete rotating and fixed robots. BioBean remains a separate design.

In Playground hold **Space** or **RT** while driving to request a moving shot. Release the drive input while holding the trigger to seek the stationary shooting pose. Use **X** or **RB** to switch between assisted and manual turret control. Hold **Shift** or **LT** to collect. **Q** or **LB** reverses the mouth. A failed recovery can leave a jam. A miss returns the original Seed to play.

## Packaging

The shooter stays pointed at the target while a separate shuttle returns to the intake. Continuous reload means the turret can receive the next Seed anywhere within its ±180° travel. The shuttle still takes time to return, load and turn. The Barn climber, 2910 intake and fixed-head alternative remain available.

| Installed measurement | R2D |
| --- | ---: |
| Main axle above floor | 692 mm, down 98 mm |
| Nominal Seed release | about 826 mm, down 98 mm |
| Top at low / center / high trim | 858.0 / 865.9 / 874.3 mm |
| Minimum swept head to shuttle clearance | 2.799 mm |
| Closest retained host clearance at the shuttle | 2.819 mm |
| Rotating / fixed dry estimate | 116.04 / 111.21 lb |

The deck drops 44 mm and the upper stack loses another 54 mm. Further lowering takes away the clearance to the intake deployment motor. Deployed BioBean tops out around 669 mm. The two-stage transfer costs about 197 mm of additional height at center trim. The revised supports use cut WCP-1270 and WCP-1269 tube, plate, welded tabs and bridge landings. The two Kraken X44 yaw pinions sit on opposite sides of the rings. Their minimum clearances to the retained chassis are 57.0 and 53.7 mm. The rotating estimate exceeds the earlier 115 lb goal by 1.04 lb.

The top X44 drives the existing 101.6 mm tread and a 50.8 mm opposing drum. Two equal 20T pulleys, a 400-5M-09 belt and two 36T reversing gears make the treads pull in the same direction. The lower tread runs at half the upper surface speed. The shared drive model charges the opposing rotor inertia and transmission losses to the same motor. A short entry liner ends before the powered nip. A REV-41-3336 drives a captured cam to −4°, 0° or +4° while retaining a 119 mm gap. Allow 350 ms per step and 60 ms to settle before feeding.

At 2,750 rpm with the same lowered geometry, driving the opposing face increased simulated exit speed from 5.47 to 7.13 m/s at 170 g and from 5.26 to 6.67 m/s at 200 g. The aligned 2.18 m benchmark uses 2,270 rpm. The shuttle pre-spins to 120% of normal speed during pickup, returning to normal at handoff. The drive cap remains 3.9 N per face.

## Motion control and checks

The Robot Library records for 2026 team 4414 informed the release table, radial and transverse compensation and search for rim clearance. The 2022 team 1690, 2026 team 1987 and 2026 team 2910 records informed velocity decomposition, pose timing and readiness checks. This is a level-floor simulation. It has no measured camera or tilt correction and makes no claim about matching a team's field performance.

The planner predicts the pivot location and speed at release, including the offset from the chassis center. It checks both mass curves without reading the actual Seed mass. It waits for both yaw drives, flywheel and hood feedback. At a transverse speed above 1.7 m/s the release must be within 10° of the Silo normal. Stale tracking, strong acceleration, fast chassis rotation and out-of-range shots inhibit automatic feed. Once committed, a sudden reversal can cause a miss.

| Simulation | 170 g | 200 g |
| --- | ---: | ---: |
| Four-Seed runs, 1 m/s approach | 361/361 | 361/361 |
| Aligned Silo shots | 1,444/1,444 | 1,444/1,444 |
| Entry pairs including fixed | 84/84 | 84/84 |
| Fourth exit from start of approach | 7.58–16.67 s | 7.92–16.99 s |
| Minimum stationary capsule clearance | 94.64 mm | 70.84 mm |
| Moving shots on six prescribed paths | 2,166/2,166 | 2,166/2,166 |
| Crossing without lead | 0/361 | 0/361 |

The stationary fixture presents broadside Seeds at least 1.68 m apart as each slot opens. It holds one heading per run. The entry tests cover seven offsets up to ±18 mm, two spacings and five rotating headings plus the fixed fallback. The moving fixture starts with one staged Seed, pre-aims to the nearest 5° and sweeps chassis headings from −180° through +180° in 1° increments. It covers both strafes, approach, retreat, diagonal and arc. It does not attempt arbitrary driving during a pickup.

In the built Chrome Inspector, all 722 four-Seed runs matched the exit counts, Silo scores and end times of the direct simulations. The browser also passed all 168 entry pairs. The motion replay was checked at every heading for the left strafe and at nine headings apiece for each other path and the direct-aim control, at both masses. This gives 830 browser motion trials. The larger moving sweep above runs the same solver directly.

An independent RK4 integration checks the entire Silo bore with a horizontal capsule. All 4,332 assisted shots cleared it with a minimum nominal margin of 65.68 mm. The mass-scaled drag and continuing-yaw checks passed too. A 600 mm port shift missed every moving shot. The 722 unassisted crossings use the same drive path and release window.

At three headings, simultaneous extremes of ±10 ms, ±0.5° yaw, ±1% launch speed, ±10 mm on both axes and ±0.04 m/s on both velocity components cleared 4,608/4,608 cases. Minimum clearance fell to 1.68 mm. Doubling those errors gave 4,422 scores and 4,152 conservative clearances in 4,608 trials. These are stress cases with no probability weighting.

Live Playground checks scored 24/24 controlled moving shots across all four ports. Reversing after commitment produced a miss. In the mixed match the turret scored 16/19 and the fixed robot 20/22, with all 60 Seeds accounted for. The 144 pickup trials tracked the original Seed to release, including 31 automatic regrips. Six manual outtakes returned it to the field. These pickup tests measure transport only.

[Moving trials](dist/play/bioturret-motion.csv) · [Four-Seed results](dist/play/bioturret-results.csv) · [Entry matrix](dist/play/bioturret-entries.csv) · [Installed parts and sourcing](dist/play/bioturret-inspection.csv)

## CAD and validation limits

Both STEP modules were reopened and their named bodies compared with the build. Nominal bounds agreed within 0.000005 mm. The head and shuttle sweep checked nine hood positions and all relative yaw using radial bounds. The four bridge ends meet their flanges over 103.67 mm² each. The original WCP-0941 vendor file contains about 1 mm³ of overlap inside the motor model. These scoped checks do not certify every assembled contact.

The rotating Inspector model retains 2,304 occurrences and 10,657,703 triangles. Playground retains the same IDs, bounds and motion groups at 194,437 triangles. The fixed alternative has 2,238 occurrences and 183,779 Playground triangles. Measure from STEP. Fold and Barn studies are motion previews.

Before fabrication, check actual Seed grip, compression, tipping, servo current, braking, visibility of both handoffs, encoder latency, wire travel and loaded clearance. The cam needs verified position feedback and wear testing. A half-degree tracking error produced follower interference in the adverse check. The belt has fixed centers and no active tensioner. Check preload, bond strength, bearing play, heat and the power supply on hardware. Neither the mass estimate nor these simulations establish physical qualification.

## Reproduce the simulations

Run from the Workbench directory with project dependencies and Node 22.12 or later. Use a fresh results directory. Rebuilding the launch curves writes the table used by the planner.

~~~sh
node src/play/bioturret-curve.mjs
node src/play/bioturret-series-checks.mjs results
node src/play/bioturret-flight-checks.mjs results
node src/play/bioturret-checks.mjs results
node src/play/bioturret-motion-checks.mjs results 4
node src/play/bioturret-motion-review.mjs --corners
node src/play/bioturret-drive-checks.mjs
node src/play/bioturret-jam-checks.mjs
node src/play/bioturret-match-checks.mjs
~~~

The series check accepts a zero-based shard number and a shard count after the output directory. Complete all shards before the independent flight check. The match mesh can be regenerated from the inspection asset with `python src/play/bioturret-lod.py` using the dependencies listed in that script.
