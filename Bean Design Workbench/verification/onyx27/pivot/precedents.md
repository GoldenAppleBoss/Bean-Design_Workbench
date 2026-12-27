# Onyx intake pivot study

How can the motor turn both arms while the chassis carries the intake weight and a one-sided hit?

## Team evidence

| Robot | Deployment path and support | What this tells us |
| --- | --- | --- |
| [2056 Lightning, 2025, p. 7](https://2056.ca/wp-content/uploads/2025/05/OPR25-2056-Technical-Binder.pdf#page=7) | An inboard X44 drives a transverse hex shaft. A chain and turnbuckle at each end drive the two sides together. Each mount uses a ¼ in inner and ³⁄₁₆ in outer plate spaced 1 in apart. A [¾ in cross tube](https://www.chiefdelphi.com/t/502550/56) braces the intake and supports the kicker. A separate X60 powers the rollers through the pivot axis. | Trace torque to each cheek. Space the structural supports apart so a side load has a resisting couple. |
| [1323, 2025, p. 7](https://drive.google.com/file/d/1Y2ooTZMBNoViMZ6R4wYOkom1mhIIqF-R/view?usp=sharing#page=7) | Coaxial coral and algae pivots have separate 42.67:1 and 64:1 deployment reductions and share a roller drive. | Separate the rotating roller shaft from the arm support in the joint drawing. The binder summary does not identify the hub fasteners. |
| [2910 RE-BLITZ, 2026, p. 9](https://drive.google.com/file/d/1r-6zR4afbr_BpeZfWwcM5XL1N74FjScI/view?usp=sharing#page=9) | The rebuild uses a single pivot, 40:1 deployment with #35 chain, 0.6 in plates and a powered lower roller. | Check the plate around the output and pivot bore. The original four-bar's motor and ratio should not be attributed to this rebuild. |
| [604, 2024](https://www.chiefdelphi.com/t/team-604-quixilver-presents-our-2024-robot-cad-and-code-release/477799) and [2026](https://www.chiefdelphi.com/t/524289/1) | The team reported a snapped deployment chain on its linked cross-shaft arrangement and sheared roller axle bolts. The later robot used one X44 deployment motor per arm. | Check a snag on one side and a stop engaging early. A linked drive can transmit an impact into the opposite side. |

## Onyx design checks

Trace deployment torque from the reducer output through the hub and fastener group into each driven cheek. Trace weight and side loads separately through retained journals, bearings, spaced mounting plates and chassis fasteners. Check the support at both travel limits and through the sweep. Include overhang, bearing engagement, fastener edge distance, accessible retention, and clearance to the roller drive, bumpers and modules. A positive stop needs a structural reaction. The team's published ratios and plate thicknesses do not establish Onyx's capacity.

## Reproduce the review

From the Workbench package root, run `node agent.mjs tree lesson/2025-2056` and repeat with `2025-1323`, `2026-2910`, `2024-604` and `2026-604`. In the Robot Library vault ZIP under `dist`, read the intake sections in `context/{technical-2025-2056,technical-2025-1323,technical-2026-2910,physical-2026-2910-rebuild,2024-604-primary-study,2026-604-primary-study}.md`.

The local bean-better-cad study under `references/best-practices/2056-2025/` supplies the mounting details in `3-subsystems.md` (P117-R1, P105) and a ratio discrepancy in `5-sources-and-doubts.md`. The binder gives 51:1. The study derives about 56:1 from sheets A12-R1 and A14-R2 using (50/12) × (60/14) × (44/14). Neither ratio is an Onyx design input. See also `references/robot.md`, Slapdown reinforcement. Links identify the primary sources cited by the local studies. This review used the stored studies and does not independently verify the teams' CAD or impact performance.
