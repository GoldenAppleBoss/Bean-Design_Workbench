# 1833 · Lowline Summit B

**Engineering preview for Hero Heist. Hold fabrication.** This revision keeps the low six-ball chassis and both climb heights. It adds a driven pickup bridge, a folding counter-roller, independent conveyor drives, supplier geometry and load-dependent simulation. The mass estimate exceeds the strict 100 lb target. The grip and restraint system still needs a physical design review.

## Where to start

Open **Inspect**, pick a part or search a SKU. Use **Supplier CAD** to isolate traced items. Use **Ball path**, **Side** and **Cutaway** to inspect roller contact. The intake slider only poses the CAD in inspection. Select **Pickup & shot**, **High** or **Medium** for a solver run. Change settings and press **Run again**. Drag the timeline or step one frame at a time. The graph shows upper drum RPM or total line pull. **Part register** exports occurrence IDs, stock numbers, original sources, hashes, mass allowances and stock cuts. **Motion CSV** exports the displayed samples. Time and dimensions are marked in each column.

## What the simulations found

43 transport cases and 30 climb cases include intentional failures. The numbers below describe deterministic trials, not competition success rates.

| Trial | Outcome |
|---|---|
| Centered six-ball pickup, 2.1 m/s | All six crossed the 12 ft test opening at 4.735 s from the start. First and last exits at 3.433 and 4.206 s. |
| Half the integration step | Six through at 4.719 s. Changing display rate alone preserved the full result. |
| Centered, 1.6 to 3.5 m/s | Six through at each of the four tested approach speeds. |
| Lateral offsets ±0.40 and ±0.75 in | Forced pairs sent 4/6 through in each case. Automatic fallback sent 6/6 through in 6.47–6.54 s. |
| Centered, alternating | Six through in 6.377 s. |
| 2° aim error | Only 3/6 through. Aim calibration matters even when every ball exits. |
| Stopped or slow queue belt | Four reached the sensors. The remaining two jammed. |
| Kicker removed / passive pitch belt | Zero captured / six captured with zero exits. |
| Inlet sensor or launcher disabled | Loaded, no shots released. |
| High / medium after alignment | Hold at 7.6555 / 7.0705 s. Final lift 46.98 / 37.98 in. |
| 8∶1 hoist | Stalled before liftoff. |
| 16∶1 high, half step | Hold at 7.6545 s. |
| Power cut while lifting | 0.044 in simulated drop with a working one-way restraint. |
| Undersized restraint | Lost the full high lift. Grip loss also causes a fall. |

## Changes to build and verify

**Pickup and storage.** The old intake had an unpowered 28.63 mm gap between crest and meter contact zones. A fixed bridge roller now hands the ball into the meter. A reverse-driven lower roller raises the leading face over the bumper. The linked rocker clears the bumper through its sweep. The conveyor uses independent 4∶1 drives and a powered pitch surface. With the front of the queue against the discharge gate, keep the belts at 1.10 m/s until the last beam crossing. Stopping early or using 0.45 m/s reproduced the four-ball jam. Test wheel deflection and current with actual foam. Resolve the fold drive, synchronized rocker, bearing play, tensioning, belt wrap, tooth engagement and hard stops before cutting.

**Shot control.** Paired shots load the same two rotating banks. Nominal wheel commands are 2,490 rpm paired and 2,240 rpm alternating. The nominal paired run exited at 8.63–8.64 m/s and about 29.1°. Unequal loading caused single balls to fly high at paired speed. Automatic mode switches to alternating release when corresponding inlet beam timestamps differ by a millisecond or more. Use fast sensor timestamps and test the threshold, actuator response and noise on hardware. Release requires a stopped chassis, a closed inlet and recovered wheel speed. The nominal bus minimum was 10.67 V and peak total modeled supply was 109 A including a 34 A auxiliary allowance. This is not a breaker or thermal test.

**Climb.** The trial mass of 57.50 kg includes 15% allowance over the estimated assembly. The high trial peaked at 58.9 A stator current, 856 N total line tension and 11.54 V minimum supply. The 16∶1 winch, 0.55 in drum radius and independent 16 N·m backstop are design requirements. The nominal pad is assumed 13 × 24 × 6 in with its underside at 65.5 in. Confirm contact rules, face dimensions and available friction. Check the approximately 2.77 in overlap in the eight-section masts, rope balance, fastener loads, clamp screw preload, hinge stops and independent retention. A near-floor interruption produced about 0.28 in drop and 0.08 in slip. No tested figure rates an actual brake or restraint.

**Hardware.** The 895 occurrences include 255 traced placements using 22 distinct SKUs. Four WCP-1702 X2i modules include two X60s each in the geometry. Budget those eight motors separately from the base kits. Three additional X60s and five X44s bring the modeled Kraken count to 16. Four gate drives, two screw drives and four hinge drives remain actuator allocations. The resulting 26 functions need actuator selection, mechanical sharing or an electrical redesign. No PDH or legality sign-off. The estimated 50.0025 kg includes battery and bumpers, excludes game pieces, and exceeds 45.359 kg by 4.64 kg. Six 142 g Bubbles add 0.852 kg. Weigh the hardware, cables, fasteners and guards before finalizing the mass budget.

**Coverage.** Stock models include tube, hex stock, wheel banks, gears, bearings, pulleys, fasteners, power and controls. The other 640 occurrences include cut plates, restraints, simplified drives, hardware and other study geometry. The register records estimates. It is not a complete procurement list. The STEP is the stowed assembly. Colors and lighter display meshes aid inspection. The simulator poses the same occurrence IDs.

## STEP verification

Open CASCADE reopened the compressed release's source STEP as **one robot with 1,460 solids**, exactly matching the export count. The assembly graph has 12 subsystem assemblies and 895 occurrences. All 670 unique part definitions passed the pre-export BREP validity check. The 385,861,377 byte STEP matches the decompressed file by SHA-256.

The stowed extremes are 866.39 × 825.50 × 618.30 mm (34.11 × 32.50 × 24.34 in) including bumpers. The frontmost geometry reaches 1.61 in beyond the bumper plane. The folded counter-roller sets the new height. Both dimensions exceed the previous 32.50 in square by 23.99 in layout. Check the starting frame and extension limits for this revision. Do not reuse the previous clearance claim. No field legality sign-off is implied by the tests.

## Limits of the evidence

The intake sweep checked 13,659 moving pairs at 601 poses. The lift screen checked 2,288 pairs at 1,022 poses. No overlap candidates remained in those screens. The kicker belt cleared the bumper by 0.143 in and the cheek cleared the tie by 0.070 in. Local solid checks included the bridge and conveyor shafts, bearing seats and eight sampled gear positions. These checks omit other pairs, tolerance stack-up and bending.

The transport solver integrates gravity, acceleration in the chassis frame, sphere contacts, tangential friction, roller inertia, drive current, battery drop and free flight with drag at 1,800 Hz. Ball diameter 7 in, mass 142 g and nominal roller friction 0.92 are inputs. Contact surfaces are cylinders, capsule sections and fences placed at the working geometry. Peak calculated overlap was 15.10 mm in the centered test. Visual flattening shares contact deflection with the wheel. It is not a material stress solution. The square test opening is 20 in across and centered 46 in above the floor. A crossing requires the sphere to fit inside both edges. This opening is a test fixture. Chassis approach, gates and deployment coupling use prescribed control assumptions. The climb model integrates at 2,000 Hz and couples load, winch, line stretch and friction. Neither study solves whole-robot rigid-body contact, frame deformation, arbitrary field impacts or thermal behavior.

For source data and reproduction, see the Workbench repository under src/lowline, including research.md, climb.md and the test programs. Keep the machine independently restrained for physical verification.
