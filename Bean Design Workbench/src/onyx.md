# 1833-26o-0000 · Onyx v27

## Forward vision

Two Limelight 4 cameras mount on the inboard faces of the fixed braces. Search for VIS-L and VIS-R in the parts list. The 24 vision placements are in A05 Elevator and are included in both STEP export modes, the inspector and Playground. The right camera is rolled 180° to keep its connections accessible. Set the actual roll and calibrate both cameras independently.

Each cap wraps the brace and locates on the existing hoist screw head (B0081 left, B0053 right). Each vented aluminum guard sits 0.171 in ahead of the lens. Its four recessed screws also secure the camera. Support the camera before removing the guard.

In Crystal Caverns the useful sightline depends on robot position. Acquire Cave tags on approach. Look for the higher tags from farther away and check for jaw occlusion before using a pose. The camera geometry is installed. The simulation does not synthesize sensor detections.

## Engineering preview

The exact stowed STEP contains 3,845 placements in ten subsystem assemblies. Use **Solid STEP** for that assembly and **Visible pose** for a faceted export of a selected frame. The robot has 20 Krakens and four REV Smart Robot Servos V2. The STEP has no native Onshape mates. The collision solver lives in the Onyx inspector.

## Compliant intake

The 1678 reference informed the two driven pickup rows and outboard supports. Onyx retains the two folding links, outboard drive, fixed receiver and center belts for the Crystal Caverns ring. Each pickup shaft now carries 17 [FRCDesignLib AndyMark compliant wheels](https://cad.onshape.com/documents/8293a9c30ec90f3f3078fde2/v/f080f573743e308adfbe756d/e/8e274a735cb1225bea5338ee) with a 2.25 in diameter, 1 in width, 35A tread and half-inch hex. The green comes from the supplier STEP. Nine wheels meet across the middle. Eight existing spacers per shaft are faced to 0.250 in for the wings. The original end spacers locate the stack between the pulleys.

The lower guide is a fabricated aluminum weldment. The sheet and entry edge meet at a step on V20-LAND. Weld the sheet underside to the nine TR-RIB ties and nose bearer, join the ties to the belt cheeks and outer rails, and join the outer rails to the pivot cheeks at V20-BOSS. Keep welds off the running surface and out of the bearing seats. The CAD shows mating faces. Weld beads, heat distortion and final fit require shop validation. The entry edge comes within roughly 0.002 in of the modeled floor. Check carpet contact, shaft end float, belt tracking, fold current and roller compression before driving.

Use **Ring pickup** and choose **Rollers** or **Tubing** under Piece controls. Pause and step through the contact. Select **Full view** to return to the robot.

The two shoulder springs have been replaced by paired amber surgical tubes. The stowed assembly shows them stretched, including the reduced section between the barbs. Each lower eye pivots on a tang on a frame saddle. Each moving eye rides on a shoulder screw at a solid stop land. The mounting check covered 48 local candidate pairs. A 4,097-position sweep kept the load directed toward deployment and left at least 0.085 in modeled clearance to the nearby H0802 shaft envelope.

Each tube has a nominal 1/8 in bore, 1/4 in outside diameter and 1.30 in working length before stretching. With an assumed 0.28 MPa shear modulus, the model estimates 20.33 N per tube at stow and 2.21 N down. The combined moment peaks at 1.25 N·m. The solver applies the torque in deployment, retraction and climb staging. Verify the force curve, compression fittings, welds and service life before use. The stowed active length reaches 3.16 times the relaxed length.

The inspector resolves 16 sectors per compliant wheel, with radial, axial and tangential displacement driven by contact impulses and traction. The hub stays fixed to its shaft. Both bonded sleeves follow the underlying web. The contact solver feeds back an effective support radius. This reduced model reaches its displacement limits in some pickups. Actual rubber stiffness, grip and hysteresis require measurements. Playground uses local geometric contact with the posed ring for the six-robot view. Use the inspector to evaluate loads and replay.

## Battery and chassis

The WCP-1492 MK ES17-12 supplier model sits on a 0.090 in polycarbonate deck. Two relieved HDPE end shoes use four 8-32 cap screws into the deck bearers. Two webbing paths return under the deck through radiused slots. The case and terminal geometry is included. Insulated cable lugs, wire routing, strap closures, preload and service access still require physical checks. A static CAD check measured contact between each MK5n housing and both rails, and between each saddle, housing and bridge.

## Wrist and mechanical detail

The upper Kraken X44 (H0839) winds the common jaw lift. The lower X44 (H0830) drives the feed roller. The four small rectangular units are one roller servo and one jaw servo per side. Both X44s use WCP-0941 solids, with the terminals, housing and moving shafts separated. The sun gear now uses the matching 15-tooth SplineXS section. Recheck actual shortened shafts and retention before machining.

The model also includes lined planet gears, ground pins, bearing races and cages, rivet shells with retained mandrels, threaded hardware and matching panel hardware. Four 25-tooth servo outputs now use a fitted profile and M3 × 6 retainers with 2.52 mm nominal engagement. Verify engagement and retention on the actual servos. The mechanical review covers 149 selected installed pairs. Custom race geometry and nominal supplier threads require confirmation. Verify power distribution and servo protection.

## Ring pickup

A 3.851 lb CRYSTAL has an 11 in outside diameter and a 7 in bore. Rapier handles 36 rigid collision spheres, gravity and rolling contact. The post-contact solve now checks the continuous ring centerline against oriented guide boxes and resolves the guide and roller contacts together. It applies angular and linear corrections. Tire compliance is estimated. The ring is rigid, so local foam deformation remains an approximation.

All 19 pickup runs reached the jaws in 1.10–1.60 s from ground contact. The mine and flat labels repeat the default start. The largest sampled wheel contact residual was 3.874 mm. L1, L2, Classifier and Gemstone trials completed. The tray check sampled 1,063 poses with no detected intrusion into the screened guide regions.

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

STEP SHA-256 6e81ddd76332b05e57279e7bc79947e9460a684d34b9b3bd81ac8bb2e901a0c4
