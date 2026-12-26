# Dumper F3

![Team BEAN Dumper F3 with the pickup deployed](../covers/reference.png)

Select **Dumper F3** in Robots & Projects or the REBUILT garage. From a served copy of `dist`, open [the burst demonstration](http://127.0.0.1:8183/play/Dumper-F3.html?run=burst) or [the Playground inspector](http://127.0.0.1:8183/play/inspect.html?inspect=dumper&run=hopper). The viewer includes a source link for catalog parts, an assembly CSV and stowed or deployed solid STEP export. The old F remains available as a historical version. Existing Playground lineups keep the `dumper` identifier.

## Mechanical revision

The [assembly and service guide](fabrication/README.md) includes the two machined intake covers, their curved nose inserts, the drive ratios and the checks to run before powering the robot.

| Subsystem | Torque path and service |
| --- | --- |
| [Pickup, floor and primer](Library/drivefit.md) | Six direct-drive Kraken X60s replace six gearbox envelopes. The pickup uses WCP-1118 adapters. The floor and primer use WCP-2253 and WCP-2254 SplineXS pulleys. The speed controllers set roller speed. |
| [Folding arm](Library/coupling.md) | A two-stage WCP PlanetaryX drives two parallel 15T belt pairs. The supported jackshaft turns two 12T to 18T chains. Nine screws on each driven web connect the sprocket to the arm. |
| [Shaft retention](Library/retain.md) | Drum drive dogs, stepped shoulders, tapped ends, washers, screws and clamped idlers close the shaft stacks. Hood trim pulleys engage machined D flats. |
| [Belt protection](fabrication/README.md) | The outer plates, curved nose shoes and overhead guides stay installed throughout the 108° stroke. Four outboard screws release each cover. |

The [sourcing audit](supplier-audit.csv) still follows the original 1,480 unlinked components from [the 1,701-body version](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/commit/37bd5bd5811d635620429169a27ef6a8b7a37960). In this revision, 828 have direct replacements, 410 were consolidated or retired and 242 retain custom geometry. One purchase can supply many bodies. Use the configurations to establish purchase quantities.

## Sourcing and fit

The CAD and Playground share **2,119 occurrences**, of which **1,877 have a source**. The 127 catalog entries include stock and fitted parts as well as purchased hardware.

| Geometry | Bodies | What it represents |
| --- | ---: | --- |
| Supplier CAD | 1,254 | Supplier solids with display simplifications such as thread envelopes and separated moving parts |
| Machined hardware | 173 | Modified purchased parts, including faced sprockets, reworked pulleys and trimmed fasteners |
| Cut stock | 121 | Tubing, sheet, tread, foam and shafts cut to size |
| Machined stock | 227 | Purchased blanks with profiles, bores, flats, reliefs or turned features |
| Fitted belt | 15 | FRCDesignLib smooth backing geometry fitted to the drive centers and widths |
| Dimension model | 87 | One [PowerTye 50152](https://www.powertye.com/products/powertye-50152-black-15x15-cargo-net) net modeled from published dimensions |
| BEAN geometry | 242 | Custom surfaces, guides, mounting details and package envelopes with individual review notes |

In the viewer, choose **Sourcing** in the color menu. Search for a part ID, supplier or SKU. Use **Isolate matches** and select a part to see its drawing assumptions, source and available STEP link. **Show all** restores visibility. The assembly CSV includes the same fields.

The registers cover [FRCDesignLib and SDS](Library/sources.json), [intake and conveyor](Library/transfer_sources.json), [chains](Library/chain_sources.json), [structure and hardware](Library/hardware_sources.json), [hood](Library/hood_sources.json), [electrical](Library/electronics_sources.json), [mounts and bumpers](Library/mounts_sources.json), [motors and gearbox](Library/drivefit_sources.json), [fold fasteners](Library/coupling_sources.json), [shaft stacks](Library/retain_sources.json) and [guards and guides](Library/armor_sources.json). [Custom part notes](Library/exceptions.cjs) explain the remaining items. STEP exports simplify internal supplier geometry. The PlanetaryX cartridges retain their supplier envelopes and the visible input and output rotate independently.

## Playground assumptions

The [mass budget](Budget.csv) estimates 135.26 lb with bumpers and battery and 153.26 lb with the simulated 36-ball load. It includes 0.963 lb for the guards, posts, nose pieces and screws. Other subsystem weights remain estimates, including the allowance for the motor and jackshaft assembly. Weigh the finished hardware before relying on these numbers. The estimated center of gravity is 7.85 in high at start, 7.03 in deployed empty and 8.44 in deployed full. The tipping columns divide horizontal distance to the nearest wheel line by center-of-gravity height. Wheel centers are at ±10.875 in longitudinally and ±11.375 in laterally. Playground also accounts for the change in yaw inertia as the guarded arm and wall move.

The programmed speed is 4.572 m/s. The nominal shooter setpoint is 1,590 rpm. Each released row draws energy from the flywheel, followed by recovery. Measure actual speed and tune under load.

## Checks

- `sweep.cjs` samples the 108° arm travel with its coupled wall, 0–10° hood and up to 6.55 in of net rise. At half-degree arm steps the 265 poses have zero unexpected mesh crossings. The only crossings were the two urethane stops at full fold. This test excludes static pairs, pairs moving together, independent shaft spin, containment, elastic deflection and motion between samples.
- Height is 21.95 in with the hood down and the net flat, 22.33 in with the hood raised and up to 28.46 in at full simulated net rise. Front extension reaches 11.58 in beyond the frame. Check clearance in the actual pose.
- `fuel-check.cjs` tests capture, feed, launch and sensitivity to aim and speed. The folding wall produced 12 nominal HUB entries versus eight with the arm open. Ten perturbed bursts yielded 111 entries in 120 releases. These are simulation results. Playground credits scores through the match engine's HUB sensors.
- The rig checks compare part transforms, four wheel and azimuth axes, motor shafts, the folding intake, hood, net deformation and replay against the CAD. Playground uses reduced collision geometry for real-time play.

## Rebuild

Use Node 22 or newer with the Playground dependencies installed under `src/play`. From the Workbench directory run

```sh
cd src/dumper-f3
node assemble.cjs
node render.cjs
node build-check.cjs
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

The checked-in mesh caches allow offline rebuilds. To change the supplier geometry use the Python converters in `Library` with the corresponding STEP exports, OCP, NumPy and manifold3d v4. Run from that directory. The module converter expects `SDS0.step`, `SDS1.step` and `SDS2.step` for MK5n A, MK5n B and the MK5i comparison respectively. Run `swerve.py`, `swerve_display.py` and `swerve_support.py` in order. Only the selected module pair is packed. For the guards run `armor.py` in a scratch folder with WCP-0230, 1315 and 1317 STEP files and the Library directory on PYTHONPATH. Copy the STEP outputs to `fabrication` and the JSON to `Library`. Run `runners.py` alongside WCP-0912, 1313 and 1314 to regenerate the slide meshes.
