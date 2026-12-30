# BioTurret R4B moving shot

Open [the driver trial](../../../../../dist/play/bioturret-r4/moving/index.html). Hold D to drive east, tap Z to prefire and hold Space to request a feed. Maintain a steady speed through release. Select Direct control and repeat to see the effect of removing lead. WASD drives, J/L turns, Shift increases the drive setting from 2.175 to 4.35 m/s and R resets. The corresponding Xbox inputs are left stick, right stick, B to prefire, RT to feed and Y to reset.

The trial uses one preloaded Seed on a schematic Before Core field. It starts at the terminal state of a simulated lower feed, integrates 0.50 s of jaw closure, then hands the live state to the driver. Acceleration and rotation continue acting on the held piece. Pressing feed never reinitializes the Seed. The driver chooses the path. There is no automatic pickup, return-to-home, opponent avoidance or multi-Seed sequence in this bench.

## How the shot works

The approach follows [4414’s public 2026 discussion of launch calibration and rim limits](https://www.chiefdelphi.com/t/team-4414-hightide-2026-tech-binder-ripcurrent/519602/116). These are our model outputs. The shot table covers both simulated masses at 1,550–2,100 RPM, with upper-wheel ratios 1.20, 1.35, 1.50 and 1.60. The controller uses both bounds for every shot and needs no live mass reading.

1. Compute the moving turret center and inherited velocity using the chassis attitude, field velocity and pivot offset. Search future 50 ms feed slots. Estimate the earliest positive intercept using predicted release delay, then test both flight predictions against the actual Silo bore. Seek at least 60 mm predicted margin with a 40 mm live abort threshold.
2. Co-turn the upper and grip when cable travel permits. At the opposite cable limit, let the upper cross first. The held height command is 398 mm, with 2.5 mm additional lift during turns or 3.5 mm drawdown during the upper crossover. Settle before passing a tilted tip over the fixed shaft. The last 155 ms use a 397 mm reference.
3. Recheck pose age, yaw, drive stability, actuator speeds, grip, alignment and projected clearance. The live trial and Playground use the same launcher. The motion guard queues a feed above 1.30 m/s² or 0.95 rad/s. A smaller acceleration or turn can still invalidate a shot if the predicted margin shrinks. The controller continues tracking and recalculates the lead. Head, grip and relative cable travel stay within ±π radians.
4. Integrate motor droop, roller inertia, contact and jaw travel at 2,400 Hz. Resolve the actual reaction on both yaw stages. After release, the unmodified project flight model integrates drag, lift, rotation and tumble. A finite Seed must pass through the Silo. The controller cannot change a ball in flight.

## Results from the revised receiver traces

The [live exercise](live-arena.mjs) initializes one Seed for [the current launcher](../../../r4/launcher.mjs). Its Chrome check is current. The calibration and other original fixture traces below remain reference tests of the earlier controller. See [match tests](../playground.md) for the current paired runs and defense tests.

| Test | Result |
| --- | --- |
| [Moving crossings](trace2/crossings.csv) | 1,444 hits at 1.2 m/s across 361 integer **chassis** headings, 170/200 g and both layer cases, L1 south blue and L5 north red. Each trial starts independently. |
| [Crossing bounds](trace2/crossings.json) | 79.08 mm minimum rim clearance, 4.93 mm bore, 5.28 mm upper and 2.33 mm lower roller separation. Feed authorization at 0.80–2.35 s, then 237–298 ms to release. |
| [Moving offsets](trace2/offset.json) | 24 hits at ±5, ±10 and ±18 mm, both masses and layers at 1.2 m/s. Minimum lower separation 1.16 mm. Peak jaw load 9.29 N and power 0.543 W. |
| [Reverse and angular offsets](trace2/offset-turn.json) | 24 hits crossing at −2 m/s and 240 hits at 1.2 m/s with ±10 mm at 3° intervals for 200 g L1. The latter has only 0.739 mm minimum modeled lower clearance. |
| [Controls](trace2/report.json) | 16 hits on stationary and translating cases through 3 m/s. Eight direct-aim controls missed. The two-mass drive tests also missed without lead. |
| [Chrome keyboard run](evidence/check.json) | Leading scored at 2.175 m/s with 128 mm margin. Direct aiming missed. Manual timing can change the selected shot. |
| [Acceleration](trace2/acceleration.json) | Both masses scored after a seated 4.2 m/s² ramp and a separate 1.2 m/s² ramp after ready. Starting the first ramp before seating tripped clearance protection. |

The 6 V REV drive model uses 0.549 N·m stall, 24.35 rad/s free speed, 2.9 A stall and estimated 90% transmission efficiency. Two 3-inch yaw tires run at 4.167:1. A modeled 20 N preload and 0.55 friction cap the delivered torque at 1.746 N·m before motor droop. In the heading sweep the peak commanded head and grip torques were 1.260 and 0.735 N·m. Peak estimated current was 9.48 A for the two yaw and four transfer drives only.

In 13 trials external reaction exceeded that static traction ceiling for one 0.417 ms integration step. Peak reaction was 2.94 N·m. Excess impulse stayed below 0.000498 N·m·s. Finite stage inertia absorbed the imbalance, with peak modeled feed angle drift below 0.000012 rad. The [timestep check](trace2/convergence.json) repeated all 13 affected and seven other cases at 2,400, 4,800 and 9,600 Hz. All 60 scored. Peak reactions at the two finer settings were 0.234 and 0.233 N·m. This shows substantial timestep sensitivity of the brief peaks. Verify the load with instrumented hardware before sizing parts.

## Limits and reproduction

[Adverse cases](trace2/adverse.json) include three modeled bore contacts and one miss. A −5 m/s² acceleration applied after commitment caused both masses to touch the bore. A 20% reduction in contact friction produced one miss and one bore contact. Stale telemetry and excessive range blocked feeding. The model has idealized pose and encoder feedback. The assumed head and grip inertias of 0.12 and 0.045 kg·m², tire preload, foam, friction, aerodynamics, current estimates and submillimeter clearance need physical validation.

Use Node 22.12 or compatible with the sibling feed files and the original R4/play field, flight and contact modules. The standalone driver needs only the two dist files together. Rebuilding the browser bundle requires esbuild. The Chrome check accepts CHROME_PATH and writes its own local profile, which should stay out of source control.

```sh
node calibrate.mjs
node validate.mjs rerun --quick
node headings.mjs rerun
node offset-turn.mjs rerun
node accelerate.mjs rerun
node convergence.mjs rerun
node build.cjs
node test.cjs
```

The calibration file records its inputs by SHA-256. The validation report and heading summary include source hashes. Use a fresh output directory for each comparison.

