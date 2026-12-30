# Two Seeds on the move

**Playground → BioTurret R4B → Run two Seeds** deploys the 2910 intake, collects two separate Seeds from the carpet and crosses toward a Silo. Replay starts a new match. **Exit two-Seed run** returns to the lineup. In [CAD Inspector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=pair&angle=0), select **Two Seeds on the move** and change **Chassis heading**. The timeline follows the robot and scrubs a recording of that run.

## Drive it

Choose BioTurret R4B in a beforeCore lineup and take its station. A normal match begins with a preload. Driver controls take over after autonomous.

| Action | Keyboard | Xbox |
|---|---|---|
| Drive and turn | WASD and J/L | Sticks |
| Collect | Hold F | Hold LT |
| Prefire | Z | B |
| Request feed, including the next Seed | Hold Space | Hold RT |
| Cycle north, south and nearest | X | RB |
| Cancel prefire and fold | E | X |
| Reverse the lower pickup | Q | LB |
| Park empty for the Barn | G | Y |

Hold a constant velocity through release. The controller projects the moving launcher pivot, checks alignment, speed and port clearance and waits for a shot it can make. A second Seed queues in the index. The receiver turns back to collect it while the launcher continues tracking. The shooter has no intershot homing command. Cable stops, grip, alignment and travel limits remain active. The traffic check can delay a feed. An impact, turn or sudden reversal after commitment can still spoil the shot. A hard mechanism fault can require a restart.

## Results in simulation

The [per-release log](headings.csv) covers every integer chassis heading from −180° to +180° inclusive, including both endpoint samples. Each run starts empty with two 170 g foam Seeds 0.86 m apart. The five other chassis are disabled in this repeatable practice lane. The lane sets starting poses and commands ordinary controls. The field solver, lower transfer, launcher and flight solver calculate the results. Each alliance uses the same approach relative to its own aperture.

| Check | Result |
|---|---|
| Red and blue | 361 pairs per side, 1,444 of 1,444 shots scored |
| CAD Inspector recorder | 722 pairs matched the corresponding match release records, including Seed IDs and outcomes |
| Chassis speed at pickup and release | 0.88 m/s at capture and 0.62 m/s at release |
| Time from feed commitment to release | 237.1–240.0 ms |
| Smallest predicted Silo rim margin | 38.8 mm |
| Between shots | Zero park commands, minimum wheel speed 1282 rpm |
| Minimum separation using 254 mm bounding spheres | 126.8 mm |
| Additional live crossing | Both shots scored at 1.00 m/s in the separate 1.44 m spacing test |
| Lower transport | 144 entries across two masses, six orientations, three offsets and four speeds. All 24 queue cases passed |
| Negative control | Both reversals after commitment missed. The same IDs returned to the field with spin |
| Six-robot games | One R4B scored 10 shots. In a separate match two R4Bs scored 12 and 14. Both games conserved all 60 Seeds for 9,360 ticks |
| Geometry | 2,401 parts, 206,097 triangles in play and 1,398,150 for inspection |

The heading sweep uses the same 60 Hz recorder as the Inspector and compares the ordered releases and displayed Seed inventory frame by frame. The browser check ran the built Playground lane and inspected −180°, −17°, 0°, 74° and 180° in the built UI. A heading here is the starting direction of the chassis. The turret aims freely relative to that direction.

Foam compliance, friction, aerodynamic loads, motor response and wiring allowances remain modeled estimates. The practice sweep tests straight, steady crossings with aligned starting pieces. Its results do not establish success at arbitrary speeds, during impacts, or at every lateral offset. The loaded Barn and the transfer still require physical testing.

## Reproduce from src/play

Use Node 22.12 or newer with the Playground dependencies installed. Each sweep creates a new output directory. The scripts fail on missing shots, lost pieces or recorder mismatches.

```sh
node r4sweep.cjs sweep-red 5 red
node r4sweep.cjs sweep-blue 5 blue
node r4pickup-checks.mjs
node r4field-checks.mjs
node r4model-checks.mjs
```

The detailed geometry and STEP remain in the [engineering viewer](../../../../dist/play/bioturret-r4/index.html). Run `node r4drive.cjs` to derive the mass and yaw samples. Run `python r4lod.py` with the existing mesh dependencies to regenerate the simplified turret mesh.
