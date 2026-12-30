# BioTurret R4F on the move

In **Playground → beforeCore → BioTurret R4F**, select **Run two Seeds**. The robot starts empty, collects two floor Seeds and drives a straight diagonal pass. Watch the speed readout after each release. The same run is available in [CAD Inspector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=crossing) as **Two Seeds at half speed**. The original [heading selector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=pair&angle=0) exercises a slower crossing.

## Drive it

Choose a station and take control after autonomous. Select the Silo ahead of the pass. Collect to spin up, then hold feed as you cross. Steady motion makes the release prediction more reliable. The fire request stays pending when the solution becomes unsafe. Release the trigger to cancel the pending request.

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

A 50% translation request corresponds to **2.175 m/s** of the modeled 4.35 m/s top speed. Normalized stick commands and the driver's speed setting feed the same drivetrain whether collecting, carrying, priming, turning or shooting. Full input remains available at every station. The autonomous route planner still chooses its own approach speed. Only a requested endgame park starts Barn alignment.

## How the pair works

The bed stages the leading Seed while the intake collects the second. Once the first leaves, the independent belts advance the next Seed as the empty receiver returns. The second advance requires a returning grip within 0.165 radians and below 2.4 rad/s. A centered Seed with both drive contacts settled for at least 60 ms can start turning with the grip as the guides close. The upper head keeps tracking the same Silo. A traffic warning inhibits feed until 100 ms after the last warning.

When a 50 ms planning step would move the robot more than one Seed radius, the fast reload searches at 60 Hz. The controller checks alignment, flywheel speeds, measured Seed stability and predicted aperture clearance before committing. The shot still needs complete guide closure and physical wheel contact. Under high yaw acceleration, the head and grip request a shared acceleration based on available drive torque. Their actual states integrate separately under load.

## Full-speed pickup

Select **Full-speed pickup** in Playground or the [Inspector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=sprint). The demonstration drives straight through two loose Seeds spaced 1.58 m apart. The stick stays forward through both entries and coasts five frames later. This is a queue test. The separate half-speed crossing includes the two shots. Normal driving has no automatic intake speed cap.

The [72 trials](audit/full-speed.json) combine both alliances, 170 and 200 g, initial yaw of 0, 0.79 and π/2 radians, and center or ±18 mm offset. Half use the demonstration input. Half hold full stick until frame 134. Both original field IDs must pass the mouth at ≥4.34 m/s, make roller contact above 4.30 m/s, and finish in the receiver and index in order. The lowest sampled first-contact speed was 4.343 m/s. The fastest pickup command pre-spins the nose and meters a following Seed after 200 ms. The driver can continue translating and turning throughout.

The [roller head](host/light/revision/README.md) retains the 2910 pivot, nose and kicker layout. The moving bank ends at E. Lowline's independent feed layout informed the break before the stationary receiver. The rear index belts remain behind this gap. No scissor, moving transfer bridge or exposed transport belt spans the intake. Side timing belts only transmit torque between pulleys. The five roller stations replace the long belted upper surface.

The 2,400 Hz pickup solver uses gravity, contact forces, available motor torque, shaft inertia and chassis acceleration. Two Seeds can contact each other. The model uses two compliant bodies in series with a 0.6 friction assumption. Peak combined modeled indentation was 6.35 mm and peak pair force was 33.9 N. The logged center-line support gap is a conservative projection, separate from the nearest surface estimate used by the contact solver. These are estimates, not measured foam properties. The [single and queue sweep](audit/pickup.json) includes 252 individual entries across seven speeds and 24 queue cases. The slowest single took 3.82 s including recovery. Bench-check transfer timing, wet or worn foam, current limits, support stiffness and belt tension.

## Driving and release

| Test | Simulated result |
|---|---|
| [Half speed](audit/half-speed.json) | 248/248 shots at 2.175 m/s. Both alliances, straight and S-turn paths, 170 through 200 g in 1 g steps. Minimum rim margin 23.77 mm. Longest exit interval 1.921 s. |
| [Turning and approach](audit/motion.json) | 84/84 across 42 pairs. Smallest modeled rim margin 9.02 mm. This grid uses varying speeds. |
| [Heading sweep](headings.csv) | 1,444 hits from 722 pairs with Inspector frames across −180° to +180° on Red and Blue. Lane speed 0.62 m/s. |
| [Traffic](audit/defense.json) | 20 hits across 12 runs. Two blocked runs withheld both releases. |
| [Full-field tests](audit/field.log) | Two 9,360-tick six-robot matches. Check the log for actual misses. |
| [Driver controls](audit/controls.log) | Full stick remains available. An accepted command does not guarantee a clear release. |
| [Browser](audit/browser.json) | Default BioTurret pickup, half-speed pass, Inspector replay and five individual heading selections. |

The immediate reversal test clears the bore by 4.93 and 5.02 mm on a stick step. The disturbed shots miss and return to the field. The controller can brake and reseat only while the lower grips still control the Seed. It cannot predict a later turn. The [delayed reversal probe](audit/reversals.json) covers step and ramp inputs delayed by zero through eight frames. Steps delayed by 1, 2, 3, 5 and 6 frames can still contact the bore. No command clipping or collision suppression is used. The probe exits nonzero for these unresolved cases.

## Reproduce from src/play

Use Node 22.12 or later and the Playground dependencies. Each heading sweep writes a new folder. Run the additional delayed stress probe separately with `node r4reversal-probe.mjs`.

```sh
node r4crossing-checks.mjs
node r4-operator-checks.mjs
node r4sweep.cjs sweep-red 5 red
node r4sweep.cjs sweep-blue 5 blue
node r4pickup-checks.mjs
node r4fast-checks.mjs
node r4field-checks.mjs
node r4defense-checks.mjs
node r4model-checks.mjs
node r4motion-checks.mjs
```

The [engineering viewer](../../../../dist/play/bioturret-r4/index.html) includes the detailed geometry and STEP. Run `node r4drive.cjs` to derive mass and yaw samples. Run `python r4lod.py` with the mesh dependencies to regenerate the simplified turret mesh.
