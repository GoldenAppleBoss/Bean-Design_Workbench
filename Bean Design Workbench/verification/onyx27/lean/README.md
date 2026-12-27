# Onyx 27 dry mass revision

The [component ledger](mass.csv) estimates **109.0941 lb** for 3,556 occurrences. The [prior audit](2f1e7cf.csv) totaled 134.9268 lb. This leaves 0.9059 lb to the design target and 5.9059 lb to the 115 lb limit in Crystal Caverns V2, printed page 11, rule 1. The bumper sets and battery are excluded. Retain their mounting hardware in the ledger.

**This is a CAD estimate.** The model does not include the installed harness, radio or main breaker. Those items count on the scale. As a sensitivity, 27 ft each of positive and return [12 AWG hook-up wire](https://powerwerx.com/stranded-hookup-wire-600v-10-awg-1000-ft-red) at 27.85 lb per 1,000 ft adds 1.50 lb. One [120 A main breaker](https://andymark.com/products/surface-mount-120-amp-breaker-by-eaton-bussmann) adds about 0.24 lb. That example alone would put the robot at about 110.84 lb before the radio, data cables, connectors, service loops or fabrication variance. The example does not prescribe gauges, cable lengths or routing. Weigh the assembled robot with all required electronics and inspection hardware before relying on either margin.

| Group | Before, lb | Revised, lb | Change, lb |
| --- | ---: | ---: | ---: |
| A01 frame and battery support | 8.3835 | 5.7419 | −2.6415 |
| A02 swerve and adapters | 24.4524 | 23.9000 | −0.5524 |
| A03 control and transfer structure | 6.5014 | 6.0001 | −0.5013 |
| A04 side protection | 5.1594 | 2.0321 | −3.1273 |
| A05 elevator and vision | 34.8065 | 27.6923 | −7.1142 |
| A06 arm | 1.5143 | 1.3852 | −0.1291 |
| A07 wrist | 8.8136 | 8.0586 | −0.7551 |
| A08 climber | 24.2244 | 17.9626 | −6.2618 |
| A09 intake | 17.7825 | 13.6937 | −4.0887 |
| A10 handoff | 3.2889 | 2.6275 | −0.6614 |
| Total | 134.9268 | 109.0941 | −25.8327 |

Each mass is counted once. On the archived basis the revised shapes, replacements and stock save 25.9811 lb. The additional vendor, chain and liner corrections add back 0.1484 lb net. New bodies use the reimported STEP volumes in cubic inches. Stock changes use the archived signed mesh volume. The script multiplies those volumes by material density in kg/m³ and by 0.0254³ / 0.45359237 to obtain pounds. Two legacy open hex liners use a full rectangular envelope allowance. Other entries carry forward the previous ledger and its supplier and proxy assumptions, including the [MK5n](https://www.swervedrivespecialties.com/products/mk5n-swerve-module) budget of 3.90 lb plus 0.05 lb for its encoder, with motors separate. The material column in the CSV is also used for supplier codes. Read the last column to see how each mass was obtained.

The current allowances are 517 g for the [PDH](https://www.revrobotics.com/rev-11-1850/), 335 g for the [roboRIO 2.0](https://www.ni.com/docs/en-US/bundle/roborio-20-specs/page/specs.html), 44 g for the [Servo Hub](https://www.revrobotics.com/rev-11-1855/), 60 g per [Ultraspeed servo](https://www.revrobotics.com/Smart-servo-v2) and 0.30 lb per [Limelight 4](https://docs.limelightvision.io/docs/docs-limelight/getting-started/hardware-comparison). Six single-strand drives contain 734 quarter-inch pitches of [Tsubaki RS25](https://www.ustsubaki.com/wp-content/uploads/general-catalog.pdf#page=9). They share 1.4374 lb at 0.094 lb/ft. Every inner/outer link receives one pitch on average. The other chains retain their original allocations. The 6455K43 plastic bearing races use acetal at 1,410 kg/m³, while their balls retain the steel budget. Check purchased masses at receiving.

## Design and interfaces

- [Chassis and shields](../lean-base/README.md) retain the perimeter rails, mounting faces, motor datums, printed surfaces and complete shield stack. The relieved pan and tray require insulated contact with electrical components. Keep all 16 latch bodies in 7075-T651.
- [Lift](../lean-lift/README.md) retains the 7075 guide surfaces, reinforced carriage, reducer mounting, the two stage locks, carriage locks and arm locks. Verify shear, peel and fatigue on the actual bond stack before relying on composite action. The stud calculation assumes the pins see the specified belt tension.
- [Climber](../lean-climb/A08.md) retains both winches, pivot drives, lock limits and original hooks' rung seats. The new shaft sections require static proof and end-retention checks. The nominal drive trace stays below the chain working load. A sustained 45 A pivot stall can exceed it. Verify current protection and binding behavior on hardware.
- [Intake, jaw and vision](trim.py) keep the intake roller centers, drum and kicker surfaces, side belt routes, motor mount pattern, gear ratios, wheel shaft, hinge and stow locations. Of the 631 A09/A10 placements only the two Onyx hinge towers, two saddle shoes and H0814 bearing support change shape. The packed comparison checks the other 626 in both viewers, including all material substitutions. A trial with pockets behind seven transfer guides changed pickup time by a frame. The released assembly keeps those seven original parts in full. Another trial exposed four contacts between the upper climber and the two fixed mast boxes. The final boxes end clear of its sweep, with their bond layers trimmed to match. The loaded and unloaded Summit checks require zero blocked steps.
- Use sealed balanced laminates and isolated bearing fits on the cheeks and camera carriers. Retain the metal lens grilles. Machine the wrist tower support recesses from below, preserving the weld strips. [Quasi-isotropic plate](https://www.rockwestcomposites.com/208-12.html) is a density reference. Qualify the actual layup for impact. [Grade 5 titanium](https://acnis-titanium.com/wp-content/uploads/2020/06/UK-TA6VGrade5_-FT008.pdf) at 4,430 kg/m³ requires finished journals, suitable wear protection, fit and preload checks. Carbon hex stock, POM pulleys and lightened hardware require physical torque, tooth fatigue, retention, bearing pressure and impact tests. The model carries the same external drive dimensions and inherited display appearances. Check the stock callouts before ordering.
- The deployment stops retain the original abutments. The stow calculation credits 0.20827 in⁴ from the three main post ligaments, omitting the additional side strip, and uses 0.100 in⁴ at the hollow upper land. The model assumes the crown and foot transfer load between ribs. Verify these joints, the saddle attachment and stop sharing under load.

## Reproduction

Run from an empty build directory with Python 3.12, CadQuery 2.7, OCP, NumPy, SciPy, Shapely, VTK and Node 22. Set `ROOT` to the Workbench package inside the public checkout, and `V` to `$ROOT/verification/onyx27`. The generator reads revision `2f1e7cf` with Git. Use the script directory for each Python entry point. Generated geometry is in millimetres, assembly locations in inches. STEP export headers can vary between builds.

```sh
python "$V/lean-base/build.py" "$ROOT" base
python "$V/lean-base/check.py" base
python "$V/lean-climb/climb.py" "$ROOT" climb
python "$V/lean-lift/lift.py" "$ROOT"
python "$V/lean/trim.py" "$ROOT" trim
python "$V/lean-step/impact.py" "$ROOT" out base/manifest.json climb/manifest.json trim/manifest.json lift.json
python "$V/lean-step/evidence.py" out
python "$V/lean/weight.py" out
python "$V/lean/viewer.py" "$ROOT" out
python "$V/lean-climb/check-climb.py" out/onyx-r9.bin climb "$V/lean/2f1e7cf.csv"
```

[Native evidence](evidence.json) records the rebuilt BREP face counts, volumes and checksums. The [comparison](compare.cjs) audits both installed mesh packages, the embedded inspector, STEP metadata and load input hashes. Run it from the Workbench root with `node verification/onyx27/lean/compare.cjs /path/to/out`. The inspector uses the existing swept surface tests and keeps the original spatial ordering using zero-mass, zero-collision bounds. Real changed solids participate in contact. No motion, grip, friction, actuator command or success criteria changed. The [inspector results](../scoring-results.json) list individual tests. Repeat them with `node verification/onyx27/inspector.cjs` from the same root. Run `python verification/onyx27/lean/verify.py` to compare every recorded case with the baseline. Supply the inspector JSONL logs as additional arguments to verify a rerun.

For the structural scripts use a fresh working directory as the final argument to `node verification/onyx27/loads.cjs`. It checks the model hash against [mass.json](mass.json) before calculating inertial loads. The [bumper study](../bumper/README.md) describes contact assumptions. See the [new load summary](loads.md) for this build.
