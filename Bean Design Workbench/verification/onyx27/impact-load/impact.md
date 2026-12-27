# Onyx stowed-intake impact screen

The static load model predicts clearance at the stowed drum. The calculation **does not establish crash survival**. At large extensions the mast, drive and retention system need separate proof. The inward rotation stop is unilateral. The tray can still deploy under an opposite-direction impulse.

## What was checked

The chassis acceleration is 5 g horizontally, at any azimuth, plus gravity. The 1.746784 kg ring stays in the hand. Its assumed center in the home pose is (6.65, 0, 11) in. For the lift sweep the linked arm remains at its home angle. The largest recorded ring-held arm angle is a separate sensitivity. The simulation traces supply the stroke, poses and CAD-based masses. No code changes the gamepiece contacts, timing or actuator motion.

The engine assigns Onyx 4.8 m/s. A rectangular 5 g pulse taking the chassis from 4.8 m/s to rest lasts 97.89 ms and covers 235 mm. This idealized pulse is a sensitivity calculation. Real impact duration, direction, jerk, contact force, structural modes, damping and rebound are unknown.

## Closest pass

The normal to the rail supplies a supporting plane for the entire cylindrical drum. At a given web or motor vertex, projection along the rail identifies the horizontal travel where it meets that plane tangentially. At each location one common acceleration direction loads the roller stop, mast, guide shoe and carriage web. For a linear response with gravity term a and horizontal coefficients b and c, the maximum over all azimuths is a + hypot(b,c). Evaluate both branches of the unilateral tray stop. Model the journal's 0.002 in radial allowance separately.

The closest projected contact lies near 1.852 in horizontal travel from home. The nominal minimum gap is 0.12445 in. The following are engineering estimates rounded from the refined model. Read the generated impact.json for the exact mass set and dimensions under review.

| Load and stow contact | Elastic closure, in | Gap including journal play, in | Remaining after allowances, in |
|---|---:|---:|---:|
| 5 g, one stop first | 0.0171 | 0.0999 | 0.0499 |
| 5 g, simultaneous stops | 0.0085 | 0.1084 | 0.0607 |
| Twice the horizontal response, one stop first | 0.0335 | 0.0834 | 0.0236 |
| Twice the horizontal response, simultaneous stops | 0.0199 | 0.0970 | 0.0409 |

The final column includes the entire variation of the sampled rail response across the closest pass, a 25% increase in elastic losses, 0.040 in additional assembly motion and the separate journal allowance. These are explicit trial margins. A twofold horizontal dynamic load factor is an undamped step-response sensitivity. It is independent of the finite-duration joint model and is not an upper bound for a real multimode collision.

At the quarter-inch reaction member, the rotating hub starts with 0.05253 in radial clearance. In the unilateral thrust case the model retains about 0.043 in before assembly variation. The 25% increment on the elastic closure and a separate 0.020 in local allowance leave about 0.021 in. A positive gap depends on concentric machining of the pivot and housing, shaft retention and the bearing fit.

For travel beyond +3.5 in, the separating plane is halfway between the rail tangent and the negative rail normal. The rigid gap grows by 0.8433 in per additional horizontal inch and is already about 1.294 in at the boundary. The script reports its margin against the sampled rail deflections. This is a check of the carrier and motor against the stowed drum only. Large lateral motion at extension can affect other components.

## Load path and stress

- The reinforced carrier is a single machined web with a captured shoe. The positive-Y member also carries the return and reducer bulkhead. The solver slices the packed CAD at the original web seat, retains the stepped pivot thickness, and imposes a restrained boundary at the shoe. Constant-strain triangles provide in-plane response. Quadratic nonconforming Morley triangles provide out-of-plane plate response. Two mesh spacings check sensitivity. Calculated peaks near ideal constraints and abrupt thickness changes are screening values.
- The two radial bearings react the arm moment through their 14.52 in spacing. Both extreme axial thrust splits and equal sharing are tested. Motor and reducer cantilever loading acts through the reaction member. Its torsion estimate uses the [rectangular free-warping approximation](https://engineeringlibrary.org/reference/beam-torsion-air-force-stress-manual). The model omits local fastener, fillet and contact stress concentrations.
- The rail solver takes oriented cuts through the packed tube meshes and integrates bending and shear compliance by virtual work. Contact stations are at the assumed bearing areas of the captured shoe and telescoping ways. Loads pass from the distal tube to the middle tube, then to the frame. This assumes contact without binding, seated rails, restrained frame ends and a rigid base. The separate reduced-section reaction screen in guide_loads uses deliberately smaller constant section inertias.
- The reference elasticity is 9.8 Msi with Poisson ratio 0.33. [ASM's typical 7075-T6 data](https://asm.matweb.com/search/SpecificMaterial.asp?bassnum=MA7075T6&lang=en) list 73 ksi tensile yield. This is a material reference, not an allowable for a manufactured part. The unilateral bearing web and reducer root are around 14–15 ksi in the home configuration. The elevated arm sensitivity reaches roughly 47 ksi at the return. The nominal fixed rail screen approaches 57 ksi at full travel. Dynamic amplification, local notch effects or off-axis restraint can cause permanent set. The fully extended linear estimate of several inches of lateral movement is outside the range where the small-deflection model can establish physical clearance.
- Each tower engages the existing extension strap without a strap edit. The 51.4 N·m estimated maximum closing torque corresponds to about 116 lbf per stop when both carry load, or 232 lbf if only one takes the load. The tower and strap screen treats the foot as rigidly attached, the shoulder as seated, and the stop load as centered on the land. The tower support, saddle fasteners and frame joints require physical verification. The drive by itself supplies only approximately 6.71 N·m under the modeled tray current limit.

## Actuator and end-stop limits

The coupled pulse sensitivity uses the derivative of the linked wrist angle, a frozen pose mass matrix, gravity, and the installed 55 A hoist and 50 A arm stator caps. It compares ideal opposing torque with coasting. Starting from rest, it solves for which axes saturate and which can remain held. Reported displacement is unconstrained incremental demand. Motion through a limit identifies a reaction that the stop must supply. No fabricated travel clamp or sensor response is added. Large predicted excursions invalidate the fixed-Jacobian approximation. This calculation omits belt elasticity, motor control delay, rotor inertia and friction.

At home, holding against the worst direction would require roughly 78 A at the hoist and 56 A at the arm. With the two moving mast stages involved the hoist estimate rises to roughly 104 A. The maximum ring-held angle gives an arm requirement about 154 A. These are model demands, not electrical settings. The wrist linkage means the generalized arm torque differs from the external pivot moment.

The modeled end pads at each end of the last slide share a **2.50 J combined target** through 0.030 in working compression. An equivalent linear pair would require 8,611 N/mm combined and reach 6.56 kN combined at that stroke. A rigid shoulder backs the pads at 0.034 in. The active-drive pulse sensitivity predicts about 1.53 J on first contact at 0.450 in below home. With continued motor-limited loading, the ideal linear pair would take about 1.615 J by 0.024 in compression and react about 5.27 kN combined. The upper case assigns the outward residual to the 0.010 in gap above nominal carriage travel. It is an end-contact sensitivity, since the other two slides also move. Unexpected approach speed, power loss or unequal engagement may exceed the targets.

The previous bare 3/32 in dowel estimate is reported separately as a historical comparison. Under a favorable uniform-load beam model and an assumed 150 ksi steel yield value, the old pair stored only about 0.07 J elastically. Contact on the home end occurs in the direction away from the drum's closest point. The primary concern there is stop failure.

## Physical acceptance

Verify both stow stops seat against the original straps, measure journal and guide play and monitor relative drum, reducer and hub displacement at the closest pass. Check saddle retention, tooth seating, press fits and restraint after unloading. Measure the area under each pair's dynamic force–compression curve to 0.030 in, check the 0.034 in backup, and verify the full 2.50 J requirement with instrumentation. No pad material is qualified by the linear calculation. The raised configuration needs strain, guide engagement, drive saturation and residual-set measurements. Begin with a restrained assembly and incremental loads under qualified supervision. A proof of the assembled mechanism requires measured acceleration histories, stop force versus compression, rebound, mounting compliance and a repeatable unloaded return. The CAD calculation alone cannot sign off a full-speed impact.

## Reproduction

From the workbench root, with Node, Python 3.12, NumPy, SciPy and Shapely 2.x installed, run

```sh
node verification/onyx27/loads.cjs /path/to/results
python verification/onyx27/impact-load/impact_load.py /path/to/results
```

The second command reads the packed production CAD and writes impact.json next to the original load samples. To review a candidate use --bin followed by the path to its packed CAD and supply matching mass and travel data.

The CAD helpers require CadQuery and the sibling impact-step extraction tools. In an empty build directory run build_webs.py with the workbench root and the guide-generator output directory as its two arguments. It reads the carrier world-frame intermediates and writes manifest2.json and the stiffened STEP parts. The reducer integration replaces the preliminary positive-Y carrier with the final machined version. Run build_stops.py with the workbench root to write stops.json and the four fixed support solids. Both helpers use the pinned baseline in the extraction tools.
