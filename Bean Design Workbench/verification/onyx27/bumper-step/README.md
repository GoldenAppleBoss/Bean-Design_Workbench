# Onyx mast and lock CAD

Build from the Workbench root that contains `dist/step` and `verification`. The checkout needs Git history through `f476378e450b79ac62675e67456275f628c282e0` and the existing R14 STEP archives. The scripts read original CAD directly from that commit and write new data to a separate empty directory. Use an environment with Git, Node 22 and Python 3.12. The pack used CadQuery 2.7.0, cadquery-ocp 7.8.1.1.post1, VTK 9.3.1, NumPy 2.5.5 and python-fcl 0.7.0.11. The latter is needed for the optional geometry checks. Run with Python assertions enabled.

```sh
python verification/onyx27/bumper-step/rebuild.py ../onyx-build --check
```

The build also embeds the new CAD, contact meshes and lock interlock in Onyx-27.html. Use `--preview` to skip the STEP rebuild while checking viewer geometry. The script prints the individual commands for each stage. Each of the three CAD generators uses a scratch directory. The hold generator modifies the original rails and pivot bosses, then cuts the receivers and builds the locking cartridges. The mast pass adds the caps and guide supports and identifies the superseded webs and studs. The pack reads the mast manifest first, followed by the hold manifest. Regenerate only the final assembly from existing CAD with this command.

```sh
python verification/onyx27/bumper-step/impact.py . ../onyx-build/out ../onyx-build/bumper-mast/manifest.json ../onyx-build/bumper-hold/manifest.json
```

## Output

The six release files live under `../onyx-build/out`. The full mesh, lightweight match mesh and CSVs use the same occurrence IDs and order. Of 3,482 original occurrences, 3,452 remain unchanged and 10 retain their IDs with new solids. Eighty-four new occurrences replace 20 retired slots and fill 64 new slots. Both models contain 3,546 parts. Each cartridge has a moving pin, magnet and end spacer. The twelve cartridges move on eight child slides. Joint units are inches for linear travel and radians for rotation.

| Destination | Files |
| --- | --- |
| `src/crystal/` | `onyx-r9.bin`, `r9-parts.csv` |
| `src/play/` | `onyx-match.bin` |
| `dist/step/` | `Onyx-27.csv`, `Onyx-27.delta.bin`, `Onyx-27.json` |

The generated `plan.json` maps edits to final IDs. `prior.json` preserves original geometry for comparisons. `native.json` records per-solid STEP face counts, areas and volumes. Keep these and the source cache in scratch. The STEP seal streams the complete restored assembly, verifies every entity reference, checks occurrence and product counts, and records the exact byte length and SHA-256 digest. Each revised remapped solid is read independently in OpenCascade and checked for validity, face count, area and volume. The full assembly is checked as a STEP entity graph.

## Rerun the nominal geometry checks

```sh
python verification/onyx27/clearance.py ../onyx-build/out/onyx-r9.bin
python verification/onyx27/bumper-step/rail_sample.py ../onyx-build/out
python verification/onyx27/bumper-step/engage.py ../onyx-build/out
```

The full rebuild also writes `evidence.json` with retained occurrence counts, SHA-256 digests and the 18 re-imported native solid measurements. The checked-in `evidence.json`, `clearance.txt`, `rail_sample.txt` and `engage.txt` capture the release checks. Regenerate the identity report after a complete rebuild with the command below.

```sh
python verification/onyx27/bumper-step/evidence.py ../onyx-build/out
```

- The clearance check bounds all moving elevator geometry against the zero-deploy intake throughout rail travel. It includes the entire lateral dog stroke and tests the original Citrus centerlines, carrier seats and reducer interface.
- The rail screen compares changed and newly installed parts against parts with different rail travel. It uses 95 relative positions per candidate pair with the locks open. It reports belt seats and end-stop contacts separately. It can miss contacts between samples.
- The engagement test runs at the settled extension and arm index. It checks all eight slides, each seated pin and both axial stops of each cartridge in the full Workbench mesh. It uses the distance bound for relative translation to subdivide motion intervals. The final 0.00005 inch approaching each designed metal stop is excluded from the positive separation test and the stop face is tested for contact at its endpoint.

These checks use rigid nominal geometry. Bearing play, elastic deflection, chain timing, electrical release and load qualification require separate analysis and physical testing.
