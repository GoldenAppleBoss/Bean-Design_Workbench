# 1833 Lowline Summit F

**Engineering prototype.** Both intake side plates now carry the kicker, nose, bend, crest and bridge. The intake turns about a single hinge axis. The bumper apron turns about its own shaft through a 32-to-25 timing drive. It carries no roller. The shooter's two wheel banks remain separate from the intake.

[Assembly STEP](Lowline-Summit-F.step.gz) · [Part register](summit-f.json) · [STEP reimport](readback-f.json) · [Independent checks](checks-f.json)

## What moves

![Summit F fully deployed with five continuous rollers](intake-f.png)

In the Workbench inspector select **Controls → Detail → Full intake**. Drag the Intake slider through its travel. **Kicker bearing** frames the low shaft. **Hide guards** reveals the pulleys and their belt paths.

| Stowed | Mid-travel |
|---|---|
| ![Intake at its upper stop](stowed-f.png) | ![Both sides rotating with the kicker](half-f.png) |

Revision E carried the low roller on a separate articulated arm tied to a swinging bridge. The kicker and primary arm had different rotation centers. That layout lacked a documented team precedent. F removes the rocker, carrier and second rotation. Each moving side consists of one continuous 6 mm plate with five 22.225 mm bearing bores. A 40-tooth spur pair reverses the kicker drive. The 400 mm kicker belt and 350 mm bridge belt maintain constant center distances.

## Measured team geometry

![Measured outline of the Team 2910 side plate and roller axes](source-2910.svg)

- **Team 2910, 2026 Pivoting Intake Assembly.** [Source measurements](../../../src/lowline/source-2910.json) identify the STEP by hash, product definition 134277 and solid numbers. The floor roller 194, intermediate 168 and nose 239 all register in plates 254 and 258. Summit uses the measured underside curve from the low boss toward the nose and the exact 118.745 mm vertical drop. The horizontal distance increases from 127.17 mm to 159.77 mm for the 7 in ball. The as-measured horizontal distance produced about 27.5 mm of local compression in the initial model. The wider layout reduces that to 15.46 mm in the centered trial. The end radii and bearing seats have been adapted for Summit.
- **Team 1678, 2024 Epsilon E-0800.** [Source measurements](../../../src/lowline/source-1678.json) identify plates 111 and 128 and the four common roller bores. Summit uses the 6 mm gauge, full-width sleeves and continuous shaft support. It adds a fifth roller to carry the ball into the existing meter. The 2 in OD on all five surfaces and 21.2 in face width are Summit dimensions. The 1.25 in secondary roller option failed to deliver six balls through the opening in the trial.
- The records represent measured local STEP snapshots. Field configuration, competition performance and exact design intent are unconfirmed. The [geometry builder](../../../src/lowline/slapdown.cjs) and [registration tests](../../../src/lowline/slapdown.test.cjs) show the transfer and changes.

## Drive and load path

The fixed plates seat on chassis returns. Retained journals support both moving plates. The left input engages the moving cheek through a keyed flange and two dowels. The right motor drives the nose at 1:1, then the bend, crest and bridge. The counter-rotating kicker runs from the nose through a reversing jackshaft on the same cheek. Every working roller has a live half-inch hex shaft, end plugs, hollow aluminum core and a continuous bonded polyurethane sleeve.

The common hinge moves aft to X 4.5345 in and remains at Z 9.65 in. A rotation of 89.84375° packs the low roller inside the frame. This increases stowed height from about 25.55 to 31.60 in. Early trials hit the apron shaft and clamp servos. The final cheek has a relieved lower edge and a narrower upper neck. The rear frame tie, motor brackets, fence cutouts and two cover screws were also repositioned.

| Screen | Result |
|---|---|
| [STEP and mass](balance-f.json) | 1,060 component placements, 196 supplier placements, 20 motors. Dry estimate 87.99 lb with reserve and without battery or bumpers. Operating estimate 105.29 lb before game pieces. |
| [Swept clearance](sweep-f.txt) | 601 intake poses and 1,230 lift poses. No unresolved overlap candidates in the screened pairs. The kicker tread clears the front bumper by 0.35 in. |
| [Transport and lift](results-f.json) | 46 transport cases and 34 climb cases including failures and recovery. Automatic feed scored 18 of 18 across centered and ±0.75 in offsets. Nominal high and medium holds occurred at 9.59 and 9.02 s. |
| [Drive comparison](results-f.json) | Peak gravity load 26.30 N·m. With the same approach timing, 48:1 delivered only 16.76 N·m and failed to return. The simulated 96:1 drive delivered 33.52 N·m at 30 A and 79% efficiency. |
| [Power interruption](arrest-f.json) | Separate power-loss trials on both climb heights and two mass assumptions. |

## Independent geometry review

The reviewer recovered 21 selected occurrences directly from the exported STEP. All five roller axes registered in both plates. The reviewer recovered both lower contours and reversed the horizontal scaling. All 11 sampled points on each side matched the measured 2910 outline within 0.001 mm. The [independent report](checks-f.json) separates these checks from 159 interface checks on 132 regenerated CAD occurrences. The full native boolean check stalled at the bridge, so those pair checks use the original modeling solids.

In separate trials the reviewer repositioned individual STEP solids, measured the change after reimport and updated the contact geometry. Raising the kicker 35 mm increased its peak modeled force from 86.30 to 125.14 N. Raising it 80 mm increased force to 167.29 N and left four balls captured with zero released. Raising the bridge 35 mm also eliminated all six opening crossings. The reviewer recomputed roller contacts from 2,100 baseline samples and independently counted opening crossings. These interventions exercise the existing numerical solver. They do not establish physical performance or guarantee clearance throughout the whole robot.

## Remaining work

**Fabrication remains on hold.** The 96:1 reducer is a simulation target. The STEP still lacks that physical reduction. Verify its fit and load path, the tight journal fits, jackshaft support, shaft retention, bonded tread, available belt lengths, tension adjustment and real compression forces. The controller assumes a 0.90 s approach lead. A late deployment or a missed ball needs a separate recovery check.

The full-width roller increases exposure to low impacts. The 7.75 and 8.50 in bumper screens showed no roller-first contacts. At 6.55 in, 85 of 97 approaches contacted a roller first. The current bash bar cannot protect that low approach while retaining the demonstrated ball path. Impact strength, climbing safety and physical scoring reliability require hardware tests.
