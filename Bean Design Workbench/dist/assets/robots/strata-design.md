# 1833-26o-0000 · Onyx v27

## Forward vision

Two Limelight 4 cameras mount on the inboard faces of the fixed braces. Search for VIS-L and VIS-R in the parts list. The 24 vision placements are in A05 Elevator and are included in both STEP export modes, the inspector and Playground. The right camera is rolled 180° to keep its connections accessible. Set the actual roll and calibrate both cameras independently.

Each cap wraps the brace and locates on the existing hoist screw head (B0081 left, B0053 right). Each vented aluminum guard sits 0.171 in ahead of the lens. Its four recessed screws also secure the camera. Support the camera before removing the guard.

In Crystal Caverns the useful sightline depends on robot position. Acquire Cave tags on approach. Look for the higher tags from farther away and check for jaw occlusion before using a pose. The camera geometry is installed. The simulation does not synthesize sensor detections.

## Engineering preview

The exact stowed STEP contains 3,845 placements in ten subsystem assemblies. Use **Solid STEP** for that assembly and **Visible pose** for a faceted export of a selected frame. The robot has 20 Krakens and four REV Smart Robot Servos V2. The STEP has no native Onshape mates. The collision solver lives in the Onyx inspector.

## Full-width intake and kicker

Two 19 in driven drums fold over the bumper. Each uses one [FRCDesignLib WCP round tube](https://cad.onshape.com/documents/360f7941a43b138116bd29b6/v/faaf4aa14a82c97b10bb846b/e/f0d4f761ca2ee14189e9628f) cut from 1.25 in OD × 0.0625 in wall stock, bonded half-inch hex inserts and a continuous black foam sleeve with a 2.25 in outside diameter. The 1678 image informed the architecture. The dimensions, materials and drive details are Onyx design choices.

Search for DR-KICK in A09. The two upper drums, the low kicker and the lower foam bar form the open intake. A single driven shaft carries eight green compliant wheels at the receiver. Seven belts run inside the side guards on flanged pulleys. The kicker shares the lower webs with the foam bar. Fixed yokes join the lower hinge supports to the upper arm mounts. See the [assembly notes and deployed view](onyx-intake/README.md).

Use **Ring pickup** and choose **Rollers** or **Tubing** under Piece controls. Pause and step through the contact. Select **Full view** to return to the robot.

The two shoulder springs have been replaced by paired amber surgical tubes. The stowed assembly shows them stretched, including the reduced section between the barbs. Each lower eye pivots on a tang on a frame saddle. Each moving eye rides on a shoulder screw at a solid stop land. The mounting check covered 48 local candidate pairs. A 4,097-position sweep kept the load directed toward deployment and left at least 0.085 in modeled clearance to the nearby H0802 shaft envelope.

Each tube has a nominal 1/8 in bore, 1/4 in outside diameter and 1.30 in working length before stretching. With an assumed 0.28 MPa shear modulus, the model estimates 20.33 N per tube at stow and 2.21 N down. The combined moment peaks at 1.25 N·m. The solver applies the torque in deployment, retraction and climb staging. Verify the force curve, compression fittings, welds and service life before use. The stowed active length reaches 3.16 times the relaxed length.

The inspector resolves 16 sectors per continuous drum or receiver wheel, with radial, axial and tangential displacement driven by contact impulses and traction. The hub stays fixed to its shaft. Both bonded sleeves follow the underlying web. The contact solver feeds back an effective support radius. This reduced model reaches its displacement limits in some pickups. Actual rubber stiffness, grip and hysteresis require measurements. Playground uses local geometric contact with the posed ring for the six-robot view. Use the inspector to evaluate loads and replay.

## Battery and chassis

The WCP-1492 MK ES17-12 supplier model sits on a 0.090 in polycarbonate deck. Two relieved HDPE end shoes use four 8-32 cap screws into the deck bearers. Two webbing paths return under the deck through radiused slots. The case and terminal geometry is included. Insulated cable lugs, wire routing, strap closures, preload and service access still require physical checks. A static CAD check measured contact between each MK5n housing and both rails, and between each saddle, housing and bridge.

## Wrist and mechanical detail

The upper Kraken X44 (H0839) winds the common jaw lift. The lower X44 (H0830) drives the feed roller. The four small rectangular units are one roller servo and one jaw servo per side. Both X44s use WCP-0941 solids, with the terminals, housing and moving shafts separated. The sun gear now uses the matching 15-tooth SplineXS section. Recheck actual shortened shafts and retention before machining.

The model also includes lined planet gears, ground pins, bearing races and cages, rivet shells with retained mandrels, threaded hardware and matching panel hardware. Four 25-tooth servo outputs now use a fitted profile and M3 × 6 retainers with 2.52 mm nominal engagement. Verify engagement and retention on the actual servos. The mechanical review covers 149 selected installed pairs. Custom race geometry and nominal supplier threads require confirmation. Verify power distribution and servo protection.

## Ring pickup

A 3.851 lb CRYSTAL has an 11 in outside diameter and a 7 in bore. Rapier handles 36 rigid collision spheres, gravity and rolling contact. The post-contact solve now checks the continuous ring centerline against oriented guide boxes and resolves the guide and roller contacts together. It applies angular and linear corrections. Tire compliance is estimated. The ring is rigid, so local foam deformation remains an approximation.

In the open intake simulation, 18 of 18 cases reached confirmed grip and 18 finished below 1.60 s. Completed runs took 1.067–1.550 s from ground contact. L1, L2, Classifier and Gemstone completed. Small steering changes affected capture in screening. These are tuned simulation results. Verify on carpet with a real ring.

Eight additional starts tested nearby offsets after tuning. Six reached grip, four in under 1.60 s. The +5.7 in / 19° and −6.1 in / 14° captures took 1.65 and 2.27 s. The −5.7 in / 19° and +6.9 in / 20° cases missed. Treat edge pickup as unresolved. The results do not establish a continuous capture width or a field cycle time.

## Eight #25 chains

The 992 links follow the polygon formed by tangent spans and the wrapped pin centers. Six drive groups share two mirrored pairs of pivot runs. The reduced model integrates the input shaft, two wrap masses and output shaft at 3,600 Hz with two tension-only spans, free travel and unilateral pocket contact. The driver sees reaction torque. The constrained pivot calculation solves relative to the engaged arm. Free pivots integrate both inertias. The fold idler follows the elbow. The drive and return loads switch on reversal. The tests exercise a jam, reversal, momentum transfer, an induced skipped tooth, pitch accuracy and backlash.

Before the intake change, peak calculated strand forces in N were index 301.6, slap 512.9, tray 209.3, fold 4.4, low 490.0, high 539.0. These are model estimates. The model assumes 0.0008 in effective loaded flank play per wrap, 0.004% free span, 570 kN axial rigidity per row and equal load sharing. Values require measurements. The solver does not resolve individual tooth stresses, out-of-plane whip, wear or fatigue. Playground uses the same link geometry with prescribed output trajectories and a separate match solver. Use the inspector for dynamic transmission tests.

## Climber

| Case | Assumed kg | V | Time s | Margin to 15 s | Peak transmitted N·m |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 69 | 12 | 2.97 | 12.03 | 31.44 |
| summit | 69 | 12 | 12.80 | 2.20 | 42.98 |
| heavy | 79.35 | 12 | 12.80 | 2.20 | 43.00 |
| sag | 69 | 10.5 | 13.20 | 1.80 | 42.98 |
| heavysag | 79.35 | 10.5 | 13.20 | 1.80 | 43.00 |

The 56-tooth low ratchet works with a calibrated overload collar. The high ratchet retains 44 teeth. All 21 scheduled cuts held. The separate arrest study retained the 0.10 in minimum in all 12,810 trials that started above it. In 80 earlier starts the minimum clearance was already absent. Those trials remain in the report. The bench checks must establish the friction limit, damping, dog return and line response. Chassis roll and yaw are constrained.

## Verification

In the earlier baseline, the 22 field scenarios and seven open-floor scenarios completed 8,005 self-contact sweeps. The 30 climb cases include two induced misses. Of four extra launch cutoffs, three held and the earliest failed the 0.10 in clearance criterion. No test reported an unintended hard stop or tooth skip. The STEP scan checked its hierarchy, references and digest. Component reimports and selected static checks do not certify the complete machine for fabrication.

STEP SHA-256 b946e0b6e174b2a06efe03d347cf82b073f4aa6889913722a5e7b81751de8a88
