# Onyx 27 structural checks

The time history comes from [eight scoring and reach simulations](../load-inputs.json) on this revision. These are model estimates. A load test with the actual assembled machine is still required.

## Stationary at full extension

The carriage carries a 1.747 kg ring at the Gemstone position. The chassis receives a horizontal acceleration at the bumpers. The model maximizes signed response over horizontal impact directions for a sustained 5g input and half-sine pulses at 5g peak. Each column is its own maximum. The mast uses the current sections, the component masses in the dry ledger and the single-piece aluminum rails without external chambers. No counterbalance from the removed reels is credited.

**Lateral displacement screen — FAIL.** The previous test requires less than 2.74 in of sustained sway and less than 4.59 in at peak. The external chambers at revision 7ed078e gave 2.377 and 4.063 in. The simplified lift gives 4.305 and 6.594 in. Check the full-extension sweep against the field, cable travel, lock function and permanent set in a restrained test before operating at this load.

| Input | Lateral in | Normal in | Rail ksi | Guide root ksi | Arm N·m |
| --- | ---: | ---: | ---: | ---: | ---: |
| static | 4.305 | 1.165 | 33.28 | 30.14 | 13.06 |
| 33ms | 1.808 | 0.878 | 15.94 | 18.86 | 39.16 |
| 50ms | 2.690 | 1.165 | 22.20 | 25.18 | 42.86 |
| 67ms | 3.533 | 1.410 | 28.47 | 30.63 | 51.43 |
| 100ms | 4.987 | 1.731 | 39.20 | 39.63 | 62.36 |
| 150ms | 6.594 | 1.866 | 50.26 | 46.00 | 63.42 |

Guide engagement is 3.094 and 2.414 in. Both peak metal stresses remain below the 70 ksi screening value from the [mast study](../bumper-mast/mast.md). The deflection and material screens are independent. Verify local bearing, fatigue, guide fit and wall buckling on hardware.

The twelve locks remain installed. The [lock screen](lock-screen.txt) gives the single-pin and shared-load results from [backdrive demand](locks.json). At full extension engage and confirm the locks before relying on their load path. Prove release, end retention, drive force and fit individually on hardware. The calculation assumes engagement.

## Stowed intake

The rigid lower bound over the entire stroke is 0.12445 in. Sweeping the region nearest the stowed intake under horizontal 5g loading gives **0.04709 in** after play and allowances, including the one-stop case. The arm boss and return have 0.01641 in estimated remaining room at the elevated reaction check. The post model credits only the front and rear shear webs coupled by the upright plates. It includes the narrow end of the outer plate and solid stop bar in series. Verify base rocking, welds and the original module threads separately. The static stow check and the full-extension pulse results answer different questions.

## Limits of the impact model

Use [structural.json](structural.json) for the case values, input hashes, clearances, adjacent step geometry and separate higher-load sensitivity. The [bumper assumptions](../bumper/README.md) retain a 69 kg running test mass plus the ring. The model uses a stationary defender against the scoring location and a 130 lb striker for the bumper study. A 5g base input does not bound every full-speed impact. The severe lateral case at 6.2 m/s and 2 in assumed crush gives 81.5 ksi rail and 59.6 ksi guide stress, above the design screen. Neither the material data nor a simulated pulse certifies the completed robot.

The 5g structural results assume the prescribed acceleration reaches the base. They do not show that all wheels stay planted. In a separate free-standing sensitivity case all 72 sustained directions at 5g require a support point outside the wheel polygon. In 22 of 72 pulse and center-of-gravity combinations the rocking model can cross the tipping point. Contact with the scoring structure changes those boundary conditions. One of the 576 backed bumper cases reaches the crush limit, where the spring approximation ceases to be reliable.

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
