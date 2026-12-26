# Dumper F3

![Team BEAN Dumper F3 with the pickup deployed](../covers/reference.png)

Select **Dumper F3** in Robots & Projects or the REBUILT garage. From a served copy of `dist`, open [the burst demonstration](http://127.0.0.1:8183/play/Dumper-F3.html?run=burst) or [the Playground inspector](http://127.0.0.1:8183/play/inspect.html?inspect=dumper&run=hopper). The viewer includes a source link for catalog parts, an assembly CSV and stowed or deployed solid STEP export. The old F remains available as a historical version. Existing Playground lineups keep the `dumper` identifier.

## Sourcing and fit

The [source register](Library/sources.json) records configurations, URLs and hashes of the FRCDesignLib input files. The viewer and Playground share the same 1,701 assembly occurrences. Of those, 221 have direct source links. A single purchased item can span multiple occurrences, such as a motor and shaft or the cords of a net. Use the assembly list to review geometry, not as a purchase order.

| Item | Installed configuration | Adaptation |
| --- | --- | --- |
| [SDS MK5n](https://www.swervedrivespecialties.com/products/mk5n-swerve-module) | Two A modules at rear left and front right, two B modules at the opposite corners. X60 drive and X44 steering. | Transverse installation saves about 1.2 in along the chassis compared with the [MK5i](https://www.swervedrivespecialties.com/products/mk5i-swerve-module) layout tested. Shortened rails, raised bridges and 0.190 in drive spacers clear the feed supports. |
| Kraken X60 and X44 | 16 X60s including four drive motors, four X44s for steering | Split rotating shafts, trimmed spline lengths and simplified housing interiors. Shaft speeds use nominal gearing. |
| WCP aluminum stock | Five full-pattern 2 × 1 × 1/16 in box rails and beams. Four 1.25 in OD pickup, kicker and hood cores. Twelve 1 in OD × 0.875 in ID conveyor tubes cut to 24.3 in. | Cut and relieved to fit. The sleeves, end plugs, mount profiles and shaft interfaces still require fabrication review. |
| Transmission and primer | Eight 20T or 24T pulleys, eleven belt runs, thirteen 2.25 in 35A compliant wheels and one 1/2 in hex shaft | Smooth belt envelopes fitted to centers and widths. Check tooth counts, tension and wrap before ordering. |
| [PowerTye 50152](https://www.powertye.com/products/powertye-50152-black-15x15-cargo-net) | One 15 × 15 in adjustable cargo net, nominal 2 in mesh, 4.4 mm cord and six hooks | Modeled from published dimensions. The 26.32 × 22.88 in deployed span gathers as the wall retracts. Hook contours, gather and loaded crown are estimates. Verify attachment tails, pretension and retention on hardware. |

Supplier solids are simplified for browser rendering and faceted STEP. The net uses a dimension-based model. Custom geometry remains for the mechanism cheeks, cam guides, mounts, drive interfaces, sleeves, fastener details and other fitted parts. This is a simulation and packaging model. Verify internal supplier interfaces, tolerance stacks, clearances under load and game rules before fabrication.

## Playground assumptions

The [mass budget](Budget.csv) estimates 134.3 lb including bumpers and battery. Its 36-ball study adds 18 lb. The estimated center of gravity is 7.80 in high at start, 7.02 in deployed empty and 8.45 in deployed full. The tipping columns use horizontal distance from the center of gravity to the nearest MK5n wheel center line divided by center-of-gravity height. Wheel centers are at ±10.875 in longitudinally and ±11.375 in laterally. These are static estimates. The driver model also accounts for payload and the changing inertia of the folding arm and sliding wall.

The programmed speed is 4.572 m/s. The nominal shooter setpoint is 1,590 rpm. Each released row draws energy from the flywheel, followed by recovery. The hardware still needs weighing and tuning.

## Checks

- `sweep.cjs` samples the 108° arm travel with its coupled wall, 0–10° hood and up to 6.55 in of net rise. At half-degree arm steps the 265 poses have zero unexpected mesh crossings. Review the 26 named shaft and chain contacts and two urethane stop contacts separately.
- Height is 21.91 in with the hood down and the net flat, 22.33 in with the hood raised and up to 28.46 in at full simulated net rise. Front extension reaches 11.58 in beyond the frame. Check clearance in the actual pose.
- `fuel-check.cjs` tests capture, feed, launch and sensitivity to aim and speed. The folding wall produced 12 nominal HUB entries versus eight with the arm open. Ten perturbed bursts yielded 111 entries in 120 releases. These are simulation results. Playground credits scores through the match engine's HUB sensors.
- The rig checks compare part transforms, four wheel and azimuth axes, motor shafts, the folding intake, hood, net deformation and replay against the CAD. Playground uses reduced collision geometry for real-time play.

## Rebuild

Use Node 22 or newer with the Playground dependencies installed under `src/play`. From the Workbench directory run

```sh
cd src/dumper-f3
node assemble.cjs
node render.cjs
node verify.cjs
node verify.cjs --stowed
node verify.cjs --unique --occt --batch=90
node sweep.cjs .5
node fuel-check.cjs model.json.gz
cd ../..
node src/play/build.cjs
node build.mjs
node src/play/dumper-rig-checks.mjs
node src/play/dumper-f3-checks.mjs
node test-navigation.mjs
node test-export.mjs
```

`assemble.cjs` starts with the archived layout in `baseline.json.gz`, installs the catalog meshes and writes `model.json.gz`. The build packs that model into both `dist/play/Dumper-F3.html` and `dist/play/dumper-f3.bin`. If the count changes, update the F3 entry in `src/organize.js`. The viewer uses `motion.js` and `fuel.js`. Playground integration lives in `src/play/dumper-*.mjs` and `pack-dumper-f3.cjs`.

The checked-in mesh caches allow offline rebuilds. To change the supplier geometry use the Python converters in `Library` with the corresponding STEP exports, OCP and NumPy. Run from that directory. The module converter expects `SDS0.step`, `SDS1.step` and `SDS2.step` for MK5n A, MK5n B and the MK5i comparison respectively. Run `swerve.py`, `swerve_display.py` and `swerve_support.py` in order. Only the selected module pair is packed.
