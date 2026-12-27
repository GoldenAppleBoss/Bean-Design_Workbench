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
- Height is 21.99 in with the hood down and the net flat, 22.33 in with the hood raised and 28.49 in in the 6.55 in static packing fixture. The elastic solver can exceed that height. Check loaded clearance in the actual pose. Front extension reaches 11.61 in beyond the frame.
- The independent arm and slide screen in `sweep.cjs --ram` checked 451 poses, including a full wall stroke with the pickup down. The moving parts cleared the 32 rail and capture components. The [assembly notes](fabrication/README.md) list the attachment assumptions.
- The static [36-ball fixture check](load-check.cjs) measures sphere-to-triangle clearances in the deployed CAD. Before settling, fixture clearances are .087 in at the pickup motor and .297 in at the net. The discharge bench now uses a separate, gravity-settled load. The largest nominal side opening along the full-height panels is .824 in versus a 5.91 in ball. A passing static check cannot establish retention in a collision.
- `contact-check.cjs` samples a transformed face on each of the 2,336 parts in five configurations. It also checks the primer bore and free space beside a curved pickup. The 11,680 probes are coverage tests, not certification of the manufactured assembly.

## Fuel physics

Open **Fuel tests → Fill and settle** to watch the intake load 36–60 pieces in four lanes with the shooter and feed banks off. Choose **Discharge this load** after the last row enters to keep the exact current ball positions, velocities, spin, foam patches and net state, even if you paused on an earlier frame. Select **Preloaded discharge** directly to start from a saved reference fill. With the same inputs different runtimes can produce small differences in the pile as the balls settle. The 96-ball ground pickup is a continuous stream with scoring enabled. Its arrival count is independent of hopper capacity.

The bottom transport stores 45 seconds of physics history at 60 frames/s. Each frame spans 16 solver steps. Drag to pause and inspect a recorded frame. Use **−1f** or **+1f** to step or hold either button to repeat. **Start** and **End** move to the first and last recorded frames. **Resume** plays forward and continues integrating at the end. **Replay** starts from the earliest stored frame. Dragging a piece or adding a row while reviewing a run starts a new sequence at that point.

### Capacity

[Ground fill trials](capacity.cjs) metered four lanes of 5.91 in fuel at 74 in/s relative to a stationary chassis. The bench turned off the pickup after at least 3 seconds, then held for 2–4 seconds with gravity and contact active. The quiet check requires 15 consecutive 60 Hz samples below 1.5 in/s RMS speed. Each [saved load](loaded-states.json) retains positions, velocities, spin, contact patches, net deflection and mechanism state. The discharge timeline starts at zero with those loads already applied. The foam setting affects the subsequent discharge. The initial loads use 12.25 lbf at half an inch of compression. Live match indexing is separately tested with the roller banks enabled and sensor gated.

| Presented | Hopper | Throat | Intake nip | Outside | Net contacts at 0 s | Longest settled cord, in |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 36 | 34 | 1 | 1 | 0 | 3 | 26.60 |
| 48 | 43 | 3 | 2 | 0 | 19 | 28.68 |
| 50 | 44 | 4 | 2 | 0 | 15 | 28.72 |
| 52 | 43 | 5 | 4 | 0 | 24 | 28.77 |
| 56 | 45 | 3 | 4 | 4 | 20 | 29.53 |
| 60 | 45 | 3 | 4 | 8 | 18 | 29.41 |

Classification uses the sphere center. X below 1.52 in is the rear throat. In front of X 13 in and below Z 10.25 in is the pickup nip. A ball on the carpet or beyond the enclosure is outside. Remaining balls inside are in the hopper. **Retained** in the viewer sums hopper and throat. In the 50-ball test the last two balls entered from the nip during discharge. A release count of 50 therefore does not establish a 50-ball hopper.

The [PowerTye 50152](https://www.powertye.com/products/powertye-50152-black-15x15-cargo-net) lists a stretched size of 30 × 30 in. The simulator uses 30 in as a conservative comparison for the longest individual cord path, an engineering assumption. It is not a supplier working-load rating. The nominal 60-piece run reached 31.35 in during filling before relaxing to 29.41 in. An independent [gravity packing control](gravity-study.txt) starts with fuel stacked under a temporarily raised net. The highest hopper-only count with a final path within 30 in was 49. The four trials holding 50 or more in the hopper alone exceeded 30 in. The best arrangement also requires an external loading fixture. Do not infer a guaranteed capacity or set a match limit from either experiment. Playground and Simulation use a 52-piece total including the intake and throat. The comparison replay retains its 36-piece reference load.

### High-load discharge

Run `node discharge-check.cjs` to count unique hood exits from the 52-piece settled fixture at 960 Hz. A passing run needs the last exit strictly before tick 2880. The timer includes feed acceleration, with the flywheel already at setpoint. These times measure discharge only. The fixture includes pieces still in the pickup.

The previous settings released 44 pieces by three seconds. The rear of the pile reached the tower in bursts and the last piece stayed near the pickup until the second wall sweep. Faster banks alone sometimes carried the last pieces above the moving beam and trapped them against the net.

For discharges beginning with at least 40 pieces and no pending ground queue, the high-load controller commands 4,500 and 4,700 rpm at the floor banks and 1,500 rpm at the primer. The wall reverses at 17.5 in or 1.2 s, whichever comes first. The intake rises at up to 75°/s through 38°, then up to 122°/s. At 84° it commands a return toward 10° to release trapped fuel. The torque ceiling remains 18 N·m, with backoff at 16.5 N·m or prolonged tracking error above 14 N·m resistance. Smaller loads retain the original profile described below. Confirm roller balance, bearings, motor current and allowable speeds before hardware use.

Intake-first starts its pressure stroke after a 160 ms intake lead and measured clearance. The nominal hopper-first trial took 2.747 s at 107% flywheel speed. Four of six sensitivity runs passed. At 106% one piece remained at three seconds. At the nominal speed with a 12.2 lbf foam calibration eight remained. The regression intentionally returns a failing status until every case passes. The separate lightweight match model uses the faster bank and primer commands but has reduced contact and actuator dynamics. Its times are not interchangeable with CAD trials.

### Motion and contact

The **PID intake pulses** controller starts with the discharge command. The commanded stroke grows toward 47° at 28°/s, with a reduced frequency at larger angles. Position feedback uses proportional, integral and measured-rate terms with integral limiting. The drive clamps commanded torque to ±18 N·m after assumed gravity compensation. A 24 ms filter estimates opposition from the fuel contact torques. The controller backs off above 12 N·m or when resistance, angle error and low speed together indicate a blockage. The integral resets and the next attempts recover amplitude progressively. The right panel displays the target, measured resistance and number of backoffs.

**Hopper first** starts the force-limited wall stroke on the first discharge tick, including spin-up. Loading and settling keep the wall open. With rows still queued on the carpet the initial inward command lasts 160 ms so the next row can enter. Full loads receive up to 1.05 s. This mode gives the pressure wall priority over the large arm stroke. A 1.5° pulse can continue under the wall, with a checked clearance of at least 4.4 mm vertically. The wall returns before the full lift. When unchecked, the collector leads and the wall follows the clearance profile. The slider assumes independent control, 1.6 kg effective mass, an assumed 80 N inward peak during compression, a 48 N holding and return limit and a 27 in/s speed cap. The independent actuator and torque margin require bench verification.

Each of the 144 flexible cords has an analytic, capped, 4.4 mm diameter cylindrical contact surface. Contacts distribute force to adjacent knots using the material coordinate of the strike. Each cord's length, length rate and local slopes determine tension and vertical force. Thirty-two constrained boundary points guide 49 moving knots. Each moving knot carries 6.9 g. The estimated tension law uses a 15 in reference length, .24 N/in initial slope, a quadratic rise beyond 27 in and numerical saturation at 48 N. This last value limits the simulated force only. Real friction, cord stretch and knot stiffness need measurements. The model constrains in-plane motion and omits knot slip, twisting, hard failure and anchor pullout.

The discrete element solver advances at 960 Hz. Every CAD occurrence has its own transform, including the shoe linkage, sliding sheets, hood and net. The collision trees in `contact.js` use bounds for early rejection, then query the exact cylinder for each cord or the closest available CAD triangle for other parts. The solver combines adjacent or buried patches and computes damped normal force, Coulomb traction, rolling resistance and angular impulse. Ball-to-ball contacts share the compression. The pickup and two reversed kickers share a drive. Roller loads react against estimated shaft inertias, passive rollers freewheel, and contact work slows the drum. No trajectory or release angle is imposed on the ball. A mesh cap shows the compressed foam at a section cut.

| Input | Source or assumption |
| --- | --- |
| Diameter and mass | [AndyMark FUEL](https://andymark.com/products/official-rebuilt-fuel) lists 5.91 in. The [FIRST testing report, page 7](https://www.firstinspires.org/hubfs/blog/frc/2026-scoring-element-whitepaper-am.pdf) reports an average of 216.4 g. |
| Foam force | [Team 1540](https://www.chiefdelphi.com/t/team-1540-flaming-chickens-2026-build-thread/508155/44) measured 8.8–15.7 lbf for half an inch of diametral compression. The default uses the midpoint, 12.25 lbf. Two opposed contacts each indent a quarter inch at that load. |
| Extrapolation | The 1.2 power law, 0.32 damping ratio, roller grip, effective tread compliance, rolling drag, net tension and inertia and shaft inertias are estimates. Local contact deformation does not model permanent set, temperature, strain-rate dependence or three-dimensional foam stress. |
| Drive | The assumed torque limit per feed motor is 1.125 N m, approximately the [Kraken X60 FOC torque constant](https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/motor-performance) at 60 A with losses. No battery, thermal or breaker simulation is implied. |

### Reproducible trials

- In **Ground pickup → Inspect pickup compression**, step through the cutaway and check the loaded roller speed and indentation. The pickup and lower kicker leave about 4.12 in between them. The squeeze exceeds the measured half-inch calibration point. Verify the forces with real fuel.
- The contact regression places test spheres 0.020 mm on either side of selected CAD surfaces and checks the sign of the gap. The largest sampled difference between the analytic net and its rendered facets was 0.072 mm. Mesh resolution, assembly tolerances and material properties still limit physical accuracy.
- A simulated 18 N·m opposing load caused the arm to back off. When resistance dropped it resumed increasing stroke. In the stationary bench the hopper-first sequence with pulses released 36 of 36 in 4.97 s and 52 of 52 in 5.86 s. With pulsing off, the 36-ball sequence took 2.87 s. Intake-first released all 36 with pulses and left three without them.
- With four lanes supplying 96 balls, both orders released all 96 with pulses. Last release was at 6.36 s for hopper-first and 6.71 s for intake-first. Ten 12-ball bursts at 107% shooter speed released 120 and delivered 117 into the simplified HUB. A release is counted separately from a score.
- Both Playground orders cleared the 28-piece ground test and 36-piece preload. The standalone browser check on 50 pieces recorded 50 releases and 41 HUB entries. Match physics and the standalone target use different field models.
- Interactive Playground uses Rapier at 120 Hz outside the robot and passes measured position, velocity and spin across the collector boundary. The live F3 uses a convex bumper perimeter, external CAD surface groups, moving cords and a swept nose hull. The DEM uses the same 2,336 CAD occurrences as the viewer. The reversible inspector uses captured solver runs. The standalone HUB is simplified. Physical season matches and series workers load the same F3 CAD and controller. Quick season estimates retain the reduced model. Parts follow their mechanism constraints, with no general part-to-part flex or structural stress solver.

## Rebuild

Regenerate all 25 settled loads with `node capacity.cjs` after a change to the contact geometry, foam model or fill policy. Use `node capacity.cjs --indexed 36 48 50 52 56 60` to compare sensor-gated feeding. The gravity packing control runs separately.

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
node capacity.cjs
node precision-check.cjs
node packing-check.cjs
node timeline-check.cjs
node pulse-check.cjs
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

`assemble.cjs` starts with the archived layout in `baseline.json.gz`, installs the catalog meshes and writes `model.json.gz` and `supplier-audit.csv`. The build packs that model into both `dist/play/Dumper-F3.html` and `dist/play/dumper-f3.bin`. If the count changes, update the F3 entry in `src/organize.js`. The viewer uses `motion.js`, `contact.js`, `fuel.js` and `timeline.js`. Playground integration lives in `src/play/dumper-*.mjs` and `pack-dumper-f3.cjs`.

The checked-in mesh caches allow offline rebuilds. To change the supplier geometry use the Python converters in `Library` with the corresponding STEP exports, OCP, NumPy and manifold3d v4. Run from that directory. The module converter expects `SDS0.step`, `SDS1.step` and `SDS2.step` for MK5n A, MK5n B and the MK5i comparison respectively. Run `swerve.py`, `swerve_display.py` and `swerve_support.py` in order. Only the selected module pair is packed. For the guards run `armor.py` in a scratch folder with WCP-0230, 1315 and 1317 STEP files and the Library directory on PYTHONPATH. Copy the STEP outputs to `fabrication` and the JSON to `Library`. Run `runners.py` alongside WCP-0912, 1313 and 1314 to regenerate the slide meshes.
