# Two Seeds on the move

**Playground → BioTurret R4B → Run two Seeds** deploys the 2910 intake, collects two separate Seeds from the carpet and crosses toward a Silo. Replay starts a new match. **Exit two-Seed run** returns to the lineup. In [CAD Inspector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=pair&angle=0), select **Two Seeds on the move** and change **Chassis heading**. The timeline follows the robot and scrubs a recording of that run.

## Drive it

Choose BioTurret R4B in a beforeCore lineup and take its station. A normal match begins with a preload. Driver controls take over after autonomous.

| Action | Keyboard | Xbox |
|---|---|---|
| Drive and turn | WASD and J/L | Sticks |
| Collect and prefire | Hold F | Hold LT |
| Prefire | Z | B |
| Request feed, including the next Seed | Hold Space | Hold RT |
| Cycle north, south and nearest | X | RB |
| Cancel prefire and fold | E | X |
| Reverse the lower pickup | Q | LB |
| Park empty for the Barn | G | Y |

Collecting starts the wheel ramp and prepositions the empty head. Hold feed while driving to request a shot. The controller meters commanded turn rate while loaded. For a fast or turning pair it can also reduce the second crossing speed to 0.45 m/s to stay in range. Release feed to regain full drive authority. The wheels continue spinning until canceled. The controller projects the moving launcher pivot, checks alignment, speed and port clearance and waits for a shot it can make. A second Seed queues in the index. The receiver turns back to collect it while the launcher continues tracking. The shooter has no intershot homing command. Cable stops, grip, alignment and travel limits remain active. The traffic check can delay a feed. An impact, turn or sudden reversal after commitment can still spoil the shot. A hard mechanism fault can require a restart.

## Results in simulation

The [per-release log](headings.csv) covers every integer chassis heading from −180° to +180° inclusive, including both endpoint samples. Each run starts empty with two 170 g foam Seeds 0.86 m apart. The five other chassis are disabled in this repeatable practice lane. The lane sets starting poses and commands ordinary controls. The field solver, lower transfer, launcher and flight solver calculate the results. Each alliance uses the same approach relative to its own aperture.

| Check | Result |
|---|---|
| Red and blue | 361 pairs per side, 1,444 of 1,444 shots scored |
| CAD Inspector recorder | 722 pairs matched the corresponding match release records, including Seed IDs and outcomes |
| Chassis speed at pickup and release | 0.88 m/s at capture and 0.62 m/s at release |
| Time from feed commitment to release | 237.1–241.3 ms |
| Smallest predicted Silo rim margin | 33.3 mm |
| Between shots | Zero park commands, minimum wheel speed 1240 rpm |
| Minimum separation using 254 mm bounding spheres | 126.7 mm |
| Additional live crossing | Both shots scored at 1.00 m/s in the separate 1.44 m spacing test |
| Lower transport | 144 entries across two masses, six orientations, three offsets and four speeds. All 24 queue cases passed |
| Negative control | Both reversals after commitment missed. The same IDs returned to the field with spin |
| Six-robot games | One R4B scored 10 of 10. In a separate match the two R4Bs scored 15 of 15 and 13 of 13. Both games conserved all 60 Seeds for 9,360 ticks |
| Geometry | 2,431 parts, 209,658 triangles in play and 1,791,958 for inspection |

## Turning and contact

| Straight crossing command | First exit | Second exit | Measured exit speeds of chassis |
|---|---|---|---|
| 0.62 m/s | 1.263 s | 3.638 s | 0.62 and 0.62 m/s |
| 1.00 m/s | 1.321 s | 3.796 s | 1.00 and 1.00 m/s |
| 1.40 m/s | 1.388 s | 3.771 s | 1.40 and 1.09 m/s |
| 1.80 m/s | 1.996 s | 4.421 s | 1.80 and 1.04 m/s |

Times start at the driver’s feed request after the second Seed reaches the intake. Both exits use that same clock. The 0.62 m/s crossing in the previous release took 1.746 and 4.255 s. The 1.00 m/s crossing took 1.796 and 4.455 s.

The [motion test](audit/motion.json) starts from a fresh lane and uses driver commands for 42 crossings. The commanded speeds span 0.62–1.80 m/s and include changing longitudinal, lateral and yaw input. Both Seeds scored in all 42 tests. The log records actual velocities at commitment and release, including the slower second passes. The [defense test](audit/defense.json) uses a second driven chassis with lateral approach commands from 1.00 to 2.75 m/s. All ten pre-feed contact runs recovered and scored both Seeds. Two of those runs include full digital steering input. Contact time is estimated from a nearby chassis and a lateral velocity change. The defender backs off after the impact. Sustained pinning and late impacts are outside that result.

The [two full games](audit/field.log) exercise all six drive systems. The reversal control deliberately disturbs the chassis after feed starts. A miss remains possible when the shot can no longer be corrected.

The heading sweep uses the same 60 Hz recorder as the Inspector and compares the ordered releases and displayed Seed inventory frame by frame. The browser check ran the built Playground lane and inspected −180°, −17°, 0°, 74° and 180° in the built UI. A heading here is the starting direction of the chassis. The turret aims freely relative to that direction.

Foam compliance, friction, aerodynamic loads, motor response and wiring allowances remain modeled estimates. The practice sweep tests straight, steady crossings with aligned starting pieces. Its results do not establish success at arbitrary speeds, during impacts, or at every lateral offset. The loaded Barn and the transfer still require physical testing.

## Reproduce from src/play

Use Node 22.12 or newer with the Playground dependencies installed. Each sweep creates a new output directory. The scripts fail on missing shots, lost pieces or recorder mismatches.

```sh
node r4sweep.cjs sweep-red 5 red
node r4sweep.cjs sweep-blue 5 blue
node r4pickup-checks.mjs
node r4field-checks.mjs
node r4motion-checks.mjs
node r4defense-checks.mjs
node r4model-checks.mjs
```

The detailed geometry and STEP remain in the [engineering viewer](../../../../dist/play/bioturret-r4/index.html). Run `node r4drive.cjs` to derive the mass and yaw samples. Run `python r4lod.py` with the existing mesh dependencies to regenerate the simplified turret mesh.
