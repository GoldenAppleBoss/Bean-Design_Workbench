# Lowline R2 · guide servo installation

## Native supplier geometry

Both guides use the local REV Robotics REV-41-3336 Smart Robot Servo V2 UltraSpeed STEP, SHA-256 `b74f0e0f6ed97ed1013bfedac3a195c72a9f85751469a2e7ced31348480a9959`. The package is a single valid solid (25,755.757 mm³). The R1 placeholder measured 32.7 × 55 × 20 mm. The supplier envelope in the installed axes is 43.55 × 54 × 20.151 mm. A simple substitution would extend through the old backplate.

The output axes remain 590 mm forward and 152 mm above the floor, with spline tips at ±270.4 mm from center. Both units use rigid rotations and translations, including the opposite-hand mount. The supplied solid is partitioned at the output neck 3.9 mm from its tip, leaving the exterior unchanged. The 70.918 mm³ spline follows the moving horn, and the 25,684.865 mm³ case follows the arm. Combined numerical volume agrees with the import to 0.03 mm³.

## Mount and actuation

R1 rows 365–373 and 377–385 are replaced. Each side now uses four M3 × 16 socket screws at the native lug spacing of 49.5 × 10 mm, in place of two central screws. The windowed arm carrier retains the original arm contact and mechanical stop. Integral bosses seat against the measured sloping rear faces of the servo ears. The housing passes through a 42 × 21.6 mm window with rear relief. The mounting screw model represents nominal shanks and tapped regions without thread flanks.

The aluminum horn uses the 25-tooth section recovered from the actual output, scaled radially by 1.012 for a fit study. The shaft itself is unscaled. The spline needs an axial retention process. The current proposal assumes a retaining compound in the socket, with the blade attached after the horn, because the blade obstructs a through screw. Verify fit, retention torque, service access and extraction before fabrication. A free-sliding spline alone is insufficient.

## Verification scope

The local checks in `guide-check.json` cover both sides using the R1 adjacent parts. All 40 tested deployed Boolean common volumes were zero. With both horns deployed, their tips contact the original mechanical stops. At 0.1° of opening, both nominal gaps measured 0.0315 mm, at 1° they measured 0.321 mm, and at 56° both measured 13.684 mm. The stop check samples deployment, 0.1° and every integer degree through the full 56° stroke. It does not bound machining or assembly tolerances.

Bracket, case, mounting screws, output and horn use the original lateral output axis. Axial limits give a minimum 0.30 mm case-to-horn gap and a 0.652 mm spline-to-blade gap independent of guide angle. The shaft and case touch at the modeled split. The horn and shaft move together. The deployed stop is intentional. Review whole-robot results separately for moving arms and surrounding structure.

Density estimates of 2050 kg/m³ for the housing and 7850 kg/m³ for the shaft give a combined 53.2 g per servo. Weigh the supplied unit and validate torque, available current, full-stroke wiring, lug compliance and tolerances. The STEP omits flexible wiring. This is an engineering study pending physical review.
