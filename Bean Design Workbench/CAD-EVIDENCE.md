# CAD evidence and independent verification

Workbench can check a research route in the browser. To confirm it reached a real assembly, use the local verifier with [bean-better-cad](https://github.com/GoldenAppleBoss/bean-better-cad/blob/main/references/application.md). The skill and Workbench must both include the CAD application protocol. A recommendation, a downloaded template and a screenshot do not approve a robot.

## Local setup

Use Node 22+, the existing local STEP pack and the CAD Python environment with build123d. Set these trusted absolute paths in your terminal. Never take executable paths from a packet.

| Variable | Value |
|---|---|
| BEAN_WORKBENCH | Directory containing agent.mjs |
| BEAN_GEOMETRY | Directory with the local manifest.json and objects folder. Defaults to dist/geometry |
| BEAN_CAD_SKILL | Root of the bean-better-cad skill |
| BEAN_CAD_PYTHON | Absolute path to the CAD Python executable |

## Carry a decision into the STEP

1. Keep pass 1 blind. After priority approval open `map/work-N.json`, `map/cad-proof.json` and `map/application-template.json`. Use the frozen priority IDs. For an existing design, use **Download agent task** and **Download CAD template** in the decision matrix. **Check task or CAD plan** accepts either the reviewed task or a filled application. It verifies research content only.
2. Start with a physical function and failure mode. Follow the lesson for the selected robot, the indexed mechanism record and a separate team's competing approach. Verify the matrix conditions, excerpts, tradeoff and reversal test in the reviewed task. Resolve the source component in its installed assembly before taking dimensions. Run from the directory containing `agent.mjs`.

```sh
node agent.mjs task "maintain roller contact into the primer when the hopper is nearly empty" > task.json
node agent.mjs record RECORD_ID
node agent.mjs tree lesson/YEAR-TEAM
node agent.mjs matrix 2
node agent.mjs review task.json
node agent.mjs application-template task.json > application.json
node agent.mjs geometry YEAR-TEAM roller
node agent.mjs extract step-ID step-ID.step
```

3. Save files as UTF-8 JSON. Complete the task before running review. Merge decisions into one `application.json`. Replace placeholders with the actual IDs. For each decision give a unique `id`, `system`, priority `actions`, target `interface`, matching `simulation`, indexed `asset`, the reviewed `outcome` and `review`, and at least two `features`. If drawing an analogy across functions, explain it in `analogy`. Measure the donor using `scripts/transfer_measure.py`. Enter each metric, donor solid IDs, signed change, tolerance and physical basis. Check the [field guide](https://github.com/GoldenAppleBoss/bean-better-cad/blob/main/references/application.md) for IDs, supported measurements and examples. Freeze this research **before** building.
4. Run `node agent.mjs application application.json`. The CLI checks the route and local donor index. The Python stage gate verifies the actual extracted bytes, measures the donor and reopens each installed STEP. Preserve the same research input at archetype, geometry, vendor and release. Map features to counted solid IDs in `bindings.json`. One donor solid must have one consistent target across a decision. Include each occurrence in the linked physics trial.
5. Apply each matching [historical regression](https://github.com/GoldenAppleBoss/bean-better-cad/blob/main/references/regressions.md) to every applicable route. A fresh agent measures the assembly independently, examines another team, argues the strongest objection, challenges physical inputs and moves transferred geometry in the actual simulation. Use `node agent.mjs application application.json assessment.json` for the reviewer's research check. Require the separate skill audit on this revision for CAD approval.
6. After vendor approval, compare the independently tested alternative and retained design under one [frozen workload](https://github.com/GoldenAppleBoss/bean-better-cad/blob/main/references/optimization.md). Review simplicity and reliability, weight and CG, packaging, manufacturing and service, throughput, solo scoring and RP, and finish. Reopen vendor for a better design. Record the measured benefit, cost and reversal threshold.
7. Run `node agent.mjs verify-cad run.json` on the actual skill run. It invokes the trusted gate's `show` command, checks its prior chain, and requires measured transfers, regressions and independent review. This command never executes a submitted solver. Check the stage in the report. Only a release run includes the final comparison. If a required local pack, program, route, measurement or independent review is missing, keep the corresponding claim open.

The [fresh-agent benchmark](https://github.com/GoldenAppleBoss/bean-better-cad/blob/main/references/benchmark.md) describes a component exercise, independent controls and scope limits.
