# BEAN Design Workbench

A browser workspace for Team 1833 and other FRC teams to compare robot concepts, inspect robot assemblies and practice driving before the competition robot is ready.

## Start here

If you have the streaming Windows launcher, reopen `Launch-Bean-Workbench-v2.bat` with an internet connection. It loads the latest GitHub main revision on launch. With a full checkout and Python 3, run `python serve.py` from [Bean Design Workbench](Bean%20Design%20Workbench/) and open [the local Workbench](http://127.0.0.1:8183/).

### 1. Catch a clearance problem

Choose **Test a concept**. The 27 in frame looks fine at full travel. Select **Peak reach** to see why the endpoint alone is misleading. Drag the slider or change frame length to compare all 55 sampled positions.

| Frame length | At full travel | Peak reach | Margin with 0.50 in allowance |
| --- | ---: | ---: | ---: |
| 27 in | 5.05 in | 8.30 in | Ã¢Ë†â€™1.80 in |
| 30 in | 3.55 in | 6.80 in | Ã¢Ë†â€™0.30 in |
| 31 in | 3.05 in | 6.30 in | +0.20 in |

The exercise uses a sample 7 in extension limit measured from the frame, excluding bumpers. Positive margin means room remains. **Download study** saves the sample data as JSON. **Open in Studio** adds an editable copy at peak reach. Check contacts, loads, the complete motion and the applicable game rules separately.

### 2. Inspect a mechanism

Choose **Inspect CAD** for Dumper F3. Orbit the assembly, open **Parts**, and select an intake component. Press **I** to isolate, **A** to restore and **F** to fit. Use **Measure** to check the geometry. The assembly page also links to driver practice with the same robot.

### 3. Run a fuel cycle

![Dumper F3 facing midfield at the start of the REBUILT drill](Bean%20Design%20Workbench/dist/assets/practice-red1.png)

Choose **Driver practice**, then **Begin practice**. Start empty on Red 1 and score five fuel in 30 seconds.

- Hold **W + F** to collect fuel at midfield.
- Reverse over the red bump with **S + F**. Stop in the red zone and hold **Space** to shoot.
- Press **Esc** to pause. **Controls** includes Xbox bindings.
- Compare fuel collected, fuel scored and time to first score. **Retry practice** starts from the same mark. **Full match** opens the regular simulator.

The drill uses a fixed start and an active red hub throughout. The results describe simulated driving. Validate timing and handling on the physical robot.

## Set up your workspace

In **Robots & projects**, choose a grid for comparing CAD silhouettes or a list for scanning versions. The Workbench remembers each catalog layout in this browser. Hover over a project or focus it with the keyboard to preview a mechanism where a second view is available. Opening the project still takes you to the selected revision. Reduced motion keeps covers still.

Open **Settings** from the gear in the top bar or the welcome screen. Changes save in the current browser for this site address. Reopen a viewer to use new rendering or playback preferences.

| Graphics | Intended use | Match shadows |
| --- | --- | --- |
| Low | Reduce GPU load on older laptops | Off |
| Medium | Balance detail and speed | 768 px |
| High (default) | Inspect CAD and practice driving | 1,536 px |
| Ultra | Review small details on a capable GPU | 2,048 px |

**Advanced tessellation and shading** refines curved parts and material highlights in supported 3D views. Switch it off to keep the original mesh and simpler lighting. Low always uses the original mesh. Display settings leave CAD exports, dimensions and collision geometry intact.

### Drive in either mode

Open **Playground**, pick a game and select a station button in the lineup or use the **Watch AI** menu. Click **Start match**. Your robot follows its autonomous route before you take over in teleop. Open **Controls** for the selected game. For a short drill, choose **Driver practice** from Welcome or Settings.

- **Physics on** uses detailed mechanism and game-piece solvers. Use it to investigate a design.
- **Physics off** keeps live driving, six-robot matches, practice, scoring and the referee. Chassis contacts run at 60 Hz. Mechanisms use timed animation and game pieces follow simplified paths. Rebounds, indirect contacts and handling are approximate. CAD studies use animated poses or recorded trajectories. Simulation works in either mode. Use Field replays to review recorded matches.

A hold warning appears after 1.5 seconds of continuous restraint. The same popup shows the time remaining before the game's call. Move at least 6 ft (1.83 m) away, measured between the nearest points on the two robotsÃ¢â‚¬â„¢ bumpers. The clearing countdown starts only once you leave that zone. Stay out for 1.5 seconds. Crossing back in cancels the partial clear and resumes the hold count.

Set the starting match camera, robot labels and performance overlay in Playground preferences. The inspector shares its view and playback defaults with Settings. Studio units, appearance and reduced interface motion are also adjustable. **Restore defaults** preserves saved robots, design runs and lineups.

## Bring a design to review

Choose **How it works** to start an agent brief. Supply the official manual and team constraints, export the task ZIP, and import the response into the same run. Review the baseline and priorities before asking for detailed CAD. Install [bean-better-cad](https://github.com/GoldenAppleBoss/bean-better-cad) separately in Codex for the engineering workflow.

The Workbench keeps saved work in the current browser. Export a backup before changing devices. Use **Help Ã¢â€ â€™ Welcome** to return to the examples or **Start guided tour** to follow the full workflow.

[Workbench documentation](Bean%20Design%20Workbench/README.md) Ã‚Â· [CAD evidence and independent review](Bean%20Design%20Workbench/CAD-EVIDENCE.md)

## Experimental PCH forecasts

Simulation starts with the REBUILT Clover proxy. The supplied STEP bumper foam extends to Â±468.85 mm laterally and Â±392.65 mm longitudinally. The standard fuel solver uses assumed 38-piece capacity, 16 pieces per second aggregate feed and 4.8 m/s drive speed. The [team reveal](https://www.chiefdelphi.com/t/team-bean-1833-2026-robot-reveal-clover/516306) documents the linked four-lane shooter. Individual lane dynamics have not been validated.

Clover includes 134 physical seed blocks with three opposing policies per block. The first opponent across from the tested station cycles or defends under moderate and strong settings. Review Cube trials for observed guard duration. A faster defender may spend less time actually defending. Retesting replaces browser calibration for that robot.

Each design uses exactly 1,000 fast six-robot calibration matches, split across 75 matchup cells. The export includes the draw, physical seed, station order, controller roles, skill levels, autonomous openings and piece production. Event projections use the resulting distributions. Seasons are a separate sample size.

### Validation status

Onyx forecasting is blocked. The 99% thresholds apply separately to exact alliance scores, exact post-qualification ranks and complete event winner lists. The 2026 PCH backtest failed all three. Scores, ranks, and winner results from the event being evaluated are excluded from its prediction inputs. The historical evaluator conditions on actual schedules. The forward simulation samples possible schedules and team strengths. Awarded backups are counted in the evaluation. A 6% pre-playoff substitution probability per alliance is a scenario assumption.

Run `node src/play/forecast-checks.mjs` in the Workbench source directory. The optional command `node src/play/forecast-benchmark.mjs` reproduces the expensive Clover physics sample on stdout. For a historical check, run `node src/play/backtest26.mjs events.json src/play/clover-physics.json report.json`. Supply a chronologically ordered object keyed by 2026 PCH event ID with fields source, quals (six station numbers then red and blue scores), ranks (team numbers in order), winner (all awarded teams, starters first) and final (winning final lineup). Use all six events. Review the report before any gate change.

### Team history and consistency

Open Simulation → Robot performance & field assumptions → Shared history weight. Zero gives all teams the same pooled setback risks. One uses full team differences. Team history shows event and match risk and mean conditional production loss separately. These are scenario estimates. A bad event persists through playoffs. A new match setback can compound it. A separate uptime check handles complete outages. The 1,000 controlled matchup draws calibrate robot performance before season-specific setbacks.

The model uses 2,056 scored qualification matches across 32 Peachtree events from 2022 through 2026. Event data come from [2022](https://www.thebluealliance.com/events/pch/2022), [2023](https://www.thebluealliance.com/events/pch/2023), [2024](https://www.thebluealliance.com/events/pch/2024), [2025](https://www.thebluealliance.com/events/pch/2025) and [2026](https://www.thebluealliance.com/events/pch/2026). The 2022 [Dalton](https://frc-events.firstinspires.org/2022/GADAL/qualifications) and [Carrollton](https://frc-events.firstinspires.org/2022/GACAR/qualifications) match records come from FIRST. Two unscored 2024 Gwinnett fixtures are omitted. A regularized nonnegative regression estimates each robot's contribution from alliance totals, including penalties. Team roles, opponents, schedule and development confound these estimates.

For each completed season with multiple appearances, calculate the decline from that season's best event percentile and the drop in estimated contribution divided by the peak plus half the season's mean per-robot score scale. Average those two declines per appearance. Shrink the mean toward the training reference using four neutral observations. This index C describes observed variation. It cannot diagnose mechanical failures.

A ridge regression estimates field-relative strength from previous seasons and any earlier same-season appearances. The 2027 field uses the ordering of these predictions for game profiles. BEAN uses its measured profile. C affects the odds and severity of setbacks. Teams start each event with a fresh draw. Each robot also gets an independent draw per match. Both draws use team number and seed so comparisons keep the same underlying random values.

### Estimating setback risk

Run `node fit-risk.mjs` in src/play with hist2022.json through hist2026.json. The forward model pools all five seasons. The retrospective 2026 replay pools 2022–25 only and computes each team’s C using results through the previous week. The 2026 field template only determines attendance. Earlier teams remain visible in Team history. Missing seasons do not count as zero production. A low event is at least 30% below a team's seasonal peak contribution. A low alliance score is at least 30% below the sum of the three fitted contributions at that event. The latter is converted to a station probability under an independent, equal-risk assumption. The observed mean fractional drop in each tail supplies the reference severity. Multiple causes can produce these drops, including normal strategy changes. The station risks cannot be interpreted as measured mechanical failure rates.

For each channel the pooled odds are multiplied by (C / historical center) raised to 0.75 times the shared weight for occurrence and 0.5 times the weight for conditional loss. The exponents and threshold are modeling choices. The old regression weight of 1 is retained as a default and has not been refitted for this risk model. A triangular draw around the conditional mean sets the actual severity. A single common conversion from past average output to healthy pace avoids applying the full pooled loss twice. Auto and teleop production then fall by the sampled losses. Climb success probability also falls. Use `--raw` on the replay to omit the common conversion.

The 2026 backtest reports exact rounded mean scores, ranks from mean finishes and the most common full winning roster. It also compares median and modal scores and a maximum probability assignment of unique ranks. REBUILT ranking ties use alliance score, auto fuel and tower proxies. Select another replay seed with `--seed=1834`. The same 2026 data were used for iterative analysis. This is not a prospective validation.

Run `node fit-history.mjs` from src/play to regenerate pch-model.json from pch-history.json. To rebuild the aggregate first, supply hist2022.json through hist2026.json, arrays of {key,week,q} with q containing completed qualification rows of six teams then two scores. Run `node aggregate-history.mjs`. With backtest26.mjs append `--weight=0` for the paired comparison. Historical replays retain the existing score model to isolate the factor. The Onyx gate remains closed.
