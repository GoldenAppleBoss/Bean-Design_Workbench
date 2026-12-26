# REEFSCAPE climb audit

The [FIRST manual](https://firstfrc.blob.core.windows.net/frc2025/Manual/2025GameManual.pdf) §§5.4.1, 6.3.5, 6.5 and 6.5.2 defines cage dimensions, setup and scoring. The six fixed stations use the welded field mesh. Each station gets its robot’s requested deep or shallow cage. A park-only station leaves its cage deep. The standing cage bottoms measure 80 mm and 764 mm in this mesh, within 2 mm of the manual. The original mesh always had a shallow middle cage.

A driver holds **C** or the **left stick button** in endgame. The robot presents the indicated bumper to its station, settles lateral and angle error, deploys the arm and latches before pulling. The preview uses the same mechanism and begins just outside the capture position. A deep team robot rotates the cage about the lower chain link. The rigid-grip solution moves the chassis and its collision body together. The practice robots use paired linkage hooks. Barge settlement checks wheel clearance, partner support and bumper overlap with the park zone. A qualifying hang replaces park.

## Evidence and assumptions

Faces below are relative to the simulated robot’s local axes. Positive X is front and positive Y is left. For example, Undertow has a rear floor intake. Team references establish mechanism type or layout. The CAD-supported pivots and team timing figures constrain the motion. The precise lineup, cage twist, chassis lean, pull distance and timing between mechanical stops remain estimates. Face choices without an explicit team orientation follow the location of the climber in the supplied model. There is no frame-by-frame reconstruction of every competition revision.

| Robot | Face in Playground | Evidence used |
|---|---|---|
| 6328 Manta | Left | The [team’s build log](https://www.chiefdelphi.com/t/frc-6328-mechanical-advantage-2025-build-thread/477314/323) describes the side grapple and guides. The pivot and rear intake use the supplied Manta mesh and [robot code](https://github.com/Mechanical-Advantage/RobotCode2025Public). |
| 1678 SubLime | Right | The [team overview](https://www.citruscircuits.org/2025-robot) identifies a separate algae intake and twin-wheel cage capture. The moving wheel and latch assembly is an adaptation of the Beta model. |
| 3467 Baja | Left | The [technical binder, p. 16](https://whsrobotics.org/2025techbinder.pdf#page=16) and [build log](https://www.chiefdelphi.com/t/team-3467-2025-build-blog/473888/71) describe the spring barb, strap and cage rotation. The rig is added to the supplied Alpha mesh. |
| 2056 Lightning | Left | The [technical binder, p. 17](https://2056.ca/wp-content/uploads/2025/05/OPR25-2056-Technical-Binder.pdf) and A60 assembly locate the winch, side arm and guides. The Playground match mesh is rotated 180° from the drawing frame. The ratcheted pull is modeled at 0.87 s. |
| 2910 Spectre | Rear | The [team’s explanation](https://www.chiefdelphi.com/t/2910-cad-and-tech-binder-release-2025/500310?page=14) and [engineering overview](https://www.linkedin.com/pulse/how-frc-team-built-2025-world-championship-robot-onshape-0rkjf) describe high single-pipe capture, shoulder rotation and a carriage that travels aft. Capture through lift takes 1.5 s. |
| 1323 Aurelia | Left | The [technical release](https://www.chiefdelphi.com/t/1323-2025-tech-binder/500435) and existing assembly notes inform the powered cage hoop and separate algae brace. |
| 118 Firefly | Left | The [team release](https://www.chiefdelphi.com/t/2025-robonauts-cad-and-code-release/502317) and binder describe the revised intake wheels. The magnet and latch are visual models. |
| 5940 Taiyaki | Right | [BREAD](https://www.team5940.org/2025) describes the centering spear and Dyneema-driven twist. The modeled lift interval is 1.5 s. |
| 254 Undertow | Right | The [technical binder, p. 17](https://media.team254.com/2025/09/985607eb-2025-Tech-Binder-254.pdf#page=17) specifies a deployed roller claw, two 4-inch flex wheels, single-pipe latch and winch. |
| 341 Miss Daisy XXIII | Rear | The [release](https://www.chiefdelphi.com/t/500739) and [binder](https://drive.google.com/file/d/1iKZZWQoEGuDlWmwzl61e7Nzo4c3IQF_k/view) inform the sprung harpoon. The simulated tension and lift take 3 s together. |
| 4946 Vortex | Left | The [binder](https://www.chiefdelphi.com/uploads/short-url/1EXbd0W1SarZod0NlxAfatGysac.pdf) and roster study inform the cage jack. Its pivot and stroke are inferred. |
| 2025 KitBot | Park | The [KitBot](https://www.youtube.com/watch?v=ViJPiD9gEjc) roster configuration has no climber. |
| Coral specialist | Front | Practice design with paired shallow-cage hooks, worth 6 points. |
| Algae specialist | Front | Practice design with paired deep-cage hooks, worth 12 points. |
| All-rounder | Front | Practice design with paired deep-cage hooks and a separate lift stroke, worth 12 points. |

The chain is held vertical and the capture path is constrained after alignment. Free swinging, ratchet failure, rope stretch, a second robot grabbing the same cage and arbitrary contacts with robot accessories are outside this model. The safety of a fabricated mechanism cannot be inferred from the preview.

Run `node reef-cage-checks.mjs` from `src/play` with the packaged meshes present. It checks all roster entries, simultaneous approaches on both alliances, mesh height, grip position through the pull, sampled chain clearance, collision pose, park eligibility, partial suspension and point totals.
