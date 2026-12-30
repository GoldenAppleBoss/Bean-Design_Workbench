# Playground referee for earlier games

The same 60 Hz referee receives AI and driver contacts. It groups continuous contact by robot pair and rule, tolerates three missing solver frames, and makes an independent check on each side of the pair. Paused, disabled and demonstration frames do not accumulate violations. A protected climb credit only supplies the difference between the protected value and what the robot actually earned.

All Playground games share the [hold warning and clearing countdown](referee.md). Continuous restraint for 1.5 seconds triggers the warning. Drivers must separate the bumpers by at least 6 ft and maintain the gap for 1.5 seconds to reset the count. This simulator convention overrides game-specific reset times. Call thresholds and awards still depend on the selected game.

## 2025 REEFSCAPE

The [FIRST game manual](https://firstfrc.blob.core.windows.net/frc2025/Manual/HTML/2025GameManual.htm) defines field zones in section 5.2 and contact rules in sections 7.4.1–7.4.4. The referee uses the 93.5-inch hexagon across flats and the 46-inch width across the Barge. G403 and G421 require the full bumper to clear the opposite edge. A second robot across that edge starts G421 immediately, followed by a major after each additional three seconds. G425 uses six feet for more than three seconds to reset the pin count.

G405 and G418 check the opposing cages against their moving pivots and robot envelopes. G420 uses a raised gripper in the net opening. G427 checks the protected robot's footprint. G428 additionally protects cage contact in the last 20 seconds, including the time between initial hook contact and locking. A single incident can meet both G427 and G428. A shared Coral or Algae can transmit zone or cage contact. G426 checks sustained closure of the Processor or all three Cage approaches.

G409 counts each type separately. A loose piece inside the bumper footprint must move with the robot for 30 consecutive frames to be treated as trapped. G410 requires an opponent touching a scored L1 tube immediately before it loses trough support for nine frames. The simulator has fixed L2–L4 placements. G412 applies to launched Coral. The ordinary guided branch and short trough placements remain legal. In physical season qualifications G410 grants Coral RP and G418 or G428 grants Barge RP.

## WCP Hero Heist

The [WCP game manual](https://docs.google.com/document/d/1nNpAchUD-hpe1uz8j9genUILXjWeNt5UqWTSC6C7gyg/edit?tab=t.0) shows the zones on pp. 7–8 and the class limits and rules on pp. 18–22. The colored Home tape is at the opposite end from the squad's own Tower. G04 uses the side of the actual contact point in auto. G11 requires a sandwich against another object and gives one technical foul after three seconds. G12 checks for sustained closure of both Collector approaches. G14 checks Home, Collector and the last 20 seconds at the Tower. Tower protection grants a high climb worth 50 in total. G15 includes the reserved CHOPSHOP panel. G21 checks the full footprint and both diagonal tape seams at release, once per launched piece.

## Crystal Caverns

The project includes Team 2485's manual transcript in `Crystal/manual.txt` and the field drawings in `Crystal/p-08.png` and `p-09.png`. The [v2 manual](https://www.scribd.com/document/1092575169/V2-Crystal-Caverns-Game-Manual-2-pdf) carries over unspecified rules from REBUILT. Tape extents in the simulation come from field solids 1019, 1027–1031 and 1034–1035. Rule 4 protects the part of a robot inside the tape. The referee checks the solver contact point at the Cave, Cave Exit, Mine and Classifier. A footprint crossing midfield in auto is treated as a major. A protected-zone contact or excess Crystal is treated as a minor. Rule 3 plowing requires a ring to move with the bumper for at least 27 frames and 0.45 m, excluding an active pickup. The shared referee counts pins, and the team rule checks closure of the Mine and Classifier. Foul values and the plowing threshold are simulator assumptions where the manual gives no tariff or duration.

## Team 7691 beforeCore

The [preseason manual](https://docs.google.com/document/d/1T1K9HsD3XEr2cJYLEOsb_eukgTN9IX3WucK4bIaguUA/edit?tab=t.0) is a team-authored game. G403 uses the opposite stepped starting line in the supplied field. G404, G416 and G424 use the Barn toe and its sloped wing footprint with 20 mm contact tolerance. G408 limits each robot to two Seeds. The model uses one minor for each extra Seed because the manual omits the tariff. G418 allows multiple defenders. G422 still protects the Barn from a coordinated blockade. G211 identifies a pin exceeding 15 seconds as egregious, modeled with a yellow-card notice. The manual uses the older name Barge RP for G416 and G424. The physical qualification result treats these as the Barn bonus, consistent with the Barn example in G206. The references to Reef and Barge zones in G423 have no corresponding tape on the supplied field.

## What the model can verify

Blockades require at least two opponents moving under 0.48 m/s and covering the complete set of sampled approach positions for 45 frames. Checks repeat every three seconds where the manual specifies a continuing foul. These speed, distance and debounce thresholds approximate referee judgment. Closure elsewhere, intent, damage, inspection, abuse, human violations and event-wide discipline cannot be determined from the simulated contacts. Some illegal actions are prevented mechanically, including shooting onto Cave poles, sharing a Cave Exit rung, and acquiring more pieces than the mechanism can hold.

Run `node season-rules-checks.mjs` from this directory to exercise the game-specific thresholds and score effects.
