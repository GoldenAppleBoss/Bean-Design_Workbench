# REEFSCAPE climb audit

The [FIRST manual](https://firstfrc.blob.core.windows.net/frc2025/Manual/2025GameManual.pdf) §§5.4.1, 6.3.5, 6.5 and 6.5.2 defines cage dimensions, setup and scoring. The six fixed stations use the welded field mesh. Each station gets its robot’s requested deep or shallow cage. A park-only station leaves its cage deep. The standing cage bottoms measure 80 mm and 764 mm in this mesh, within 2 mm of the manual. The original mesh always had a shallow middle cage.

A driver holds **C** or the **left stick button** in endgame. The robot presents the indicated bumper to its station, settles lateral and angle error, deploys the arm and latches before pulling. The preview uses the same mechanism and begins just outside the capture position. A deep team robot rotates the cage about the lower chain link. The rigid-grip solution moves the chassis and its collision body together. The practice robots use paired linkage hooks. Barge settlement checks wheel clearance, partner support and bumper overlap with the park zone. A qualifying hang replaces park.

## Competition footage

The table covers the 11 team builds on the 2025 roster. Open the timestamped broadcasts and watch the barge camera through the end of the match. The clearest cues are the bumper numbers, the position of the collector relative to the mast, the lower plate of the cage and the change in bumper angle as the wheels leave the carpet. Neighboring robots sometimes hide the latch. The mechanism references below fill in those details.

| Robot | 2025 match and start of clip | What to compare in Playground |
|---|---|---|
| 6328 Manta | [UNH playoff 11, 2:20](https://www.youtube.com/watch?v=ZOpEctepSZs&t=140s) · [Ballard final 1, 2:29](https://www.youtube.com/watch?v=75VhlPng-1Y&t=149s) | Watch red square up sideways. The cage swings almost flat and one end of the bumper rises. The short reversal onto the grapple comes from the team's build log. |
| 1678 SubLime | [Daly playoff 12, 2:31](https://www.youtube.com/watch?v=HdtI9R2CIS0&t=151s) | Look for the green mast at the inside of the red line. The cage end turns into view, then the chassis turns and the bumper levels out. |
| 3467 Baja | [UNH playoff 11, 2:20](https://www.youtube.com/watch?v=ZOpEctepSZs&t=140s) · [Ballard final 1, 2:29](https://www.youtube.com/watch?v=75VhlPng-1Y&t=149s) | Red at UNH and blue at Ballard. The short side approach ends with the folded robot pivoting under the turned cage. |
| 2056 Lightning | [Ontario Technology Q97, 2:44](https://www.youtube.com/watch?v=IwRrddpjUMY&t=164s) · [Daly Q91, 2:37](https://www.youtube.com/watch?v=VpqyoWAlQlA&t=157s) | The Ontario camera cuts to the outside red station. The blue roller bank projects over the bumper. The plate rises past horizontal, the bumper banks and the whole assembly continues to rotate. The model limits the twist to keep adjacent stations playable. |
| 2910 Spectre | [Einstein match 7, 2:33](https://www.youtube.com/watch?v=BCtjoVBL108&t=153s) · [Einstein final 1, 2:47](https://www.youtube.com/watch?v=uu-nA5ls44E&t=167s) | Watch the fast pull after 1323. The boom stays nested. The bumper swings through level and settles nearly flat with the cage end facing the camera. |
| 1323 Aurelia | [Einstein match 7, 2:33](https://www.youtube.com/watch?v=BCtjoVBL108&t=153s) · [Einstein final 1, 2:47](https://www.youtube.com/watch?v=uu-nA5ls44E&t=167s) | The coral assembly stays compact between the uprights. The cage rotates much farther than the body. Compare the earlier pull and smaller swing with 2910. |
| 118 Firefly | [Milstein final 1, 2:37](https://www.youtube.com/watch?v=PXkWAIUQXB4&t=157s) · [Arkansas final 2, 2:27](https://www.youtube.com/watch?v=berwY8F44Q4&t=147s) | Watch the outside red approach. The white pickup folds against the gold mast. The oblique cage and low chassis turn together after the lift. |
| 5940 Taiyaki | [San Francisco final 2, 2:28](https://www.youtube.com/watch?v=AIWx2SbTCIY&t=148s) · [Milstein final 1, 2:27](https://www.youtube.com/watch?v=2-97VHmbMW8&t=147s) | The robot squares to the rocking cage. The pickup stays stacked. The red bumper hangs low and tilted beneath the angled cage in San Francisco. |
| 254 Undertow | [Milstein Q38, 2:33](https://www.youtube.com/watch?v=ZKckHTz_o60&t=153s) | Follow red from the reef to the truss. The folded rear panel faces the camera on approach. The bumper banks slightly and turns into view during suspension. |
| 341 Miss Daisy XXIII | [Archimedes playoff 8, 2:28](https://www.youtube.com/watch?v=KrFLNBPoTs0&t=148s) · [Hatboro final 1, 2:21](https://www.youtube.com/watch?v=qQWzyFuX2J0&t=141s) · [Mid-Atlantic Q118, 2:25](https://www.youtube.com/watch?v=y-tecxNZu5c&t=145s) | The low harpoon end meets the cage squarely. The rails lean during acquisition. Partners obscure part of the pull, so the balance and vertical lift sequence follows the team's binder, pp. 44–48. |
| 4946 Vortex | [Einstein match 9, 2:30](https://www.youtube.com/watch?v=B7DLhxfu_W0&t=150s) | Look beside the center truss for the red 4946 bumper. The mast stays upright as the cage turns nearly horizontal. The bumper rotates toward the camera. |

## Mechanism references and limits

Faces use the simulation's coordinates. Positive X is the front and positive Y is the left. A driver may use a different convention. For example, 341 calls the climber side [the front](https://github.com/Team341/FRC2025-Public/blob/d7687079da0d0863cf31604b7e9762059888b5a5/src/main/java/frc/robot/subsystems/drive/Drive.java#L563), which is opposite the pickup and corresponds to negative X in this model. Manta and Lightning both have rear pickups, so the simulated left side is on the right when looking in the pickup direction.

The model uses the assembly orientation and published pivots where available. Travel, lean, swing, twist, drum dimensions, timings between stops and absolute angles are estimates. A single broadcast angle cannot determine them exactly. The same profile runs on both alliances even if the team changed hardware during the season. With a game piece still held, the scoring tool retains its loaded clearance pose.

The remaining four entries have no verified competition clip for the exact configuration. [FIRST describes climbing as an optional KitBot modification](https://www.firstinspires.org/community-blog/the-2025-kitbot). The stock configuration parks. Coral specialist, Algae specialist and All-rounder are fictional practice designs. Their alignment and motion are checked against their modeled hooks and the field geometry.

| Robot | Face in Playground | Evidence used |
|---|---|---|
| 6328 Manta | Left | The [team’s build log](https://www.chiefdelphi.com/t/frc-6328-mechanical-advantage-2025-build-thread/477314/323) describes the side grapple and guides. The pivot and rear intake use the supplied Manta mesh and [robot code](https://github.com/Mechanical-Advantage/RobotCode2025Public). |
| 1678 SubLime | Right | The [team overview](https://www.citruscircuits.org/2025-robot) identifies a separate algae intake and twin-wheel cage capture. The moving wheel and latch assembly is an adaptation of the Beta model. |
| 3467 Baja | Left | The [technical binder, p. 16](https://whsrobotics.org/2025techbinder.pdf#page=16) describes the spring barb and cage rotation. A [later build update](https://www.chiefdelphi.com/t/team-3467-2025-build-blog/473888/82) documents the change from strap to rope. The rig is added to the supplied Alpha mesh. |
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

The chain stays vertical. The robot and cage oscillate together around the lower eye and settle over 1.55 seconds. A completed lift earns points immediately and the last swing can continue during assessment. Unconstrained chain motion, ratchet failure, rope stretch, a second robot grabbing the same cage and arbitrary contacts with robot accessories are outside this model. The safety of a fabricated mechanism cannot be inferred from the preview.

Run `node reef-cage-checks.mjs` from `src/play` with the packaged meshes present. It checks all roster entries, simultaneous approaches on both alliances, mesh height, the final drive into the guides, grip position through the pull and swing, sampled chain clearance, collision pose, park eligibility, partial suspension and point totals.
