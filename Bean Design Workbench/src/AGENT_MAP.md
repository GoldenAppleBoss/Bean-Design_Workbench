# BEAN Robot Library

Use this map after the independent baseline and human priority review. For a fresh game, close the library and use only the actual manual, filtered brief, binding constraints and current answers. Never treat historical assumptions as current game rules.

## Choose the starting point

- In a design run, open `START-HERE.txt` for the output contract and `map/NEXT.json` for the current gate. Read decisions and the previous checkpoint first. Open `map/current.json` for current task instructions and the qualification comparison, then `map/matrix.json` at the active pass. The comparison uses the last strategy checkpoint before research and the researched checkpoint thereafter. Read scenario vectors in the given order. Subtract the same no-BEAN control to get marginal RP. A null comparison means matched data is unavailable. Keep the playoff analysis separate. The manual and approvals govern. The browser handles hashing and engineering runs.
- In the standalone vault, open `Start.md` for linked notes. Read `map/matrix.json` for the full rules and decision order. No active manual, approvals or run state are included. An empty match means widen the search or report a gap.
- In a CAD request, follow its own START-HERE contract. Use the map to verify pinned sources and interfaces. A CAD request grants no design approval.

## Check geometry before detailing

After the priority gate, start at `geometry` in the tree. Read `map/geometry.json` in a research packet when present. The standalone public vault lists source documents. A workstation with local CAD also lists the compressed objects, parent assemblies and retrieval commands. The original models stay on that workstation.

1. Find the relevant assembly with `node agent.mjs geometry 2024-1678 intake` or substitute the season, team and mechanism. Compare the source element and event revision. Do not infer a team from a forum reply.
2. Use `node agent.mjs extract step-ID intake.step` with the complete ID returned. Open the result and its parent in a CAD kernel. An extracted subsystem uses its own frame. Read the original robot for installed position.
3. Record the STEP hash, definition ID, datum, measured geometry and uncertainty. For a slapdown inspect the pivot axis, stops, shaft spacing, bumper sweep, compression, return force path and handoff at both limits. Document which dimensions must change. A static export alone cannot establish loads, constraints, legal operation or match performance.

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
