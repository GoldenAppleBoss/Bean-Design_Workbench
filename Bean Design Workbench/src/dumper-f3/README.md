# Dumper F3

![Team BEAN Dumper F3 with the pickup deployed](../covers/reference.png)

Select **Dumper F3** in Robots & Projects or the REBUILT garage. From a served copy of `dist`, open [the burst demonstration](http://127.0.0.1:8183/play/Dumper-F3.html?run=burst) or [the Playground inspector](http://127.0.0.1:8183/play/inspect.html?inspect=dumper&run=hopper). The viewer includes a source link for catalog parts, an assembly CSV and stowed or deployed solid STEP export. The old F remains available as a historical version. Existing Playground lineups keep the `dumper` identifier.

## How the revised intake feeds the tower

Use **Kicker cutaway** and **Tower cutaway** in the camera menu. Select **Fuel tests → Ground intake** for the live contact bench. The cutaways leave the mechanism visible and restore the previous section when you change cameras.

1. The 2 in pickup runs opposite two 1.125 in silicone kickers. A 34T gear mesh on each side reverses the input. The right side drives the ground roller through a live shoe pivot and the left drives the lift roller. A captured aluminum bridge separates the ball from the bumper. The [two links](Library/kicker-review.md) rotate the lower shoe another 76° during the 108° fold. This keeps the lower shaft in the starting envelope without changing belt length.
2. The fixed polycarbonate rear sides and clear .030 in sliding leaves overlap by .58 in when deployed and 12.18 in when stowed. Each leaf attaches along the top and leading edge of its moving return. The [assembly guide](fabrication/README.md) gives the rivet and bond locations. The net is laced across fixed and sliding crossmembers. Twenty-eight captive shoes retain the edge cords. The 144 spans and 49 free interior knots deform locally. The two side hems are idealized as taut between corner anchors.
3. Two powered floor banks hand off across the passive throat and riser. The [relocated primer](Library/towerfeed-review.md) replaces the next idler. Its 13 stock [AndyMark 35A wheels](https://andymark.com/products/compliant-wheels) lift fuel into the tower at X −5.470, Z 8.833 in. Both bearing seats moved with the shaft. Paired 65T belts drive the 20T pulleys and a formed rear guard closes the opening. Nominal squeeze against the first opposing roller is .258 in.

[254 Overload](https://www.team254.com/frc/2026/) informed the wide floor and drum layout. [2910's published feed details](https://www.chiefdelphi.com/t/2910-robot-reveal-2026-blitz/516325?page=5) informed the transition into the tower. The BEAN version retains independent speed control and a compliant entry row. Its pressure, geometry and motor settings are design assumptions. Metal parts use bare stock finishes. The standard 35A compound is green. The viewer's other color modes are inspection aids.

## Mechanical revision

The [assembly and service guide](fabrication/README.md) includes the two machined intake covers, their curved nose inserts, the drive ratios and the checks to run before powering the robot.

| Subsystem | Torque path and service |
| --- | --- |
| [Pickup, floor and primer](Library/drivefit.md) | Six direct-drive Kraken X60s replace six gearbox envelopes. The pickup uses WCP-1118 adapters. The floor and primer use WCP-2253 and WCP-2254 SplineXS pulleys. The speed controllers set roller speed. |
| [Folding arm](Library/coupling.md) | A two-stage WCP PlanetaryX drives two parallel 15T belt pairs. The supported jackshaft turns two 12T to 18T chains. Nine screws on each driven web connect the sprocket to the arm. |
| [Shaft retention](Library/retain.md) | Drum drive dogs, stepped shoulders, tapped ends, washers, screws and clamped idlers close the shaft stacks. Hood trim pulleys engage machined D flats. |
| [Belt protection](fabrication/README.md) | The outer plates, curved nose shoes and overhead guides stay installed throughout the 108° stroke. Four outboard screws release each cover. |

The [sourcing audit](supplier-audit.csv) still follows the original 1,480 unlinked components from [the 1,701-body version](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/commit/37bd5bd5811d635620429169a27ef6a8b7a37960). In this revision, 823 have direct replacements, 417 were consolidated or retired and 240 retain custom geometry. One purchase can supply many bodies. Use the configurations to establish purchase quantities.

## Sourcing and fit

The CAD and Playground share **2,336 occurrences**, of which **2,045 have a source**. The 136 catalog entries include stock and fitted parts as well as purchased hardware.

| Geometry | Bodies | What it represents |
| --- | ---: | --- |
| Supplier CAD | 1,309 | Supplier solids with display simplifications such as thread envelopes and separated moving parts |
| Machined hardware | 226 | Modified purchased parts, including faced sprockets, reworked pulleys and trimmed fasteners |
| Cut stock | 120 | Tubing, sheet, tread, foam and shafts cut to size |
| Machined stock | 228 | Purchased blanks with profiles, bores, flats, reliefs or turned features |
| Fitted belt | 18 | FRCDesignLib smooth backing geometry fitted to the drive centers and widths |
| Dimension model | 144 | One [PowerTye 50152](https://www.powertye.com/products/powertye-50152-black-15x15-cargo-net) net modeled from published dimensions |
| BEAN geometry | 291 | Custom surfaces, guides, mounting details and package envelopes with individual review notes |

In the viewer, choose **Sourcing** in the color menu. Search for a part ID, supplier or SKU. Use **Isolate matches** and select a part to see its drawing assumptions, source and available STEP link. **Show all** restores visibility. The assembly CSV includes the same fields.

The registers cover [FRCDesignLib and SDS](Library/sources.json), [intake and conveyor](Library/transfer_sources.json), [chains](Library/chain_sources.json), [structure and hardware](Library/hardware_sources.json), [hood](Library/hood_sources.json), [electrical](Library/electronics_sources.json), [mounts and bumpers](Library/mounts_sources.json), [motors and gearbox](Library/drivefit_sources.json), [fold fasteners](Library/coupling_sources.json), [shaft stacks](Library/retain_sources.json) [guards and guides](Library/armor_sources.json), [side walls](Library/sidewall_sources.json) and [kicker hardware](Library/kicker_sources.json). [Custom part notes](Library/exceptions.cjs) explain the remaining items. STEP exports simplify internal supplier geometry. The PlanetaryX cartridges retain their supplier envelopes and the visible input and output rotate independently.

## Playground assumptions

The [mass budget](Budget.csv) estimates 141.46 lb with battery and bumpers, 111.86 lb without them and 159.46 lb in the conservative 0.5 lb per ball layout. The [calculator](budget.cjs) uses mesh volumes for the revised moving assemblies, hopper, primer and floor, [WCP X60 weights](https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/physical-specifications) and allowances for unchanged subsystems. Estimated center heights are 7.77 in stowed, 6.90 in deployed and 8.28 in loaded. Playground uses the computed changes in yaw inertia and center height across 21 collector angles. Weigh the assembled machine before relying on these figures.

A BEAN mechanism calculator comparison used one X60, 60 A stator limit, a 15 lb equivalent moving load, 8.42 in CG radius and 1,600 lb·in² inertia through 108°. The modeled move times without fuel for 24, 30 and 36 to 1 were .541, .445 and .394 s respectively. The installed 30 to 1 ratio has a modeled 25.8 A horizontal hold. The contact bench limits the return to 122°/s and reopening to 168°/s. The calculator does not include jammed fuel, sync errors or the full transient load on the four-bar. Validate bearing support, timing, current, kicker belt availability, tension and the loaded sheet clearances. The .00375 in nominal outer margin on the traveling sheets leaves very little tolerance for bow or assembly error.

The programmed speed is 4.572 m/s. The nominal shooter setpoint is 1,590 rpm. Each released row draws energy from the flywheel, followed by recovery. Measure actual speed and tune under load.

## Checks

- `sweep.cjs` samples the 108° arm travel with its coupled wall, 0–10° hood and up to 6.55 in of net rise. At half-degree arm steps the 265 poses have zero unexpected mesh crossings. The only crossings were the two urethane stops at full fold. This test excludes static pairs, pairs moving together, independent shaft spin, containment, elastic deflection and motion between samples.
- Height is 21.99 in with the hood down and the net flat, 22.33 in with the hood raised and 28.49 in in the 6.55 in static packing fixture. The elastic solver can exceed that height. In the dense 96-ball run a knot rose 9.89 in above its 21.85 in datum. Check loaded clearance in the actual pose. Front extension reaches 11.61 in beyond the frame.
- The independent arm and slide screen in `sweep.cjs --ram` checked 451 poses, including a full wall stroke with the pickup down. The moving parts cleared the 32 rail and capture components. The [assembly notes](fabrication/README.md) list the attachment assumptions.
- The [36-ball check](load-check.cjs) measures sphere-to-triangle clearances in the deployed CAD. Minimum clearances are .087 in at the pickup motor and .297 in at the net. The largest nominal side opening along the full-height panels is .824 in versus a 5.91 in ball. A passing static check cannot establish retention in a collision.
- `contact-check.cjs` samples a transformed face on each of the 2,336 parts in five configurations. It also checks the primer bore and free space beside a curved pickup. The 11,680 probes are coverage tests, not certification of the manufactured assembly.

## Fuel physics

Open **Fuel tests → Ground pickup → Inspect pickup compression**. The viewer finds the deepest contact in the first 375 ms at the chosen settings. Step through the cutaway and check the loaded roller speed, compression, contact force and ball path. Choose 1–96 on **Ground pickup** and 1–4 lanes. The default 74 in/s is the approach speed relative to a stationary robot. The release line meters rows only when the start area is clear. The 96-ball setting is a stream of incoming fuel. The full hopper holds 36 in this study.

**Hopper first** presses the front wall with the arm down, releases the wall to clear the arm, then folds. Uncheck it to fold first, with the wall following the clearance profile. Both modes wait until the queue has emptied and the remaining load has fallen or stopped feeding. The slider model assumes independent control, 1.6 kg effective mass, a 48 N force limit and a 27 in/s speed cap. This is a control study. The independent actuation, slack take-up and real torque margin need bench verification. The new wall returns clear the drive guards by .23 in with the arm down.

With **Pulse intake on stall**, the controller checks for a .36 s pause in departures. It commands a short return toward 3° from the 47° working position and retries the pressure stroke after a pair of pulses. It allows at most four pulses per compression cycle. It never adds a force directly to the fuel. The stranded count marks fuel lingering over the arm or above the high return within 1.5 in for more than .55 s. This can include a temporary queue. The released count measures departures from the shooter, independent of HUB scoring.

Each net strike uses the closest point on the moving cord mesh. The solver distributes its reaction to adjacent knots and computes local sag, stretch, damping and gravity in the next 1/960 s step. The grid has 32 constrained boundary points and 49 vertical degrees of freedom. The model assumes 6.9 g per free knot including its share of the strands, 3.8 N interior pretension and .9 N return tension. The edge returns have a modeled 6.4 in payout before additional stretch. These estimates need measured force versus extension, actual lacing geometry, side deflection and loaded-height data. The fitted grid does not model knot slip, strand twist or full textile mechanics.

The discrete element solver advances at 960 Hz. Every CAD occurrence has its own transform, including the shoe linkage, sliding sheets, hood and net. The collision trees in `contact.js` use bounds for early rejection, then query the closest triangle on each candidate. The solver combines adjacent or buried patches and computes damped normal force, Coulomb traction, rolling resistance and angular impulse. Ball-to-ball contacts share the compression. The pickup and two reversed kickers share a drive. Roller loads react against estimated shaft inertias, passive rollers freewheel, and contact work slows the drum. No trajectory or release angle is imposed on the ball. A mesh cap shows the compressed foam at a section cut.

| Input | Source or assumption |
| --- | --- |
| Diameter and mass | [AndyMark FUEL](https://andymark.com/products/official-rebuilt-fuel) lists 5.91 in. The [FIRST testing report, page 7](https://www.firstinspires.org/hubfs/blog/frc/2026-scoring-element-whitepaper-am.pdf) reports an average of 216.4 g. |
| Foam force | [Team 1540](https://www.chiefdelphi.com/t/team-1540-flaming-chickens-2026-build-thread/508155/44) measured 8.8–15.7 lbf for half an inch of diametral compression. The default uses the midpoint, 12.25 lbf. Two opposed contacts each indent a quarter inch at that load. |
| Extrapolation | The 1.2 power law, 0.32 damping ratio, roller grip, effective tread compliance, rolling drag, net tension and inertia and shaft inertias are estimates. Local contact deformation does not model permanent set, temperature, strain-rate dependence or three-dimensional foam stress. |
| Drive | The assumed torque limit per feed motor is 1.125 N m, approximately the [Kraken X60 FOC torque constant](https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/motor-performance) at 60 A with losses. No battery, thermal or breaker simulation is implied. |

### Reproducible trials

- The nominal centered pickup reached the hopper at 0.311 s, engaged the primer at 0.633 s and released at 0.725 s. Peak local indentation was 0.96 in. The pickup and lower kicker leave about 4.12 in between them. This squeeze is well outside the measured calibration point. Verify with real fuel before relying on force estimates.
- At 118 in, the baseline 1,590 rpm burst released 12 balls with compression enabled and eight with it disabled. The burst preset commands 107% speed. Ten perturbed trials at that setting produced 120 releases and 85 entries. The results are sensitive to initial spacing, hardness and speed.
- The stationary bench at 107% speed compared the same loads, foam law and spawn positions. The two balls left in each unassisted intake-first run rested over the arm. Hopper-first also cleared all 360 in ten perturbed 36-ball loads with pulse assist disabled. Repeated with assist enabled, two of ten triggered pulses and all ten cleared. Check actual output on hardware.

| Compression sequence | 36 preloaded at 8 s | 96 in four lanes at 11 s |
| --- | --- | --- |
| Intake first, no assist | 34 released | 94 released |
| Hopper first, no assist | 36 released by 2.34 s | 96 released by 5.78 s |
| Intake first with assist | 36 released by 3.28 s, two pulses | 96 released by 7.43 s, one pulse |

- In Playground the separate 28-ball test drives into a four-wide stream at 1.25 m/s, then holds the chassis 118 in from the target. Both orders transferred and released all 28 without spilling any. With the arm moving first, a ball could rest between two idlers at the shooter throat after the intake had cleared. When the entry beam is clear and the throat beam is occupied after a .45 s pause in a live shot train, pulse assist briefly reverses the primer and banks. The maximum is four .188 s reversal windows spaced .68 s apart per stall. This uses existing shaft torque limits. No force or set position is applied to the jammed ball.
- Interactive Playground uses Rapier at 120 Hz outside the robot and passes measured position, velocity and spin across the collector boundary. The live F3 uses a convex bumper perimeter, external CAD surface groups, moving cords and a swept nose hull. The DEM handles internal contacts against all 2,960,182 placed triangles. The reversible inspector uses captured solver runs. The standalone HUB is simplified. Bulk season simulations and other robot designs retain their reduced models. Parts follow their mechanism constraints, with no general part-to-part flex or structural stress solver.

## Rebuild

Use Node 22 or newer with the Playground dependencies installed under `src/play`. From the Workbench directory run

```sh
cd src/dumper-f3
node assemble.cjs
node budget.cjs
node load-check.cjs
node Library/kicker-check.cjs 1
node ../render-covers.cjs reference
node build-check.cjs
node verify.cjs
node verify.cjs --stowed
node verify.cjs --unique --occt --batch=36
node sweep.cjs .5
node contact-check.cjs
node fuel-check.cjs model.json.gz
node compression-check.cjs
node compression-check.cjs --scatter
node sweep.cjs --ram
cd ../..
node src/play/build.cjs
node build.mjs
node src/play/dumper-live-checks.mjs --dense
node src/play/dumper-rig-checks.mjs
node src/play/dumper-f3-checks.mjs
node src/play/hopper-checks.mjs
node test-navigation.mjs
node test-export.mjs
```

`assemble.cjs` starts with the archived layout in `baseline.json.gz`, installs the catalog meshes and writes `model.json.gz` and `supplier-audit.csv`. The build packs that model into both `dist/play/Dumper-F3.html` and `dist/play/dumper-f3.bin`. If the count changes, update the F3 entry in `src/organize.js`. The viewer uses `motion.js`, `contact.js` and `fuel.js`. Playground integration lives in `src/play/dumper-*.mjs` and `pack-dumper-f3.cjs`.

The checked-in mesh caches allow offline rebuilds. To change the supplier geometry use the Python converters in `Library` with the corresponding STEP exports, OCP, NumPy and manifold3d v4. Run from that directory. The module converter expects `SDS0.step`, `SDS1.step` and `SDS2.step` for MK5n A, MK5n B and the MK5i comparison respectively. Run `swerve.py`, `swerve_display.py` and `swerve_support.py` in order. Only the selected module pair is packed. For the guards run `armor.py` in a scratch folder with WCP-0230, 1315 and 1317 STEP files and the Library directory on PYTHONPATH. Copy the STEP outputs to `fabrication` and the JSON to `Library`. Run `runners.py` alongside WCP-0912, 1313 and 1314 to regenerate the slide meshes.
