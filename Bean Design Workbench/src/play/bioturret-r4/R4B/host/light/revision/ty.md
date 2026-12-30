# BioTurret R4F upper pickup recheck

The moving head now has five roller contacts. Four short side loops drive WCP pulleys and never serve as Seed contact surfaces. The closest measured belt-to-brace clearance is 1.45 mm. The new index liner tips clear the folding cheeks by at least 2.538 mm in the rigid model.

Review is scoped to the R4F intake. I designed the roller assembly and independently checked the simulation mapping. A separate reviewer found the liner conflict and checked the shortened profile against the original solid. This review does not approve fabrication.

| Finding | Evidence | Status |
| --- | --- | --- |
| 1. Must fix, high confidence. Clearance of rigid-222 and rigid-224 against stationary tips | Earlier X 390 mm tips entered the cheeks near 19.65°. Both tips now end at X 387. Direct solid and pivot-radius checks give 2.538 mm clearance. | Corrected and rechecked. |
| 2. Must fix, high confidence. N to A1 return strand against rigid-426 | The initial belt intersected the end adapter by 205.05 cubic mm. A relieved edge leaves 1.75 mm there and 1.45 mm at rigid-425. No amended part showed positive shared volume above 0.001 cubic mm in 347 deployed checks. | Corrected and rechecked at rest. Check loaded tracking. |
| 3. Must fix, high confidence. Repeated supplier occurrence labels | The first 117-part donor export shared 71 product labels. Individual occurrences were re-exported. All 120 revised solids including two liners have unique identities and match their installed STEP volumes and locations. | Corrected and rechecked. |
| 4. Should fix, high confidence. Pickup motor inertia | The interim 0.77365 kg effective mass included the removed transport bands. The installed roller shafts give 1.201033 kg at the 25.95 mm control radius with the rotor and extra mass allowance included. | Updated in dynamics. Verify actual motor current on hardware. |

**Checked** — horizontal and vertical datums, widths, 24/15 tooth speed ratio, 51/47/40/40 pitch counts, BTR occurrence bindings, quiet-state geometry and fold trajectory. The 118 revised moving occurrences were screened against all 1,368 resting host occurrences. The two added stationary parts were checked against the other 268 moving occurrences as well. See sweep.json and report.json.

**Remaining checks** — the 0.05 mm adhesive bond line around both brace sockets, preload, sensor response, grippy sleeve properties and belt tracking under shock require measurements. Stock availability and full-robot field compliance were outside this review.

**Artifacts** — host STEP a03ce03f6bf0, Inspector host a6ca9eb1d4a6 and match host 8c844a2ee9e8. The match host preserves source metadata, body IDs, input axes, placements and quantized extrema.

