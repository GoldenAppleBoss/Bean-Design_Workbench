# BEAN Design Workbench

A browser workspace for Team 1833 and other FRC teams to compare robot concepts, inspect robot assemblies and practice driving before the competition robot is ready.

## Start here

If you have the streaming Windows launcher, reopen `Launch-Bean-Workbench-v2.bat` with an internet connection. It loads the latest GitHub main revision on launch. With a full checkout and Python 3, run `python serve.py` from [Bean Design Workbench](Bean%20Design%20Workbench/) and open [the local Workbench](http://127.0.0.1:8183/).

### 1. Catch a clearance problem

Choose **Test a concept**. The 27 in frame looks fine at full travel. Select **Peak reach** to see why the endpoint alone is misleading. Drag the slider or change frame length to compare all 55 sampled positions.

| Frame length | At full travel | Peak reach | Margin with 0.50 in allowance |
| --- | ---: | ---: | ---: |
| 27 in | 5.05 in | 8.30 in | −1.80 in |
| 30 in | 3.55 in | 6.80 in | −0.30 in |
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

A hold warning appears after 1.5 seconds of continuous restraint. The same popup shows the time remaining before the game's call. Move at least 6 ft (1.83 m) away, measured between the nearest points on the two robots’ bumpers. The clearing countdown starts only once you leave that zone. Stay out for 1.5 seconds. Crossing back in cancels the partial clear and resumes the hold count.

Set the starting match camera, robot labels and performance overlay in Playground preferences. The inspector shares its view and playback defaults with Settings. Studio units, appearance and reduced interface motion are also adjustable. **Restore defaults** preserves saved robots, design runs and lineups.

## Bring a design to review

Choose **How it works** to start an agent brief. Supply the official manual and team constraints, export the task ZIP, and import the response into the same run. Review the baseline and priorities before asking for detailed CAD. Install [bean-better-cad](https://github.com/GoldenAppleBoss/bean-better-cad) separately in Codex for the engineering workflow.

The Workbench keeps saved work in the current browser. Export a backup before changing devices. Use **Help → Welcome** to return to the examples or **Start guided tour** to follow the full workflow.

[Workbench documentation](Bean%20Design%20Workbench/README.md) · [CAD evidence and independent review](Bean%20Design%20Workbench/CAD-EVIDENCE.md)

## Forecast a PCH season

Open **Simulation**, select the game and design, then choose two visits and run the forecast. Onyx includes 18 physical Crystal Caverns matches. Other designs run a one-time physical benchmark, even with animated driving enabled. Each seed tests five scoring cubes and then replaces one scorer with a moderate or strong defender. Trial results stay in this browser and can be replaced under Robot performance. The cubes use generic game action templates for scoring and defense. No future team is assigned CAD.

Review **Cube trials** for raw outcomes, **Matchups** for partner and opposition percentiles and **Compare** for the same qualification schedules across designs. Choose the same robot to compare edited performance against its tested baseline. Export JSON to keep the inputs, history, raw trials and season outcomes.

These are hypothetical 2027 scenarios. Two seasons of local EPA percentiles inform strength draws, with 2026 field sizes, assumed development, approximate scoring and a points-only DCMP cutoff. Interpret differences against the same assumptions. More simulations cannot resolve uncertainty about next season.

From the Workbench source directory run `node src/play/forecast-checks.mjs` for regression checks. Run `node src/play/forecast-benchmark.mjs` to reproduce the Onyx reference on stdout. Retest when changing the robot, field or controllers.
