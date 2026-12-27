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
