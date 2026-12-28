# Lowline Summit G — intake and fold drive

[Assembly STEP, gzip](Lowline-Summit-G.step.gz) · [Part register](summit-g.json) · [Reimport](readback-g.json) · [Independent measurements](checks-g.json) · [Test results](results-g.json)

![Deployed intake with the continuous side plates installed](intake-g.png)

The lower kicker and the other four treaded rollers turn on the same pair of 6 mm plates. The five 21.2 in wide, 2 in OD rollers retain the single-pivot intake from [Summit F](Lowline-review-f.md). The lower curve and vertical drop come from [2910’s measured intake](../../../src/lowline/source-2910.json), with the fore-aft distance stretched to suit a seven-inch ball. The plate gauge and common bearing layout follow [1678 Epsilon](../../../src/lowline/source-1678.json). The gearbox, inboard channels and guard changes are Summit designs.

## Installed 96:1 reduction

![Motor, two cartridge stages and both spur meshes with the outer housing removed](gearbox-g.png)

The fold motor is now a Kraken X60. Its SplineXS coupling, two WCP-1474 cartridges and half-inch output socket use the supplier stack already installed on the winch. This drive sits under the left pivot. The motor drives the lower 20-tooth pinion through 16:1. The 60-tooth gear and next 20-tooth pinion share a broached layshaft. The upper 40-tooth gear drives the half-inch pivot axle and twin-dowel flange. The 32-to-25 apron drive is downstream of the pivot. It does not enter the fold ratio.

| Stage | Reduction | Measured engagement |
| --- | ---: | --- |
| Two PlanetaryX cartridges | 4 × 4 | 12.192 mm output socket engagement |
| 20T to 60T, 20 DP | 3 | 50.800 mm centers, 9.652 mm face overlap |
| 20T to 40T, 20 DP | 2 | 38.100 mm centers, 18.288 mm face overlap |
| Total from motor to intake | **96** | Two meshes reverse direction twice |

The cartridges are consolidated supplier solids. Their ratios come from the part identification. The independent check recovered the external tooth counts and sampled 120 relative positions per mesh. The rear motor plate, double-supported layshaft, bronze journal sleeves, stationary front bearing plate and welded return carry the load back to the left upper beam. The first layout put the bottom rail through one flange screw. Moving the rail down cleared that contact. [Native fit checks](fit-g.json) cover 81 nearby pairs, excluding internal pairs in the reused supplier stack.

At a modeled 30 A return limit with 79% overall efficiency the drive can supply 44.07 N·m against 28.06 N·m peak gravity. A separate reviewer substituted a 30T to 30T pair at the original centers in a test STEP. The resulting 48:1 drive produced 22.04 N·m and could not return the arm. A 12 A limit also prevented return with the original gears. The nominal return took 0.889 s after the interlock released in the extended-lead test. Torque, efficiency and rotor inertia still need physical confirmation.

## Six internal routes

![Cutaway from the left showing the gearbox, apron belt and moving drives](inside-g.png)

Use **Open drivetrains** in the Summit physics viewer to hide the side plates and inspect the pulleys. The cutaway removes structural parts for visibility only. The five HTD loops lie at 12.20 in from center, with the apron at 12.24 in. The inside faces of the outer plates are at 12.525 in. The moving root on each side connects to the bearing plate through cross-posts. A second support locates the reversing jackshaft. The kicker belt follows a fitted aluminum edge strip behind the original lower contour. Polycarbonate liners separate the moving drives from the ball path.

| Route | CAD pitch length, mm | Nominal length, mm |
| --- | ---: | ---: |
| Pivot to nose | 1080.000 | 1080 |
| Nose to bend | 284.771 | 285 |
| Bend to crest | 299.902 | 300 |
| Crest to bridge | 350.000 | 350 |
| Reverser to kicker | 400.000 | 400 |
| Pivot to apron | 457.712 | 458 |

All belt edges are at least 3.755 mm inboard. The apron has 4.239 mm. The minimum pulley inset from the plates is 1.111 mm. The local kicker return strip reduces the nearest clearance to **0.298 mm**. Check actual runout, belt tracking, stock lengths and tension adjustment before cutting production plates. The largest nominal pitch discrepancy is 0.288 mm. The backing check sampled 9,624 sections. Removing or shifting route components caused all 94 negative controls to reject the assembly.

## Protection, motion and mass

The front bash tube now starts 6.36 in above the floor. The trailing boss of the kicker gained 0.20 in of coverage. With the arm seated, the tube and plates intercepted all 44,482 front, oblique and side probes at 6.55, 7.75 and 8.50 in opposing heights. A static 400 N beam estimate gives 0.029 in deflection and 0.306 in remaining clearance at the nose. This does not establish survival under a dynamic hit. During pickup, ball compression briefly lifts the arm. Narrow simultaneous hits during rebound remain unverified.

- [Travel](sweep-g.txt) covers 601 deployment and 1,231 lift positions. No unresolved overlap candidates remained in the screened pairs. Folded reach is 12.764 in forward, 12.850 in laterally and 31.603 in high. A shallower 88° fold would exceed the 12.875 in forward limit.
- [Transport and climb](results-g.json) cover 46 feed and 34 climb scenarios including adverse tests. Automatic feed scored 18 of 18 across centered and ±0.75 in approaches. Nominal high and medium holds occurred in 9.63 and 9.17 seconds. The [power-loss tests](arrest-g.json) examine both heights.
- [Independent review](checks-g.json) imported 81 named STEP occurrences and recomputed 3,252 contact samples. Raising the bar 35 mm eliminated the nominal 70.64 N entry reaction. The baseline fed all six balls in 4.854 seconds.
- [Mass and balance](balance-g.json) use 94.61 lb dry including the 1.4 kg reserve and excluding battery and bumpers. Operating mass is 111.90 lb before balls. The motor allocation remains 20. [Reimport](readback-g.json) counted 1,132 components and 1,741 solids without invalid definitions.

**Engineering prototype.** Before fabrication, check the strip clearance, bushing fit, shaft retention, gear material and backlash, mounting stiffness, welds, stop loads, wiring and the loaded motor temperature. Confirm the folded envelope, impact behavior, ball compression and climbing performance on hardware. The geometry and simulation checks cover the recorded cases.
