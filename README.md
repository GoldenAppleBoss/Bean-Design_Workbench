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

## Choose a playback mode

Open **Settings** from the gear in the top bar or the welcome screen. Changes save in the current browser for this site address. Reopen a viewer to use new rendering or playback preferences.

| Graphics | Intended use | Match shadows |
| --- | --- | --- |
| Low | Reduce GPU load on older laptops | Off |
| Medium | Balance detail and speed | 768 px |
| High (default) | Inspect CAD and practice driving | 1,536 px |
| Ultra | Review small details on a capable GPU | 2,048 px |

The preset changes the displayed geometry and rendering resolution. It leaves the source CAD, measurements, collision model and physics time step intact.

- **Physics on** runs live motion studies and interactive matches. Use this mode for driver practice, lineup changes and new simulation results.
- **Physics off** plays animated CAD poses and recorded trajectories. Playground and Simulation switch to eight 12-second field replays across five games. Choose a recording and robot, scrub the timeline, or change speed and loop playback. These clips illustrate earlier runs and cannot validate a modified robot.

Set the starting match camera, robot labels and performance overlay in Playground preferences. The inspector shares its view and playback defaults with Settings. Studio units, appearance and reduced interface motion are also adjustable. **Restore defaults** preserves saved robots, design runs and lineups.

## Bring a design to review

Choose **How it works** to start an agent brief. Supply the official manual and team constraints, export the task ZIP, and import the response into the same run. Review the baseline and priorities before asking for detailed CAD. Install [bean-better-cad](https://github.com/GoldenAppleBoss/bean-better-cad) separately in Codex for the engineering workflow.

The Workbench keeps saved work in the current browser. Export a backup before changing devices. Use **Help → Welcome** to return to the examples or **Start guided tour** to follow the full workflow.

[Workbench documentation](Bean%20Design%20Workbench/README.md) · [CAD evidence and independent review](Bean%20Design%20Workbench/CAD-EVIDENCE.md)
