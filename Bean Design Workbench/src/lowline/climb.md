# Summit B climbing and swing checks

This is a reduced engineering simulation. The mast staging, capture hardware, pad shape, materials and actuator sizing need physical validation before a suspended test. No person should stand under a suspended robot.

## Reproduce

From the Workbench directory after generating the model, run

```sh
node src/lowline/swing.cjs --strict
node src/lowline/climb.test.cjs dist/assets/lowline/summit-b.json
```

Append a private trace folder to the second command to save the 30 test inputs, telemetry and results. The display resamples the integrated states. Changing the render rate leaves event times and forces unchanged. The tests compare 0.50 and 0.25 ms integration and exercise an exhausted pack, mismatched jaws, ±0.26 in offsets, a missed fixture, a stalled motor, loss of traction, an undersized brake, a free drum and power cuts from intake deployment through final deceleration.

## What moves

The rolled apron and cheek rotate on separate, linked shafts. The new counter roller pivots forward of the original location to clear the bumper. Its 18T equal pulleys require a 615 mm HTD 5 mm loop at the design centers. Two 63T 20 DP gears reverse the bridge shaft. Their involute outlines are custom profiles. The shaft-end restraints, 7:4 deployment linkage, belt tension, stock availability and load ratings remain open. Verify the complete sweep before relying on the overhang.

The sweep samples 601 deployment poses and the high-climb trajectory. It checks independently moving intake groups against each other and the stationary robot, then the deployed intake against the rising climber. Round Y rollers use circular sections, cheeks use polygon boundaries, boxes use separating axes and other parts use conservative envelopes. Keyed coaxial joints are checked by position and nominal interface. This is a screen for motion conflicts. It cannot validate a bearing press fit, all hidden bores, self-contact within a rigid group, belt dynamics or every pair of stationary solids.

The tower is a 13 in wide, 6 in deep pad section assumed to start 65.5 in above the carpet. Four opposing shoes close on its faces. No bar-hook support is assumed. The X44 intake and folding drives must clear the head before gripping. A 1 mm lead screw per side produces a nominal .036 in closure per shoe. The simulation requires contact on all four shoes and an estimated friction reserve above 1.32 times weight before winding. The drivetrain can roll longitudinally to center the jaws. A locked, misaligned chassis fails this check.

## Dynamics and limitations

- The source model contributes each part's mass and deployed CG. Add 15% as a chassis mass allowance. The two vertical coordinates are lift and mast extension. Each mast stage advances by its stage number divided by seven. A separate rotary inertia drives the winch, whose two tension-only lines share one shaft. Floor and mast stops constrain travel. Nominal 47.92 in stroke leaves only 2.77 in of overlap at the first joint, below BEAN's 6–8 in guide. Verify bowing, twisting, individual stops and equalization under off-axis loading.
- The BEAN mechanism calculator compared reductions at 138 lbf equivalent load, 47 in travel, 1.10 in drum, 84% efficiency, X60 and 60 A stator limit. The original 8:1 could not lift this load. Calculated holding currents at 12, 16 and 20 to one were 39.8, 29.2 and 23.1 A. The model uses 16:1, an independent 16 N·m one-way backstop at the drum and .003 in engagement play. Removing retention allows backdrive. Actual backstop and release components are unverified. Support and unload the robot independently before releasing stored spring energy.
- The motor model uses the skill's X60 and X44 back EMF, current-dependent torque, estimated inertia, stator limits and voltage sag. Battery assumptions are 12.4 V and .018 Ω. The nominal 100 N return force, 220 kN/m line stiffness, 230 N·s/m damping, 405 kN/m pad stiffness per shoe, 750 kN/m tangential stiffness, .68 friction coefficient and actuator envelopes are estimates. A .55 N·m screw drive and .28 N·m folding actuator are sizing assumptions. Verify tactile preload, backdrive resistance, usable drum wraps, separator routing, overspeed and shock on a restrained test article.
- Fore/aft and lateral static reactions limit the available grip through the most loaded shoe. This ignores frame torsion, full 3D swing, yaw, rope inequality, actual sensor wiring and recovery after a dropped catch. The forced-slip and failed-brake cases intentionally allow a fall. A successful nominal simulation alone cannot establish safe retention or rule compliance.

## Evidence

Workbench's climb, latch and endgame decisions and BP-341 informed separate grip, winding and retention checks. The 604 Flush release describes spring deployment with a geared winch and pulley. Open CASCADE read 12 solids in the Pinnacles climber arm and 93 in its parent funnel. Their respective local bounds span approximately 216 × 143 × 202 mm and 674 × 903 × 965 mm. The nested path is 25 → 664610 → 858911. The workspace microversion is unknown. The arm and parent STEP SHA-256 hashes are `388d406fe703e742443b3430d4038458d373fb933d73df957ed089ab396dbc23` and `bf8ca0cbe25ba4e284ccb96ed906810279c5755c0cb91e67965943954bc36ad9`.

The 2056 binder record `tech-cb12c402d721aad7df-65:construction` describes a ratchet, deployment springs and a rope winch. The independent release record `604-expansion-2025-4:construction` shows why deploy clearance matters to a compact machine. These observations informed the deployment interlock and backstop comparison. The contact geometry, speeds and ratings above are Summit-specific assumptions.
