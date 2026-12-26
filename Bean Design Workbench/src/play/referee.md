# Playground referee and scoring audit

Open **Referee** or select the scoreboard to review the calls. Each entry gives the elapsed match time, station, rule, reason and award. **Export JSON** includes the full call history. Calls are automatic for both AI and human drivers. The popup below the score lets pointer events through and displays one incident at a time, even during fast playback. At the buzzer, the match report waits for queued cards.

A physics match samples contacts at each solver step, combines simultaneous contacts and advances the referee at 60 Hz. Persistent contact is one incident, with a three-frame tolerance for solver jitter. Protected climb awards cover only the difference between a robot's actual endgame score and its guaranteed award. The same ledger feeds match totals, series results and physical season fixtures. The season's statistical projections have no contact simulation.

See [the four other games](season-rules.md) for their field rules and [the REEFSCAPE roster](reef-cage.md) for mechanism evidence, previews and limitations.

## 2026 REBUILT

Sources include the [FIRST game manual](https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm), sections 6 and 7, and [Team Update 22](https://firstfrc.blob.core.windows.net/frc2026/Manual/TeamUpdates/REBUILT_TeamUpdate22.pdf). Minor fouls give 5 points to the other alliance and majors give 15.

| Rule | What Playground checks |
| --- | --- |
| G403 | The full bumper crosses midfield in auto. A new opponent contact beyond the line earns another major. |
| G404 | Three manually aimed direct hits on the same opponent with at most one second between hits indicate targeting. The detector excludes assisted shots, ferries and intervening contact with the field or loose fuel. |
| G405 | A driver ejects fuel out of bounds within two seconds, excluding the Outpost opening. A separate repeated ejection escalates to a major. |
| G407 | A ball enters the shooter's own hub after launch with the entire bumper outside the alliance zone. The referee checks position at release, groups continuous streams and counts the infraction independently of whether the exit earns a point. |
| G408 | A returning ball rests on a robot for three seconds or a stationary powered collector redirects a stream at the outlet. Touching the floor, a loose ball or another field element ends direct-return tracking. A strategic stream draws a major and warning, then a card notice for a later stream. |
| G413 | A modeled extension exceeds 12 inches horizontally or 30 inches in height for three seconds. The bumper envelope bounds the estimate where the frame perimeter is unavailable. |
| G418 and G211 | A restrained opponent starts a count. Sustained pressure against an obstacle or stalled chassis is evidence of restraint. A brief moving bump is insufficient. The minor is assessed just after three seconds, then a major every additional three seconds. An uninterrupted count beyond 15 seconds adds a yellow-card notice. |
| G419 | Two or more cooperating defenders close both trenches, both bumps or tower access on a side, isolate all opponents or isolate all remaining accessible loose fuel. Confirm closure for 0.75 seconds, then assess a major every three seconds while it continues. Passing traffic and independent collection are excluded. |
| G420 | During the last 30 seconds, direct contact or simultaneous contact through the same fuel with a robot touching its own tower draws a major. A lifted victim receives at least Level 3 credit. |

**Pin clear timing is a Playground setting.** The count pauses when the bumper gap reaches 72 inches or either robot moves that distance from the pin origin. The requested REBUILT reset is 1.5 seconds of continuous clearance. Published G418 specifies more than three seconds. Re-engaging too early resumes the count. If the pinning robot is pinned, its prior count ends.

## Hub counters

A descending rim crossing routes fuel into one of four lanes. It earns no immediate point. The hub's owner scores when the ball passes the exit sensor while that counter is active. This includes the last tick of the three-second window after a shift ends. The disabled intervals also allow three seconds of assessment after auto and teleop. Only scored auto fuel determines the first shift. [FIRST's counter measurements](https://firstfrc.blob.core.windows.net/frc2026/FieldAssets/2026-fuel-counter-assessment.pdf) give a 1.32-second mean. Lane choices, dispersion and capacity are simulated.

## Limits and verification

Observable motion provides estimates for intent, coordinated defense and meaningful control. The model cannot establish every referee decision at Championship. Human actions, inspection, punitive disabling and event-wide discipline require evidence outside a match. The simulator does not model damage, hazardous failures, robot tipping or entanglement, arbitrary field attachment, bumper lifting by an extension or one robot lifting another onto a rung. Those missing states limit G404, G406, G409–G412 and G414–G417. A card notice describes a detected incident in this match.

From this directory run `npm test` after installing the dependencies. For focused checks run `node live-referee-checks.mjs`, `node referee-checks.mjs`, `node season-rules-checks.mjs`, `node hub-checks.mjs` and `node reef-cage-checks.mjs`. Rebuild the checked-in browser files with `node build.cjs`.
