# Dumper F3

![Team BEAN Dumper F3 with the pickup deployed](../covers/reference.png)

Select **Dumper F3** in Robots & Projects or the REBUILT garage. From a served copy of `dist`, open [the burst demonstration](http://127.0.0.1:8183/play/Dumper-F3.html?run=burst) or [the Playground inspector](http://127.0.0.1:8183/play/inspect.html?inspect=dumper&run=hopper). The viewer includes a source link for catalog parts, an assembly CSV and stowed or deployed solid STEP export. The old F remains available as a historical version. Existing Playground lineups keep the `dumper` identifier.

## What changed

The [occurrence audit](supplier-audit.csv) follows all **1,480 previously unlinked components** in [the earlier 1,701-part assembly](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/commit/37bd5bd5811d635620429169a27ef6a8b7a37960). It records 822 direct replacements, 363 details consolidated or retired and 295 retained parts. For example, the new electrical assemblies supersede the individually drawn sockets, labels and terminals. Retired details point to the assembly or support that took their place.

The shared CAD and Playground model now contains **1,902 occurrences** and 427 mesh definitions. Of those occurrences, **1,607 have sources** across 85 catalog records. A purchase can yield many bodies. For example, each pulley can include two flanges and the two chain loops have 352 bodies between them. The assembly CSV counts bodies. Use the supplier configurations to determine purchase quantities.

| Geometry in the viewer | Bodies | What it represents |
| --- | ---: | --- |
| Supplier CAD | 1,093 | Supplier hardware and assemblies with display simplifications such as thread envelopes and separated moving parts |
| Machined hardware | 140 | Purchased parts with local changes such as faced hubs, trimmed shafts or bored pulleys |
| Cut stock | 125 | Supplier tube, tread, foam, sheet and shaft stock cut to size |
| Machined stock | 149 | Supplier blanks with custom profiles, holes, flats, reliefs or turned features |
| Fitted belt | 13 | FRCDesignLib backing geometry fitted to the mechanism centers and widths |
| Dimension model | 87 | One PowerTye net modeled from published measurements |
| BEAN geometry | 295 | Custom parts and unresolved interfaces with individual review notes |

In the standalone viewer, choose **Sourcing** in the color menu. Select a sourcing category under **Assembly**, or search for a supplier, SKU or part ID. Choose **Isolate matches** to inspect the results. Selecting a part reveals its source, configuration and available STEP link or the reason for retaining the local geometry. **Show all** restores visibility. The CSV includes the same sourcing fields.

## Sourcing and fit

Each register links to the source and records the configuration. The STEP hashes identify the input geometry used by the converters.

| Register | Installed parts and adaptations |
| --- | --- |
| [Base library](Library/sources.json) | Four transverse [SDS MK5n](https://www.swervedrivespecialties.com/products/mk5n-swerve-module) modules in mirrored A/B pairs. The robot uses 16 Kraken X60s and four X44s, five 2 × 1 in patterned beams, 13 compliant primer wheels and ten 20T or 24T pulleys. |
| [Intake and conveyor](Library/transfer_sources.json) | WCP-1238 and 1239 hubs, flanged bearings, rounded hex shafts, silicone treads and twenty WCP-1420 pulleys. The eight floor tubes are 23.32 in long and the four rear tubes are 24.12 in. Two 1:1 drives connect the floor motors to the roller banks. |
| [Fold drive](Library/chain_sources.json) | Two 44-pitch WCP-0764 chains on faced 12T and 18T sprockets. The CAD and Playground advance plates, pins and bushes around the same pitch path. |
| [Fasteners, structure and gears](Library/hardware_sources.json) | Screws, washers, nuts, rivets, sleeves, spacer stacks, guards and machined plates. The 80T and 48T 20 DP gears keep the original 5:3 ratio. |
| [Hood](Library/hood_sources.json) | Two 25.39 in live rollers with flanged hubs, bearings and through shafts. The WCP-1802 trim pulleys have D bores matched to milled flats on the WCP-0910 and 0913 shafts. |
| [Electrical](Library/electronics_sources.json) | MK battery, VH-109 radio, REV PDH and fuse bodies, Eaton breaker, roboRIO 2.0 and Pigeon 2. The modeled fuses establish package size only. |
| [Mounts and bumpers](Library/mounts_sources.json) | Eight cone mount sets, four lengths of WCP-2497 foam, slotted stages and braces. The side brackets are trimmed to clear the swerve modules. |
| [PowerTye 50152](https://www.powertye.com/products/powertye-50152-black-15x15-cargo-net) | One 15 × 15 in adjustable net with nominal 2 in mesh, 4.4 mm cord and six hooks. The modeled 26.32 × 22.88 in span gathers on retraction. Hook shape, gather and loaded crown are estimates. |

### Fabrication review

This model is for packaging and simulation. The remaining [review notes](Library/exceptions.cjs) cover routed cables and battery restraints, bumper backing and covers, tuned contact surfaces, sensor envelopes, gearbox and motor interfaces, followers and fitted supports. The 13 belt runs and the dimensioned net are separate from the supplier hardware totals.

Before fabrication, resolve the torque connection between the 18T fold sprocket and the pickup cheek, pivot fits, trim shaft retention, reduction packages, belt wrap and tension, and tread and net retention. Confirm mounting details, electrical protection and clearances under load. The faceted exports simplify internal supplier features. Thread contacts and the nominal fit between fuse blades and spring terminals require separate inspection.

## Playground assumptions

The [mass budget](Budget.csv) estimates 134.3 lb including bumpers and battery. Its 36-ball study adds 18 lb. The estimated center of gravity is 7.80 in high at start, 7.02 in deployed empty and 8.45 in deployed full. The tipping columns use horizontal distance from the center of gravity to the nearest MK5n wheel center line divided by center-of-gravity height. Wheel centers are at ±10.875 in longitudinally and ±11.375 in laterally. These are static estimates. The driver model also accounts for payload and the changing inertia of the folding arm and sliding wall.

The programmed speed is 4.572 m/s. The nominal shooter setpoint is 1,590 rpm. Each released row draws energy from the flywheel, followed by recovery. The hardware still needs weighing and tuning.

## Checks

- `sweep.cjs` samples the 108° arm travel with its coupled wall, 0–10° hood and up to 6.55 in of net rise. At half-degree arm steps the 265 poses have zero unexpected mesh crossings. The only crossings were the two urethane stops at full fold. This test excludes static pairs, pairs moving together, independent shaft spin, containment, elastic deflection and motion between samples.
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
node verify.cjs --unique --occt --batch=36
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

`assemble.cjs` starts with the archived layout in `baseline.json.gz`, installs the catalog meshes and writes `model.json.gz` and `supplier-audit.csv`. The build packs that model into both `dist/play/Dumper-F3.html` and `dist/play/dumper-f3.bin`. If the count changes, update the F3 entry in `src/organize.js`. The viewer uses `motion.js` and `fuel.js`. Playground integration lives in `src/play/dumper-*.mjs` and `pack-dumper-f3.cjs`.

The checked-in mesh caches allow offline rebuilds. To change the supplier geometry use the Python converters in `Library` with the corresponding STEP exports, OCP, NumPy and manifold3d v4. Run from that directory. The module converter expects `SDS0.step`, `SDS1.step` and `SDS2.step` for MK5n A, MK5n B and the MK5i comparison respectively. Run `swerve.py`, `swerve_display.py` and `swerve_support.py` in order. Only the selected module pair is packed.
