# BioTurret R4F

[Playground](dist/play/index.html?game=beforecore&robot=bioturret-r4) · [CAD Inspector](dist/play/inspect.html?inspect=bioturret-r4&run=sprint) · [Assembly and STEP](dist/play/bioturret-r4/index.html) · [Results and limitations](src/play/bioturret-r4/R4B/playground.md)

R4F is the default BioTurret. Select **Full-speed pickup** to collect two Seeds at 4.35 m/s, or **Run two Seeds** for the two-shot 2.175 m/s pass. Hold F or LT to collect and prefire. Hold Space or RT to request feed. Pick a Silo with X or RB. The driver retains full speed and steering. [The passive guides](src/play/bioturret-r4/R4B/audit/release-guides.md) cleared all 18 simulated reversals. A committed shot can still miss when the driver reverses.

The [roller intake](src/play/bioturret-r4/R4B/host/light/revision/README.md) is 44 mm shorter and about 113 g lighter than its predecessor. It retains the 2910 slapdown geometry and separates the hopper drive as on Lowline. The five upper rollers use short side transmission loops. No scissor or transport surface links the pickup to the stationary index. The [mass ledger](src/play/bioturret-r4/R4B/verification.json) estimates 114.860 lb dry with the Barn climber, sponsor panels and 20 high-current channels.

## Earlier revisions

The following notes and the original R2 CAD and mass files describe older builds.

# BioTurret R4B

Open **Playground → BioTurret R4B → Run two Seeds**. The [practice lane](dist/play/index.html?game=beforecore&robot=bioturret-r4) starts empty. The turret fires two floor Seeds through one Silo at **2.175 m/s**, half the modeled top speed. Replay [the half-speed crossing](dist/play/inspect.html?inspect=bioturret-r4&run=crossing) to see both releases. Open [CAD Inspector](dist/play/inspect.html?inspect=bioturret-r4&run=pair&angle=0) to change the starting heading or scrub the mechanism. Use the running Workbench server for both.

To drive, exit the run, choose the R4B station and start the match. After autonomous, hold **F / LT** to collect and prefire, then hold **Space / RT** to request both shots. **Z / B** prepares the wheels separately. **X / RB** cycles north, south and nearest. The turret leads while driving and turning. Feed leaves drive and turn under your control. A shot waits when alignment, traffic or the Silo approach prevents a clear release.

[Match results and limits](src/play/bioturret-r4/R4B/playground.md) · [Design and tests](src/play/bioturret-r4/R4B/README.md) · [Assembly and STEP](dist/play/bioturret-r4/index.html) · [Single-Seed driving trial](dist/play/bioturret-r4/moving/index.html)

---

# BioTurret R2E

Open **BioTurret R2 → Shoot on the move** to compare a 2 m/s crossing with and without lead. **Powered hood** shows the actuator, the three settings and the measured exit from a staged Seed. **Four Seeds** tests continuous loading at a held shooter angle. The two STEP downloads contain the complete rotating and fixed robots. BioBean remains a separate design.

In Playground hold **Space** or **RT** while driving to request a moving shot. Release the drive input while holding the trigger to seek the stationary shooting pose. Use **X** or **RB** to switch between assisted and manual turret control. Hold **Shift** or **LT** to collect. **Q** or **LB** reverses the mouth. A failed recovery can leave a jam. A miss returns the original Seed to play.

## Mass and packaging

The rotating robot estimates **114.74 lb dry**, leaving **118 g** against 115 lb. The fixed option estimates **111.39 lb**. The Barn climber and the 2910 intake remain on both robots. A separate shuttle returns to load while the rotating shooter holds any commanded heading within ±180°. A reload still takes the time to return, load and turn the shuttle.

| Mass budget | Rotating | Fixed |
| --- | ---: | ---: |
| Dry, including 1,300 g of allowances | 114.74 lb | 111.39 lb |
| With removable bumpers | 127.11 lb | 123.76 lb |
| With bumpers and 5,847 g battery | 63.503 kg | 61.985 kg |
| High-current channels assigned | 20 | 18 |

Dry weight excludes the complete 5,611 g bumper assemblies. If the 878 g of attachments, spreaders and splices stay on the robot, the rotating estimate is 116.68 lb. A 1% increase in dry mass would also exceed the target at 115.89 lb. Weigh the finished machine with wiring, guards and all retained fasteners. The [mass register](BioTurret-mass.csv) assigns each row to the applicable build. The four allowances cover power wiring, signal wiring, feedback and miscellaneous hardware.

Lightening 14 profiles saved 714 g, retaining the 136 clamp holes and 264-tooth envelopes. The new mounts and tower saved another 40 g. The powered entry added 162 g. A rim section estimate at 4.8 N·m gave 8.5 MPa and 0.0052 mm deflection. That calculation excludes local tooth loading and impacts. BT190 and BT227 each retain just 0.173 mm beside a sleeve hole. Review edge distance and cutting tolerance before machining.

### Supplier parts and shop work

- BT035 and BT044 are continuous 442.4 mm cuts from WCP-1270 tube STEP, 25.3746 mm OD and 22.2250 mm ID. WCP-1317 plate stock provides the saddles and shoulders. They require milling and welding. The 1 g support estimate gives 0.84 mm loaded edge movement with the middle seat constrained, rising to 1.39 mm without it.
- Three WCP-0941 Kraken X44 assemblies use WCP-1315 plate stock, WCP-0910 and WCP-0911 stock spacers and standoffs, and WCP hardware. The mounting plates are machined to the robot. Each registers a 19.05 mm pilot in a 19.25 mm bore with four 5.20 mm holes on a 34.925 mm circle. All three faces seat and all 12 bolt axes align within 0.001 mm. Clocking the shooter motor −60° clears the two standoff heads by 1.27 mm. Check wiring, screw lengths and installation access on hardware.
- The main axle stays at 692 mm above the floor. Top heights at low, center and high trim are 858.0, 865.9 and 874.3 mm. The shooter motor package clears the frame at stow and projects about 116 mm past it at +63°. Verify field extension limits and impact protection before fabrication.

## Powered transfer

The curved entry liner is gone. The 101.6 mm upper wheel now works against two driven 50.8 mm drums, BT940 at entry and BT770 at exit. Both have 80 mm wide working faces and a 119 mm nominal nip. Each center lies 195.2 mm from the upper axle. Their separation is 80 mm. Two equal 20T timing drives use 400-5M-09 and 260-5M-09 belts. The 36T reversing pair gives opposing shafts the correct sense of rotation. The shaft, carbon shell, bonded urethane tread and drum plugs need assembly, grinding and balancing.

The simulation charges both lower rotors and transmission losses to the same 0.48 N·m limited motor. A REV-41-3336 drives the captured cam to −4°, 0° or +4°. Allow 350 ms per step plus 60 ms to settle. The 2.18 m benchmark uses 2,450, 2,490 or 2,550 rpm respectively. The high-speed bench demonstration uses 3,900 rpm.

| Level hood at the same shaft command | 170 g | 200 g |
| --- | ---: | ---: |
| 2,490 rpm, entry held stationary | 6.50 m/s | 6.06 m/s |
| 2,490 rpm, both drums driven | 5.84 m/s | 5.44 m/s |
| 3,900 rpm, entry held stationary | 6.88 m/s | 6.31 m/s |
| 3,900 rpm, both drums driven | 7.21 m/s | 6.73 m/s |

Driving the entry improved speed in 6 of 36 comparisons, all at 3,900 rpm. At 2,750 rpm R2E reaches 6.29 and 5.81 m/s, below R2D's 7.13 and 6.67 m/s. Lower-speed scoring uses new release curves. The locked comparison keeps rotor inertia and holds the entry surface stationary as a diagnostic.

At the nominal radius a 170 g Seed coasted briefly between the shuttle and entry roller. The intervals measured at the three stops were 4.8, 9.3 and 14.0 ms, covering about 9–24 mm. The roller recaptured the Seed. A separate 200 g stall with a 1 mm larger radius occurred upstream at the lift. After 200 ms in the transfer window the controller can reverse the lift and shuttle for 60 ms and retry once at 0.48 m/s. A lift retry adds 60 rpm to the running flywheel command for that Seed, compensating for the measured loss of exit speed. It uses the stall signal and never reads Seed mass or radius. Each face retains its 3.9 N limit. All 162 indexed release tests passed across two weights, three radii, three hood stops, three yaw angles and three friction settings. Of those, 27 needed the retry. In a separate two-Seed test with 200 g, 74.66 mm radius Seeds at 1.68 m spacing, a 100 ms reversal left the second Seed stalled at the intake tie. The shorter pulse lets the index pull it through earlier. In 30 two-Seed trials using that same oversized, heavy Seed, both shots scored across all three hood positions, both spacings, four rotating headings and the fixed option. Verify height sensing and loaded servo speed near 180 rpm on the bench.

## Motion control and checks

The Robot Library records for 2026 team 4414 informed the release table, radial and transverse compensation and search for rim clearance. The 2022 team 1690, 2026 team 1987 and 2026 team 2910 records informed velocity decomposition, pose timing and readiness checks. This is a level-floor simulation. It has no measured camera or tilt correction and makes no claim about matching a team's field performance.

The planner predicts the pivot location and speed at release, including the offset from the chassis center. It checks both mass curves without reading the actual Seed mass. It waits for both yaw drives, flywheel and hood feedback. At a transverse speed above 1.25 m/s the release must be within 10° of the Silo normal. Stale tracking, strong acceleration, fast chassis rotation and out-of-range shots inhibit automatic feed. Once committed, a sudden reversal can cause a miss.

| Simulation | 170 g | 200 g |
| --- | ---: | ---: |
| Four-Seed runs, 1 m/s approach | 361/361 | 361/361 |
| Aligned Silo shots | 1,444/1,444 | 1,444/1,444 |
| Entry pairs including fixed | 84/84 | 84/84 |
| Fourth exit from start of approach | 7.48–16.56 s | 7.82–16.88 s |
| Minimum stationary capsule clearance | 65.01 mm | 72.42 mm |
| Moving shots on six prescribed paths | 2,166/2,166 | 2,166/2,166 |
| Crossing without lead | 0/361 | 0/361 |

The stationary fixture presents broadside Seeds at least 1.68 m apart as each slot opens. It holds one heading per run. The entry tests cover seven offsets up to ±18 mm, two spacings and five rotating headings plus the fixed fallback. The moving fixture starts with one staged Seed, pre-aims to the nearest 5° and sweeps chassis headings from −180° through +180° in 1° increments. It covers both strafes, approach, retreat, diagonal and arc. It does not attempt arbitrary driving during a pickup.

In Chrome, CAD Inspector ran all nine rotating studies and all eight fixed studies. The 722 four-Seed replays matched solver counts and end times to the displayed millisecond. All 168 entry pairs scored both Seeds. Across 361 chassis headings for both masses, the 5,054 browser motion replays agreed with the solver on all 4,332 assisted hits and 722 direct-aim misses. The high-speed hood bench showed 7.21 m/s on both models using its 170 g Seed.

An independent RK4 integration checked the Silo bore. The 4,332 assisted shots cleared with a minimum nominal margin of 59.57 mm. The mass-scaled drag and continuing-yaw checks passed. Moving the port 600 mm produced 4,332 misses.

At three headings, simultaneous extremes of ±10 ms, ±0.5° yaw, ±1% launch speed, ±10 mm on both axes and ±0.04 m/s on both velocity components cleared 4,608/4,608 cases. Minimum clearance fell to 7.88 mm. Doubling those errors gave 4,434 scores and 4,245 conservative clearances in 4,608 trials. These stress cases have no probability weighting.

Live Playground scored 24/24 controlled moving shots across four ports. Reversing after commitment produced a miss. In a mixed match the turret scored 19/21 and the fixed robot 22/24. Both earned the Barn climb and all 60 Seeds were accounted for. All 144 pickup trials carried the original Seed to release, including 31 automatic regrips. Six manual outtakes returned a Seed to the field. These pickup tests measure transport only.

[Moving trials](dist/play/bioturret-motion.csv) · [Four-Seed results](dist/play/bioturret-results.csv) · [Entry matrix](dist/play/bioturret-entries.csv) · [Installed parts and sourcing](dist/play/bioturret-inspection.csv)

## CAD checks and hardware limits

The [CAD audit](BioTurret-CAD.json) records supplier STEP fingerprints, installed support and mount IDs, motor contact areas, plate sections, clearances and download checksums.

The rotating and fixed STEP modules were reopened and measured against the build. All 553 and 473 named occurrences reconciled. Maximum bounds difference was below 0.000005 mm. WCP-0034 threaded fasteners showed a 5.26 ppm volume difference on reimport. Complete STEP downloads reconstructed byte for byte. The head and shuttle cleared by at least 2.799 mm over all relative yaw angles at nine sampled hood positions. Selected support interfaces showed no nominal interference. These checks cover defined pairs and unloaded geometry.

Inspector retains 2,325 rotating and 2,245 fixed occurrences with 11,060,101 and 9,002,485 triangles. Playground retains those part IDs and motion groups at 196,605 and 185,308 triangles. Use STEP for dimensions. Intake fold and Barn climb are motion previews. No loaded climb test has been performed.

Verify foam dimensions, friction, wire routing, servo current, belt preload, bearing play, sleeve retention and the cam on hardware. The entry belt backing has about 1.46 mm clearance at the tie. Fixed centers require a preload check. A 3 mm adverse tie displacement interfered. The Seed properties are estimates. Use the physical machine to verify aiming latency and scoring dispersion.

Run the lift tolerance and powered roller comparisons from src/play with Node using bioturret-lift-checks.mjs and bioturret-roller-checks.mjs. The series, flight, motion, drive, match and jam checks in that directory exercise the same simulation modules.
