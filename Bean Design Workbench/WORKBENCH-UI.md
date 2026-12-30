# Workbench interface review

## Design references

[Team BEAN 1833](https://www.team1833.org/) uses ink `#10242b`, teal `#1b97ad`, a dark band `#1a6573`, a pale tint `#eaf5f7`, lines `#cfe1e5` and orange `#f34732`. The Workbench uses the dark band behind white text, a lighter teal on dark controls, and orange sparingly for emphasis. Alliance colors and CAD materials keep their meaning.

| Reference | Workbench decision |
| --- | --- |
| [Onshape Documents](https://cad.onshape.com/help/Content/Document/documents_page.htm) | Remember the grid or list for each catalog. Keep the selected revision when the layout changes. |
| [Linear’s interface redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) | Give global navigation, local controls and model surfaces distinct visual weight. Use the same color roles across both themes. |
| [iRacing’s new racer guide](https://www.iracing.com/new-racer-guide/) | Choose a game, see the active driver and lineup, then launch from one persistent start control. |

## Review by task

| Surface | What to verify |
| --- | --- |
| Welcome, Help and Settings | The three starting tasks remain reachable with physics off. Escape closes the guide. The graphic preset, surface detail and physics controls work independently. |
| Projects and rosters | Search for R4B and confirm its 2,431-body assembly. Switch layouts and return to the same revision. Hover or keyboard focus loads an alternate CAD cover only where available. Reduced motion and touch users can open the same project without a preview. |
| Animation and CAD | Check active and inactive modes, view controls, the settings menu and the assembly tree. Switching surface detail changes the display mesh without changing the source model. |
| Agent, studies, Studio and library | Check navigation, filters, primary actions and focus in both themes. Model controls should remain readable over dense geometry. |
| Playground | Select a seat, start a match and let auto finish. Drive with physics off, operate a mechanism and complete the match. Pause, inspect a call and start a rematch. Only setup uses the revised lineup palette. The live clock and score blocks retain their original styling. |
| Referee | A passing bump must not start a warning. After 90 continuous control ticks of restraint, check the countdown to the next game-specific call. Move outside the six-foot bumper gap. Re-enter after 89 ticks and check that the clear resets. Stay out for 90 ticks to finish clearing. Pausing freezes the count. |
| Season simulator | In either motion mode, check Week 2 and Week 5, conditional DCMP results, cube trials and matched comparisons. Confirm Stop cancels a fresh test and Field replays opens saved matches. |

## Regression checks

From the Workbench directory run `node test-settings.mjs`, `node test-guide.mjs` and `node test-navigation.mjs`. The simulator checks below exercise actual contact timing, input-driven animation and all five game clocks.

```sh
node src/play/animated-play-checks.mjs
node src/play/practice-checks.mjs
node src/play/coach-checks.mjs
node src/play/referee-checks.mjs
node src/play/live-referee-checks.mjs
node src/play/scoreboard-checks.mjs
node src/play/garage-checks.mjs
node --test src/play/cad-finish.test.mjs
```
