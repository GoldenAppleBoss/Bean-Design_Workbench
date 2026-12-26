# BioBean v3.1 validation | 26 December 2026

This is a CAD and simulation review. The physical build remains unverified.

## Geometry and transfer

The [STEP audit](step-verify.txt) resolved all 992 occurrence IDs and eight subsystem placements, with zero differences from the per-part solid counts. The STEP is 393,686,890 bytes. The browser download routine reassembled all 32 blocks and reproduced SHA-256 `23e5dc594dc40c3749d62add95c275dacd2ee2517c13e8551440a9442695c955`. The export is a neutral assembly with no Onshape mate tree.

| Review | Measured in the model | Scope |
|---|---|---|
| Stowed | 866.2 mm square over bumpers, top Z 696.50 mm | Lowest wheel mesh Z +0.138 mm |
| [Mass properties](metrics.json) | 56.9303 kg, CG height 196.0 mm, yaw inertia 5.8311 kg m² | Includes battery and bumpers, geometry densities and assembly allowances. Wiring and build variation are open. |
| [Joint sweeps](motion-screen.txt) | 61 positions each for intake, pitch and Barn deployment | One independent joint command per sweep. Triangle mesh with 0.22 mm broad-phase threshold and 0.999 scale. Hinge collar and upper knee bearing contacts persist. |
| [Barn path](route-clearance.csv) | 611 samples over 6.1 s. Minimum rigid clearance 2.326 mm, maximum support gap 0.138 mm | Nominal aligned, prescribed route. The 120T trial fouled the left flywheel motor. The 110T revision cleared the motor in the repeated sweep. |
| Transfer section | 0.217 mm minimum one-sided overlap, peak 19.632 mm combined squeeze | 0.1 mm stations along the nominal 147.32 mm broadside section. At 124.46 mm contact is lost. At 170.18 mm compression reaches 42.49 mm. |

The [static triangle screen](static-screen.txt) includes intended contacts, approximate fastener meshes and possible solid overlaps. It does not prove fit. Confirm torque transfer at the pulley hex, collars, upper knee and motor adapter. The nominal side gap between each WCP-0993 and the inward bearing face is about 0.80 mm. Validate radial runout, belt tension, fastener reach and guard clearance before release.

## Playground checks

The final checks run from src/play with Node 22. They cover the following results.

- biobean-checks.mjs completed the seeded match 121–113, conserved 60 Seeds and awarded six climbs. Both isolated 6.1 s climb previews passed. Endgame assigns equivalent Barn lanes in approach order once and leaves the driver station reserved, eliminating a crossed-lane deadlock exposed by the revised inertia.
- transfer-checks.mjs sampled 4,001 approach and 4,091 rail sections. Both pockets passed restart, half-speed, reverse, timeout, interlock and purge tests. The rear pocket now uses the rail contact at rest.
- passive-checks.mjs seated 429 nominal approaches from −50 to +50 mm lateral offsets. Both two-shot Silo and Door releases passed. approach-checks.mjs, traffic-checks.mjs and edge-checks.mjs passed.
- biobean-step-check.mjs verified the assembled STEP digest. The source comparison for the older beforeCore field normalizes CRLF to LF before hashing.
- boundary-checks.mjs passed the 252 beforeCore starts, late intake and input checks. The independent REBUILT wall-pickup assertion at line 109 failed on both this branch and a clean extraction of 57bf4384. The REBUILT assertion was left intact.

## Open engineering work

Eight reducers are reserved spaces for fold, lift, upper index, lower index, meter, pitch brake and two four-bar drives. Select each reduction using the loaded speed, torque, current and holding requirement before choosing stock gearsets or changing the mounting plates. Four Seed sensors still need validated sensing range, bracket and wiring. Two camera spaces need an actual camera selection with mounting hole, connector and sightline checks. These are the 14 envelopes in exceptions.csv.

The layout retains 15 independent Kraken instances plus eight motors inside the four drive modules. A standard 20-branch PDH cannot supply 23 independent high-current branches. Consolidate drives or redesign the power system before fabrication. The current model does not certify wiring, gearbox internals, chain loads, power-off holding or load-rated ascent. Rapier covers chassis and loose pieces. Guided transfer, climbing and release use constrained paths. Validate the smooth sleeve’s centering, wet and dry traction, foam deformation, backstop and structural deflection on hardware.
