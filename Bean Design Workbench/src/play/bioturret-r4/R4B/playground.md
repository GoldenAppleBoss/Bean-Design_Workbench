# BioTurret R4B on the move

In **Playground → beforeCore → BioTurret R4B**, select **Run two Seeds**. The robot starts empty, collects two floor Seeds and drives a straight diagonal pass. Watch the speed readout after each release. The same run is available in [CAD Inspector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=crossing) as **Two Seeds at half speed**. The original [heading selector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=pair&angle=0) exercises a slower crossing.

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

## Half-speed results

[124 paired runs](audit/half-speed.json) cover both alliances, two drive paths and every integer mass from 170 to 200 g. Each run targets one Silo. The lane sets starting poses and disables the other five robots. The test adjusts floor, payload, pickup and launcher mass before play. After that, only player inputs change. The launcher uses the same two-mass calibration for every Seed. The two paths use the same constant 50% translation request after collection. One follows a straight line. The other varies translation direction through an S-turn between shots with constant chassis heading.

| Measurement | Result |
|---|---|
| Straight passes | 124 of 124 shots scored |
| Passes with a change in travel direction | 124 of 124 scored |
| Chassis speed at feed commitment and physical release | 2.175 m/s to three decimals, all 248 shots |
| Lowest chassis speed between releases | 2.167 m/s straight, 2.146 m/s during the S-turn |
| Longest time between exits | 1.945 s, rounded up |
| Smallest simulated rim clearance | 17.99 mm |
| Smallest sampled separation from the returning jaws and tires | 4.94 mm at 60 Hz |

The standard 170 g Red pass released at 1.880 and 3.758 seconds from the initial feed request. Each Seed retained its field ID, passed the roller, index, bend and receiver sensors, contacted all three launcher wheels, cleared the bore and scored in the field solver. The test checks the actual wheel and receiver state and the velocity at the exit substep. The driver trace does not set a firing instant, change the target between shots or write a trajectory. [Chrome checks](audit/browser.json) exercised the built Playground, half-speed Inspector and five standard heading selections. The [single-Seed trial](aim/evidence/check.json) scored with lead at 2.175 m/s. Direct aim missed.

## Regression results and limits

- The [standard heading sweep](headings.csv) scored 1,444 of 1,444 at 0.62 m/s after 0.88 m/s pickup. Each alliance ran −180° through +180° inclusive. The Inspector recorder matched all 722 pairs. The smallest rim clearance was 103.1 mm. This sweep measures starting chassis orientation at the original speed.
- All 144 pickup cases and 24 queues passed. The mesh check exercised 361 yaw positions and 2,431 park transforms. STEP and mass fixtures are unchanged.
- The [42 turning and approach cases](audit/motion.json) include sustained steering and changing velocity. **33 pairs completed and 73 of 84 shots scored.** Eleven requests in nine passes had no firing window before leaving range. The existing strict all-pairs assertion fails. All nominal cases passed. No held Seed counts as a shot.
- [Defender tests](audit/defense.json) scored both Seeds on eight straight contact runs and two brief steering disturbances. Two continued high-rate spins kept both Seeds held above the yaw gate. The [full field games](audit/field.log) finished 9,360 ticks each with 13 hits in one game and 16 and 12 in the other. One shot missed in the second game.
- The input test checks keyboard and controller commands at the drivetrain. An abrupt cut while loaded reached the clearance limit. Full-stick yaw or reversal after commitment can cause receiver skew or bore contact. A ramped reversal produced two misses and returned both original Seeds to play with spin. A mechanism fault may require restarting.
- Foam properties, aerodynamic coefficients and drive response remain estimates. The sampled gap is a model check. Verify actual alignment, friction, clearance, motor response and loaded behavior on hardware.

## Reproduce from src/play

Use Node 22.12 or later and the Playground dependencies. Each heading sweep writes a new folder. The last command reports all 42 cases and exits nonzero on the unresolved turning requests.

```sh
node r4crossing-checks.mjs
node r4-operator-checks.mjs
node r4sweep.cjs sweep-red 5 red
node r4sweep.cjs sweep-blue 5 blue
node r4pickup-checks.mjs
node r4field-checks.mjs
node r4defense-checks.mjs
node r4model-checks.mjs
node r4motion-checks.mjs
```

The [engineering viewer](../../../../dist/play/bioturret-r4/index.html) includes the detailed geometry and STEP. Run `node r4drive.cjs` to derive mass and yaw samples. Run `python r4lod.py` with the mesh dependencies to regenerate the simplified turret mesh.
