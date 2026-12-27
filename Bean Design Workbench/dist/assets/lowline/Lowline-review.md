# Lowline Summit C | BEAN 1833

Hero Heist · Mystic · Engineering preview

**97.69 lb estimated including battery, bumpers and hardware reserve. 20 motors including all four servos.** The design preserves the six-ball pickup, two-lane storage and indexing, opposed launch banks, and medium and high climbs. Use the assembly for design review. The restraint and drive interfaces still require qualification before building or suspending hardware.

## What changed

| Function | Drive count | Implementation |
|---|---:|---|
| Swerve | 8 | Four WCP X2i corners with X60 drive and X44 steering |
| Pickup and handoff | 3 | One linked deployment, one roller train, one capture and transfer train |
| Metering and launch | 4 | Two belt drives and two flywheel drives |
| Discharge gates | 2 | Two independent REV servos, with spring-loaded one-way inlet leaves |
| Climb | 3 | One common winch motor and two clamp-screw servos. Four captive folding shoes deploy by spring action after the keepers clear |

The total comprises seven X60s, nine X44s and four REV-41-3336 units. The pawl release uses a separate solenoid allowance. Four simultaneous servo stalls at 7.4 V would demand 14.8 A on a shared 15 A hub. Interlock the gate and clamp cycles, check inrush, and isolate sensor buses before field use.

## Mass and stability

| Configuration | kg | lb |
|---|---:|---:|
| Installed estimate | 42.911 | 94.60 |
| Wiring, fastener and attachment reserve | 1.400 | 3.09 |
| Budget including reserve | 44.311 | 97.69 |
| Six assumed 142 g balls onboard | 45.163 | 99.57 |

The projected margin before loading is **2.31 lb**. This is a CAD budget. Weigh the complete robot to establish the real margin. The volume ledger uses 570 homogeneous custom solids. The remaining entries use supplier masses or material and assembly allowances. The plan depends on the aluminum X2i gears, a composite telescoping stack and sandwich bumper backers with PE foam. Substituting complete steel gear sets adds about 3.07 lb. Confirm bumper corner support, fastening, backing, cover and event inspection requirements. The assumed battery weighs 5.9 kg.

Wheel centers form a 20.75 in square. The nominal deployed six-ball center of mass is approximately (1.53, 0.02, 7.58) in. In the raised, pre-grip pose with the reserve concentrated at a high corner, the weakest calculated static tipping threshold is 0.817 g. These estimates exclude slip, impacts, transient rotation and chassis flex. Park the drivetrain before lifting.

## Pickup and bash bar

The counter roller, powered bridge and linked apron tuck into the ±12.875 in frame. The stowed intake reaches +12.761 in forward, 12.740 in laterally and 25.553 in high. Nominal packaging margins are small. The strict sweep uses 601 deploy poses, 1,230 lift samples and 61 gear phases. It checks moving groups with profiles, roller sections and conservative bounds. It excludes some same-link and stationary pairs. Check fits at manufacturing tolerances and verify the 48∶1 deployment coupling, belt tension and timing.

The 23.255 in long 6061-T6 guard spans both cheeks above the tread. Two end plugs, four retaining screws and the cheek stops carry the load. Its 7.73 in low edge leaves the 7 in ball path open. A 400 N static center load predicts 1.01 mm deflection, 38 MPa bending stress and 0.273 in remaining tread clearance. A low 6.55 in bumper corner can still reach the central tread. This calculation excludes impact energy, bond failure, joint compliance and twisting.

**Return interlock.** Folding over six retained balls would give 1.40 in of bridge overlap. The simulator requires all pieces accounted for at exit, a healthy beam signal, closed checks, a stopped drivetrain and 80 ms of continuous clearance before return. At a 3 s request the successful six-piece run stowed at 4.84 s. Retained balls and sensor loss both inhibited stow. The controller uses simulated exit crossings. Physical exit sensing still needs installation and validation.

## Physics results

All 46 transport and 34 climb scenarios include assertions and deliberate failure cases. The same solvers run in the viewer worker. Transport runs at 1,800 Hz with compliant 3D sphere contacts, finite-width wheel faces, current limits, spring checks, servo loading, voltage sag and drag. Approach speed, wheel coefficients, ball properties and target pose are trial inputs. The climb simulation runs at 2,000 Hz with line elasticity, motor limits, shoe preload, slip and tooth engagement. These are subsystem models. They do not solve all stationary contacts, independent clamp skew or flexible structure.

| Test | Predicted outcome |
|---|---|
| Centered 2.1 m/s pickup | 6/6 through a 20 in test opening at 12 ft. Last release at 4.20 s, last crossing at 4.73 s |
| Half integration step | 6/6 in 4.72 s |
| ±0.4 and ±0.75 in lane offsets | 6, 6, 6, 6 successful shots of six in auto. Forced pairs yield 3, 3, 4, 4 |
| Bridge disabled | No complete pickups in the two-piece 1.2, 2.1 and 3.0 m/s trials |
| High and medium from alignment | 9.39 s and 8.94 s to unpowered hold at 115% of installed CAD mass, then another 1.30 s observed |
| Mid-lift power loss | 0.040 in drop, 758 N total peak line force. Largest drop in eight additional timed cuts was 0.271 in |
| Lost grip or failed pawl | The robot falls in these fault cases. The ratchet can hold the shaft only while the shoes retain the tower |

Another 160 power cuts sampled both heights at the hardware budget and at 115% of CAD mass. The largest predicted drop in that sweep was 0.2595 in. The simulation reaches its assumed 16 N·m ratchet reaction cap. No mechanical safety margin has been proven.

## Remaining release checks

- The 90-tooth spring-applied drum ratchet, keeper release, opposed 1 mm lead screws, friction shoes, mast, cable ends and stops need proof tests in a restrained fixture. Check the assumed pad dimensions. A failed deployment spring inhibits lifting. A manual reset is required after shoe deployment.
- The build uses real WCP PlanetaryX input, two 4∶1 stages and output geometry. Verify torque transmission, bolt lengths, saddle stiffness and chain adjustment. The servo spline uses a custom female profile from the REV geometry. The matching small [22-tooth pulley stock](https://www.ondrivesus.com/documents/pages/pulley-stock-gt2.pdf) needs machining and belt capacity verification. Outer timing teeth remain simplified. At 0.608 N·m and a 22-tooth 2 mm pitch, the theoretical belt tension difference is about 87 N. Add pretension and shock margin before choosing a belt. Inspect the M3 major-diameter representation against the tapped hole and test the actual thread engagement.
- Validate actual ball compliance, wheel grip, ground pickup, sensor timing, stopping distance and actuator temperatures. The reports describe this standalone study, independent of the faster Playground match engine.

## Geometry and sources

The STEP readback returned 1 root, 12 subsystem groups, 1041 occurrences and 1641 solids with no invalid source definitions. There are 286 supplier placements and 30 product identifiers in the register. One occurrence can contain multiple solids. Stock geometry includes installed cuts and fit adjustments. Custom hardware, sheet, belt paths, rigging and spring allocations remain. The part register links each supplier placement to the source and SHA-256. The standalone viewer includes the display meshes, review, solver and CSV export. The full STEP is separate.

Reference basis includes the Hero Heist game manual pp. 5, 14, 18 and 20–23, the [2025 FIRST manual](https://firstfrc.blob.core.windows.net/frc2025/Manual/2025GameManual.pdf#page=84), [WCP X2i specifications](https://docs.wcproducts.com/welcome/gearboxes/wcp-swerve-x2/overview-and-features/general-specs), [REV Smart Servo](https://www.revrobotics.com/smart-servo-v2) and [servo hub](https://www.revrobotics.com/rev-11-1855/). The 2056 and 604 deployment studies informed the separate winch and restraint tests. Predicted performance belongs to Lowline alone.

Uncompressed STEP SHA-256 is 3c242ee53a478c46331bbb1232cececc88588e9a8a46c3315cf379a10e52f73f.
