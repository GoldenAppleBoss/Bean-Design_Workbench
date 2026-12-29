# BEAN robot design and review

Use this workflow for robot strategy, architecture, mechanism design, CAD and engineering reviews. Skip it for unrelated software edits. Run the commands from `Bean Design Workbench/`.

## Start in the right context

- **New game.** Start a design run in the Workbench Agent tab. Keep the first pass blind. Use only the actual manual, filtered brief, binding limits and current answers. Compare two strategies and distinct layouts, cite rules and pages, save the baseline and stop for owner priorities. Keep historical solutions, library search and owner concepts out until priorities are approved.
- **Run ZIP.** Read `START-HERE.txt` and, from pass 2, `map/NEXT.json`. Run `node agent.mjs next "task.zip"` and follow the recorded gate. Resume from the decisions and latest checkpoint. For each approved task from pass 2 onward, use `node agent.mjs next "task.zip" TASK_ID`, its `map/work-N.json` and the linked research packet. Follow the packet's output contract. A CAD handoff covers only its pinned scope.
- **Existing design or review without a run.** Pin the model revision and target. Before choosing a fix, run `node agent.mjs task "physical problem, piece and operating conditions"` for each affected function, then `node agent.mjs record RECORD_ID` for relevant leads and rivals. Save the task JSON outside the source tree. Fill in `review.revision`, `review.target` and `review.evidence`. Run `node agent.mjs review task.json` before committing to a mechanism. For CAD handoffs use `map/work-1.json` as the task. Report unresolved gaps and stop at the limits of the supplied evidence. Never invent run approvals.

## Prove precedent use on the installed robot

After priority approval follow [CAD evidence](Bean%20Design%20Workbench/CAD-EVIDENCE.md) and the skill's application guide. Use `map/cad-proof.json` and `map/application-template.json` at CAD handoff. Freeze source geometry and justified differences at research. Verify those differences on counted solids at every CAD stage. Maintain every applicable Onyx, BioBean, Dumper F and Lowline regression. A fresh reviewer must test an alternative, remeasure the installed features and physically perturb the linked simulation. Compare the seven release goals after vendor approval. Require `node agent.mjs verify-cad run.json` for the actual stage. A browser route check alone leaves CAD pending.

## Inspect real geometry before CAD

After the priority gate or for an existing design, run `node agent.mjs geometry YEAR-TEAM mechanism` for each relevant robot. For example, a note intake study can start with `node agent.mjs geometry 2024-1678 intake`. In a research packet check `map/geometry.json`. Extract a matched local STEP with `node agent.mjs extract step-ID destination.step` using the full returned ID. Open the assembly and its parent in a CAD kernel. Record the source, revision, hash, placement, measurements, interfaces and what should change for BEAN. A discussion link is only a lead. Report missing geometry or unknown configurations and never infer movement from a STEP alone. See `ROBOT-CAD.md`.

## Show how evidence changed the design

1. Use `node agent.mjs matrix PASS` for the active walk. From pass 2 onward open `map/architecture.json` in new task ZIPs. Use `node agent.mjs tree decision/route` and the relevant decision nodes, then inspect the physical family, its rival, source records and whole-robot lessons. Record disconfirming conditions before transferring geometry. Follow `src/AGENT_MAP.md` and the deterministic matrix at the active pass. Apply or explicitly reject each matched rule and explain the constraint. Inspect the robot library's original game, mechanism, source and revision. Compare two independent lineages where available. Search beyond the shortlist. Record missing evidence and distinguish observations from inference.
2. Connect each decision to its task, target, rule, source IDs, transferred feature, adaptation, rejected alternative and measurement that would reverse it. Compare legal full cycles under the same conditions. Identify the bottleneck. Keep marginal qualification RP and playoff value separate.
3. Use the trusted `bean-better-cad` skill and matching subsystem guides when applicable. Inspect actual CAD through motion extremes. Trace piece contacts, interfaces, supports, drive paths and stops. Check loaded clearances, mass, current and timing. Label estimates, simulation and hardware measurements separately.
4. In a run, respect owner gates for priorities, concept choice, layout, engineering and release. Reopen affected decisions when inputs change. For reviews, confirm findings independently and remeasure each fix in the revised assembly before closing it.

For new pass 2 evidence replies run `node agent.mjs check "task.zip" "reply.json"` before import. Correct missing evidence in the reply. Use Workbench for full validation and checkpointing. A passing evidence check cannot approve a design or verify hardware.
