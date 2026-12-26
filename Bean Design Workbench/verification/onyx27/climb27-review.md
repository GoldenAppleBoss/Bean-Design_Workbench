# Onyx v27 · first-rung arrest

## Why the floor matters

The loaded low hook travels 1.138 in per radian of low drum rotation. The v26 lock paid out as much as 0.1625 in before the 44-tooth rim reached the next dog flank. Its elastomer then twisted under load. This exceeded the available lift during the first frames after takeoff. The first sample with a confirmed hook is still on the floor. No passive hold can retrospectively satisfy a minimum clearance of 0.10 in for a start below that height.

## Cartridge

The replacement fits the same shaft, mounting cheeks and 1.210 in outer radius. Only the low lock changes. A 56-tooth rim permits 0.1277 in maximum payout per tooth. The high lock retains its original 44 teeth. Both spring-return dogs keep their original cross sections and unloaded release circuits. The CAD dog pose follows the actual tooth pitch on each winch.

The keyed hub has a 0.700 in radius steel journal. A steel interference-fit collar with 0.915 in outer radius supports the bonded polyurethane sleeve, whose 0.996 in outer radius and 0.358 in bond length remain unchanged. The stiffer geometry reduces loaded torsion. The original three pairs of metal lugs bypass the collar at 29° of hub-to-rim rotation. OpenCascade reimported the four solids with zero installed common volume between the tested pairs. There was no overlap at ±29° and 3.567 mm³ of interference by ±29.1°. A separate 41-position dog sweep over one 56-tooth pitch had zero common volume. Forcing the seated dog 0.1° into the loaded flank produced 0.832 mm³ of interference, with none in the opposite direction. Estimated additional mass is 57.8 g.

## Load path and bench checks

The keyed hub transmits ordinary holding torque through dry friction at the collar bore, then through the bonded sleeve to the dog. At the design slip torque the collar can rotate relative to the keyed hub to dissipate energy. The simulation tracks permanent slip, remaining sleeve twist, friction work and the original direct stop. The model uses no powered holding torque after disable.

The 80 N·m target and 74–86 N·m test band are assumptions to verify on a fixture. For uniform interface pressure, torque is 2πμpr²L. An illustrative dry coefficient of 0.15 would require about 29.5 MPa contact pressure at 80 N·m. Keyway flexibility, surface condition, heat, creep and bond quality affect the result. The assembly shows the installed diameter. Determine the free diameters from material samples, manufacturing tolerances and measured breakaway torque. Measure both static and dynamic slip under repeated load, inspect the cartridge after an arrest and verify the dog seats at speed. These checks do not establish a hardware rating.

The annular shear approximation gives 9.90 times the previous low-lock stiffness. The damping model scales with the same geometric factor, assuming the same viscoelastic material and loss characteristics. The reduced arrest solver constrains yaw and roll and holds the unloaded arm near its cut pose. It omits tooth bounce and individual residual drive-chain vibrations. Friction, strain, heat and retained support require physical confirmation.

## Motion and power cuts

Two full traversals in the simulator took 12.80 s at 69 kg and 12 V, and 13.20 s at 79.35 kg and 10.5 V. Both reached the third rung and stowed in the 15 s window. The original 45 A limits were active. Both runs had zero blocked self-contact sweeps and zero recorded chain skips.

The comparison below uses the first 1.1 in of indicated lift across the six v26 parameter sets and both powered runs. It includes all 162 starting states from first latch. Of those, 114 began above the 0.10 in minimum. Drop is measured from actual height at power loss. Rebound is the largest upward displacement after descent begins, measured from the lowest preceding point in held cases.

| Metric | v26 | v27 |
| --- | ---: | ---: |
| Initially clear cuts held through two seconds | 94 of 114 | 114 of 114 |
| Peak drop among initially clear cuts | 0.3142 in | 0.0174 in |
| Peak rebound among held cases | 0.2617 in | 0.0249 in |
| Ground outcomes across all 162 starts | 56 | 38 |
| Other insufficient-clearance outcomes | 12 | 10 |

All 48 v27 non-holds in this comparison began at or below 0.10 in. A before-liftoff disable still leaves the machine on the carpet. The existing threshold is unchanged. Contact with a rung does not by itself mean the chassis has cleared the floor.

A separate timing sensitivity check interpolated position and velocity at 48 offsets per tick over three consecutive launch intervals straddling 0.10 in. Each offset was replayed through the first 0.60 s of passive arrest. This is a timing probe, independent of the full two-second cut studies. Among 2,690 interpolated states that began above 0.10 in, v26 lost that clearance 1,658 times. V27 retained it in all 2,690. The smallest observed margin was just 0.00044 in at the threshold. This does not resolve real cable stretch, surface compliance or encoder error. Verify on a restrained rig before relying on a cutoff during launch.

## Expanded replay matrix

Each traversal supplied one state every 1/60 s from first confirmed latch through stow. The nominal arrest model uses 4.6 MPa dynamic shear modulus, a 4.2 N·m·s/rad reference damping coefficient, 30 ms return and 80 N·m collar breakaway. The nominal run repeats at 64 substeps per frame as a check against 32. Eight corner cases combine 3.68 or 5.52 MPa, 2.1 or 6.3 N·m·s/rad reference damping and 74 or 86 N·m breakaway with a 45 ms return. The low collar uses the geometric multiplier described above.

All 12,810 cuts that began above 0.10 in retained support across the two-second check. This includes 190 near-floor cuts and 12,620 above 1.1 in indicated lift. Of the 80 starts at or below 0.10 in, 65 returned to the carpet or were still grounded and 15 failed the minimum clearance. All 12,890 starts are counted.

The largest sampled values were 86.0 N·m lock reaction, 26.82° hub-to-rim displacement, 1,517 N effective arm reaction, 1.019 in drop anywhere in the traversal, 7.74° accumulated collar slip and 9.99 J dissipated at the sliding interface. These peaks occur at different times. No cut reached the 29° direct stop. The higher local arm reaction makes a physical pin, line, dog-flank and mounting-plate load test particularly important.
