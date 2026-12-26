# 1833-26o-0000 · Onyx v26

## Engineering preview

The exact stowed STEP contains 3,804 placements in ten subsystem assemblies. Use **Solid STEP** for that assembly and **Visible pose** for a faceted export of a selected frame. The robot has 20 Krakens and four REV Smart Robot Servos V2. The STEP has no native Onshape mates. The collision solver lives in the Onyx inspector.

## Wrist and mechanical detail

The upper Kraken X44 (H0839) winds the common jaw lift. The lower X44 (H0830) drives the feed roller. The four small rectangular units are one roller servo and one jaw servo per side. Both X44s use WCP-0941 solids, with the terminals, housing and moving shafts separated. The sun gear now uses the matching 15-tooth SplineXS section. Recheck actual shortened shafts and retention before machining.

The model also includes lined planet gears, ground pins, bearing races and cages, rivet shells with retained mandrels, threaded hardware and matching panel hardware. Four 25-tooth servo outputs now use a fitted profile and M3 × 6 retainers with 2.52 mm nominal engagement. Verify engagement and retention on the actual servos. The mechanical review covers 149 selected installed pairs. Custom race geometry and nominal supplier threads require confirmation. The battery is still a packaging model. Verify terminal clearance, power distribution and servo protection.

## Ring pickup

A 3.851 lb CRYSTAL has an 11 in outside diameter and a 7 in bore. Rapier handles 36 rigid collision spheres, gravity and rolling contact. The post-contact solve now checks the continuous ring centerline against oriented polycarbonate boxes and resolves the guide and roller contacts together. It applies angular and linear corrections. Tire compliance is estimated. The ring is rigid, so local foam deformation remains an approximation.

Across 18 field pickups and one flat pickup, ground to confirmed handoff took 1.13–1.67 s. The flat start took 1.40 s. The largest measured residual against the instrumented guides was 0.0178 mm. The largest residual overlap at a compliant wheel was 2.113 mm. The two values are separate. They describe sampled solver residuals. Manufactured clearances require separate measurements. Both posts and the Classifier scored in the field tests. The same three releases fell to the carpet in the open-floor tests.

## Eight #25 chains

The 992 links follow the polygon formed by tangent spans and the wrapped pin centers. Six drive groups share two mirrored pairs of pivot runs. The reduced model integrates the input shaft, two wrap masses and output shaft at 3,600 Hz with two tension-only spans, free travel and unilateral pocket contact. The driver sees reaction torque. The constrained pivot calculation solves relative to the engaged arm. Free pivots integrate both inertias. The fold idler follows the elbow. The drive and return loads switch on reversal. The tests exercise a jam, reversal, momentum transfer, an induced skipped tooth, pitch accuracy and backlash.

Peak calculated strand forces in N were index 297.1, slap 523.1, tray 201.7, fold 4.1, low 490.0, high 539.0. These are model estimates. The model assumes 0.0008 in effective loaded flank play per wrap, 0.004% free span, 570 kN axial rigidity per row and equal load sharing. Values require measurements. The solver does not resolve individual tooth stresses, out-of-plane whip, wear or fatigue. Playground uses the same link geometry with prescribed output trajectories and a separate match solver. Use the inspector for dynamic transmission tests.

## Climber

| Case | Assumed kg | V | Time s | Margin to 15 s | Peak transmitted N·m |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 69 | 12 | 2.97 | 12.03 | 31.44 |
| summit | 69 | 12 | 12.80 | 2.20 | 42.98 |
| heavy | 79.35 | 12 | 12.80 | 2.20 | 43.00 |
| sag | 69 | 10.5 | 13.20 | 1.80 | 42.98 |
| heavysag | 79.35 | 10.5 | 13.20 | 1.80 | 43.00 |

The controller overlaps unloaded staging with the approach, waits for confirmed seats and uses the tighter of the commanded and measured hook height limits. All 21 scheduled power cuts held. Of 7,572 additional replay starts above 1.1 in lift, all held. Among 162 near-floor starts, 56 returned to the carpet and 12 missed the 0.10 in clearance criterion. Ten full-solver corner cases held with the 45 ms lock return. The modeled winch reaches 45 A. Confirm the dog springs, damping, hook and line strength and lock response with a restrained bench setup. The solver constrains chassis roll and yaw.

## Verification

The 22 field scenarios and seven open-floor scenarios completed 8,063 self-contact sweeps. The 30 climb cases include two induced misses. No test reported an unintended hard stop or tooth skip. The STEP scan checked its hierarchy, references and digest. Component reimports and selected static checks do not certify the complete machine for fabrication.

STEP SHA-256 9fe27e8388d38d873201489da125e52915afd4f99355db8d4c4fbdba27c1ed5b
