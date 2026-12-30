# BioTurret R4D roller mounts | Independent follow-up

**Both sides seat correctly at nominal dimensions. The servo still needs a mesh-setting fixture.** The revised hardware corrects the retainer geometry, locates the carrier relative to the motor rail and accounts for both 7075 hubs. This review leaves fabrication open.

## Earlier STEP

The 374-occurrence B-yaw.step (SHA-256 beginning 106f6dba079e627a) had flush pinion retainers, zero screw-tip clearance and 0.005 mm outer shaft relief. The two nominal gear pairs each cleared by 0.04961 mm at the parked phase. Moving either drive gear 0.149 mm toward the pinion put a witness point inside both solids. The three plain carrier holes permitted that movement. See axial.log, meas.log and shift-dry.log.

## Revised BREP

I checked 58 replacement bodies from fit/cad/patch against the 376-row fit/cad/B-yaw.csv, using unchanged mating parts extracted from the earlier STEP. All replacement solids were valid. Bounds agreed within 0.00001 mm. Measurements below apply to both port and starboard. The revised STEP was outside this follow-up. The SHA-256 list in fit-sha256.txt identifies the measured bodies.

| Interface | Measured result |
| --- | --- |
| Columns 1 and 3 | Each 6.350 mm tube seats 0.800 mm into a 6.380 mm recess at each end. Both tubes measure 29.28125 mm. Column 2 remains 27.68125 mm. All six columns contact both ends across 23.12 mm² per seat. |
| M3 column screws | Nominal engagement is 4.344 mm in the recessed positions and 5.144 mm at column 2. |
| Pinion retainer | M2.5 × 8 screw with 2 mm hex socket, 7.30 mm nominal engagement and 2.50 mm tip reserve. Its 6 × 2.7 × 0.5 mm washer bears on 6.27 mm² of gear face, clearing the shaft by 0.200 mm. |
| Flywheel end | M4 cap bears on 32.17 mm² of inner race. Axle relief measures 0.200 mm with 1.00 mm reserve to the pilot step. |
| Mass | Each 777.377 mm³ hub weighs 2.18443 g at 2.81 g/cm³. Revised yaw mass is 5,273.508 g. The inherited dry budget gives 114.9391 lb, leaving 27.63 g before measurement uncertainty. |

## Remaining checks

A 0.149 mm plate offset relative to a centered sleeve now produces 0.643 mm³ interference at each registered seat. However, moving each servo and its shims inward by 0.149 mm with the carrier and screws fixed leaves all four screws clear and preserves 171.83 mm² of servo seating area. That position reproduces the earlier gear interference. Set the two axes 39.375 mm apart in a fixture, tighten the ear screws and measure backlash and free rotation through a full revolution under load.

The nominal 0.015 mm radial fit per sleeve end assumes accurate tube diameter, matching hole positions, square ends and flat seats. Check these after welding. Keep axial tolerance accumulation below the 0.200 mm relief, verify usable threads and check washer bearing stress on the gear. Adhesive peel and impact capacity at each 123.17 mm² race bond, weld strength and finished weight still require physical checks. See fitcheck.log and fitshift.log for the revised measurements.
