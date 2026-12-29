# FRC Subsystem Best Practices from Championship-Level Teams

Dec 3, 2026 · @Cooper Meitz

> Cooper's standing instruction (2026-12-14): this document is Crayonana's
> source document for FRC mechanism-design learnings. It is consulted
> BEFORE EVERY ACTION — every CAD review, every crayon CAD job, and every
> Team BEAN design answer. When a rule from this doc is applied, name the
> team/mentor, season, and source as the doc does.

## How to use this doc and who counts as elite

A source counts as elite here only with a world title or Einstein final, a Championship division win, or sustained top-tier results.

- The bar. Seventeen teams and fourteen named mentors qualify. Team records were checked on each team's The Blue Alliance history page and against Wikipedia's Championship table.
- Division winners without titles are labeled. 6328 won divisions in 2022, 2023 and 2024 (TBA 6328). 2056 won nine divisions and reached the 2016 Einstein final (TBA 2056). 3476 won five divisions (TBA 3476). 604 won divisions in 2017 (Houston), 2022 and 2024 and played Einstein each time without reaching the final (FRC Events 604). None has a world title.
- 604 speaks for teams without a machine shop. 604 builds with hand tools, a drill press, a miter saw and about ten 3D printers. It models before it prototypes, buys its gussets and simulates all its code (Scrappy, Not Crappy, slides 6–7). Rules 604 itself calls hot takes are labeled that way.
- Split years. 2017–2019 had two Championships, Houston plus St. Louis or Detroit, so a title from those years is one of two that season. 2020 and 2021 had no on-field Championship (Wikipedia).
- Reading a bullet. Each bullet names the team or mentor, the season, the numbers and the source. Computed marks arithmetic on published tooth counts, not a team claim.
- Game-specific advice carries its season and the principle that transfers.
- Affiliations. Chief Delphi posters usually speak for their team, but their roles are self-described. Anything not confirmed on an opened page is marked unverified.
- Agreement is one lineage. Mike Corsetto (1678 head coach) credits Karthik (1114 lead mentor 2004–16) and 254 for much of his material (1678 2018 deck). Count their agreement as one school, not three votes.
- Era. Most numbers come from the 2022–2026 swerve and brushless era. Older advice is labeled with its year.

## 2022–2026 Championship results (Houston), verified on TBA event pages

| Year | Game | Winning alliance | Einstein finalists | Source |
|---|---|---|---|---|
| 2026 | Rebuilt | 4414, 1323, 4065, 1538 | 2910, 2046, 868, 4206 | TBA 2026cmptx |
| 2025 | Reefscape | 1323, 2910, 4272, 5026 | 1690, 4414, 2073, 5166 | TBA 2025cmptx |
| 2024 | Crescendo | 1690, 4522, 9432, 321 | 254, 1323, 294, 1189 | TBA 2024cmptx |
| 2023 | Charged Up | 1323, 4414, 4096, 2609 | 5460, 125, 870, 2590 | TBA 2023cmptx |
| 2022 | Rapid React | 1619, 254, 3175, 6672 | 1577, 4414, 2539, 4099 | TBA 2022cmptx |

## Universal design rules

Mike Corsetto's five Golden Rules anchor the elite consensus: build less, copy proven designs, and finish by day 29 to leave time for iteration.
Corsetto (1678 head coach; 1678 champion 2015) teaches them in 1678's Strategic Design fall workshop. His decks from 2018, 2022 and 2024 list the same five.

1. Keep It Simple Silly. Build inside your team's real capability, because simple is robust and function beats form.
2. Steal From The Best, Invent the Rest. Study game history and simple winners such as 2056, 610, 973 and 330 before inventing anything.
3. Use a Proven (for you!) Drivetrain. Run a drivetrain you already know so build time goes to mechanisms. Since the 2024 deck, that means COTS swerve built in the offseason.
4. Rolly-Grabbers. Use continuous roller intakes, because they give a far larger acquisition zone than claws, hooks or scoops.
5. Fail Faster! Call the robot finished by day 29, then spend days 29–45 testing, breaking and fixing it.

Bryan Culver's 971 workshop deck gives a six-rule version that adds touch it, own it and mechanically aligned scoring (971 deck). Treat the 1678 decks as the canonical five.

- Do few things at 10/10. Karthik (1114, champion 2008) gives a robot 30 units: three tasks at 10/10 beat five at 6/10 (Heard, Simplicity in Design).
- Count complexity. Adam Heard (973 lead mentor 2008–19, three titles) scores designs by DOFs, servoed DOFs, hand-offs and coordinated motions. He prefers flywheels and conveyors over catapults, and notes teams seldom regret building too simply (Simplicity in Design).
- Let the schedule drive design. Heard targets a running drivetrain by day 9 and a finished robot by day 29. He cuts scope early when the team slips (same deck).
- Specialize on purpose. Corsetto's 2024 deck says decide what the robot does before how: read the rules, then price each task in points and difficulty (2024 deck). Heard relays Corsetto's habit of celebrating every task the team skips.
- Analyze in points per second. Culver (mentor on 148's 2018 title team) sums action times into cycle times. He then finds each game's critical point, such as gears over fuel in 2017 (971 deck).
- Turn goals into timed requirements. 254 (champion 2022) set 2025 targets: intake deploy under 0.5 s, elevator extension under 1 s, climb engage and winch under 1 s each (254 2025 binder).
- Decide with numbers, not votes. JVN (148 mentor) ranks specs as Wish, Prefer or Demand and scores concepts in weighted objective tables (JVN design-process paper).
- Prototype geometry first. Corsetto's 2024 priority order is geometry, component choice, architecture, then cycle time. He tells teams to test prototypes hard (CD FIRST Canada panel).
- Keep geometry simple. Corsetto (2022) wants the fewest DOFs, a low CG, symmetry, and mechanisms inside the frame perimeter where possible (2022 deck).
- Build an alpha robot. 1678's 2024 schedule finishes an alpha by day 14 (2024 deck). 254 built its 2025 AlphaBot in one week (254 2025 binder).
- Practice driving. Corsetto's 2018 deck ranks a good driver above a good robot and reserves days 29–45 for driving and testing (2018 deck).
- Model first, prototype only what you can't model. 604 (division winner 2017, 2022, 2024; no title) ranks modeling as the cheapest design step, prototyping as dearer and integration as dearest. It prototypes only things like deformable game-piece contact, and calls prototyping arms and elevators a waste of time, a 604 hot take that differs from 1678's prototype-heavy schedule (Scrappy, Not Crappy, slides 20 and 24).
- Check tipping in every pose. 604's 2023 "Tippy G" sheet computed CG and wheelbase for each configuration. It required tipping to need more than 1.2 g of acceleration or more than 360°/s of turning. It ruled out four-plus concepts, and the robot never tipped fully extended (slide 21).
- Pick ratios from a motion model. 604's 2024 model combined a trapezoidal profile, stator-limited torque, voltage-limited speed and gravity, and the profile limits went straight into code. It produced the team's fastest mechanisms; 604 also recommends ReCalc (slide 22).
- Design around the bottleneck. In 2026 the serializer, not the intake or launcher, capped balls per second, so 604 designed every other subsystem around it (604 2026 release).

Watch out: 1678 switched its 2024 intake on community hype without prototyping and later called that a huge mistake (1678 Iterating a Design deck). Corsetto also warns that teams over-commit after kickoff weekend (CD panel). Disagreement: Culver allows a wide, high-risk prototyping path if it has resources and a backup plan, which strains strict simplicity (971 deck).

## CAD release and review readiness (Team BEAN standard)

This section is Team BEAN's own standard, not championship consensus. It is distilled from GPT-6.3 Astra's graded CAD reviews of Team 2974's offseason release and Team 1833's own 2026 shooter and intake (Dec 17, 2026), where the same release failures cost points in both reviews. Elite sources are cited where they back a rule; the rest is our methodology, labelled as such.

- **The active configuration must show a complete torque path.** Every driven pulley and sprocket active, power traceable from motor to game piece by someone who did not design it. Suppressed driven components are a release blocker, full stop: 1833's intake snapshot had both 32T driven pulleys and both 42T pivot sprockets suppressed with their belts and chains active — two P0 findings that capped an otherwise well-sized design at C+ 79.
- **Verify transmissions by reconstruction.** Compare measured center distances against theoretical belt/chain/gear geometry. Agreement within about 0.001 in is strong evidence of deliberate design: four of 1833's transmission relationships (shooter primary drive, intake belt, chain and spur pair) reconstructed within 0.0005 in, the most impressive quantitative finding in either review. A mismatch means the layout was eyeballed.
- **A release snapshot carries zero unresolved errors.** Run the error filter before calling anything a release: failed replicates and mate connectors (1833's shooter snapshot had five error entries; its intake had a persistent MAXPlanetary connector error) mean the assembly on screen may not be the assembly that regenerates.
- **Mass properties must be trustworthy before review.** Assign materials to everything — a missing-material warning means the reported mass is understated (2974's wrist, 1833's hood panel). Isolate the subsystem before quoting its weight: 1833's shooter assembly reported 53.1 lb because it contained the imported drivetrain and electronics. Report stationary, translating and rotating mass separately, plus CG at full extension.
- **Model the game-piece path explicitly.** One dimensioned section through acquisition, transfer and scoring, showing compression, wrap and handoff at every contact. Neither 1833 subsystem yielded a verifiable FUEL contact model, and 2974's hopper was too undefined to approve — for mechanisms that live on compression and friction, this section should be the easiest evidence to produce.
- **First contact is a designed sacrifice.** The leading element is protected, sacrificial, or replaceable in minutes. 254 chose its 2024 intake architecture around anticipated collision exposure (254 2024 binder); 2910 set an eight-minute replacement target for exposed intake components (2910 2025 binder). The failure pattern is 1833's intake: the primary roller is the first thing that hits a wall, unprotected, and replacing it needs partial tray disassembly. Run timed replacement drills (roller, belt, shaft) before the design is called done.
- **Hard stops are geometry, not intentions.** Model deployed and retracted mechanical stops; a limited mate documents intent but stops nothing. Heard's elevator guidance recommends deliberate hard stops on continuous elevators (2025 FIRST Mentor Conference Elevators workshop); 1833's 540:1 intake deployment and 2974's continuous elevator both had none identifiable, leaving impact loads headed for gearboxes and chains.
- **Name your positions.** Named configurations for starting, intaking and scoring poses, with the extended pose's mass and CG readable. 2974's assemblies had no named positions and no extended configuration, so extension behaviour could not be verified at all; 1833's intake, with four named configurations, was the positive example.
- **Belt termination and tensioning are mechanisms, not labels.** Show the adjustment and how it locks. A long custom belt needs a procurement and splice plan: 1690's 2025 belt splice delaminated twice, once on Einstein (1690 2025 release), and 2974's differential elevator runs a single 8,320 mm loop whose tensioning could not be established from the CAD.
- **Validation caps the grade.** Both reviews reached the same headline: CAD sophistication had outpaced demonstrated operation under load. No review grade survives contact with an untested mechanism, so budget the cycles up front — Astra's proposed acceptance bars were 1,000 loaded wrist cycles without binding, 500 full-stroke elevator cycles, and 98 of 100 representative game-piece transfers.

Watch out: a clean-looking assembly can still be a broken release — visible belts and chains say nothing about whether their driven components are active (1833 intake). And a snapshot grade grades the released CAD state, not the physical robot; say which one a finding is about.

## Drivetrains

Every elite team checked ran COTS swerve from 2022 to 2026, and free speed fell from 18 ft/s to about 13–16 ft/s.

| Team (credential) | Year | Module | Drive ratio | Free or configured speed | Frame | Source |
|---|---|---|---|---|---|---|
| 6328 (division winner 2022–24, no title) | 2026 | SDS MK5i / MK5n R1 | 7.03:1 | 14.5 ft/s, capped at 13.8 | 26.5 x 27.5 in | code |
| 2910 (champion 2025) | 2026 | MK5n R1 (ReBlitz) | 7.03:1 | ~16.3 ft/s | 22.25 x 21.75 in module centers | rebuild binder, 2910 #184 and code |
| 4414 (champion 2023, 2026) | 2026 | Not published | 7.67:1 | Not published | Not published | 4414 binder |
| 254 (champion 2022) | 2025 | WCP X2i, 10T X1 | ~7.67:1 | ~13.2 ft/s | 29.5 x 29.5 in | binder, code |
| 1323 (champion 2023, 2025, 2026) | 2025 | WCP X2 | Not published | 16.1 ft/s | 28 x 28 in | binder |
| 2910 | 2025 | MK4i through district championship, prototype MK5 at Worlds | 7.03:1 | ~14.4 ft/s | 22.75 x 20.75 in module centers | 2910 #140 and binder for revisions, code for values |
| 1678 (champion 2015) | 2025 | WCP X2t | 6.48:1 | ~15.2 ft/s computed, code sets 19.4 | Not published | team page for module (1678-2025-base), code for ratio |
| 6328 | 2025 | SDS MK4i L3 | 6.12:1 | ~15.4 ft/s | 28 in wide | code |
| 254 | 2024 | SDS MK4i L3, Kraken FOC | L3 | 18 ft/s | 27 x 27 in | binder |
| 254 | 2022 | SDS MK4i L3, Falcon 500 | L3 | 18 ft/s | 2x1x1/16 in tube | binder |

- Choose swerve to beat defense. 254 dropped West Coast Drive in 2022 after about 20 years, citing maneuverability and dodging defense (254 2022 binder).
- Gear for your average cycle. 254 geared its 2025 swerve for short cycles, trading top speed for acceleration (254 2025 binder).
- Buy modules for grip and robustness. In 2025, 254 left SDS MK4i for WCP X2i to get a 2 in wide grippier wheel and a gear-driven azimuth (254 2025 binder).
- Learn swerve before kickoff. Corsetto's 2024 deck says buy SDS or WCP modules, build them in the offseason, and budget programming and driver time (1678 2024 deck).
- Counter tipping three ways. 254 grew to a 29.5 in square frame in 2025. 2910 added a 10 lb brass ballast bar and drivebase-mounted arm gearboxes (Onshape case study). 1678 capped speed at half or less when tippy (1678 DriveConstants).
- Drop the belly pan and center the battery. 254 hung a 1/8 in belly pan 1/2 in (2024) and 5/8 in (2025) off the floor (254 2024 binder).
- Set slip current by test. AdvantageKit's template has you push into a wall and raise current until the wheels slip (AdvantageKit swerve template). 254 ran 120 A stator slip current and a 60 A steer supply limit in 2025 (254 code).
- Budget the battery live. 6328's 2026 code sets each module's drive supply limit between 5 and 35 A. It keeps voltage above 7.0 V and the main breaker from tripping (6328 CurrentLimits.java).
- Recharacterize wheel radius often. Effective radius ran 1.90–1.99 in on nominal 2 in wheels in five elite 2025–26 codebases. 6328 automated a spin-in-place routine in 2024 so it re-measures often (6328 2024 #264).
- Run odometry fast and paths gently. Use 250 Hz odometry on CAN FD (AdvantageKit template). 1678 ran 2025 paths at 85% speed and 70% acceleration, with a 15 cm/s final approach (1678 DriveConstants).
- Make bumpers firm and low. 254's 2025 analysis says out-position rather than push, and keep bumpers low so they don't ride up (254 2025 binder). In 2024 it backed the bumper with 1/4 in plate and a 1x1 7075 bar (254 2024 binder).
- Gear for your sprint distance. 604 (division winner 2017, 2022, 2024; no title) geared its 2025 WCP X2i swerve 5.9:1 for an average sprint of about 18 ft. It chose a 29 in frame for stability when reaching high (604 2025 release). Its 2026 code runs 6.48:1 with a 40 A drive supply limit and a 20 A reduced mode (604 2026 code).
- Size the frame to the mechanism. 604 shrank to a 27 in square frame in 2026 so its round serializer bucket fit without custom modules or chamfered corners. Internal crossbars made separate battery and swerve compartments (604 2026 release).

Watch out: Rigid camera mounts on 6328's module tops broke about once per practice in 2024; flexible mounts fixed it (6328 #414). A loose gear-change bolt cost 6328 a module for a whole 2026 match, so Loctite every module bolt (6328 #573). Disagreement: 1678's ~19.4 ft/s in 2025 bucks the low-gearing trend. Static stator limits near slip (254, 2910) compete with battery-aware budgets (6328). 2910 used MK5n R2 on Blitz and R1 on ReBlitz. The 2026 code comment conflicts with the team publications. Verify the installed module and rollout for each event.

## Intakes

Elite intakes are full width and own a piece on contact; 254 (champion 2022) required its 2025 intake to deploy in under 0.5 s.

- Write touch it, own it as numbers. 2910 (champion 2025) required pickup in any orientation, against a wall, and at 50% drive speed. Parts outside the bumper had to be replaceable within 8 minutes (2910 2025 binder).
- Go full width. 254 ran two 30 in over-bumper intakes in 2022 (254 2022 binder). Andrew Torrance (posts 254's binders) makes maximum width his rule #3 (CD post #15, 2023).
- Pick over or under the bumper by expected contact. 254 went over the bumper in 2022 and 2025, but under it in 2024 for midline collisions (254 2024 binder). Game-specific (2024 midline auto race). Principle: choose the architecture that survives the contact you expect.
- Size roller speed from drive speed. Torrance's rule #1: a single top roller needs at least 2x robot top speed, because a rolling ball's top moves at 2x. Use 80% of free RPM in the math (CD post #15).
- Maximize grip, not squeeze. Torrance (2023) pairs the grippiest materials with only enough force to lift the piece. Add compliance for rigid pieces; use rigid rollers on soft ones (CD post #15).
- Copy proven roller builds. 254 used silicone over foam. The 2025 binder lists polycarbonate cores while the front roller account describes an aluminum base (254-2025-roller). Verify the revision, finished OD and wear. On 1323 the 2 in upper flex wheels and lower Cat Tongue tube were separate (1323-2025-centering).
- Funnel with the first roller. 254 (2024) used 2 in mecanum wheels as the front roller to pull Notes in and push them sideways to center (254 2024 binder).
- Get roller height right. 1678 (champion 2015) swapped one 4 in roller for two 2 in rollers in 2023 so cones stopped tipping (1678 Iterating a Design).
- Deploy fast with a motor. 254 (2025) deployed with a Kraken X44 through about 43:1 (computed) in about 0.15 s (254 2025 binder).
- Choose collapse or stiffness. 254 required passive retraction in direct hits in 2022 and floated its 2025 front roller on a sprung plate. 4414 (champion 2023, 2026) gave each 2026 side its own motor so one side can collapse alone (4414 thread p.6).
- Armor rigid intakes. 2056 (nine-time division winner, no title) says a rigid intake needs a 2x2 crash bar, because a 2x1 bent in 2022 (2056 2026 thread).
- Sense and auto-stow. Torrance's rule #5: zero deploys with a hall sensor and auto-stow on a beam break (CD post #15).
- Keep a backup path. 254 (2025) kept a passive human-player funnel in case the floor intake broke (254 2025 binder).
- Let rollers flex, and drive each side alone. 604's (division winner 2017, 2022, 2024; no title) 2024 polycarbonate rollers bent more than half their diameter in hits. So 604 skipped full-width hex, which would have bent for good, and used short shafts on 3/8 in bearings and spacers. Its deploy chain still snapped and axle bolts sheared (604 2024 thread #5). Its 2026 intake drove each arm with its own Kraken X44, could flex from stop to stop, and used polycarbonate arms instead of SRPP so belt center distance stayed fixed (604 2026 release).
- Shape funnels so gravity clears jams. 604 (2025) shaped its funnel so a sideways piece balances on a high point and gravity tips it upright before any roller touches it. It built the funnel from 4 mm corrugated plastic to save weight (604 2025 thread #28).

Watch out: 1678's 2023 intake proved far too weak until square tube replaced round (1678 deck). 6328 (division winner 2022–24, no title) scrapped a 2026 four-bar after many week-0 joint failures (6328 #636). 4414's shared belt jackshaft slipped under impact. Disagreement: 254's shipped multi-roller intakes ran about 0.8–1.1x drive free speed (15 ft/s against 18 and 13.2 ft/s), not 2x. Treat 2x as the single-roller default.

## Elevators

Adam Heard's 2025 FIRST Mentor Conference Elevators workshop sets the elite default: a two-stage 2x1 tube cascade on COTS blocks, geared for 0.5–1.5 s.
Heard (973 lead mentor 2008–19, champion 2011, 2017, 2019; 254 mentor 2019–22) posted the slides in his workshop thread. Only the slide text was reviewed here, not the video.

- Start from COTS. Use 2x1 tube, COTS bearing blocks, cascade rigging and no more than 2 stages. Copy a kit or 1678's public CAD from 2018–2025 instead of making custom blocks (slides; thread p.3).
- Overlap stages 6–8 in. On a continuous rig, give every stage its own deliberate hard stop (slides).
- Stop carriage racking. Either the bearings or the rigging must resist twist. Wide elevators need rigging on both sides (slides).
- Know the cascade trade. Each cascade stage is a gear-up: 2:1 for two stages, 3:1 for three. Load at the carriage is the carriage plus half the earlier stage (slides).
- Climb on the first stage. That stage gives a free reduction, which 973 (2018) and 1678 (2019) used for climbing (slides).
- Match rigging to the stage. Run chain at high tension on the primary cascade stage. Use Dyneema rope on every other stage and on continuous rigs. Keep belts for continuous rigs inside the tubes (slides).
- Tension twice. Take up slack with a ratchet drum or clamp, then add a spring for dynamic slack. Keep path length constant over the travel (slides; CD 1678 tensioning thread).
- Gear for 500–1500 ms. Full travel faster than 500 ms is not useful. A Kraken in brake mode holds a robot with about 1 V; keep normal holding below that (slides).
- Brace in straight lines. Avoid torsion and bending load paths. His stiffness target, 13.23–20.56 Hz, mirrors team numbers 1323 and 2056 and may be partly a joke (slides).
- Zero every match. Use the motor's encoder and zero it against a hard stop before each match (slides).
- Give wires their own lane. Route wires only where you would put your fingers. Clamp energy chain in a dedicated channel and don't overfill it (slides).
- Add a brake if it lifts the robot. 254 (champion 2022) used a pneumatic ratchet in 2019 to hold the robot without stalling motors (254 2019 binder). Game-specific (2019 HAB climb). Principle: hold body weight mechanically.
- Stiffen a single stage for precise control. 604's (division winner 2017, 2022, 2024; no title) 2025 single-stage elevator used 2x2 uprights, a top crossbar gusseted both ways, and chain on both sides to stop carriage twist. It ran 3:1 on two Kraken X60s for 28 in of travel; the stator limit planned at 40 A ended at 80 A (604 2025 release).
- Pin the chain clamp. 604's chain-to-carriage block holds #25H chain with three 4-40 screws plus three press-fit 3 mm dowels that take the shear. A 1/8 in pin won't fit between #25H links (604 2025 thread #22).

| Team, season | Stages and rigging | Drive | Speed | Zero, hold and limits | Source |
|---|---|---|---|---|---|
| 254, 2025 | 2-stage continuous; 9 mm HTD belt inside tubes; SDS blocks | 2 Kraken X60, 11:50 to 36T pulley drums | ~52 in in ~0.3 s | Hall sensor at stow; kG 0.325 V; 70 A supply | binder, code |
| 1678 (champion 2015), 2025 | 2-stage continuous; Dyneema rope* | 2 Krakens, 3:1 to printed 36T pulley* | Not published | 7075 plate as hard stop | 1678 robot page, CD release |
| 6328 (division winner 2022–24, no title), 2025 | 3-stage cascade, tilted | 2 Krakens, torque-current control | Profile 2.0 m/s, 4.0 m/s² | Stall-home at −4 V; 80 A supply, 40 A after 1.5 s | Elevator.java, IO file |
| 4414 (champion 2023, 2026), 2023 | Continuous; belts inside tubes | Not published | Described as very fast | Almost no maintenance all season | CD p.7 |
| 254, 2019 | 1-stage; #25 chain with turnbuckle | 3 775pro, 29.87:1 | ~5.47 ft/s | Pneumatic ratchet brake | 2019 binder |

*Rope and ratio details come from a poster whose 1678 affiliation is inferred, not verified.

Watch out: A bearing block flew off 6328's elevator mid-match in 2025; they re-tapped for larger bolts. A snagging cable chain became split loom (6328 thread p.20). Spliced belts on 1690 (champion 2024) delaminated twice in 2025, once on Einstein (1690 #26). Heard warns that bolting crushes thin tube and that tilted elevators pop carriages when hit. Disagreement: 254's ~0.3 s full travel beats Heard's 500 ms floor. 254 and 4414 run belts in tubes, while 1678 runs rope.

## Arms and pivots

Elite arm pivots use big reductions, about 44:1 for light wrists and 55–230:1 for long arms, ending in a big chain or sector stage.

| Team, season | Joint | Motor | Total ratio | Final stage | Source |
|---|---|---|---|---|---|
| 971 (champion 2009), 2023 | Proximal / distal | 1 Falcon each | 55.42:1 / 105.86:1 | 95/96T #35 sprockets; distal by cable capstan | 971 2023 doc |
| 6328 (division winner 2022–24, no title), 2023 | Second joint | NEO | 228:1 | Chain to 64T sprocket | 6328 #137 |
| 2910 (champion 2025), 2023 | Telescoping-arm pivot | 4 Falcons | ~110:1 | #35 chain | 2910 #33 |
| 1323 (champion 2023, 2025, 2026), 2025 | Pivoting elevator | Kraken X44 per gearbox | 182.25:1 | Horizontal to vertical in ~1 s | 1323 binder |
| 2056 (nine-time division winner, no title), 2025 | Arm | Kraken X44 | 59:1 | #25 chain | 2056 2025 binder |
| 254 (champion 2022), 2025 | Wrist | Kraken X44 | ~43.9:1 (computed) | 10DP sector; 210° in ~0.2 s | 254 2025 binder |

- Mount motors low and chain to the joint. 254 (2019) used a 12:36 #35 chain final stage on its shoulder to absorb shock (254 2019 binder). 971, 1323, 2056 and 2910 also keep gearboxes low and stationary.
- Prefer chain to belt on pivots. 2910 chose #35 chain for stiffness in 2023 (2910 #20). 1323 stopped using belts on rotating mechanisms by 2025 (1323 #49).
- Size sector gears generously. Adam Heard (973 lead mentor 2008–19) suggests about 3/4 in face width per side for a heavy arm. Chain failures usually land in the cheap chain (CD #82, 2025).
- Tension the final chain. 1323 (2025) pulls a needle-bearing idler, a trick copied from 971 (1323 #50). 2056 (2025) slides a dead axle in slots with jack screws (2056 #30).
- Remove backlash in hardware. Austin Schuh (971, 2017) uses oversized hex, slightly tight gear centers and a tensioned chain last stage. His target is 1/16 in at a 3 ft arm tip (CD Belts vs Gears).
- Avoid planetaries and spline at the joint. 6328's 2023 MAXPlanetary and MAXSpline joint had lash and spring. A custom 228:1 spur gearbox fixed it at a weight cost (6328 #137).
- Use dead axles on thin-section bearings. 2910 (2023) pivoted on two X-contact bearings around a large dead axle (2910 #49). 254 (2019) chose round arm tube to resist side loads (254 2019 binder).
- Set a stiffness target. 971 (2023) required its arm's first mode above 4 Hz and second above 10 Hz (971 2023 doc).
- Counterbalance only when motor-limited. 254 (2019) used 130 lb and 40 lb gas springs with 775pros (254 2019 binder). 2910 never considered one with four Falcons in 2023 (2910 #65).
- Read the joint directly. 254 (2025) reads a CANcoder at 1:1 from a magnet glued in the axle plug (254 Q&A #129). 6328 (2023) seeds from the absolute signal, then runs on quadrature (6328 #103).
- Characterize in current. 6328 (2024) ramps current with the arm upright for kS and horizontal for kG plus kS (6328 2024 #236).
- Add software E-stops. 6328 (2023) stops if a joint is 5° past a limit or 20° off setpoint for 1 s (6328 #179).
- Plan multi-joint moves in joint space. 6328 (2023) optimized paths with voltage capped at 10 V and keep-out zones (6328 #58). 2910 waits for the shoulder before extending (2910 #9).
- Make extension limits geometric. 604's (division winner 2017, 2022, 2024; no title) 2025 arm cannot break extension limits in any pose, with no software help. It ran 51:1 on a Kraken X60, tuned for 90–180° moves, with a shimmed gearbox. It was planned as two motors at 35 A but detuned to one motor at 100 A so it would not flip the robot (604 2025 release).
- Keep thin-tube pivots from crushing. 604 (2025) put a printed block inside the 1/16 in wall tube so tightening the sprocket bolts can't crush it. A small gusset on the hex takes the chain pull off the single bolt hole (604 2025 thread #20).
- Take inertia about the pivot. Onshape reports moment of inertia about the center of mass by default. 604 measured about the pivot mate connector with the end effector included, about 1 kg·m², then matched the sim to the robot so one gain set runs both (604 2025 thread #48).

Watch out: 6328's #25 elbow chain snapped twice in 2023; it moved to #35 with better tensioners (6328 #175). 254's 2025 carriage tube ends split from impacts, so plug them (254 Q&A #129). 1678's (champion 2015) printed sector gear skipped in 2024 until it used 971's profile (1678 #68). 254's AlphaBot found coordinated arm-plus-elevator scoring slower than driving straight in. Disagreement: 2910 (2023) and 2056 (2025) used motor encoders with hard-stop homing, not absolute encoders (2910 #85). 2056 also found gravity feedforward unnecessary on its short arm.

## Four-bars and linkages

Elite teams now use four-bars mostly to deploy intakes; 6328 (division winner 2022–24, no title) and 2910 (champion 2025) dropped theirs in 2026.

- Use a linkage only when geometry demands it. 254 (champion 2022) used a non-parallel four-bar in 2020 to angle rollers for pickup and stand them up when stowed (254 Dreadnought Q&A p.2).
- Drive the linkage from a remote jackshaft. 254's 2025 intake used a gear-driven linkage, about 43:1 on an X44, deploying in 0.15 s. It is lighter than chain and needs no tensioning (254 Q&A p.6).
- Level a wrist with a virtual four-bar. 254's 2019 wrist chain (#25H with turnbuckle) kept the wrist level as the arm moved (254 2019 binder).
- Hard-stop both ends. 254 (2020) and 1678 (champion 2015) in 2022 stop plate on plate at deploy and stow. Impact then bypasses the cylinder or gearbox (FRCDesign 1678 2022, secondary source).
- Protect pneumatic rods. 6328 (2022) deployed with the cylinder retracted so side loads could not bend the rod (6328 2022 p.2).
- Build pivots as a bolt-and-standoff stack. 254 (2025) uses a 1/4-20 button head, fender washers, and an anodized standoff slightly longer than the plate as the bushing. It avoids shoulder bolts, which are weak at the thread undercut (254 Q&A #102).
- Match pivot hardware to duty. Adam Heard (973 lead mentor, 2018) accepts bolts for light pivots that move a few degrees. Use bearings or bushings for high load, speed or duty cycle (CD Pivots?).
- Design collapse geometry deliberately. 1690 (champion 2024) puts the wall contact above the driving pivot and keeps the arm angle under 180°. A low current limit plus a fast ratio lets the motor act as a spring (CD Self-Collapsing 4 Bar).
- Use over-center locks on purpose. 254's 2019 climber linkage went over center to lock yet stayed retractable. Its 2025 front roller rides a bi-stable sprung plate (254 2025 binder).
- Don't over-reduce deploys. 2910 cut its 2026 intake pivot from 90:1 to 40:1 for faster deploys (2910 2026 p.2).
- Lay out with sketches. Heard's 973 RAMP video teaches linkage layout with sketches. It is widely recommended but was not reviewed for this doc (CD linkage thread).
- Drop the linkage when the game stops needing it. 604 (division winner 2017, 2022, 2024; no title) used a non-parallel four-bar for light, long reach in 2023 (604 2023 release). In 2025 it left arm and wrist unlinked, because no constant wrist angle was needed. Each joint goes to its own setpoint behind a clearance check (604 2025 thread #37).

Watch out: 2910's 2026 polycarbonate links fractured, deploy chains broke, and an axle bolt sheared. It rebuilt with 0.6 in billet 7075 and used the bumper as the hard stop (2910 2026 p.2). 6328's 2026 four-bar failed at week 0 from too many joints, so it went to a slap-down (6328 p.32). 3476 (division winner 2023, no title) sheared screws in a 3-stage VersaPlanetary four-bar gearbox in 2018 finals (3476 Gnaraloo). Disagreement: 1690 collapsed by design with no maintenance, while 2910 blamed half-compliance for its failures. 2056 (nine-time division winner) chose a 2025 slap-down because four-bars are weaker to side hits (2056 p.3). 254 used shoulder bolts in 2020 but now advises against them.

## Rack and pinion and linear slides

In 2026 rack and pinion became the elite default for linear intakes, but no elite team used racks for elevators or telescopes.

| Team, season | Rack | Pinion and drive | Guide | Source |
|---|---|---|---|---|
| 4414 (champion 2023, 2026), 2026 | Two 1/4 in polycarbonate plates, 10DP teeth on both | One Kraken X44 per side, all gears | Bearing stack | CD p.6 |
| 2056 (nine-time division winner, no title), 2026 | 1/4 in polycarbonate rack plus a 1/4 in structural layer | 12T 8DP, 20° PA; X44 via 8:40 20DP | Not published | binder p.8 |
| 254 (champion 2022), 2026 | Two 1/4 in SRPP plus 1/8 in titanium (second-hand, unverified) | Not published | Teflon tape (unverified) | CD Overload p.6 |
| 1690 (champion 2024), 2026 offseason | 5 mm 6061 plates | Lantern (pin) gear for a small pinion | Not published | CD Blitzer |

- Use racks for short, hit-prone strokes. Game-specific (2026 Rebuilt linear intakes). Principle: racks suit short strokes that must backdrive under impact; belts, chain and rope suit long ones (4414 p.6).
- Make plastic teeth big and wide. Tyler Holtzman (2056 lead design mentor) chose 8DP at 20° in 2026 for stronger teeth that a 1/8 in endmill can cut (2056 p.2). 4414 cured chipping by toothing both stacked plates.
- Pick polycarbonate for plastic racks. 4414 (2026) rejected SRPP, fearing permanent set and delamination at the teeth (4414 p.6).
- Capture the rack, let the rest flex. 4414 rides each rack on a bearing stack and leaves the plates unbolted along their length as a leaf spring (4414 p.6).
- Make the current limit the fuse. 2056 (2026) runs a low stator limit so impacts push the intake in instead of stripping teeth (2056 binder).
- Drive each side separately. 4414's 2026 shared belt jackshaft slipped under hits. One motor per side, all gears, fixed it (4414 p.6).
- Check retracted packaging first. 6328's (division winner 2022–24, no title) 2026 rack had nowhere to go when retracted and hit its launcher plates (6328 #643).
- Profile and home simply. 2056 (2026) uses Dynamic Motion Magic with separate extend and retract speeds, plus a manual homing button (2056 binder). 2910 (champion 2025) homed its 2023 telescope into hard stops at low voltage (2910 p.5).
- Rig telescopes as cascades. 2910's 2023 telescope ran belt on stage 1 and Dyneema on stage 2. It moved stage 1 to chain after belt breaks (CD Telescoping arms #3).
- Consider elevator-style arms instead. 2910 now often recommends them over nested telescopes, since they are easier to build with COTS parts (CD #3).
- Use belts, not sprocket racks, for fine telescopes. 4481 (champion 2019 Detroit) found its 2023 sprocket rack noisy and coarse. An internal tensioned belt fixed it and cut arm mass from 18.75 to 12.5 kg (4481 p.4).
- Slide short carriages on bearings and Teflon. 254's 2024 amp carriage moved 17 in in under 1 s on 1x1x1/16 in tube (254 2024 binder).
- Spring-return light slides. 604's (division winner 2017, 2022, 2024; no title) 2026 hopper slides out with the intake and returns on surgical tubing. It is laminated corrugated plastic, with 0.090 in polycarbonate sandwiched around the slots for a low-friction slide that won't deform (604 2026 release). Its 2023 handoff slider also gave way in head-on hits (604 2023 release). No 604 rack-and-pinion material was found.

Watch out: 254's first 2026 rack, 3/8 in polycarbonate with titanium teeth, reportedly kept breaking (second-hand, unverified). 254's hopper-floor cam follower slipped out of its track until fully captured; game-specific (2026) (254 Overload p.6). 2910's 2026 collapse-by-current-limit chain drive broke repeatedly because limits were poorly tuned (2910 p.6). Disagreement: 4414 uses polycarbonate, while 254 reportedly moved to SRPP with titanium. Adam Heard's (973 lead mentor) rigging list leaves out rack and pinion entirely (Heard slides).

## End effectors, wrists and grippers

Elite end effectors are current-limited roller claws with compliant wheels, passive alignment, a hard stop for position, and a possession sensor.

- Use compliant wheels and a hood. 254 (champion 2022) held 2025 coral with a 4 in 60A flex wheel under a 0.035 in polycarbonate hood (254 2025 binder).
- Align passively. 254's 2025 Flying V wedge guides the effector onto the scoring pipe. Its AlphaBot dropped coral without such compliance (254 2025 binder).
- Stop the piece on a hard stop, confirm with a sensor. 254's coral overshot its Banner sensor unpredictably in 2025. A hard stop gave a repeatable position, and the Banner confirms possession (254 Q&A #34).
- Don't trust velocity sensing with light compression. 6328 (division winner 2022–24, no title) could not detect 2025 coral by roller slowdown. A LaserCAN fixed it at once (6328 #403).
- Manage hold current. 6328's 2023 gripper used a 40 A limit. It kept requesting 12 V for 0.6 s after a grab, then held at 1.35 V (6328 #173).
- Route sensors through CAN. 1323 (champion 2023, 2025, 2026) wired 2025 Banners through a CTRE CANdi, which detected faster than roboRIO inputs (1323 thread).
- Put wrist motors upstream. 254 (2019) mounted the wrist motor on the carriage and drove it by #25H chain (254 2019 binder). 2056 (nine-time division winner) belted its 2025 gripper motor back to cut pivot moment (2056 2025 binder).
- Consider a differential wrist. 1323's 2025 wrist used two 61.6:1 gearboxes in the carriage, printed bevel gears and 3.5 in X-contact bearings. Hard stops cap twist at 200° (1323 #67).
- Read the wrist at 1:1. 254's 2025 wrist (X44, ~43.9:1 computed) swung 210° in about 0.2 s, read by a 1:1 CANcoder (254 Q&A #129).
- Keep wires serviceable. 6328 (2023) moved arm wires out of tubes and ran CAN one way up the arm, terminated at the end (6328 #137). 1323 drove its end-effector motor by PWM to avoid a CAN stub (1323 #12).
- Make the effector a swap unit. 971 (champion 2009) clamped its 2023 effector with 13 screws and swapped the arm with 6 (971 2023 doc). 254 (2025) swaps effectors at the wrist-plate joint.
- Game-specific (2023 cones and cubes; 2025 coral and algae). Principle: compliant wheel, passive guide, hard stop and sensor work for any piece.
- Leave the top open. 604's (division winner 2017, 2022, 2024; no title) 2025 gripper had an open top, so it could not snag the reef and coral could rotate on exit. That allowed a shallower scoring angle with more depth tolerance. Independent left and right rollers turned coral sideways for stacking (604 2025 release).
- Buy beam breaks that work in sunlight. In 2024, 604 moved from cheap garage-door sensors to Banner Q2X through-beams, the smallest it found that work in direct sun. The beam trips only when coral is fully held; algae is detected by motor stall (604 2025 thread #25).

Watch out: 254 dropped its 2023 over-center Pinchy Claw after a month for durability and engagement failures (254 Q&A #31). 971's 2023 GT2 wrist belts skipped (moved to HTD), and clamped pulleys slipped (moved to through-bolts). Adam Heard (973 lead mentor) reports a 2025 claw hitting reef poles about 8 times a match, needing sensor guards (CD #22). Disagreement: 6328 first skipped an effector sensor in 2023 to remove a failure point, while 254 and 1323 rely on one (6328 #77).

## Shooters, flywheels, hoods and turrets

Elite shooters are designed backward from the ball flight needed; 254 (champion 2022) demanded over 90% upper-hub accuracy in 2022.

| Team, season | Turret bearing | Drive | Range | Position sensing | Source |
|---|---|---|---|---|---|
| 4414 (champion 2023, 2026), 2026 | Bearing stack on shoulder bolts | 1 Kraken X44, 55.7:1 | Not published | Not published | 4414 binder |
| 254, 2024 | 8 in ID thin-section | 1 Kraken, ~46:1 (computed) | 720° | Two encoders at 1:1 and 1:2.3 | binder |
| 254, 2022 | 12 in ID Kaydon, clamp rings | 1 Falcon, 45:1, custom hex | Likely ±120° (garbled in text) | 3 hall sensors | binder |

- Choose spin on purpose. 254 matched a 9 in flywheel to 1.75 in back rollers for zero spin, cutting 2022 bounce-outs. In 2024 it ran top and bottom wheels differently so Notes flew flatter (254 2024 binder). Principle: pick spin from how the piece behaves.
- Use the least compression that works. davepowers (6328, division winner 2022–24, no title) ran about 0.9 in at the 2026 hood roller. More compression meant more slowdown between shots (6328 #250).
- Start hood rollers near half speed. 6328 and 4414 both geared 2026 hood rollers to about 50% of flywheel surface speed (6328 #683; 4414 binder). Treat this as a starting point to test.
- Add inertia, not contact. 4414 (2026) used 0.25 in copper flywheels plus mass disks. 6328 added a 1.5 lb, 6 in ring spinning at 2x drum speed (6328 #683).
- Direct-drive with several motors. 4414 drove a 3 in flywheel 1:1 with four X44s in 2026; 6328 drove a 4 in drum 1:1 with four X60s (4414 binder).
- Fix the feed before the flywheel. 6328 found feed rate and kicker slowdown changed 2026 shots. Its 2024 tests fired 25 shots per variable at a 24 in grid (6328 2024 #79).
- Gear the hood heavily and remove lash. 254's 2024 hood used one Kraken, a sector gear at about 132:1 (computed), and shims on hex (254 2024 binder). 4414's 2026 hood ran 85.3:1 on doubled 1/8 in 7075 to survive trench hits.
- Model the shot, then compress it. 4414 (2026) swept physics-based shots, kept the most error-tolerant one, and stored 2nd-order polynomials (4414 binder). 1690 (champion 2024) fit a drag and Magnus simulation in 2022 (1690 slides).
- Aim from pose, not pixels. 1690 (2024) subtracts robot velocity from the shot vector. It fires only when every subsystem is within about 10 cm at the target (1690 slides).
- Add a turret when shooting on the move matters. 254 chose turrets in 2022 and 2024 for that reason and capped drive acceleration while shooting (254 2022 binder). 1678 (champion 2015) aimed its 2022 robot with heading snaps instead (1678 2022 thread).
- Decouple feed from aim. 254's 2024 feeder rolled Notes around the turret, so the shooter could point anywhere (254 2024 binder).
- Budget current. 4414 geared its 2026 swerve 7.67:1 partly to lower current draw while launching (4414 binder).
- Measure what a turret costs. 604's (division winner 2017, 2022, 2024; no title) 2026 prototypes fed about 15 balls/s single-file against about 23 full-width. It still chose a single-stream turret so it could shoot and feed while moving (604 2026 release).
- Build the turret bearing from plates. 604's 2026 turret rides on a stack of polycarbonate and aluminum plates. Printed PETG spacers set the clearance by trial without remaking big parts, plus plenty of grease (604 2026 thread #15).
- Fire only inside tolerance and with fresh vision. 604 (2026) shoots only within 0.8 m/s of exit speed, 3° of launch angle and 5° of yaw, with a recent image of 2+ tags; feeding shots use looser bands (604 2026 code). An offline Monte Carlo search picks the angle and speed pairs least sensitive to error (604 2026 release).

Watch out: 6328's over-compressed 2024 prototype threw Notes only inches, and light 2026 flywheels sagged once two balls were in the system (6328 #250). 254's 2024 shooter was a second revision. 254's 2024 binder lists SRX encoders on the turret, but its code names CANcoders. Disagreement: spin choice differs by game piece. Turret versus drivetrain aiming depends on whether you must shoot while moving.

## Indexers and game-piece handling

Elite indexers funnel a wide intake into single file and run each stage faster than the last; 254 (champion 2022) doubled speed in 2025.

- Accelerate at each stage. 254 ran its 2025 intake at about 15 ft/s and indexer at about 30 ft/s. Its handoff target was under 0.5 s (254 2025 binder).
- Cut wheel rims and slick the walls. 254 used cut-rim flex and star wheels in 2025 and Teflon-taped 1/16 in polycarbonate walls in 2024 (254 2024 binder).
- Make it reversible. 254's 2024 feeder used two Krakens so it could reverse jams. 2056 (nine-time division winner, no title) gives its 2026 driver a purge button that reverses every roller (2056 2026 thread).
- Center with wide grippy wheels. 254's 2022 serializer used two 6 in grip-taped polycarbonate wheels at 6:1 per side, then passive rollers (254 2022 binder).
- Sense every stage. 254 put Banner beam breaks at the indexer front and rear in 2025 and counted balls with three in 2022. The triggers drive a state machine that auto-stows and hands off (254 2025 binder).
- Bridge dead spots passively. 6328 (division winner 2022–24, no title) added a 1/8 in polycarbonate ramp between kicker and indexer in 2026 (6328 p.24).
- Let the feeder meter the rate. 4414 (champion 2023, 2026) clutched its 2026 rotor so it could slip. It delivered 12–14 balls/s, with the shooter feeder setting the pace (4414 p.6).
- Pin pulleys on splines. 4414's SplineXL pulleys sheared often in 2026 until dowel pins were added (4414 p.6).
- Store away from the active intake. 254 stored the first 2022 ball on the side opposite the active intake (254 2022 binder).
- Delete the indexer when holding one piece. 2910 (champion 2025) made its 2025 intake the scorer (2910 2025 binder). 1323 (champion 2023, 2025, 2026) handed coral straight to the end effector.
- Write the job down first. Game-specific (2022 color sorting; 2026 hoppers of 85+ balls). Principle: list what the indexer must store, orient, meter or sort before designing it.
- Bring the capture point to the piece. 604's (division winner 2017, 2022, 2024; no title) 2026 serializer spins a paintball-style rotor in a round bucket. Rotor and up-feed have separate motors, so their speed ratio tunes in software, and omni wheels on the side rollers cut forces on the balls (604 2026 release).

Watch out: 4414's jammed balls spun in place until slightly higher compression let one ball climb (4414 p.6). 2056 called current-limit tuning its biggest first-event obstacle in 2026. Disagreement: 2056 abandoned a no-storage direct-feed design in 2026 because its average throughput lagged hoppers. 2910's 2025 champion carried no indexer at all.

## Climbers and endgame

Elite climbs fell from under 10 s in 2022 to about 1–1.5 s by 2025, using spring deploys, passive latches and Dyneema winches.

| Team, season | Target | Deploy | Capture | Winch | Hold | Source |
|---|---|---|---|---|---|---|
| 254 (champion 2022), 2025 deep cage | Engage and winch under 1 s each | 30 lbf gas spring | Two 4 in flex wheels into a latch | X60, 224:1, on belly pan | Ratchet and pawl | binder |
| 2910 (champion 2025), 2025 | ~1.5 s total | Carriage on the arm | Compliant wheels into one-way latches | Arm pulls down | Latches lock | Onshape |
| 254, 2024 chain | Under 2 s, 16 in up | 15 lb gas springs | 3/16 in hooks with long lead-in | Dyneema on 1/2 in hex, ~1 s | Kraken brake mode | binder |
| 254, 2022 traversal | Under 10 s | 30 lb gas spring, pin-pull cylinder | Spring latch plates | Elevator, 1 Falcon at 41:1, 11 in/s | Tensile strap | binder |

- Deploy with stored energy. 254 used gas springs, constant-force springs or surgical tubing in every climber from 2022 to 2025 (254 2022 binder).
- Pull the bar into a passive latch. 254 and 2910 both drove wheels in 2025 that forced the cage into one-way latches (254 2025 binder).
- Confirm capture in software. 2910 (2025) checked climber wheel velocity and current before pulling down (2910 thread).
- Grab above the CG. 2910 grabbed near the cage top so the chain stayed above robot CG (Onshape). Game-specific (2025 deep cage). Principle: keep the hang point above CG.
- Hold mechanically after power-off. 254 relied on brake mode in 2024 but added a ratchet and pawl in 2025 to stay up after the match (254 2025 binder).
- Use air for fail-safe hangs. 2056 (nine-time division winner, no title) ran two 1.5 in bore, 10 in stroke cylinders in 2024, about 200 lb total. A single-acting valve retracts them on power loss for a post-buzzer climb (2056 2024 binder).
- Put the winch low. 254 moved its 2025 winch to the belly pan for a lower CG (254 2025 binder).
- Design for swing loads. 1678 (champion 2015) dented and nearly split 1/16 in wall climber tubes in 2022, then added clamp plates (1678 2022 thread).
- Plan the pit reset. Corsetto (1678 head coach) had 1678 add a protruding shaft in 2022 so the crew resets the climber with a drill (same thread).
- Time it for real. A third-party timing of 2022 traversal climbs gave 254 4.76 s and 1678 5.07 s from carpet to the top rung (CD timing thread).
- Ask if the climb pays. 4414 (champion 2023, 2026) lists no climber in its 2026 binder (4414 binder). 6328 (division winner 2022–24, no title) dropped its 2026 climber for weight (6328 #947).
- Model the climb, then prove it small. 604 (division winner 2017, 2022, 2024; no title) sized its 2019 HAB 3 climb with static trig, including tolerances and CG, and checked it on a small prototype. It worked on the first try and every try after (Scrappy, Not Crappy, slide 23).
- Keep climbers light. 604's 2025 climb weighed about 3.5 lb with its motor. It deployed on surgical tubing and retracted through a 15:1 winch plus a 2:1 pulley on one Kraken X60 (604 2025 release).

Watch out: Thin-wall climber tubes dent under dynamic loads (1678, 2022). A poster linked to 4522 (champion 2024) reported bearing derailment and mast bowing from an elevator-integrated climber until a week-4 rebuild; affiliation unverified (CD reliable elevator). Disagreement: 254 held with brake mode in 2024 but a pawl in 2025. The 2026 champion skipped the climb entirely.

## Electrical, pneumatics, sensors and controls

Most elite electrical failures are bad connections, not bad parts, so champions treat crimps, strain relief, CAN and USB links as match-critical.

- Buy real crimpers and tug-test. bbonner (6328 electrical mentor; 6328 division winner 2022–24, no title) lost a 2022 match to an undersized 6 AWG crimp. 6328 bought a hydraulic crimper and tug-tests every crimp (6328 #103).
- Keep moving runs unbroken. JoeyD (runs 254's CheesyCare, self-described) bans splices and Wagos in moving cable. Fill energy chain to about 60%, with a strain-relieved break point at one end (CheesyCare 2025).
- Solder or latch CAN. CheesyCare (2024) advises soldering CAN except at service points and checking the terminator first (CheesyCare 2024). 118 (champion 2015) built a custom star-topology CAN board in 2023 (118 release).
- Glue friction-fit plugs. CheesyCare (2024) hot-glues USB, Ethernet latches and Spark MAX connectors (CheesyCare 2024).
- Treat the CANivore USB as a weak link. A bumped CANivore cable can cut power to every roboRIO USB port. Secure both ends and avoid unshielded log-drive extensions (CheesyCare 2026). jonahb55 (6328 software) plans no CANivore on 2027 robots (6328 #62).
- Limit every motor. 254 (champion 2022) put 40 A breakers on all 19 motors in 2024. Its code set stator limits of 80 A elevator, 120 A intake, 150 A climber and 160 A shooter (254 2024 Constants).
- Run a battery program. 6328 (2024) requires at least 100% and at most 0.020 Ω on a Battery Beak before each match. It discharge-tests at about 22 A to 10.8 V and buys new competition batteries yearly (6328 battery slides).
- Log battery IDs. 6328 (2022) scans a QR code on each battery into every match log (6328 #112). CheesyCare (2024) retires batteries after about 3 years.
- Use air only for two-position, fail-safe moves. 254's 2022 robot ran a REV Pneumatic Hub, single-acting valves and 2 tanks for its four-bar intakes (254 2022 binder). Adam Heard (973 lead mentor) said in 2024 that motors usually win at high levels (CD #5).
- Use simple digital sensors. 254 (2025) pairs Banner beam breaks for piece state with hall sensors for re-zeroing and CANcoders on joints (254 2025 binder).
- Gate vision. 254 (2025) accepts Limelight poses only after tag-count, area and ambiguity checks, and cools its Limelight 4s with fans (254 2025 binder).
- Fight static. CheesyCare (2026) saw Pigeons reset mid-match. Bond intakes to the chassis, not power, and shield sensitive electronics (CheesyCare 2026).
- Log every input for replay. 6328's AdvantageKit records all inputs each loop (AdvantageKit). 6328 replayed a 2022 defense match to retune vision weights.
- Raise odometry rate. 6328's test showed 250 Hz cut final-position spread from 0.180 m to 0.028 m versus 50 Hz (AdvantageKit odometry).
- Weight sensors by trust. 1690 (champion 2024) scores each sensor's uncertainty and drops skidding modules after collisions above 2 g (1690 slides).
- Test like a match. CheesyCare (2024) drops each side about 6 in, 3–4 times, while watching status lights. Keep a drive-forward fallback auto (CheesyCare 2025).
- Close loops on the motor controller. 604 (division winner 2017, 2022, 2024; no title) requires onboard Motion Magic, so a roboRIO loop overrun can't drive a mechanism into a hard stop at full speed. It also loads auto paths while disabled after a 200+ ms delay at auto start (604 2025 thread #44).
- Simulate before the robot exists. 604 simulates physics, motors and vision, builds features in sim on weekdays with pull-request review, and tunes on the robot at weekends (Scrappy, Not Crappy, slides 36–39). In 2025 its subsystems ran in sim by late January, and the real robot scored fully automated by mid-February (604 2025 thread #46).
- Automate scoring for one driver. 604's 2025 single-button scoring hit 547 of 549 on L2–L4 (99.6%). Its lesson was to lock out scoring when no tag has been seen (604 2025 release). 604 won Championship Autonomous Awards in 2024 and 2026 (FRC Events 604).

Watch out: A pulled driver-station Ethernet cable killed a robot on Einstein in 2026 (CheesyCare 2026). 6328 had a 2023 CAN wire break inside intact insulation (6328 #209). Disagreement: 6328 (2021) used ferrules sparingly, while CheesyCare (2026) wants crimped ferrules in Weidmuller terminals (6328 #274). CheesyCare's CANivore cable advice reversed between 2025 and 2026.

## Materials, fasteners and manufacturing

Elite structure defaults to 2x1x1/16 in aluminum tube with 1/4 in polycarbonate at impact points, using 1/8 in wall only where stiffness demands it.

- Default to 1/16 in wall. Adam Heard (973 lead mentor 2008–19) used 1/16 in wall almost exclusively in 2012. A 1/8 in wall is about twice as heavy but not twice as strong (CD frame thread).
- Thicken only for a reason. 254 (champion 2022) used 3x1x1/8 in rails in 2025 to lower its belly pan to 5/8 in. Its elevator stayed 2x1x1/16 in with tube plugs (254 2025 binder).
- Bolt through thin tube with backing. Heard (2014) warns rivets are weak in tension and impact. Bolt through the tube with a backing plate or crush tube (CD #7).
- Rivet shear joints, bolt impact joints. 2056 (nine-time division winner, no title) rivets 1/8 in gussets with 1/4 in rivets at 1-1/4 in spacing. It bolts baseplate corners (2056 2024 binder). 6328 (division winner 2022–24, no title) stopped riveting after 2024 joints loosened (6328 #807).
- Never rivet hung bumper mounts. Heard (2024) says rivets have almost no impact strength next to alloy bolts (CD #447).
- Standardize fasteners. Heard's 973 standardized on #10-32 screws and 3/16 in rivets in 2014 so every tool matches (CD #20).
- Threadlock and mark. 6328 Loctites every swerve bolt after one backed out in 2026 (6328 #573). 118 (champion 2015) torque-stripes un-Loctited fasteners and washers every avionics bolt (118 2024 release).
- Spread load on polycarbonate. 254 (2025) uses 1/4-20 bolts, aluminum spacers and fender washers so 1/4 in plates don't crack (254 2025 binder).
- Try bent sheet metal. 6328 built its 2026 robot almost entirely from 0.063 and 0.090 in 5052, with dimpled lightening holes (6328 #874).
- Outsource cutting when it is fast. 2056 moved all 2026 laser cutting and forming to Fabworks. Parts arrived in under 3 business days with flange tolerance under 0.005 in (2056 2026 binder).
- Print the right parts. 2056 (2026) prints PA-CF pulleys and brackets. 254 printed a 14:510 hood sector in 2022 (254 2022 binder). Heard (2023) adds bolts or pins, since keys shear out of prints (CD #3).
- Use weak practice parts as early warnings. 1323 (champion 2023, 2025, 2026) found 2025 PETG practice parts failed before Onyx competition parts, exposing weak spots sooner (1323 thread).
- Design for swaps. 2910 (champion 2025) removes its 2025 arm with one bolt and re-zeroes on hard stops (Onshape). 1678 (champion 2015) repaired its swappable 2024 intake 50+ times (CD panel).
- Build spares in the main pipeline. 6328 (2025) subsystem leads list likely-to-break parts and order spares as tracked project cards (6328 #483).
- Jig-drill tube. 604 (division winner 2017, 2022, 2024; no title) drills tube on a drill press through pinned jigs to within ±0.01 in, and cuts it in miter-saw jigs to 0.01–0.02 in (Scrappy, Not Crappy, slides 8–9). Printed jigs wore out, so it now uses aluminum jigs with bushings (Scrappy thread #19).
- Buy gussets and skip skeletonizing. 604 orders Fabworks gussets on Monday and gets them by Saturday. A 1/8 in plate with a motor doubler weighed the same as a skeletonized 1/4 in plate at under half the cost. 604's hot take is that skeletonizing and FEA waste design time and napkin math is enough (slides 10–11).
- Print solid, in the right plastic. 604 prints structural PETG at 100% infill and treats it like billet. It prints hex bores without inserts; 1/2 in hex holds at about 3:1 from a Kraken with stator limits (Scrappy thread #7). It avoids PLA, which sags in a hot car, and unreinforced nylon. It accepted printed gearbox plates on its 2024 climber because they carried only gear and motor loads, but won't print structural members (Scrappy thread #8).
- Plug tubes with TPU. 604's 2024 talk said tube plugs should be metal, but by 2026 it had run printed 95A TPU plugs for years (100% infill, 4 walls), replacing them every 1–2 events. PETG roller plugs shattered in 2024 (604 2026 thread #6).

Watch out: 254's 2025 carriage tube ends split under impacts; plug or crush-tube them (254 Q&A #129). 1678's 2024 polycarbonate-and-aluminum laminate buckled (1678 deck). 2910 found polycarbonate cracks at holes, worse with the wrong Loctite (2910 p.6). Disagreement: 2056 rivets while 6328 refuses to. Heard favors 1/16 in wall, while 254 and 2056 run 1/8 in frames.

## Sources and credentials

This doc cites 17 teams and 14 named mentors; team records come from The Blue Alliance (604's from FRC Events and Statbotics), while most mentor roles are self-described.

| Name | Credential |
|---|---|
| 254 Cheesy Poofs | Champion 2011, 2014, 2017 (St. Louis), 2018 (Houston), 2022; Einstein finalist 2019, 2024 |
| 1323 MadTown | Champion 2019 (Houston), 2023, 2025, 2026; Einstein finalist 2024 |
| 4414 HighTide | Champion 2023, 2026; Einstein finalist 2022, 2025 |
| 2910 Jack in the Bot | Champion 2025; Einstein finalist 2018 (Houston), 2026 |
| 1690 Orbit | Champion 2024; Einstein finalist 2016, 2025 |
| 1678 Citrus Circuits | Champion 2015; Einstein finalist 2014, 2017 (Houston); 11 division wins; Einstein every Championship 2013–2024 |
| 973 Greybots | Champion 2011, 2017 (Houston), 2019 (Houston) |
| 148 Robowranglers | Champion 1993, 2008, 2018 (Houston) |
| 118 Robonauts | Champion 2015; Einstein finalist 2017 (Houston); division winner 2025 |
| 971 Spartan Robotics | Champion 2009; division winner 2019 |
| 1114 Simbotics | Champion 2008; Einstein finalist 2010, 2014 |
| 4522 Team SCREAM | Champion 2024 |
| 4481 Team Rembrandts | Champion 2019 (Detroit) per Wikipedia; not checked on TBA |
| 6328 Mechanical Advantage | Division winner 2022, 2023, 2024; no title |
| 2056 OP Robotics | Nine division wins (2010–2026); Einstein finalist 2016; no title |
| 3476 Code Orange | Five division wins, latest 2023; no title |
| 604 Quixilver | Division winner 2017 (Houston), 2022, 2024; played Einstein each time but never the final; no title. Championship Autonomous Award 2024, 2026 |
| Mike Corsetto | 1678 mentor since 2008, head coach by 2022; presents the Strategic Design workshop |
| Adam Heard | 973 lead mentor 2008–2019 (three titles); 254 mentor 2019–22 (2022 title); now 581 and GreyT/WCP |
| Karthik Kanagasabapathy | 1114 lead mentor 2004–2016 (2008 title) |
| John V-Neun (JVN) | 148 mentor and lead engineer (self-described); exact years unverified |
| Austin Schuh | Long-time 971 controls mentor; profile now lists 4646; role in 2009 title unverified |
| Bryan Culver | Mentor on 148 (2018 Houston title) and 971 (2019 division win); self-reported |
| Tyler Holtzman | 2056 lead design mentor since 2007; self-reported |
| Andrew Torrance | Posts 254's binders; 254 mentor per FRCDesign (unverified) |
| JoeyD | Runs 254's CheesyCare event-help group (self-described) |
| bbonner | 6328 electrical mentor (self-described) |
| jonahb55 (Jonah Bonner) | 6328 software lead and AdvantageKit author (self-described) |
| davepowers | 6328 mentor and build-thread author (self-described) |
| Eugene Fang | 604 alumnus; software, controls and strategy mentor; co-presented Scrappy, Not Crappy; Woodie Flowers Finalist 2024; The Blue Alliance developer |
| James Best | 604 alumnus; mechanical, electrical and manufacturing mentor; co-presented Scrappy, Not Crappy; Woodie Flowers Finalist 2025 |

Other team posters: rsiwinski (254); Nuttyman54, Sudhir (2910); Korny, Alongo, HarelKor (1690); Khalsa (2056); Gausseuler (4414); johnH7, yashsethu (604). All self-described in their teams' threads. Linked in each section.

Source documents:
- 1678 Strategic Design fall workshop decks, 2018, 2022 and 2024 (Wayback copies; the workshop video was not watched).
- Adam Heard, FMC 2025 Elevators slides and CD thread; the video and 973 RAMP videos were not watched.
- Adam Heard, Simplicity In Design, 1678 Fall Workshop.
- Bryan Culver, 971 workshop deck; JVN, design-process paper.
- 254 technical binders: 2019, 2022, 2024, 2025, plus the 2025 Q&A thread.
- Champion binders: 2910 2025, 1323 2025, 4414 2026, and the Onshape case study on 2910.
- 2056 binders: 2024, 2025, 2026.
- 971 2023 technical documentation; 1690 pose-tracking slides; 1678 Iterating a Design deck.
- 6328 Open Alliance build threads (2025, 2026), AdvantageKit docs and battery training slides.
- CheesyCare most-common-issues threads: 2024, 2025, 2026.
- Public robot code from 254, 6328, 1678, 2910 and 3476.
- 604: Scrappy, Not Crappy slides (2024 FIRST Mentor Conference) and its CD thread; CD release threads for 2023, 2024, 2025 and 2026; public code. Videos and Onshape CAD were not reviewed.
