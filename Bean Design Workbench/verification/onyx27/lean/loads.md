# Onyx 27 structural checks

The time history comes from [eight scoring and reach simulations](../load-inputs.json) on this revision. These are model estimates. A load test with the actual assembled machine is still required.

## Stationary at full extension

The carriage carries a 1.747 kg ring at the Gemstone position. The chassis receives a horizontal acceleration at the bumpers. The model maximizes signed response over horizontal impact directions for a sustained 5g input and half-sine pulses at 5g peak. Each column is its own maximum. The mast uses the current sections, the component masses in the dry ledger and the single-piece aluminum rails without external chambers. No counterbalance from the removed reels is credited.

**Lateral displacement screen — FAIL.** The previous test requires less than 2.74 in of sustained sway and less than 4.59 in at peak. The external chambers at revision 7ed078e gave 2.377 and 4.063 in. The simplified lift gives 3.844 and 6.046 in. Check the full-extension sweep against the field, cable travel, lock function and permanent set in a restrained test before operating at this load.

| Input | Lateral in | Normal in | Rail ksi | Guide root ksi | Arm N·m |
| --- | ---: | ---: | ---: | ---: | ---: |
| static | 3.844 | 1.154 | 34.25 | 31.09 | 13.61 |
| 33ms | 1.697 | 0.873 | 16.72 | 19.89 | 40.62 |
| 50ms | 2.529 | 1.159 | 23.84 | 26.58 | 44.81 |
| 67ms | 3.313 | 1.402 | 30.56 | 32.67 | 53.57 |
| 100ms | 4.645 | 1.719 | 41.48 | 41.93 | 64.94 |
| 150ms | 6.046 | 1.848 | 52.61 | 47.85 | 65.80 |

Guide engagement is 3.094 and 2.414 in. Both peak metal stresses remain below the 70 ksi screening value from the [mast study](../bumper-mast/mast.md). The deflection and material screens are independent. Verify local bearing, fatigue, guide fit and wall buckling on hardware.

The twelve locks remain installed. The [lock screen](lock-screen.txt) gives the single-pin and shared-load results from [backdrive demand](locks.json). At full extension engage and confirm the locks before relying on their load path. Prove release, end retention, drive force and fit individually on hardware. The calculation assumes engagement.

## Stowed intake

The rigid lower bound over the entire stroke is 0.12445 in. Sweeping the region nearest the stowed intake under horizontal 5g loading gives **0.04799 in** after play and allowances, including the one-stop case. The arm boss and return have 0.01596 in estimated remaining room at the elevated reaction check. The post model credits only the front and rear shear webs coupled by the upright plates. It includes the narrow end of the outer plate and solid stop bar in series. Verify base rocking, welds and the original module threads separately. The static stow check and the full-extension pulse results answer different questions.

## Limits of the impact model

Use [structural.json](structural.json) for the case values, input hashes, clearances, adjacent step geometry and separate higher-load sensitivity. The [bumper assumptions](../bumper/README.md) retain a 69 kg running test mass plus the ring. The model uses a stationary defender against the scoring location and a 130 lb striker for the bumper study. A 5g base input does not bound every full-speed impact. The severe lateral case at 6.2 m/s and 2 in assumed crush gives 88.3 ksi rail and 63.9 ksi guide stress, above the design screen. Neither the material data nor a simulated pulse certifies the completed robot.

The 5g structural results assume the prescribed acceleration reaches the base. They do not show that all wheels stay planted. In a separate free-standing sensitivity case all 72 sustained directions at 5g require a support point outside the wheel polygon. In 23 of 72 pulse and center-of-gravity combinations the rocking model can cross the tipping point. Contact with the scoring structure changes those boundary conditions. One of the 576 backed bumper cases reaches the crush limit, where the spring approximation ceases to be reliable.

## Repeat

From the Workbench package root, set WORK to a fresh output folder. Use Node 22, Python 3.12 with NumPy, SciPy and Shapely. The structural tools report sensitivity to pulses above 5g separately.

```sh
V=verification/onyx27
node "$V/loads.cjs" "$WORK"
python "$V/impact-load/impact_load.py" "$WORK"
python "$V/bumper/contact.py" "$WORK"
python "$V/bumper/parked.py" "$WORK"
python "$V/bumper/shock.py" "$WORK"
python "$V/bumper-mast/response.py" "$WORK" --output "$WORK/response.json"
python "$V/bumper-hold/loads.py" "$WORK" --output "$WORK/dog-loads.json"
python "$V/bumper-hold/qualification.py" "$WORK/dog-loads.json" > "$WORK/cert.log"
python "$V/lean/report.py" "$WORK" .
python "$V/clearance.py" src/crystal/onyx-r9.bin
```
