# Lowline Summit F

The current Hero Heist Lowline project lives at #summit. #cad-summit opens the assembly, #summit-shot opens transport and #summit-climb opens the climb experiment. The E model and earlier STEP files and their pose-based demonstrations remain archival. The match simulator retains its own faster physics.

[Engineering review](../../dist/assets/lowline/Lowline-review-f.md) · [Transport decision and source studies](research.md) · [Climber assumptions](climb.md) · [Test data](../../dist/assets/lowline/results-f.json)

Use **Hide guards** for inspection of the installed pulleys and shooter motors. Dry weight includes the 1.4 kg reserve and excludes bumpers and battery. Keep the previous revision's guard, supplier and climber notes as historical references. Read [Summit F engineering limits](../../dist/assets/lowline/Lowline-review-f.md) before using this design. The physical fold reducer needs a new design. The simulator uses 96:1 and reports the failed 48:1 comparison.

## Rebuild and test

Run these commands from the Bean Design Workbench directory. They use the committed CAD data and viewer assets. No vendor login or online download is needed.

```sh
node src/lowline/model.cjs
node src/lowline/vendor-test.cjs
node src/lowline/linkage.test.cjs
node src/lowline/slapdown.test.cjs
node src/lowline/shooter.test.cjs
node src/lowline/balance.cjs
node src/lowline/arrest.cjs
node src/lowline/swing.cjs --strict
node src/lowline/climb.test.cjs dist/assets/lowline/summit-f.json ../lowline-traces
node src/lowline/transport.test.cjs ../lowline-traces/climb-results.json ../lowline-traces
node src/lowline/build.cjs --standalone --out=../lowline-traces
node src/lowline/verify.cjs ../lowline-traces/Lowline-Summit-F.html
node build.mjs
node test-navigation.mjs
```

The standalone file embeds the CAD, Three.js, part register, reduced physics models and review. The much larger STEP assembly is independent. Use the Workbench export button or decompress dist/assets/lowline/Lowline-Summit-F.step.gz with gzip. The raw STEP SHA-256 is fc3a7872a075a2dd1e99113299a76f853372e0b94958d52ddc10b470e9ce9435.

[Guard and travel](guard.md) · [Purchased parts](stock.md)

## Data flow

- model.cjs reads the original 716-part master and the working roller coordinates from transport.js. It then applies the structural, drive, transfer and common-plate builders. Coordinates in the resulting part register use millimeters. Working pivots and ball solver coordinates use inches.
- vendor-view.js maps the supplier pack into Three.js, with cut lengths and separate rotating groups. The SHA-256 entries identify the original supplier sources. The X2i includes registered X60 and X44 motors. The register lists one assembly per corner.
- The mass.py pass writes the material ledger and low-fabricated-f.js display data from the same solids as the STEP export. Rebuild both after geometry edits.
- The browser runs the same transport and lift integrations as the tests inside a Worker. Rendering, scrubbing, sectioning and CSV export only sample the returned trace. Forces and motor states remain independent of frame rate. Manual pose inspection doesn't run a solver.
- For transport tests, options override defaults in the results file. Event times are seconds, speeds in m/s, pitch angles in degrees, opening coordinates in inches, current in A, bus voltage in V, forces in N and contact deflection in mm. Contact arrays in CSV record surface name, normal force, overlap, normal relative speed, signed friction force and XYZ normal. The lift table records outcome, successful hold, time to hold in s, peak combined line pull in N, and height, drop and slip in inches. A deliberately failed grip, missed pad or interrupted climb should report a failed hold.

## Solid export

The STEP file is prebuilt. For CAD regeneration, set the BEAN_CAD_CACHE environment variable to the same cache root passed to vendor.py. The adapter requires the hash-checked bio27/vendor/WCP-1118.step and bio27/r32/cache/1118.brep. Rebuilding it after mechanical changes requires the original manufacturer STEP files and their checked Open CASCADE BREP cache. These external source files, cache paths and reference team assemblies are not bundled. vendor.py describes the local catalog layout, transformations and cuts. It emits a private vendor manifest and the public optimized display pack. The Python tools use NumPy, Open CASCADE via OCP and fast-simplification for display tessellation.

```sh
python src/lowline/vendor.py --root /path/to/cad-cache
node src/lowline/model.cjs --new-volumes
python src/lowline/mass.py dist/assets/lowline/summit-f.json
node src/lowline/model.cjs
python src/lowline/export.py dist/assets/lowline/summit-f.json Lowline-Summit-F.step /path/to/cad-cache/LowUpgrade/vendor.json
```

Check the definition validity list, assembly count and imported solid count before replacing the compressed release. Run the moving-pair and interface checks again whenever the solids change. Derive new test data when mass or contact surfaces change. The display mesh must never be used as a source for a supplier BREP.

## Single-pivot geometry and evidence

In the inspector, use **Controls → Detail → Full intake** or **Kicker bearing**. Drag the slider to verify that the kicker stays with the same pair of plates. The upper and lower shooter wheel banks remain unchanged.

[Source profile and design decisions](../../dist/assets/lowline/Lowline-review-f.md) · [Measured STEP interfaces and geometry changes](../../dist/assets/lowline/checks-f.json) · [Rigid motion test](slapdown.test.cjs)

The profile builder reads two measured layouts. Team 2910 supplies the low roller drop and the sampled lower edge. Team 1678 supplies the paired moving plate construction. Changes to the working centers belong in transport.js. Run model.cjs, the mass pass and a second model generation before testing. Rebuild the STEP and display pack from the same register. Verify both travel limits, all belt lengths and gear phase after any change.

For the independent review, work in an empty scratch directory with Python 3.11+, OCP, Node and the supplier cache named by BEAN_CAD_CACHE. Set SRC to the absolute src/lowline directory, DATA to the absolute dist/assets/lowline directory and STEP_F to the absolute decompressed STEP path. These commands write their intermediate files in the scratch directory.

~~~sh
python "$SRC/review-f/measure.py" "$SRC" "$DATA/summit-f.json"
python "$SRC/review-f/native.py" "$SRC" "$DATA/summit-f.json" "$STEP_F"
node "$SRC/review-f/replay.cjs" "$SRC" "$DATA/summit-f.json"
~~~

Review audit-f.json and its limitations before publishing it as checks-f.json. The verifier requires matching hashes for the register and uncompressed STEP. The CAD-driven contact model reads the roller faces, centers, rotation directions, mass and inertia. The reviewer measures selected STEP occurrences separately and transfers measured perturbations to the project solver. These tests do not qualify the 96:1 fold drive, impacts or welds.
