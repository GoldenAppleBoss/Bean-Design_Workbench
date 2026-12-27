# Lowline Summit E

The current Hero Heist Lowline project lives at #summit. #cad-summit opens the assembly, #summit-shot opens transport and #summit-climb opens the climb experiment. The D model and earlier STEP files and their pose-based demonstrations remain archival. The match simulator retains its own faster physics.

[Engineering review](../../dist/assets/lowline/Lowline-review-e.md) · [Transport decision and source studies](research.md) · [Climber assumptions](climb.md) · [Test data](../../dist/assets/lowline/results-e.json)

Use **Hide guards** for inspection of the installed pulleys and shooter motors. Dry weight includes the 1.4 kg reserve and excludes bumpers and battery. Keep the previous revision's guard, supplier and climber notes as historical references. Read [Summit E engineering limits](../../dist/assets/lowline/Lowline-review-e.md) before using this design. The 48:1 deployment reduction remains a simulation assumption.

## Rebuild and test

Run these commands from the Bean Design Workbench directory. They use the committed CAD data and viewer assets. No vendor login or online download is needed.

```sh
node src/lowline/model.cjs
node src/lowline/vendor-test.cjs
node src/lowline/linkage.test.cjs
node src/lowline/shooter.test.cjs
node src/lowline/balance.cjs
node src/lowline/arrest.cjs
node src/lowline/swing.cjs --strict
node src/lowline/climb.test.cjs dist/assets/lowline/summit-e.json ../lowline-traces
node src/lowline/transport.test.cjs ../lowline-traces/climb-results.json ../lowline-traces
node src/lowline/build.cjs --standalone --out=../lowline-traces
node src/lowline/verify.cjs ../lowline-traces/Lowline-Summit-E.html
node build.mjs
node test-navigation.mjs
```

The standalone file embeds the CAD, Three.js, part register, reduced physics models and review. The much larger STEP assembly is independent. Use the Workbench export button or decompress dist/assets/lowline/Lowline-Summit-E.step.gz with gzip. The raw STEP SHA-256 is b4afb59653260df391468852b6ccb58e2a674aa9a932648d98f7751d82d29f17.

[Guard and travel](guard.md) · [Purchased parts](stock.md)

## Data flow

- model.cjs reads the original 716-part master and the working roller coordinates from transport.js. It then applies the structural, drive, transfer and rocker builders. Coordinates in the resulting part register use millimeters. Working pivots and ball solver coordinates use inches.
- vendor-view.js maps the supplier pack into Three.js, with cut lengths and separate rotating groups. The SHA-256 entries identify the original supplier sources. The X2i includes registered X60 and X44 motors. The register lists one assembly per corner.
- The mass.py pass writes the material ledger and low-fabricated-e.js display data from the same solids as the STEP export. Rebuild both after geometry edits.
- The browser runs the same transport and lift integrations as the tests inside a Worker. Rendering, scrubbing, sectioning and CSV export only sample the returned trace. Forces and motor states remain independent of frame rate. Manual pose inspection doesn't run a solver.
- For transport tests, options override defaults in the results file. Event times are seconds, speeds in m/s, pitch angles in degrees, opening coordinates in inches, current in A, bus voltage in V, forces in N and contact deflection in mm. Contact arrays in CSV record surface name, normal force, overlap, normal relative speed, signed friction force and XYZ normal. The lift table records outcome, successful hold, time to hold in s, peak combined line pull in N, and height, drop and slip in inches. A deliberately failed grip, missed pad or interrupted climb should report a failed hold.

## Solid export

The STEP file is prebuilt. For CAD regeneration, set the BEAN_CAD_CACHE environment variable to the same cache root passed to vendor.py. The adapter requires the hash-checked bio27/vendor/WCP-1118.step and bio27/r32/cache/1118.brep. Rebuilding it after mechanical changes requires the original manufacturer STEP files and their checked Open CASCADE BREP cache. These external source files, cache paths and reference team assemblies are not bundled. vendor.py describes the local catalog layout, transformations and cuts. It emits a private vendor manifest and the public optimized display pack. The Python tools use NumPy, Open CASCADE via OCP and fast-simplification for display tessellation.

```sh
python src/lowline/vendor.py --root /path/to/cad-cache
node src/lowline/model.cjs --new-volumes
python src/lowline/mass.py dist/assets/lowline/summit-e.json
node src/lowline/model.cjs
python src/lowline/export.py dist/assets/lowline/summit-e.json Lowline-Summit-E.step /path/to/cad-cache/LowUpgrade/vendor.json
```

Check the definition validity list, assembly count and imported solid count before replacing the compressed release. Run the moving-pair and interface checks again whenever the solids change. Derive new test data when mass or contact surfaces change. The display mesh must never be used as a source for a supplier BREP.

## Inspect and reproduce the mechanical review

Use the Detail menu in CAD mode for either hinge or motor. The folding views deploy the intake and keep the travel slider active. The shooter views show the open guard in its installed position.

[STEP measurements and geometry changes](../../dist/assets/lowline/checks-e.json) · [Journal checks](linkage.test.cjs) · [Shooting clearances](shooter.test.cjs)

The following review commands run in a new empty scratch directory. Set SRC to the absolute src/lowline path, DATA to the absolute dist/assets/lowline directory, and STEP_D and STEP_E to the respective decompressed absolute STEP paths. The generated-solid audit needs the vendor cache described above. The remaining commands operate on the exported STEP files and the two model registers. Use Python 3.11 or later with OCP and run with assertions enabled.

```sh
python "$SRC/review-e/native.py" "$STEP_D" d-step.json "$DATA/summit-d.json"
python "$SRC/review-e/native.py" "$STEP_E" e-step.json "$DATA/summit-e.json"
python "$SRC/review-e/audit.py" "$DATA/summit-e.json" e-results.json
python "$SRC/review-e/challenge.py" "$DATA/summit-e.json" "$STEP_E"
node "$SRC/review-e/replay.cjs" "$SRC" "$DATA/summit-e.json"
python "$SRC/review-e/report.py"
```

The reviewer measured installed geometry independently and replayed the project solver. The report checks selected mechanical interfaces and model sensitivity. It leaves the remaining fabrication holds in the engineering review open. The release verifier compares the current model and decompressed STEP hashes against this report. After a geometry change, repeat the review before updating those receipts.
