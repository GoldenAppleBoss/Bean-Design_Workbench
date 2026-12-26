# 1833-26o-0000 · Onyx v25

## Engineering preview

The stowed STEP contains 3,800 placements in ten subsystem assemblies. Select Solid STEP for the full robot or Visible pose for a faceted snapshot of the moving mechanism. The master assembly uses millimetres with the intake facing minus Y.

The original 20 Kraken motors remain. The revised model includes 992 individual links across eight runs. Link plates, bushings and pins use the RS25 dimensional series. The transfer stage now has a 2.500 in center distance, a 36-link loop and a corrected rotational axis. The fold return carries a flanged bronze sleeve on a shoulder post. The jack pulleys have 20 tooth spaces and a 0.450 in keyed bore. The sensor and controller bodies come from the Pololu 4054 and AndyMark am-3000a STEP files.

## Mounts and journals

All 188 previously identified positive-volume pairs cleared the revised hardware check. The ledger covers 844 distinct pairs across the hardware and integration passes, including 210 rechecked on the integrated model. These results apply to the tested joints. They do not certify every possible contact on the robot.

Changes include revised rail and pan holes, shoulder clearances, carrier threads, fastener lands and relocated riser stacks. Selected 10-32 and 1/4-20 screw shanks have helical threads. Purchased parts and several tapped or riveted interfaces still use nominal or minor diameters. The assembly has no native Onshape mates.

The bearing review tested 15 tolerance classes and checked 118 selected solid pairs. The tower shoulders were lowered 0.063 in with a 1/16 in radius. The modeled eye-to-web clearance is at least 0.029 in over the checked pivot range. Inspect production bores and shaft finishes before assembly.

## Hoist and climber

The old hoist block is replaced by a 32T input, 48T idler and 32T output on two 1.250 in centers. The two reversals preserve the 1∶1 ratio. The idler runs on a revised truss. The nominal tooth mesh passed 17 positions over a tooth pitch. The narrow gear faces, carrier joint, retaining collars and post weld require load testing.

The winch uses 44-tooth locks, a revised bonded torsion sleeve, mechanical stops at 29° and a first transfer target of 11.285 in. The 45 A stator limit is retained. Tests use 69 kg as the assumed operating mass. The heavy case uses 79.35 kg. Neither value is a measured robot weight.

| Scenario | Supply V | Seconds | Margin to 15 s | Peak pivot N·m |
| --- | --- | --- | --- | --- |
| Low rung | 12.00 | 3.27 | 11.73 | 57.21 |
| Traversal | 12.00 | 14.33 | 0.67 | 71.72 |
| Heavy | 12.00 | 14.35 | 0.65 | 71.72 |
| Voltage sag | 10.50 | 14.52 | 0.48 | 71.72 |
| Heavy with sag | 10.50 | 14.53 | 0.47 | 71.72 |

All 21 integrated power interruptions retained support for two simulated seconds. The largest sampled reaction was 65.96 N·m. Peak twist was 19.57° and maximum drop was 0.775 in. Separate sensitivity tests challenged the cartridge with material and spring variation. Those tests reached 26.69° and 82.83 N·m. Verify spring return, capture timing, stiffness, bond integrity and shock survival on a restrained fixture.

## Simulation results

The full run passed 59 scenarios at 120 physics steps per second. These cover 30 climb and fault runs, 22 field runs and seven floor runs. The 18 field pickups took 1.15–1.52 s from ground contact to handoff. Floor intake took 1.38 s. Intentional rung misses and slips lost support. Releases without scoring fixtures fell to the floor.

The solver uses simplified contact bodies for speed. It recognizes only registered chain and sprocket contacts meeting plane and pitch criteria. Links are placed at assembly phase. The model does not solve chain whip or tooth loads. The fold return guides the chain and adds no independent actuator. The elbow still uses the coupled deployment model. The climb solver constrains roll and yaw. Playground uses the shared geometry with its own match solver.

## Inspection status

The STEP stream passed the full checksum, reference and assembly scan. OpenCascade reimport checks covered revised components. A complete Onshape import, assembled hardware tests, weld and collar strength, actual bearing fits, dynamic line tension and fatigue life remain unverified. This is a CAD review configuration.

SHA-256 b652683c5a35f9e1f99011731b756c33dd6aaf0f6dbd0570888ccd8485e1930c
