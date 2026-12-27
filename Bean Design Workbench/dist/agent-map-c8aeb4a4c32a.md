# BEAN Robot Library

Use this map after the independent baseline and human priority review. For a fresh game, close the library and use only the actual manual, filtered brief, binding constraints and current answers. Never treat historical assumptions as current game rules.

## Choose the starting point

- In a design run, open `START-HERE.txt` for the output contract and `map/NEXT.json` for the current gate. Read decisions and the previous checkpoint first. Open `map/current.json` for current task instructions and the qualification comparison, then `map/matrix.json` at the active pass. The comparison uses the last strategy checkpoint before research and the researched checkpoint thereafter. Read scenario vectors in the given order. Subtract the same no-BEAN control to get marginal RP. A null comparison means matched data is unavailable. Keep the playoff analysis separate. The manual and approvals govern. The browser handles hashing and engineering runs.
- In the standalone vault, open `Start.md` for linked notes. Read `map/matrix.json` for the full rules and decision order. No active manual, approvals or run state are included. An empty match means widen the search or report a gap.
- In a CAD request, follow its own START-HERE contract. Use the map to verify pinned sources and interfaces. A CAD request grants no design approval.

## Check the task before detailing

Use the work file named by each queue row. In a new pass 2 packet, copy the array from `map/evidence-template.json` to the reply's top-level `evidence_checks`. Match each selected mechanism ID to a real record. Find short, exact observations from feature or operation by ID in `map/observations.jsonl`. Inspect the full record and its original context. Compare different teams. If no credible rival exists, explain the gap, the screened alternative and a test to close it.

Apply or reject each triggered rule with its own physical reason. Explain the search basis if none matched. Identify a practice, the adaptation, its cost and a result that would change the decision. Follow START-HERE for field details. Later work files carry these decisions forward to the relevant bodies, poses, drives and studies. Reopen a decision if its inputs change. Existing runs without this template retain their original contract.

For a standalone CAD request use `map/work-1.json`. For an existing design in the repository, use `node agent.mjs task "physical problem and constraints"` and inspect sources with `node agent.mjs record ID`. Complete the review object in the task JSON and check it with `node agent.mjs review task.json`. This checks traceability only. Preserve the model revision, target, missing evidence and physical verification separately.

## Consult the tree at each decision

For new runs, use `map/architecture.json` after priorities. Follow the current walk, the prerequisite IDs and the decision to reopen when a check fails. The full `map/matrix.json` contains the five passes, decision sequence, archetypes, rules and verification tests. Read `map/nodes.jsonl` by ID and `map/edges.jsonl` as [from, relation, to]. Reverse the direction explicitly when tracing a backlink.

1. After the blind baseline, connect the priority to an independent scoring role. Check matched alliance cases. Map the real supply, possession limits and legal path before choosing mechanisms.
2. Open the triggered decision and rule. Follow candidate functions to concrete records and their original game. Read the exact version, the whole robot lesson, the source and its limits. Compare another team. A catalog label, text cue or shared URL never independently confirms the design.
3. Compare candidate and rival archetypes under the same manual, operating window and resource constraints. Mix families or propose an original path where needed. The family examples are partial analogies. Budget missed actions, traffic, concurrent stages, phase changes, service time and the strongest counter.
4. In layout, revisit the disconfirming conditions and interface ownership against loaded poses. In engineering, retrieve the mechanism test and applicable parameters. In release, check its limitations, the adverse controls and the weakest margin in the delivered revision. Follow START-HERE for the required tree observations.
5. Treat blocked options as infeasible and unknowns as open. Compare matched qualification RP and playoff margins separately. For a non-dominated tradeoff state which measurement or team decision would reverse it. Never infer season legality, independent team performance or owner approval from graph connectivity.

For direct repository access run `node agent.mjs matrix 2`, `node agent.mjs tree decision/route`, `node agent.mjs tree archetype/direct-cycle`, then `node agent.mjs record ID`. Open the returned lesson with `node agent.mjs tree lesson/ROBOT_ID`. To inspect the links between two entries, run `node agent.mjs path archetype/bulk-drum 2026-2910`. The reader prefers known paired ports, then record connections, design comparisons and discovery cues. It excludes menu shortcuts and stops after eight links. A missing path leaves the connection unresolved. Source navigation and excerpts support a decision. They cannot prove a mechanism works.

## Follow one action

1. In a run, follow `map/queue.jsonl` by priority and action ID. Start with its work file when present, then read the focus card and the full `research/task-N.json` named in the queue. Check the target, rule, page, dependencies, decision rules, leads, practices, tests and contrasts. Split compound actions by piece and function. If the text omits shape, size or orientation, recover it from the manual and apply the rules explicitly.
2. Match all applicable physical problems. Use the listed order for retrieval, never as a performance ranking. Compare two credible lineages per major function. Check alternatives outside the leads. A keyword hit, same-team link, shared photograph or adjoining revision cannot prove fit or count as independent corroboration.
3. Search `map/nodes.jsonl` by exact id, title or type. Each line gives a node and, where applicable, a relative file and record key. Start at `home`, `functions`, `seasons`, `routes` or `contrasts`. Read `map/edges.jsonl` in either direction. Each line is [from, relation, to]. Follow a mechanism back to its robot and game, then through its function to another season. Candidate links are inferred from text. Next revision, publication and interface links use record identities. Same team means shared team number only.
4. Open `docs/game_YEAR.md` and `agent/robot_packets/YEAR-TEAM.json`. Read the dossier, source_review and relevant evidence in full. A construction ID removes the final `:construction` to find technical_notes[].id. A review ID ending in `:mechanism:N` means source_review.subsystems[N−1], numbered from 1. Verify the publication, exact revision and event, original problem, team rationale, analyst interpretation, uncertainty and reversal condition separately.
5. Check physical_studies, interface_ports, published_parameters, mechanism_revisions, architecture_cases, evidence_coverage and binder_audit when available. Missing fields are gaps. Confirm units and operating conditions. A CAD observation cannot establish team intent or match performance. Use `research/images.json` in handoffs to identify attached images. In the vault, image references are metadata only. Never claim an image observation without opening that image.
6. In a run, join `map/tasks.jsonl` by task to chosen and rival IDs, shared bodies, poses, interfaces, drives, studies and related tasks. Follow `map/links.jsonl` by source ID for packet, game, siblings and adjacent revisions. Use `research/START.json` for pins and the catalog. Verify BP line IDs in `research/guide.md`. Revisit affected tasks after changes. Focused packets omit unrelated records. Request missing sources if they might change the decision.
7. Record the action ID, rule and page, approved target, source ID and robot, version, transferred feature, required adaptation, credible rival, loss condition, deciding measurement and fallback. Use the existing reply fields and evidence_checks where required. If no defensible source exists, state the searches attempted and ask a narrow question for a blocking gap. Never invent an ID.

## Where to look in the Workbench

| Decision | Workbench location | Evidence boundary |
| --- | --- | --- |
| Actual game, actions and approvals | Agent · Game brief and Saved runs | Current manual and recorded human answers |
| Historical task analogies | Robot library · Knowledge tree, Dossiers, Design lessons and Binders | Verify source, version and limits |
| Season rules and performance context | Agent · Game context, Documents, Videos, Matches, Sources and Coverage. Library · Benchmarks | Compare like events. Rankings and unreviewed clips cannot validate a mechanism |
| Competing paths and interfaces | Concept Studio, Architecture, Variations and Review | Pin evidence, trace poses and record assumptions |
| Sensitivity and strategy | Design studies, Worked studies, Hero Heist, Playground and Simulation | Check model applicability. A simulation is a prediction |
| Geometry and handoff | Robots & projects, Animations and Onshape | Inspect actual poses, check the revision and verify builder returns |
| Release | Agent · Decision record and final package | Resolve all blocking findings and preserve the strongest counterexample |

## Bean authority

After the blind pass read `docs/1833_DESIGN_DOCTRINE.md`, `docs/1833_SOLO_RP_AND_DECISION_ECONOMICS.md`, `docs/DESIGN_REVIEW_PROTOCOL.md` and `docs/1833_PLAIN_LANGUAGE_AND_PHYSICAL_DESIGN.md`. The matrix operationalizes these principles. It never overrides the current manual, owner constraints, human gates or reply schema.


## Decision matrix

- The actual manual and binding brief govern. Reject illegal poses, dedicated yaw turrets, pneumatics and support-only architectures. Chassis aiming and justified elevation are separate decisions.
- Design for a primary contributor. Preserve independent scoring and repeatable ranking points (RP) with weak partners. Evaluate elimination wins separately. Respect the stated build profile, staffing and practice time.
- Maximize useful legal output over the whole window. Model supply, acquisition, transit, possession, feed, release, recovery and denial. Extra speed or accuracy only earns credit if it changes the outcome.
- Start with the simplest complete path. Charge every extra motion, handoff and raised load for integration, access, service and failure recovery. Buy complexity only for a demonstrable advantage.
- Separate observations, team claims and assumptions. Try geometry and short calculations first. Reserve physical trials for uncertainties that could reverse the choice.

### Pass 1 · Understand the game

Read every manual page and diagram. Inventory scoring, enabling, denial, autonomous, endgame and RP prerequisites. Cite rule and page, target, time, dependencies and proposed priority per ID.

**Library**  Use only the manual, filtered brief, binding limits and current answers. Keep historical solutions and owner concepts out.

**Decision**  Compare two strategies and physically distinct tentative layouts. Save the baseline. Stop for human priorities. Resolve missing rules or conflicting dependencies before research.

### Pass 2 · Maximize approved priorities

Reopen the baseline. Evaluate every must and should against supply, deadlines, partner loss and opponent response. Read owner feedback now. Keep a control and compare low direct and raised routes on equal terms.

**Library**  Open the map by task. Read the original game, two independent mechanism records where available, sibling fields, versions, limitations and actual figures. Search beyond the short list. Record adaptation, rival, failure condition and reversal threshold.

**Decision**  Submit 4–6 distinct complete concepts for the team to choose from. If none covers all musts, reopen priorities or the premise. Stop before detailing.

### Pass 3 · Integrate the chosen robot

Keep the approved ID. Trace piece orientation and ownership from first to last contact. Assign task IDs, bodies, poses, drives and interfaces. Check swept envelope, loaded stability, battery access and reverse clearing.

**Library**  Reopen selected and rival packets at each handoff. Inspect interface_ports, physical_studies, version changes and source_review. Treat missing geometry as unknown. Compare the same-tool route.

**Decision**  Submit the master, sketch and integration checks for approval. Return to concept selection if the path, reach or service access fails.

### Pass 4 · Check engineering margins

Use approved geometry and pose files. Bound each drive with units, nominal and adverse loads, current, slip, feed recovery and cycle time. Reprice the weak-partner case. The browser runs the solver.

**Library**  Check published_parameters, publication versions, interfaces and failure reports against operating conditions. Record the actual input source and an independent estimate. Avoid copying historical settings.

**Decision**  Stop for engineering review. Reopen layout for a collision or failed margin. Reopen strategy if a limit changes the best scoring route.

### Pass 5 · Challenge and release

Audit every must against approved actions, actual bodies, poses, calculations and human decisions. Reprice the strongest rival. State the smallest remaining test and the change that would reverse the choice.

**Library**  Verify exact mechanism IDs, version, source, observed feature and adaptation against the original packet. Recheck conflicting revisions, negative evidence and every claimed image. Record unresolved gaps.

**Decision**  Hold for unresolved blockers or changed assumptions. Otherwise release one coherent recommendation with diagram, CAD, calculations and decisions.

### Selection order

1. Use confirmed priorities only. Must requires a supported path. Research each should and explain exclusions. Consider could only after protecting higher priorities. Skip omit. Reopen an omitted prerequisite before proceeding.
2. For each option use the same time, supply, partners and opponents. Count legal cycles plus credited partial deliveries. Test at least two orders or operating conditions. Compare scoring during endgame with the time and practice lost to climbing.
3. Compare normal, weak, offline and counter cases with and without BEAN. Record marginal RP, solo thresholds, score margin and playoff utility. If the game lacks RP use the documented outcome proxy. Keep scenarios separate.
4. Remove infeasible options first. Respect explicit owner ordering. Otherwise shortlist by dominance on approved targets, marginal RP in each case and playoff performance. An option must be no worse on every measure and better on at least one to dominate.
5. For equivalent outcomes favor fewer handoffs, then fewer independent motions, then lower service burden. Keep tradeoffs visible for human choice. For a consequential unknown, request a specific fact or test. Never break a technical tie by team rank.

### Decision sequence

- Pass 1 · [[notes/decision-decision-manual|Legal actions and geometry]] · Which states, contacts, transitions and time windows are legal for each piece and robot?
- Pass 1 · [[notes/decision-decision-value|Independent scoring and alliance value]] · Which outcomes can we secure alone with a weak partner?
- Pass 1 · [[notes/decision-decision-field|Field access and supply]] · Where does each legal piece originate and who can deny it?
- Pass 1 · [[notes/decision-decision-budget|Cycle and throughput budget]] · Where does supply, movement or release actually limit output?
- Pass 1 · [[notes/decision-decision-scope|Team capacity and priorities]] · Which features justify consuming a build or driver practice window?
- Pass 2 · [[notes/decision-decision-role|Alliance role and archetypes]] · Which captain, cycle specialist or hybrid can carry a weak partner?
- Pass 2 · [[notes/decision-decision-inventory|Piece states and possession]] · Single, paired, separate or bulk ownership?
- Pass 2 · [[notes/decision-decision-route|Complete path and handoffs]] · Can the same tool acquire and score? Same end, through frame, reversal or a staged path?
- Pass 2 · [[notes/decision-decision-frame|Frame, height and drive envelope]] · Compare low direct, raised and folding layouts against the field route.
- Pass 2 · [[notes/decision-decision-acquire|Acquisition source and entry]] · Fixed, deployable, human feed or combined intake?
- Pass 2 · [[notes/decision-decision-buffer|Storage and indexing topology]] · Pass through, one-piece staging, gravity hopper, powered floor or lanes?
- Pass 2 · [[notes/decision-decision-place|Placement geometry and load]] · Low shelf, fixed offset, arm, four-bar, elevator or telescope?
- Pass 2 · [[notes/decision-decision-shoot|Release and aiming topology]] · Fixed shot with chassis alignment, adjustable elevation or a moving shot?
- Pass 2 · [[notes/decision-decision-secondary|Hybrid and secondary functions]] · Shared tooling, parallel paths or defer a secondary task?
- Pass 2 · [[notes/decision-decision-opening|Autonomous and transition]] · Preload only, repeated local cycle or contested pickup?
- Pass 2 · [[notes/decision-decision-finish|Endgame opportunity cost]] · Continue cycling, park, single latch or traverse?
- Pass 2 · [[notes/decision-decision-choice|Select the whole robot]] · What makes the strongest alternative lose on equal inputs?
- Pass 3 · [[notes/decision-decision-datum|Package from shared datums]] · Where are floor, frame, bumper, centerline, joints and moving envelopes?
- Pass 3 · [[notes/decision-decision-contact|Surface contact and ownership]] · What moves or retains each piece at every transition?
- Pass 3 · [[notes/decision-decision-load|Structure and impact path]] · How does each load reach the rails?
- Pass 3 · [[notes/decision-decision-drive-line|Power transmission and support]] · What carries torque from each motor and what reacts it?
- Pass 3 · [[notes/decision-decision-control|Electronics, vision and recovery]] · Which observations authorize each state change?
- Pass 3 · [[notes/decision-decision-service|Fabrication and field service]] · What order builds and repairs the assembly?
- Pass 4 · [[notes/decision-decision-mass|Loaded stability and mobility]] · What happens with a full load and maximum extension?
- Pass 4 · [[notes/decision-decision-energy|Actuator and power limits]] · Can concurrent loads run within the control and electrical budgets?
- Pass 4 · [[notes/decision-decision-timing|Delivered throughput and timing]] · Which stage limits integrated output after marginal losses?
- Pass 4 · [[notes/decision-decision-failure|Failure containment]] · Which single fault changes the layout decision?
- Pass 5 · [[notes/decision-decision-trial|Challenge the evidence]] · Is the transfer still valid for this revision?
- Pass 5 · [[notes/decision-decision-match|Match and season consequence]] · Does the selected route still win under the strongest credible response?
- Pass 5 · [[notes/decision-decision-release|Release and revision control]] · Does the deliverable match the accepted physical robot?

### Archetypes

- [[notes/archetype-archetype-direct-cycle|Direct pickup and placement]] · The tool can acquire and score in the required poses without releasing the piece.
- [[notes/archetype-archetype-reversible-path|Front and rear delivery]] · Turning at the target or source consumes a material part of each cycle.
- [[notes/archetype-archetype-indexed-shot|Staged chassis-aimed shooter]] · Controlled single releases or repeatable starting position matter more than parallel flow.
- [[notes/archetype-archetype-mobile-shot|Moving release with chassis aim]] · Stopping to aim loses scoring windows and the drive can hold the required heading while translating.
- [[notes/archetype-archetype-bulk-drum|Wide floor and common drum]] · Many pieces can be held and the scoring window rewards a short burst.
- [[notes/archetype-archetype-bulk-lanes|Divided parallel feed]] · Crowding or unequal feed across a wide exit dominates lost shots.
- [[notes/archetype-archetype-relay-feed|Scorer with a passing mode]] · Short relay trips can raise alliance output during restricted or congested scoring windows.
- [[notes/archetype-archetype-guided-place|Guided loading and precise placement]] · A predictable supply opening or narrower final grip rewards upstream orientation.
- [[notes/archetype-archetype-pivot-arm|Rotary placement arm]] · Required poses fit a swept arc or a compact sequence of linked arcs.
- [[notes/archetype-archetype-elevator-wrist|Vertical lift with wrist]] · Several destinations share comparable horizontal distance but different heights and release angles.
- [[notes/archetype-archetype-telescoping-reach|Retractable horizontal reach]] · A barrier separates legal chassis positions from one or more targets, while transit favors a short folded envelope.
- [[notes/archetype-archetype-shared-tool|Shared manipulator for dissimilar pieces]] · The robot must handle two piece types but only one occupies the tool at a time.
- [[notes/archetype-archetype-split-path|Dedicated secondary piece or low goal route]] · A mandatory second task has incompatible contact, height or timing needs and the shared tool blocks productive cycles.
- [[notes/archetype-archetype-low-clearance|Low transit scorer]] · A short legal passage or terrain shortcut changes access to supply or scoring.
- [[notes/archetype-archetype-autonomous-cycle|Adaptive opening with reusable scoring path]] · Early uncontested inventory or an autonomous bonus can change the preferred starting configuration.
- [[notes/archetype-archetype-climb-cycle|Cycle scorer with timed endgame capture]] · A climb, suspension or endgame threshold may outweigh one more scoring cycle.
- [[notes/archetype-archetype-pressure-cycle|Contact-resilient scorer with selective defense]] · Congestion, vulnerable supply approaches or brief legal denial opportunities alter the value of another cycle.
- [[notes/archetype-archetype-lean-cycle|Resource-limited primary scorer]] · A smaller proven mechanism set may outscore a broader design after build delays, failures and lost practice.

### Lookup rules

#### Passively align a game piece

2025 coral handling pairs a passive guide wall with driven contact. Compare the serializer rebuild that switched to powered flaps, then 2024 wedges. Passive guides can coexist with powered rollers. Field alignment and piece alignment solve different problems.

- 2025-2481 · Floor orientation and a moving scorer share the alignment workload · `study6-2025-2481:construction`
- 2025-3005 · A serializer rebuild must eliminate stable wrong orientations · `study6-2025-3005:construction`
- 2024-3467 · NOCTURNE: passive centering trades motor count for geometry · `tech-c3e9d55e9042421508-123:construction`

**Test**  Sweep entry yaw, offset, wear and speed. Reject the guide if a stable wrong pose persists or recovery misses the cycle target.

#### Football or irregular foam piece

2024 Note mechanisms center a compliant piece and separate staging from asymmetric launch contact. The Note is a ring. A football changes contact radius and can tumble. Transfer the staging principle only. Exclude turret aiming.

- 2024-604 · Controlled centering preserves deliberately asymmetric shooting contact · `study6-2024-604:construction`
- 2024-254 · VORTEX: revised shooter separates feed and launch contacts · `tech-a2221ee1dc5a83c0f2-96:construction`
- 2024-3467 · NOCTURNE: passive centering trades motor count for geometry · `tech-c3e9d55e9042421508-123:construction`

**Test**  Vary long-axis orientation and compression. Measure slips, stalls and exit spread against the allowable scoring window.

#### Shoot small, lightweight balls

2026 Fuel paths compare a broad drum feed with an accelerating J-path. Check the scoring window before adding lanes. One piece type does not imply unlimited possession. For a one-at-a-time cap isolate launch and recovery, skip bulk storage.

- 2026-2910 · Drum, powered hood and removed-contact trap · `physical-2026-2910-rebuild-launch:construction`
- 2026-1678 · J-path feed, drum and independently supported hood · `physical-2026-1678-tunnel:construction`
- 2026-2910 · Broad roller floor and return backing · `physical-2026-2910-rebuild-floor:construction`

**Test**  Bound legal delivered hits by supply, feed and recovery at sufficient accuracy. Compare the first and last releases under sag.

#### Bulk storage or burst feed

Compare 2026 floor width, passive flow and service access under uneven loading. Check the possession cap and whether collection can continue while firing.

- 2026-2910 · Broad roller floor and return backing · `physical-2026-2910-rebuild-floor:construction`
- 2026-7769 · Passive feed solved one jam while rack durability remained unresolved · `study6-2026-7769:construction`
- 2026-1678 · Hinged mixed-contact floor and service access · `physical-2026-1678-floor:construction`

**Test**  Simulate the final few pieces, an off-center load and a blocked lane. Compare sustained hits with available supply.

#### Control or reject round cargo

2022 cargo guides and serialization address centering and individual ownership. Recheck size, compression, identification rules and allowed inventory.

- 2022-971 · 971 2022: center and guide cargo rather than only gripping harder · `tech-786e3d5aabeae7d675-33:construction`
- 2022-254 · SIDEWAYS: serialize two wide inputs and reject wrong-color cargo · `tech-f93f8ab32955ff8090-78:construction`

**Test**  Try simultaneous arrivals and a stopped transfer. Check for wedging and time to clear.

#### Handle a panel or a second dissimilar piece

2019 hatch and cargo tools compare a shared contact path with separate retention features. Confirm a usable opening or edge. Exclude pneumatic actuation.

- 2019-254 · One end effector for cargo and center-hole hatch capture · `history-2019-254-note-3:construction`
- 2019-1678 · Arrowhead hatch retention and cargo capture · `history-2019-1678-note-1:construction`

**Test**  Check retention during braking and the cost of switching pieces or dropping one.

#### Manipulate cones or multiple grips

Compare 2023 articulated contacts and passive cone orientation. Shared tooling can compromise entry width, pose coverage and reach.

- 2023-254 · BREAKDOWN: articulate contacts for cones and cubes · `tech-1b0b189d42a421199e-83:construction`
- 2023-5940 · Passive cone reorientation removes an axis only if the handoff remains tolerant · `study6-2023-5940:construction`

**Test**  Trace each pose separately. Reject a shared tool if either required path fails.

#### Turn or lift a box

2018 cube paths compare reversible wrists, capture orientation and pass-through scoring. Verify face friction, corner clearance and loaded reach.

- 2018-254 · Compliant jaws and reversible wrist scoring · `history-2018-254-note-2:construction`
- 2018-148 · Boot-mediated cube orientation and lightweight capture · `history-2018-148-note-2:construction`
- 2018-1678 · Pass-through wrist and elevator workspace · `history-2018-1678-note-2:construction`

**Test**  Compare diagonal pickup, front and rear placement and loaded tip margin.

#### Place at height

Compare 2025 guided placement with a compact 2023 telescoping package. Required heights, stiffness and end-effector loads must come from this game.

- 2025-604 · Precision depends on stiffness, backlash and feeding order · `study6-2025-604:construction`
- 2023-2910 · A compact telescoping package still needs piece-specific poses · `study6-2023-2910:construction`

**Test**  Check deflection at full reach, low transit clearance and off-axis release.

#### Capture and climb

Compare 2025 guided cage capture and 2024 hook engagement against continued scoring. Load paths, allowable contacts and endgame timing are field-specific.

- 2025-2056 · OPR 2025: lightweight winch and guided cage capture · `tech-cb12c402d721aad7df-65:construction`
- 2024-254 · VORTEX: rapid rope climb establishes trap height · `tech-a2221ee1dc5a83c0f2-98:construction`

**Test**  Compare a missed latch, recovery time and stability against the RP threshold.

#### Capture from the floor

Compare a protected collector with a compliant bumper entrance. Recheck current bumper rules, leading edge geometry and compliance.

- 2026-1678 · Protected roller and post-acquisition guides · `physical-2026-1678-intake:construction`
- 2024-2075 · Compliant bumper entry and a supported pivot solve separate uncertainties · `study6-2024-2075:construction`

**Test**  Sweep lateral offsets and braking at approach speed. Inspect rebound and damage risk.

#### Drive, defend or cross terrain

Compare loaded clearance and gearing with a simpler drive choice. Check current mass, obstacles, steering needs and field access.

- 2026-2481 · Large inventory changes collector loading, frame clearance and drive gearing · `study6-2026-2481:construction`
- 2022-971 · 971 2022: a deliberate West Coast drive simplicity choice · `tech-786e3d5aabeae7d675-32:construction`

**Test**  Measure loaded round-trip time, traction and recovery on a contested route.

#### Autonomy, sensing or fallback

Compare 2026 readiness gates and manual fallbacks with 2024 calibration. Aiming must remain chassis-based. Source calibration is field-specific.

- 2026-2910 · RE-BLITZ: mechanism readiness and fallback operation · `tech-6d8168bcbb62d71a38-7:construction`
- 2024-3467 · NOCTURNE: the real field exposed calibration and fallback needs · `tech-c3e9d55e9042421508-126:construction`

**Test**  Inject a lost observation, late readiness and a missed pickup. Time driver recovery.

#### Select an independent alliance role

Compare self-sufficient objective completion with assigning work to partners already equipped for the task. Separate qualification thresholds from elimination wins. Reevaluate reliability and who supplies each piece.

- 2019-254 · Solo-rocket objective, target memory and safe motion planning · `history-2019-254-note-6:construction`
- 2022-176 · A productive scorer may rationally skip the climb in some playoff roles · `study6-2022-176:construction`

**Test**  Replay normal, weak, absent and contested partners with the same no-robot control. Compare credited bonuses and playoff margin separately.

#### Challenge secondary capability

Test whether a separate pickup improves usable access over a retained tool or alternate supply. Omitting a manual prerequisite can invalidate several objectives. Propagate that dependency first.

- 2025-341 · MISS DAISY: remove a dedicated algae intake that adds no useful capability · `tech-b99a49d2db2fb68f4f-60:construction`
- 2023-6036 · Deliberately omitted floor cones preserve a reliable preferred cycle · `study6-2023-6036:construction`

**Test**  Compare legal full cycles and partner independence with the feature removed, including a blocked preferred source.

#### Select a source and fallback route

Compare early route modeling with a rebuild that changed ground acquisition width. A wider opening cannot create supply. Bound arrivals, legal ownership, access and refill delay separately.

- 2025-1778 · Game simulation preceded the ground-intake commitment · `study6-2025-1778:construction`
- 2025-4414 · The rebuild’s full-width intake changes the robot’s supply model · `study6-2025-4414:construction`

**Test**  Replay depleted midfield, defended pickup and late deliveries. Compare accepted pieces per full route.

#### Allocate the last scoring window

Compare a partner-dependent climb decision with the inventory cost of retaining a climber. Use the current scoring table and period length. Include the cost of carrying hardware all match.

- 2022-2056 · Climb-or-shoot is a partner-dependent allocation decision · `study6-2022-2056:construction`
- 2026-2046 · BEARRICADE: delete the low-value climb · `tech-9edf90221b2e646336-12:construction`

**Test**  Price scoring through the buzzer against park, one attempt and a retry including approach and lost capacity.

#### Plan an opening with recoverable branches

Compare missing-piece diversion with partner timing and reusable path segments. A planned path is a hypothesis about starting error, partners and available pieces. Verify all legal starting states.

- 2024-2056 · OPR 2024: adapt autonomous to whether a note is actually present · `tech-fd6ffec203a0f28f66-102:construction`
- 2026-604 · Toploader partner-aware bump autonomous · controls · `604-expansion-2026-7:construction`

**Test**  Sweep starting offsets, partner timing, a stolen piece and an obstructed return. Count successful cycles to the period boundary.

#### Choose a prototype and practice deadline

Contrast an early physical test of the core architecture with a fixed field-readiness deadline. A mechanically feasible path can consume all calibration and driver practice time.

- 2026-254 · OVERLOAD: a kitbot and prototypes test the architectural premise · `tech-discussion-2542026-129:construction`
- 2026-9470 · 9470: empirical calibration and practice deadline · `tech-web-9470-110:construction`

**Test**  Set a dated go or revert threshold for the highest-risk contact. Include integration, spares and practice in both schedules.

#### Keep height local to the required function

Compare a low center and localized rear height with a chassis opened around the feed path. A low roof can still hide a tall swept envelope or a blocked battery. Check bumper support and module rotation.

- 2024-1746 · Team OTTO 2024 · Low front intake and localized rear height · `cad-2024-1746-low-deck:construction`
- 2024-2056 · OPR 2024: chassis and module geometry create the intake path · `tech-fd6ffec203a0f28f66-99:construction`

**Test**  Overlay a direct path and raised alternative at loaded sag, entry, transit and service poses. Justify each added rise and handoff.

#### Carry the piece in one tool

Compare an extending arm with an inclined lift that retains the piece in the same hand. Longer travel, distal mass and a narrower approach can erase a saved transfer.

- 2023-1727 · Direct acquisition keeps the subsystem count low but makes reach geometry decisive · `study6-2023-1727:construction`
- 2023-1746 · One shared hand on a fixed inclined lift · `architecture-2023-1746-owner-note:construction`

**Test**  Trace the contact patch and time every move from the worst pickup pose to release. Benchmark against a staged transfer.

#### Split the contacts or share the tool

Compare articulated piece-specific contacts with concentric pivots and shared roller power. Shared shafts may constrain relative speeds or prevent simultaneous tasks. Verify allowed possession by type.

- 2023-3005 · Separate contact development can outperform one compromised gripper · `study6-2023-3005:construction`
- 2025-1323 · AURELIA: separate coral and algae contacts on a shared axis · `tech-6054858ce2266dbdc2-38:construction`

**Test**  Measure both pickup orders, wrong-piece clearing and switching latency. Include the swept envelope of the idle tool.

#### Reuse a motion or isolate functions

Compare scoring-lift reuse in endgame with shoulder-driven lifting and a separate capture interface. An axis shared across states may need a different reduction, stop and holding mode at each load.

- 2024-5940 · ROTI: one lift creates scoring height and endgame capability · `tech-3b948aa1f27320cf6d-104:construction`
- 2025-1323 · AURELIA: reuse the shoulder and reposition the cage · `tech-6054858ce2266dbdc2-42:construction`

**Test**  Enumerate simultaneous demands, peak reactions and transitions. Disable one shared drive and trace all lost functions.

#### Choose the exit face and branch points

Contrast a dedicated second destination with a sideways lift that opens a pass-through route. Check retained orientation across every branch and include chassis turnaround in the single-exit control.

- 2024-254 · VORTEX: amplifier is a second routing destination · `tech-a2221ee1dc5a83c0f2-97:construction`
- 2025-3663 · A sideways elevator makes pass-through feasible with different interference · `study6-2025-3663:construction`

**Test**  Measure both destination orders, reverse clearing, a late switch and interference at the branch.

#### Plan a collision-free transition

Compare geometry changed by gripper interference with an additional wrist axis that needs planned transit. Endpoint fit alone cannot establish a legal transition. Include the carried piece, cables, guards and tolerance.

- 2025-4946 · Alpha Dogs: gripper envelope changed the architecture · `tech-3dfd18a3f5f1ef7749-74:construction`
- 2025-1771 · Wrist freedom creates L1 value and a collision-planning obligation · `study6-2025-1771:construction`

**Test**  Sweep intermediate configurations and aborted moves at load. Record closest bodies, pose and remaining clearance.

#### Set the loaded mass distribution

Compare ballast and shoulder support with low bellypan and central battery placement. Static mass placement misses drivetrain acceleration, extended loads and uneven contact.

- 2023-2056 · OPR 2023: base mass supports arm motion · `tech-6aaa544e036a9d5234-89:construction`
- 2022-254 · SIDEWAYS: first swerve and deliberately low mass placement · `tech-f93f8ab32955ff8090-81:construction`

**Test**  Compute wheel reactions over travel, emergency braking and turn-in with empty and full loads. Compare ballast against moving existing mass.

#### Capture a variable station delivery

Compare a ramp and retention revision with a station funnel used while floor pickup evolved. Release height, incoming speed and operator angle can move the rebound outside the retaining feature.

- 2025-3683 · Station retention, orientation recovery and fast lift must work together · `study6-2025-3683:construction`
- 2025-4946 · Alpha Dogs: retention, compliance and source fallback · `tech-3dfd18a3f5f1ef7749-72:construction`

**Test**  Drop from the permitted extremes into an offset, braking robot. Record bounce-outs and time to confirmed possession.

#### Carry a pickup collision into the frame

Trace hub load spreading and the change from tube ends to reinforced stub axles. A stiffer collector can move damage into a pivot or module mount. Include the hard stop and actual bumper attachments.

- 2026-1987 · CYCLONE: collector and frame share the impact path · `tech-df1392177a72d1aa1e-18:construction`
- 2026-2046 · BEARRICADE: collector evolution and impact reinforcement · `tech-9edf90221b2e646336-8:construction`

**Test**  Check a corner strike and blocked deployment. Inspect fastener shear, shaft deflection, frame load path and alignment after reset.

#### Size the compliant contact window

Compare deliberate precompression with a later compression retrofit in a staged feed. A ring, hollow tube and foam sphere have different load paths. Nominal geometric overlap does not establish force.

- 2024-2056 · OPR 2024: pre-compression, differential spin and revised release angle · `tech-fd6ffec203a0f28f66-100:construction`
- 2026-27 · Passive restraint and stepped-compression retrofit · `physical-2026-27-restraint-launch:construction`

**Test**  Sweep piece size, wear, off-axis entry and contact speed. Measure force, slip, motor current, deformation and recovery.

#### Retain during transport and release deliberately

Compare low-power holding commanded by sensors with spring-loaded contacts that open on reversal. A static grip may trap the piece at release or lose it during an abrupt stop.

- 2019-2910 · Cargo holding is a distinct low-power state · `history-2019-2910-note-2:construction`
- 2022-971 · 971 2022: flippy arms combine retention and release · `tech-786e3d5aabeae7d675-34:construction`

**Test**  Test braking, vibration, loss of holding power and intentional reverse release. Record displacement, temperature and exit time.

#### Transfer ownership without free travel

Compare a collector delivering into revised arm geometry with a roller handoff using proximity sensing. Receiving motion and entry error change the overlap between driven contacts.

- 2023-1577 · A compliant collector must hand off at the actual revised arm geometry · `study6-2023-1577:construction`
- 2025-1323 · AURELIA: center coral before a direct handoff · `tech-6054858ce2266dbdc2-39:construction`

**Test**  Plot last donor and first receiver contact across tolerances. Stall either stage and test reverse recovery.

#### Remove stable jams before adding agitation

Compare reducing compression and moving a shaft with replacing passive guides by powered flaps. A geometric pocket and a force-limited feed require different remedies.

- 2025-341 · MISS DAISY: diagnose jams from observed contact · `tech-b99a49d2db2fb68f4f-55:construction`
- 2025-3005 · A serializer rebuild must eliminate stable wrong orientations · `study6-2025-3005:construction`

**Test**  Reproduce the stuck pose, alter one contact at a time and repeat with the last piece, paired arrivals and a disabled roller.

#### Identify and isolate an unwanted piece

Compare tracked color rejection with a locally reversible contact path. Confirm current rules on ejection, legal destinations and retained pieces before allocating a separate exit.

- 2022-254 · SIDEWAYS: serialize two wide inputs and reject wrong-color cargo · `tech-f93f8ab32955ff8090-78:construction`
- 2022-624 · Independent rejection avoids disturbing the entire transport path · `study6-2022-624:construction`

**Test**  Test interleaved colors, late detection and a blocked exit. Count correct retained pieces and recovery delay.

#### Contain a changing inventory envelope

Compare intake-linked expansion with horizontal and vertical changes tied to different mechanisms. Useful capacity depends on compressed inventory, panel overlap and loaded wall deflection.

- 2026-2910 · Intake-linked storage and sliding clearances · `physical-2026-2910-rebuild-hopper:construction`
- 2026-1678 · Horizontal storage tied to intake, vertical storage tied to climb · `physical-2026-1678-expansion:construction`

**Test**  Move every linked axis independently where possible. Test trapped pieces, transient gaps and net excursion through the lowest field opening.

#### Meter parallel feeds and control back pressure

Compare independently controlled rotor and feed stages with packing relief at the rotor boundary. A rotor index does not guarantee transfer. Confirm instantaneous exit occupancy and pinch direction.

- 2026-1987 · CYCLONE: DYE-inspired rotor with independent feed · `tech-df1392177a72d1aa1e-19:construction`
- 2026-4414 · RIPCURRENT: independently driven rotor, packing relief and passive contact · `tech-web-4414-112:construction`

**Test**  Test a full bin, asymmetric loading, one disabled stream and the tail. Compare actual accepted feed against a direct open path.

#### Choose active, passive or internal grip

Compare internal engagement with a running belt gripper requiring clearance from the carpet. Jaw length and opening shape can preclude a required approach before torque becomes limiting.

- 2025-118 · FIREFLY: internal coral grip and algae torque selected by test · `tech-fea3938f462d86d32d-120:construction`
- 2023-930 · A borrowed belt gripper needs its operating clearance, not just its layout · `study6-2023-930:construction`

**Test**  Test minimum purchase, material variation, acceleration and release drag through the most restricted pose.

#### Allocate orientation axes

Compare coupled differential orientation with distinct shoulder and wrist reductions. Joint angles, output speed and available torque can couple through a differential or remote drive.

- 2025-1323 · AURELIA: differential wrist and independently driven rollers · `tech-6054858ce2266dbdc2-41:construction`
- 2025-341 · MISS DAISY: shoulder and wrist serve different coordinates · `tech-b99a49d2db2fb68f4f-58:construction`

**Test**  Map all required tool poses and intervention paths. Compare reduced axes under simultaneous speed and load limits.

#### Route and tension a stage drive

Compare spool and tower stiffening with explicit line management in a continuous lift. Check opposite-stage synchronization and the changing effective drum radius.

- 2025-341 · MISS DAISY: rope geometry and structural stiffness evolved together · `tech-b99a49d2db2fb68f4f-57:construction`
- 2023-1678 · Simple continuous rigging still requires deliberate line management · `study6-2023-1678:construction`

**Test**  Trace both line ends and every redirect. Calculate payout and tension at each stage transition, reversal and loss of power.

#### Allocate the error budget

Compare reduced lift twist and shimmed joints with wheel compliance affecting tool position. Encoder resolution alone omits structural and contact errors between the carpet and tool.

- 2025-604 · Precision depends on stiffness, backlash and feeding order · `study6-2025-604:construction`
- 2025-118 · FIREFLY: wheel stiffness is part of end-effector accuracy · `tech-fea3938f462d86d32d-116:construction`

**Test**  Budget the error from wheel to release. Repeat under load, reversed approach and the smallest target opening.

#### Select a fixed or moving launch angle

Compare a bounded fixed-angle solution with counterbalanced angle control and output sensing. Chassis aiming must have enough legal floor area. Allow for defended access and target elevation.

- 2026-9496 · A fixed-angle launcher deliberately shifts complexity elsewhere · `study6-2026-9496:construction`
- 2024-5940 · ROTI: counterbalanced pivot and shaped note feed · `tech-3b948aa1f27320cf6d-105:construction`

**Test**  Map make probability by range and trajectory height under sag. Charge the fixed option for repositioning and the moving option for settling.

#### Lead the target from a moving chassis

Compare velocity-aware shot modeling with empirical flight time and latency compensation. Transfer the state model only. Chassis aiming changes turn time and launch-point velocity.

- 2022-1690 · Moving shots require a state model beyond distance alone · `study6-2022-1690:construction`
- 2026-1987 · CYCLONE: moving-shot compensation and variable feed · `tech-df1392177a72d1aa1e-21:construction`

**Test**  Measure lateral miss against speed, yaw rate, latency and feed timing. Compare with stopping to shoot.

#### Restore launch speed under repeated impacts

Compare powered hood contact and an overdriven flywheel with independent launchers using inertia kits. Reported discharge rate does not establish sustained hits or electrical reserve.

- 2026-2910 · RE-BLITZ: drum, hood rollers and flywheel recovery · `tech-6d8168bcbb62d71a38-5:construction`
- 2026-3467 · 3467: two independent launchers and stored energy · `tech-1e35160c2e3b44126d-24:construction`

**Test**  Bound energy lost per release and available recovery under shared current limits. Measure first, middle and last exit speeds.

#### Separate capture, lift and retention

Compare magnetic cage intake and one-way latches with powered capture and a ratcheting winch. Check actual engagement material, approach error, load directions and the rule for when power ends.

- 2025-118 · FIREFLY: powered magnetic cage acquisition and sensed latching · `tech-fea3938f462d86d32d-121:construction`
- 2025-254 · UNDERTOW: capture first, then winch the robot under the cage · `tech-ffe1c28c7bdb167b96-53:construction`

**Test**  Test partial capture, one-sided loading, loss of power at every transition and controlled unloading. Verify retained support separately.

#### Establish and shift support on a platform

Compare sliding forks reacting through the bumper structure with over-center linkage deployment. Do not assume the field allows an outrigger or supports the same contact pressures.

- 2023-254 · BREAKDOWN: forks change the robot’s balance interface · `tech-1b0b189d42a421199e-85:construction`
- 2023-118 · ECHO: nonparallel balance-fork linkage · `tech-ba2298a5d1686ccd7a-92:construction`

**Test**  Plot support reactions at approach, breakover, hold and withdrawal. Check partner access and release effort.

#### Trade acceleration against drive packaging

Contrast a fixed-wheel six-contact base with a low swerve package and reinforced shaft supports. Free speed excludes steering, carpet traction, load transfer and electrical sharing.

- 2022-971 · 971 2022: a deliberate West Coast drive simplicity choice · `tech-786e3d5aabeae7d675-32:construction`
- 2022-254 · SIDEWAYS: first swerve and deliberately low mass placement · `tech-f93f8ab32955ff8090-81:construction`

**Test**  Time a loaded out-and-back route with stops, lateral alignment and contact. Compare tire slip and peak current.

#### Reserve terrain and overhead clearance

Compare asymmetric module clearance with predictive retraction before an overhead obstacle. A moving solution must retain clearance at the worst approach speed and sensing latency.

- 2025-1323 · AURELIA: package the base around two different clearances · `tech-6054858ce2266dbdc2-37:construction`
- 2026-3467 · 3467: camera structure and predictive trench ducking · `tech-1e35160c2e3b44126d-25:construction`

**Test**  Sweep loaded pitch, roll and diagonal crossing. Test a missed retraction command and a safe alternate route.

#### Protect measurement geometry

Compare multiple localization views with adaptation to close tag geometry and occupancy. Occlusion changes with payload, mechanism pose, partner position and camera vibration.

- 2019-971 · Camera coverage and full-field localization · `history-2019-971-note-5:construction`
- 2025-4946 · Alpha Dogs: camera view and reef occupancy are architecture inputs · `tech-3dfd18a3f5f1ef7749-76:construction`

**Test**  Map blind regions for each pose. Inject stale observations, dropped frames and mount error and measure recovery.

#### Confirm ownership before moving

Compare a two-sensor cradle and current-triggered reversal with a confirmed acquisition and transfer sequence. A motor command or a timer cannot establish possession. Check ambiguous sensor combinations.

- 2025-2056 · OPR 2025: independent straightening drives and staged cradle sensing · `tech-cb12c402d721aad7df-62:construction`
- 2019-1323 · Ball acquisition, confirmed handoff and hatch recovery states · `history-2019-1323-note-3:construction`

**Test**  Specify guards, aborts and safe manual recovery. Inject stuck-high, stuck-low and delayed transitions.

#### Budget simultaneous electrical demand

Compare performance under feed and power changes with a corrected holding-current account. Treat reported current as conditional on controller, operating point and revision. Check motor and supply currents separately.

- 2026-7558 · Surface contamination, inertia and power control interact · `study6-2026-7558:construction`
- 2019-1323 · Holding-current correction and source identity traps · `history-2019-1323-note-2:construction`

**Test**  Combine drive transients with feed, holding and lift demands. Bound bus voltage, heating and branch availability using verified inputs.

#### Route power and signals through motion

Compare controlling a moving cable carrier with relocating electronics around a changing hopper. A static centerline misses service loops, moving connectors and battery removal.

- 2025-1706 · Cable control and a later algae arm are essential version details · `study6-2025-1706:construction`
- 2026-6800 · DOWNPOUR DCMP: net, trench access and electrical relocation · `tech-bae3039bd0aeeccdcb-29:construction`

**Test**  Sweep bend radius and slack in all poses. Test snag, connector strain, signal continuity and battery exchange with guards installed.

#### Close the mechanical power path

Compare remote wrist drive with deliberate chain tension adjustment and keyed power transfer. Remote drives couple motion and shift backlash. Trace reactions through supports and frame.

- 2019-254 · Single-stage lift, remote motors and chain-coupled wrist · `history-2019-254-note-4:construction`
- 2019-2910 · Output-stage backlash and chain-tension access · `history-2019-2910-note-3:construction`

**Test**  Close center distances, wrap and tension adjustment. Check shaft bending, bearing fit, trapped hardware and loaded reversal error.

#### Compare stock and custom construction

Contrast an adapted stock elevator and simplified grip with a low-backlash custom reduction. Transfer the make-or-buy decision method. Verify stock revision, shop capability, material and tooling.

- 2023-973 · Commercial structure and deletion of an unnecessary roller reduce development work · `study6-2023-973:construction`
- 2025-118 · FIREFLY: custom cycloidal reduction is an iterative capability · `tech-fea3938f462d86d32d-122:construction`

**Test**  Cost lead time, setup, tolerance stack, failed parts and spares. Compare repeatability on the actual process.

#### Design removal paths and repairs

Compare pivot access to a floor with a mast package designed around simple routing. A removable panel does not guarantee tool reach or a clear path for the failed assembly.

- 2026-9470 · 9470: floor redesign follows the scorer and service needs · `tech-web-9470-109:construction`
- 2023-4414 · Low service burden can require careful construction · `architecture-2023-4414-elevator-note:construction`

**Test**  Time a realistic between-match replacement and retensioning. Count disturbed interfaces and verify repeat alignment.

#### Check configuration drift and evidence

Contrast an early prototype account with multiple pickup and shooter revisions. A photograph, code branch, CAD release and event result may describe different builds.

- 2023-3467 · A week-zero prototype must not be treated as the final competition configuration · `study6-2023-3467:construction`
- 2022-4414 · Repeated intake iterations must remain attached to the correct shooter snapshot · `study6-2022-4414:construction`

**Test**  Pin team, date and subsystem revision. Identify changed interfaces, reconcile conflicting sources and retest inherited assumptions.
