## Agent workflow

For design work after the blind strategy pass, follow [CAD evidence and independent verification](CAD-EVIDENCE.md). The browser checks the research plan. The local CAD verifier reopens the actual geometry and review chain.

For a new game, open **Agent → New brief**. The manual and independent baseline come first. After priorities are approved, Workbench builds a task queue from the deterministic matrix, robot library and BEAN practices. New runs check each required task's evidence on import and carry accepted decisions into layout, engineering and release. Older saved runs retain their original format.

For a change to an existing robot, open **Agent → Decision matrix**, search for a physical task and choose **Download agent task**. Alternatively, from this directory with Node 22 or later, run the following offline.

```sh
node agent.mjs task "Feed fuel through the primer under uneven hopper loads" > task.json
node agent.mjs record study6-2026-125:construction
```

Read the records for the chosen source and a competing team. Fill in `review` in the JSON, then choose **Check completed task** in the decision matrix or run `node agent.mjs review task.json`. These checks run locally. Save the completed JSON with the design. A CAD handoff includes the equivalent file at `map/work-1.json`. Keep working files outside version control.

Open **Robot library → Knowledge tree** to follow a decision through an archetype, its physical analogies, rival designs, source limits and tests. Use the paired selectors on **Agent → Decision matrix** to compare designs side by side. The same graph is in the downloadable vault and available offline from this directory.

```sh
node agent.mjs matrix 2
node agent.mjs tree decision/buffer
node agent.mjs tree archetype/bulk-drum
node agent.mjs tree lesson/2026-2910
node agent.mjs path archetype/bulk-drum 2026-2910
```

In a tree entry, open **Trace a connection** to find a second record and inspect each step, including the direction of backlinks. Check both port records for documented handoffs. Discovery cues and team relationships require independent verification.

New runs check an engineering observation from the tree on passes 2–5. Review legality, required-task coverage and capacity before scoring competing options. A blocked option cannot be selected. Unknown means further evidence is needed. Historical runs retain their original approval format.

For a design run ZIP use `node agent.mjs next task.zip` to see the current pass, then add a task ID to select another action. Use `node agent.mjs check task.zip reply.json` to preflight new pass 2 evidence before import. Workbench validates the complete reply and records human approvals. The checks verify references and decision coverage. Engineering judgment and physical tests remain necessary. See the [agent workflow](../AGENTS.md) and [library map](src/AGENT_MAP.md).

## Dumper F3

Select **Dumper F3** in Robots & Projects or the REBUILT garage. [Open the sourcing notes, CAD checks and rebuild instructions](src/dumper-f3/README.md) or download the [standalone CAD viewer](dist/play/Dumper-F3.html) to run locally. The viewer exports deployed and stowed STEP assemblies. The previous Dumper F is available in version history.

## Onyx 27

Open the Workbench from this directory with a local web server. With Python 3 installed, run `python serve.py` and open [Robots & Projects](http://127.0.0.1:8183/#projects). Select Onyx v27 and **Solid STEP** for the 3,697-component assembly. Use the inspector for mechanism tests and **Inspect** to stop the physics run.

With Node 22 or newer, run `node share-onyx.mjs` to generate a self-contained Onyx-27.html including the STEP resources. The copy under dist/play loads the CAD library on demand. Run `node verify-onyx.mjs` to verify the STEP stream, CAD revision and export register. No third-party packages are required for those two scripts.

[Engineering validation](src/onyx.md) · [Stationary bumper impacts](verification/onyx27/bumper/README.md) · [CAD register](dist/step/Onyx-27.csv) · [Test summaries](onyx27-tests.json) · [Engineering checks](verification/onyx27/)

# Team BEAN Design Workbench

This is the private hosted edition. Publish future changes on this same Site. Edit the JavaScript files and shell in src, then run node build.mjs from this directory. A fresh clone needs `npm ci` in `src/play` first. The build checks asset hashes and JavaScript syntax and generates the HTML and versioned script in dist. Keep dist/assets in Git. The hosted app loads supplementary data on demand and keeps boards and run state in browser storage.

The asset index in src/assets.json points to content-addressed assets. The library is gzip-compressed UTF-8 JSON. It includes the active and legacy reference assemblies, a map of WebP assets and gzip-compressed drawing URLs. The research packet, Python and PDF engines and original STEP bundle are separate archives. After changing assets update their hashed filenames and references and rebuild. Preserve the Studio board migration logic and browser storage keys on updates. Automatic Codex CLI mode is specific to the separate desktop build.

Run node test-motion.mjs after changing the reference or flow code. It checks the 55 arm stations, fixed-height guides, delayed wall travel, speed bounds, and 51 paired flow seeds. The downloadable assembly includes the generator, constraints, OpenCascade check, and STEP data. Geometry is a packaging study. The slotted drive, elastic preload and fabric tension are design proposals.

## Where things live

| To change | Edit | Notes |
| --- | --- | --- |
| A game: rules, scoring, field, starting marks, bot planner | `src/play/fields/<game>.mjs` | The engine and physics call these hooks. Keep new game rules here. Some older game checks remain in the bot, view and mechanism files, and one in the engine. BeforeCore keeps its own match loop in `beforecore.mjs`, Crystal's drive and plans are in `cavern.mjs`, autonomous routines in `auto.mjs` and penalties in `referee.mjs` and `season-rules.mjs`. |
| A robot: size, drive, intake, hopper, climb, rates | `src/play/robots/<game>.mjs` | `robots/index.mjs` explains every value and sets the menu order. A robot that lacks a value it needs stops the load. |
| Match physics | `src/play/physics.mjs`, `flow.mjs` | One Rapier world for every game. The Dumper fuel, Lowline transport and Seed feed solvers use other units and time steps and stay separate. |
| Match films, the ghost and Coach | `src/play/film.mjs`, `ghost.mjs`, `coach.mjs` | `film.mjs` records matches and computes driver numbers. `ghost.mjs` learns from films, searches for a plan and plays it. `coach.mjs` is the window. |
| CAD projects, clips and STEP downloads | `src/cad-projects.js`, `src/step/` | The hub, the build and the checks share this list. `src/play/inspect.mjs` is the CAD inspector. |
| CAD viewing: camera, zoom, fit, picking, sections, measuring | `src/play/viewer.mjs` | Used by the inspector and the joint editor. The standalone Lowline, Dumper F3 and Onyx 27 pages bundle it through `src/viewer-bundle.cjs`, so rebuild them after a change: `node build.mjs` for Lowline and Onyx, `node src/dumper-f3/bundle.cjs --viewer-only` for Dumper. Older pages are frozen. |

Run `node src/play/golden.mjs` after a refactor. It replays 51 recorded matches and exports and fails if any result changes. Add `--quick` for the first 40 s of each match. Record new results only after an intended change, with `--record`.

## Library and agent decisions

Open `#tree` to explore the linked catalog and `#matrix` for design gates and task lookup. A node can be shared as `#tree/2025-2481` or `#tree/rule/orient`. Download the agent map or extract the vault into a folder and open Start.md in Obsidian. The vault contains the historical packets and references. Actual figures remain in the hosted reader and relevant task exports. It excludes private run state.

The browser and vault compiler share src/library.js, src/matrix.js and src/evidence.js. Update the lookup rules with catalog record IDs, a counterexample and a reversal test. Build with node build.mjs. The compiler emits a content-addressed ZIP and Markdown guide. The original research ZIP is an input and stays unchanged. Run node test-library.mjs and node test-evidence.mjs to check reachability, source membership, paired wiki links, blind separation, lookup precedence and focused exports.

Edit the [Jack in the Bot 2023–2026](src/jack-notes.json), [Citrus Circuits 2023–2026](src/citrus-notes.json), [Team 254 2023–2026](src/team254-notes.json), [HighTide 2024–2026](src/hightide-notes.json) and [MadTown 2023–2026](src/madtown-notes.json) notes here. Keep IDs and version labels stable. Use a new ID for another revision. Run `node refresh-team-notes.mjs` with Node 22 or later. It regenerates the research ZIP, library, linked vault, agent map and browser references without touching CAD or client code. The original HighTide commands still work.

Run `node test-team-notes.mjs`, `node test-library.mjs` and `node test-evidence.mjs`. Inspect `#tree/4414-2024-shooter:construction` or run `node agent.mjs record 1323-2024-launcher:construction`. Review `1323-2025-claw:construction` alongside the intake note before transferring dimensions. For 2910, compare `#tree/2910-2024-belt:construction` with `#tree/2910-2026-hood:engineering_analysis`. Use `2910-2026-rebuild:construction` for the original four-bars and `2910-2026-slapdown:construction` for ReBlitz. For 1678, compare `#tree/1678-2024-sector:construction` with `#tree/1678-2026-launcher:construction`. Read `1678-2026-power:engineering_analysis` before allocating motors. The 2024 season name is Nik and Epsilon identifies a build in the team log. For Team 254, compare `#tree/254-2024-launcher:construction` with `#tree/254-2026-tower:construction`. Follow the publication links and check revision differences before using the ratios. The Overload binder is indexed separately from the floor revision thread. The supplemental 2026 MadTown packet carries no rank. Wiring is a team account. The intake, feeder, shooter and drivetrain observations are leads for testing. Keep their attribution and limitations with each result.

Pass one remains independent. Passes two through five link map/NEXT.json to current.json, AGENT_MAP.md, matrix.json, nodes.jsonl and edges.jsonl under map/. Find a precedent and Evidence.rank share a local search index built from the current library. Describe an action, piece shape and constraint in plain language. For example, try “set a lopsided object down on a target” or “slide a hollow cylinder onto a post”. Use a season filter to narrow the results or More like this to compare other robots with a selected mechanism. The search combines physical cues, field-weighted term similarity and details shared by high-ranking teams. Simple known tasks retain the matrix reference pair. In research/task-N.json, inspect interpretation, exclusions (exclude), per-result signals and unconfirmed cues, then verify transfer against the linked records. Search cues and exclusions are approximate. Search leads are conditional. Matrix.compare shows qualification dominance only on matched scenario vectors. It never chooses a design or supersedes manual review. Previously saved runs retain their original contracts.

## Task research and CAD handoff

After changes to selection, prompts, guide contents or packaging run `node build.mjs` and `node test-evidence.mjs`. The private hosted build embeds the supplied guide from src/FRC_BEST_PRACTICES.md. BP numbers refer to source line numbers in that edition. Update the lookup tables and replay the tests if the document changes. Explicitly keep the edition stable for previous runs.

New handoff runs use evidence_contract 1 in the saved brief. The independent pass omits the guide, historical corpus, team concepts and revision history. In pass two the browser adds research/START.json with a file per approved action, a source catalogue, version context, the guide, figure manifest and robot packets. The preview uses weighted word matching, mechanism families, piece cues and curated contrasts. It cannot determine compatibility by itself. A completed research reply must provide evidence_checks alongside result and concepts. The browser validates the crosswalk, appends it to the pass notebook and forwards the existing result format to the local Python engine. Existing briefs and requests for clarification remain compatible. Later passes keep selected robots and the relevant challenger records. The Onshape page and Review export a local ZIP for a native builder. It does not contact Slack, run an LLM or operate Onshape.

## Strategy checkpoints and Hero Heist

Open #heist under Analysis. Run `node test-heist.mjs` for scoring and checkpoint tests and `node test-evidence.mjs` for blind-brief separation, catalog integrity and packet integration.

New manual handoffs use checkpoint_contract 1. The blind pass receives no rubric or archived records. The browser checks structured results, records a checkpoint in the saved notebook, and generates map/NEXT.json, a queue, separate context cards and source edges for later passes. The card cap measures encoded bytes only. Prior run state, full manual and available originals remain separately accessible. Related records are candidate connections. Only accepted designs, shared part assignments and validated source IDs provide explicit links. Suggestions and matching text cannot validate engineering claims. The flywheel solver supports inflow_pps during a burst, with legacy supply behavior on older records. Set inflow to zero at a disconnected target.

The WCP source links are in src/heist.js. Robot figures, times, game policy and steering thresholds are design assumptions. Replay uses one active robot per side, shared district states, individual piece arrivals and finite resupply. No fine-tuning, live telemetry, external model calls or Slack posting are performed.

## Captaincy

The #squad link opens the six-robot view. Its common seeds and clock-based district ledger are in src/squad.js. Only the manual's scoring and class rules are normative. Station times, district access, route decisions, cycle pace, reliability, shared access and no-contact travel are assumptions. The separate 1v1 tab preserves earlier design checks.

Run node study-squad.mjs --save after a model change to rebuild the fixed qualification study. Run node build.mjs, node test-squad.mjs, node test-evidence.mjs and node test-heist.mjs before deployment. The live comparison uses the selected inputs. The fixed study uses 128 seeds per lineup and starts each class at a hypothetical 12 seconds per cycle.

New browser runs include captain_contract 1. Only the capability profile reaches the independent pass alongside the normal restricted brief. The owner can attach the current matchup study for later review. In the first two passes the browser checks the outcome arithmetic, lineup consistency, known bonus IDs, independent credit and no-BEAN counterfactuals. Physical feasibility, correct rule interpretation, and the quality of assumptions require human review. The remaining passes must record a numeric impact and fallback. Existing archived runs retain their original validation rules.

## Current application

Start at `#process`. The workbench presents the active Studio concept, five inspection steps, an orbitable assembly and linked deployment plots. `#examples` opens completed, read-only studies on a separate route. Open as branch copies the geometry and inputs into the active board. A study is an isolated model experiment. The manual-based workflow and its five gated design passes remain separate.

The application shell, hash routing, keyboard palette and theme switch are in `src/workbench.js`. The setting persists in `bean.theme.v2`. The first paint reads it before loading styles. The build emits content-addressed JavaScript, CSS, font, logo, examples and worker assets. Keep the bundled Inter license in `dist/Inter-OFL.txt`. Colors, the shared icons and the motion curve live in `src/tokens.css`. The Workbench, Playground, CAD inspector and Lightning viewer all start with that file, so change the accent there. Workbench theme rules live in `src/theme.css` and legacy CSS conversion lives in `theme.mjs`.

`src/study-model.js` defines settings, case selection, evidence lookup and decisions. `src/study-worker.js` reuses the shipped mechanical and six-robot solvers. `src/studies.js` handles interactive views, cancellation and branching. `src/study-store.js` persists individual results in IndexedDB and exports Markdown, JSON, detailed CSVs and an importable board. The history view displays the newest 60 studies. If saving fails, keep the page open and download the report. Reloading a tab interrupts its worker. The site does not synchronize designs between browsers.

## Reproducing the worked studies

Use Node 22 or newer and Python 3.10 or newer. After cloning, run `npm ci` in `src/play` to install the pinned build and physics packages. Then run `node verify.mjs` from this directory. It builds once, checks every test module and `verify-onyx.mjs`, then runs the Playground checks in parallel. It exits unsuccessfully if any suite fails. The manual tests supply synthetic replies to the shipped Python kernel. The CAD tests exercise local packages and simulated builder returns. Neither test proves live model output or physical feasibility.

- Dumper F compares five compression plans under nominal feed, uneven feed and higher load. The extended study uses the same 20 seeds for every case, 300 trials total. The score is the smallest condition mean for successful hub entries by the selected time. The slider counts arrivals at intervals of 0.1 seconds. Compare nominal exit BPS and unfed pieces before choosing hardware.
- The pivot study evaluates 55 poses at three allowances. Its extension peak occurs partway through deployment. The Studio sweep also checks potential contact pairs. Bounds use inches and exclude bumpers. Clearance between stations, flexible materials and real assembled tolerances need physical or detailed CAD inspection.

The source fixtures live in `src/study-examples.json`. The release check compares them to the actual compiled worker, ignoring only creation times. After an intentional solver revision, rebuild, inspect the changed outcomes, run `node test-studies.mjs --save` and repeat `node verify.mjs`. Keep `src/squad-study.json` separate from these worked studies. Its fixed captaincy scenarios use a different seed count.

## Onshape

The Onshape page exports a native KrayonCAD brief, an envelope map, nine pose samples, proposed motion groups and a return template. It accepts a revision-matched assembly record and flags missing blocks, unresolved checks and blockers. Confirm the actual block configurations, mates, physical interfaces and envelope in the linked workspace. A returned record is a builder report. It cannot verify live document state. The original neutral CAD artifacts remain available.

## BioBean · beforeCore

Open `play/inspect.html?inspect=biobean` for the current v6.7 assembly. Its [notes](src/bio/v6.7/README.md) cover the build, checks and limits. Add `&rev=5.4`, or any earlier version back to `&rev=2`, for an archived one. Add `&run=battery` for the battery swap. The orange thumb wheel there marks a temporary service pin that is not on the parts list. Animation timing is illustrative. Weigh the completed build before competition.

Older versions are finished files. Keep each STEP manifest in `dist/play` beside its folder of volumes. Their CAD scripts, notes and test records were removed from the working tree. Read them from the Git tag `before-unify`, for example `git show "before-unify:./src/bio/v5.4/README.md"`. The same tag holds the older Onyx viewers and `src/legacy`.

Run `node src/play/biobean-checks.mjs` for the match and `node src/play/biobean-step-check.mjs` to assemble and hash the STEP transfers.

## BioBean v1 · beforeCore

The Workbench routes are #biobean, #cad-biobean, #bio-intake, #bio-score, #bio-door, #bio-climb and #beforecore. All four clips use the same assembly with individually selectable solids. The project archive includes the original uploaded AP242 field and the stowed assembly in dist/play. Neither download is rescaled.

The field is transformed from STEP coordinates into the Z-up simulation with (x, −z, y). Measured openings, grade, and assumptions live in src/play/bio-layout.json. Field tessellation uses finer resolution for the scoring surfaces. At the `before-unify` tag, src/bio/pack.py repacks the robot mesh via CadQuery. The simulation uses the measured geometry for contact and the shot and grade profiles from the design study. Treat the camera views and match results as simulations.

Rebuild Playground from src/play with npm run build, then run node verify.mjs from the Site root. `npm test` runs every Playground check, and `node test.mjs bio` runs those with bio in the name. The dedicated biobean-checks.mjs verifies both STEP digests, the body count, transfer capacity, inventory, scoring and both driven climbs.

### BioBean v1 Rev G

Hold F or LT in beforeCore to run the intake at the selected driving speed. The 1 m/s trials in the design archive use a reference throttle. In Playground, a Seed already at the roller can enter from rest against a rail, ramp, Silo or Door. A simplified pinch model covers contact inside the normal approach path. Teammates reserve pickup space and yield to the driver. One drive couples both sides to the lift roller through a reversing gear pair. Five compliant sleeves with angled ribs initiate yaw. No vision, split drive or automatic steering is used for orientation. Simulated angle and contact data are diagnostic. The robot would have only the existing position and occupancy checks.

The front guides raise stowed height to 28.78 in. The 1,183-solid STEP and viewer share one mechanism model. Use #bio-intake for two pickups, #bio-score and #bio-door for the two releases and #bio-climb for driven tracks. In the standalone viewer #orient opens the passive contact study and #transfer follows the guided handoff. Foam grip, flex, centering and turn behavior require physical testing.

The robot page publishes Rev G. Source archives for revisions B through F are at the `before-unify` tag.

### Playground referee

All five games use automatic calls. Select **Referee** or the score to review them. See the [referee audit](src/play/referee.md) for 2026 scoring windows, pin resets, blockades and simulation limits. The [other games](src/play/season-rules.md) have their own penalties and protected areas. The [2025 climb audit](src/play/reef-cage.md) lists every robot, its cage approach and the sources for its mechanism.

### Coach and the ghost

Playground saves every match you drive in this browser. After an AI match, open the score report and press **Save for the ghost** to add it too. Set the driver name in **Coach** so each driver gets their own numbers and plan.

- **What to change** lists the costliest habits of a match with the time of each, and replays it from above beside the ghost.
- **Plan** gives an open-field route, a defended route, what to ask of partners, the load to leave with and when to climb. **Test in full physics** plays both plans on the same seeds.
- **Balls** in REBUILT are counted live. The ghost and the AI bots go to the pile that gives the most fuel for the time, counting the way back to the hub. While their hub is off they fill up, ferry that load into their own zone and fill up again. Defense goes to one robot: a bot set to **Flex**, or the ghost when it has the smallest hopper and no partner is defending. Bots set to **Cycle** never defend, and Rookie bots do not ferry. Season simulations keep their calibrated drivers.
- **Ghost** on the field bar shows a see-through copy of your robot from the start of teleop. It plays one action at a time: collecting, scoring, ferrying, defending or climbing. When you switch, it restarts from your robot with your load. If it finishes first, it waits. The text under the clock says what to do, and starts with **Better:** when that differs from what you are doing. The ghost avoids your real partners and is chased by the real defenders, but it never touches the match.

The search uses a fast model without collisions or running out of pieces, so its points are estimates. Coach shows how far the model is from your real scores. In REBUILT that model ranks loads wrongly, so the load and sharing rules come from full-physics matches instead (`proven` in `ghost.mjs`). Spots, pace, shooting and the climb time still come from the driver's films. The ghost can run beside you in every game. It cannot drive a robot itself in Crystal Caverns or beforeCore.

FRSim's terms do not allow tools to collect its data. Type FRSim results into Coach by hand. They are listed but do not teach the ghost.

### Playground contact tests

In src/play, run `node edge-checks.mjs` for beforeCore wall, corner, late deployment and clustered Seed pickups. Run `node bump-checks.mjs` for REBUILT ramp traversal and flight. The four wheel contacts use an estimated spring and damper model with a 15° slope and 165.4 mm crown. Rapier handles horizontal collision and yaw. The separate vertical, pitch and roll integrator updates the CAD, intake and release point. Bumper clearance, mass distribution and tire stiffness are estimates. Full chassis rollover and structural damage are outside this model.

### Robot management

Open #projects to browse by family. Built-in CAD and animation routes keep their original identifiers. #projects/rosters controls availability per version and game for all six stations. Scheduled season fixtures retain their own lineups.

The robot manager stores original uploads, part geometry, joint data, metadata and visibility choices in the browser's IndexedDB on the Workbench origin. Save separate copies of the original files before clearing site storage. A new version is independent. Editing a saved version updates its settings in place. Separate parts must share a datum. Identify the chassis, assign moving solids, set an axis and pivot or slide, and preview motion. Match behavior comes from the selected simulation profile. These settings do not infer the actual robot's inertia or validate clearances.

From src/play run npm run build before running node build.mjs from the root. Test the manager with node garage-checks.mjs and the complete STEP round trip with npm run test:step. The main viewer uses the current model. The six historical BioBean viewers are self-contained archival HTML, compressed with gzip, checked against the original release hashes and opened in sandboxed frames. The original releases, catalog metadata and replaced research bundles are at the `before-unify` tag. The live versions remain defined by src/assets.json.

### Roster measurements and motion

Open Robots & projects → Playground models, then choose the team and Try in Playground. For 254 CHOPSHOP use #playground/heist/chopshop. A three-bubble preload shares the chassis with one panel. Once clear, X or RB switches intake modes. Panels enter at the station.

In src/play, node bench.mjs rebuilds readings.mjs with the actual controller, contacts and flywheel recovery. Straight runs start with zero cargo. The firing run starts 2026 team studies with 24 fuel and other shooters with the normal preload. It reports releases after the first volley divided by the interval from first to last volley. The burst uses the first three four-wide volleys. Peak BPS in match results uses a separate moving one-second window. No fitted acceleration or BPS is a measured match result. Use node evidence-checks.mjs and node chop-checks.mjs to validate the source links, benchmark ranges, dual preload and suction contact. To rebuild only selected gallery images use node render-roster.mjs chopshop reblitz (ImageMagick required).

The source map in interviews.mjs distinguishes team documents, public interview links and descriptions. Full video review and joint travel measurements are outstanding. CHOPSHOP is a reconstruction from the public render, assembly tree and design packet. The old Windham Alpha geometry is retained as source material. Its roster ID now loads the later drum rebuild.
