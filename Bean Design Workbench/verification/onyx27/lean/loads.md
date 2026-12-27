# Onyx 27 structural checks

The time history comes from [eight scoring and reach simulations](../load-inputs.json) on this revision. These are model estimates. A load test with the actual assembled machine is still required.

## Stationary at full extension

The carriage carries a 1.747 kg ring at the Gemstone position. The chassis receives a horizontal acceleration at the bumpers. The model maximizes signed response over horizontal impact directions for a sustained 5g input and half-sine pulses at 5g peak. Each column is its own maximum. The mast uses the current sections, an elastic shear layer at the joints and the component masses in the dry ledger. The prior reference was 2.73 in lateral for a sustained input and 4.58 in at 150 ms.

| Input | Lateral in | Normal in | Rail ksi | Guide root ksi | Laminate ksi | Bond shear psi | Arm N·m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| static | 2.377 | 0.949 | 23.38 | 31.41 | 14.08 | 1022 | 13.61 |
| 33ms | 1.321 | 0.768 | 14.00 | 21.87 | 8.46 | 749 | 40.61 |
| 50ms | 1.943 | 1.018 | 19.30 | 29.57 | 11.67 | 1013 | 47.86 |
| 67ms | 2.511 | 1.223 | 24.64 | 36.58 | 14.88 | 1243 | 56.95 |
| 100ms | 3.394 | 1.458 | 32.75 | 46.18 | 19.75 | 1548 | 67.19 |
| 150ms | 4.063 | 1.515 | 38.36 | 49.62 | 23.08 | 1619 | 62.63 |

Guide engagement is 3.094 and 2.414 in. Both peak metal stresses remain below the 70 ksi screening value from the [mast study](../bumper-mast/mast.md). The [laminate check](../lean-lift/laminate.py) estimates local plate buckling using the assumed orthotropic stack. Verify the actual material, local bearing, fatigue, buckling, bond shear and peel. A reference shear test on etched aluminum does not establish allowable stress in these thicker, dissimilar-material bond lines.

The twelve locks remain installed. The [lock screen](lock-screen.txt) gives the single-pin and shared-load results from [backdrive demand](locks.json). At full extension engage and confirm the locks before relying on their load path. Prove release, end retention, drive force and fit individually on hardware. The calculation assumes engagement.

## Stowed intake

The rigid lower bound over the entire stroke is 0.12445 in. Sweeping the region nearest the stowed intake under horizontal 5g loading gives **0.04706 in** after play and allowances, including the one-stop case. The arm boss and return have 0.01596 in estimated remaining room at the elevated reaction check. The milled post model uses the narrow ligaments and a 0.100 in⁴ stow land. It assumes a rigidly coupled shoe and crown. The static stow check and the full-extension pulse results answer different questions.

## Limits of the impact model

Use [structural.json](structural.json) for the case values, input hashes, clearances, adjacent step geometry and separate higher-load sensitivity. The [bumper assumptions](../bumper/README.md) retain a 69 kg running test mass plus the ring. The model uses a stationary defender against the scoring location and a 130 lb striker for the bumper study. A 5g base input does not bound every full-speed impact. The severe lateral case at 6.2 m/s and 2 in assumed crush gives 77.2 ksi rail and 83.5 ksi guide stress, above the design screen. Neither the material data nor a simulated pulse certifies the completed robot.

The 5g structural results assume the prescribed acceleration reaches the base. They do not show that all wheels stay planted. In a separate free-standing sensitivity case all 72 sustained directions at 5g require a support point outside the wheel polygon. In 24 of 72 pulse and center-of-gravity combinations the rocking model can cross the tipping point. Contact with the scoring structure changes those boundary conditions. One of the 576 backed bumper cases reaches the crush limit, where the spring approximation ceases to be reliable.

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
