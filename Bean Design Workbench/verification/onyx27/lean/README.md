# Onyx 27 dry mass revision

The [component ledger](mass.csv) estimates **112.2094 lb** for 3,597 occurrences. The [prior audit](2f1e7cf.csv) totaled 134.9268 lb. This exceeds the 110 lb design target by 2.2094 lb and leaves 2.7906 lb to the 115 lb limit in Crystal Caverns V2, printed page 11, rule 1. The bumper sets and battery are excluded. Retain their mounting hardware in the ledger.

**This is a CAD estimate.** The model does not include the installed harness, radio or main breaker. Those items count on the scale. As a sensitivity, 27 ft each of positive and return [12 AWG hook-up wire](https://powerwerx.com/stranded-hookup-wire-600v-10-awg-1000-ft-red) at 27.85 lb per 1,000 ft adds 1.50 lb. One [120 A main breaker](https://andymark.com/products/surface-mount-120-amp-breaker-by-eaton-bussmann) adds about 0.24 lb. That example alone would put the robot at about 113.95 lb before the radio, data cables, connectors, service loops or fabrication variance. The example does not prescribe gauges, cable lengths or routing. Weigh the assembled robot with all required electronics and inspection hardware before relying on either margin.

| Group | Before, lb | Revised, lb | Change, lb |
| --- | ---: | ---: | ---: |
| A01 frame and battery support | 8.3835 | 5.7412 | −2.6422 |
| A02 swerve and adapters | 24.4524 | 23.9000 | −0.5524 |
| A03 control and transfer structure | 6.5014 | 6.0158 | −0.4856 |
| A04 side protection | 5.1594 | 2.0321 | −3.1273 |
| A05 elevator and vision | 34.8065 | 26.1118 | −8.6947 |
| A06 arm | 1.5143 | 1.3852 | −0.1291 |
| A07 wrist | 8.8136 | 8.0586 | −0.7550 |
| A08 climber | 24.2244 | 18.6437 | −5.5807 |
| A09 intake | 17.7825 | 17.6935 | −0.0890 |
| A10 handoff | 3.2889 | 2.6275 | −0.6614 |
| Total | 134.9268 | 112.2094 | −22.7174 |

Each mass is counted once. On the archived basis the revised shapes, replacements and stock save 22.8658 lb. The additional vendor, chain and liner corrections add back 0.1484 lb net. New bodies use the reimported STEP volumes in cubic inches. Stock changes use the archived signed mesh volume. The script multiplies those volumes by material density in kg/m³ and by 0.0254³ / 0.45359237 to obtain pounds. Two legacy open hex liners use a full rectangular envelope allowance. Other entries carry forward the previous ledger and its supplier and proxy assumptions, including the [MK5n](https://www.swervedrivespecialties.com/products/mk5n-swerve-module) budget of 3.90 lb plus 0.05 lb for its encoder, with motors separate. The material column in the CSV is also used for supplier codes. Read the last column to see how each mass was obtained.

The current allowances are 517 g for the [PDH](https://www.revrobotics.com/rev-11-1850/), 335 g for the [roboRIO 2.0](https://www.ni.com/docs/en-US/bundle/roborio-20-specs/page/specs.html), 44 g for the [Servo Hub](https://www.revrobotics.com/rev-11-1855/), 60 g per [Ultraspeed servo](https://www.revrobotics.com/Smart-servo-v2) and 0.30 lb per [Limelight 4](https://docs.limelightvision.io/docs/docs-limelight/getting-started/hardware-comparison). Six single-strand drives contain 734 quarter-inch pitches of [Tsubaki RS25](https://www.ustsubaki.com/wp-content/uploads/general-catalog.pdf#page=9). They share 1.4374 lb at 0.094 lb/ft. Every inner/outer link receives one pitch on average. The other chains retain their original allocations. The 6455K43 plastic bearing races use acetal at 1,410 kg/m³, while their balls retain the steel budget. Check purchased masses at receiving.

## Design and interfaces

- [Chassis and shields](../lean-base/README.md) retain the perimeter rails, mounting faces, motor datums, printed surfaces and complete shield stack. The relieved pan and tray require insulated contact with electrical components. Keep all 16 latch bodies in 7075-T651.
- The [lift](../lean-lift/README.md) uses four single-piece rails. The external chambers, bond strips and unanchored return reels are gone. The twelve locking pins, guide faces, carriage webs and reducer stay. **The extended lift exceeds the prior 5g sway limits.** See [structural checks](loads.md) before evaluating field clearance.
- The [Roll 2 service drawing notes](../tidy/fit.md) cover the restored bearing laps, native shaft orientation, four retained joints and the retired feed hanger and tie. Four [slotted chain rollers](../tidy-chain/TAKEUP.md) provide fine slack adjustment at the climber pivots.
- [Climber](../lean-climb/A08.md) retains both winches, pivot drives, lock limits and original hooks' rung seats. The new shaft sections require static proof and end-retention checks. The nominal drive trace stays below the chain working load. A sustained 45 A pivot stall can exceed it. Verify current protection and binding behavior on hardware.
- [Intake, jaw and vision](trim.py) keep the intake roller centers, drum and kicker surfaces, side belt routes, motor mount pattern, gear ratios, wheel shaft, hinge and stow locations. Against the pre-lightening build, A09 and A10 retain 595 unchanged viewer geometries. The [pivot revision](../pivot/README.md) uses ribbed side plates, front rail ties, solid stop bars and an enclosed gear train, and retains the restored camera backplates. The transverse Roll 2 shaft correction restores the STEP geometry to the viewer axis.
- Use sealed balanced laminates and isolated bearing fits on the intake cheeks. The two machined camera carriers use 6061-T6. Retain the metal lens grilles. Machine the wrist tower support recesses from below, preserving the weld strips. [Quasi-isotropic plate](https://www.rockwestcomposites.com/208-12.html) is a density reference. Qualify the actual layup for impact. [Grade 5 titanium](https://acnis-titanium.com/wp-content/uploads/2020/06/UK-TA6VGrade5_-FT008.pdf) at 4,430 kg/m³ requires finished journals, suitable wear protection, fit and preload checks. Carbon hex stock, POM pulleys and lightened hardware require physical torque, tooth fatigue, retention, bearing pressure and impact tests. The model carries the same external drive dimensions and inherited display appearances. Check the stock callouts before ordering.
- The original stow angle is set by solid 5/8 × 3/4 in bars on top of the plate towers. The [rail tie checks](../pivot/tie_load.json) estimate support reactions using equal axial stiffness. Verify saddle rocking, screw engagement, welds and stop sharing under load.

## Reproduction

Run from an empty build directory with Python 3.12, CadQuery 2.7, OCP, NumPy, SciPy, Shapely, VTK and Node 22. Set `ROOT` to the Workbench package inside the public checkout, and `V` to `$ROOT/verification/onyx27`. The generator reads revision `2f1e7cf` with Git. Use the script directory for each Python entry point. Generated geometry is in millimetres, assembly locations in inches. STEP export headers can vary between builds.

```sh
python "$V/lean-base/build.py" "$ROOT" base
python "$V/lean-base/check.py" base
python "$V/lean-climb/climb.py" "$ROOT" climb
python "$V/lean-lift/lift.py" "$ROOT"
python "$V/lean/trim.py" "$ROOT" trim
python "$V/tidy/fit.py" "$ROOT" fit
python "$V/tidy/shaft.py" "$ROOT" fit
python "$V/tidy-chain/takeup.py" take
python "$V/tidy/combine.py" changes.json base/manifest.json climb/manifest.json trim/manifest.json lift.json fit/manifest.json take/manifest.json fit/shaft.json
python "$V/pivot/fork.py" arms
python "$V/pivot/tower.py" towers
python "$V/pivot/sole.py" soles
python "$V/pivot/tie.py" base ties
python "$V/pivot/drive.py" "$ROOT" drive
python "$V/pivot/carriers.py" "$ROOT" carriers
python "$V/pivot/overlay.py" installed.json changes.json arms/manifest.json carriers/manifest.json drive/manifest.json towers/manifest.json soles/manifest.json ties/manifest.json
python "$V/lean-step/impact.py" "$ROOT" out installed.json
python "$V/lean-step/evidence.py" out
python "$V/lean/weight.py" out
python "$V/lean/viewer.py" "$ROOT" out
python "$V/pivot/check_sole.py" soles towers out/onyx-r9.bin
python "$V/pivot/check_tie.py" ties out/onyx-r9.bin
python "$V/pivot/check_lap.py" arms out/onyx-r9.bin
python "$V/pivot/check.py" drive out/onyx-r9.bin
python "$V/pivot/sweep.py" out/onyx-r9.bin
python "$V/pivot/support.py" out/onyx-r9.bin out/mass.json > support.json
python "$V/pivot/tie_load.py" support.json
python "$V/pivot/rock.py" out/onyx-r9.bin out/mass.json
node "$V/pivot/travel.cjs" "$ROOT" out/onyx-r9.bin
python "$V/tidy-perf/verify-refit.py" out
python "$V/tidy-perf/optimize.py" out/Onyx-27.html
python "$V/tidy-perf/refit.py" out/Onyx-27.html
python "$V/lean-lift/lands.py" out/onyx-r9.bin
python "$V/tidy/check.py" "$ROOT" fit out
node "$V/tidy/fit-mesh.cjs" out/onyx-r9.bin
python "$V/lean-climb/check-climb.py" out/onyx-r9.bin climb "$V/lean/2f1e7cf.csv"
```

[Native evidence](evidence.json) records the rebuilt BREP face counts, volumes and checksums. The [comparison](compare.cjs) audits both installed mesh packages, the embedded inspector, STEP metadata and load input hashes. Run it from the Workbench root with `node verification/onyx27/lean/compare.cjs /path/to/out`. See the [drawing tests](../tidy-perf/README.md) and [moving collision surface tests](../tidy-perf/refit.md). The inspector uses the existing swept surface tests and keeps the original spatial ordering using zero-mass, zero-collision bounds. Real changed solids participate in contact. The self-collision sweep follows the existing angle of each of the four independently rotating deployment gear shafts. Grip, friction, actuator commands and success criteria are unchanged. The [inspector results](../scoring-results.json) list individual tests. Repeat them with `node verification/onyx27/inspector.cjs` from the same root. Run `python verification/onyx27/lean/verify.py` to compare every recorded case with the baseline. Supply the inspector JSONL logs as additional arguments to verify a rerun.

For the structural scripts use a fresh working directory as the final argument to `node verification/onyx27/loads.cjs`. It checks the model hash against [mass.json](mass.json) before calculating inertial loads. The [bumper study](../bumper/README.md) describes contact assumptions. See the [new load summary](loads.md) for this build.
