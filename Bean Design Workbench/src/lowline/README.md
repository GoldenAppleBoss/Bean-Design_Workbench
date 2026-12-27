# Lowline Summit D

The current Hero Heist Lowline project lives at #summit. #cad-summit opens the assembly, #summit-shot opens transport and #summit-climb opens the climb experiment. The C model and earlier STEP files and their pose-based demonstrations remain archival. The match simulator retains its own faster physics.

[Engineering review](../../dist/assets/lowline/Lowline-review-d.md) · [Transport decision and source studies](research.md) · [Climber assumptions](climb.md) · [Test data](../../dist/assets/lowline/results-d.json)

Use **Hide guards** for inspection of the installed pulleys and shooter motors. Dry weight includes the 1.4 kg reserve and excludes bumpers and battery. Keep the previous revision's guard, supplier and climber notes as historical references. Read [Summit D engineering limits](../../dist/assets/lowline/Lowline-review-d.md) before using this design. The 48:1 deployment reduction remains a simulation assumption.

## Rebuild and test

Run these commands from the Bean Design Workbench directory. They use the committed CAD data and viewer assets. No vendor login or online download is needed.

```sh
node src/lowline/model.cjs
node src/lowline/vendor-test.cjs
node src/lowline/balance.cjs
node src/lowline/arrest.cjs
node src/lowline/swing.cjs --strict
node src/lowline/climb.test.cjs dist/assets/lowline/summit-d.json ../lowline-traces
node src/lowline/transport.test.cjs ../lowline-traces/climb-results.json ../lowline-traces
node src/lowline/build.cjs --standalone --out=../lowline-traces
node src/lowline/verify.cjs ../lowline-traces/Lowline-Summit-D.html
node build.mjs
node test-navigation.mjs
```

The standalone file embeds the CAD, Three.js, part register, reduced physics models and review. The much larger STEP assembly is independent. Use the Workbench export button or decompress dist/assets/lowline/Lowline-Summit-D.step.gz with gzip. The raw STEP SHA-256 is 95f56caa2ce1c82a284a15feb08f8e1955a6780124a7395868f2bea4f8f20e2f.

[Guard and travel](guard.md) · [Purchased parts](stock.md)

## Data flow

- model.cjs reads the original 716-part master and the working roller coordinates from transport.js. It then applies the structural, drive, transfer and rocker builders. Coordinates in the resulting part register use millimeters. Working pivots and ball solver coordinates use inches.
- vendor-view.js maps the supplier pack into Three.js, with cut lengths and separate rotating groups. The SHA-256 entries identify the original supplier sources. The X2i includes registered X60 and X44 motors. The register lists one assembly per corner.
- The mass.py pass writes the material ledger and low-fabricated-d.js display data from the same solids as the STEP export. Rebuild both after geometry edits.
- The browser runs the same transport and lift integrations as the tests inside a Worker. Rendering, scrubbing, sectioning and CSV export only sample the returned trace. Forces and motor states remain independent of frame rate. Manual pose inspection doesn't run a solver.
- For transport tests, options override defaults in the results file. Event times are seconds, speeds in m/s, pitch angles in degrees, opening coordinates in inches, current in A, bus voltage in V, forces in N and contact deflection in mm. Contact arrays in CSV record surface name, normal force, overlap, normal relative speed, signed friction force and XYZ normal. The lift table records outcome, successful hold, time to hold in s, peak combined line pull in N, and height, drop and slip in inches. A deliberately failed grip, missed pad or interrupted climb should report a failed hold.

## Solid export

The STEP file is prebuilt. For CAD regeneration, set the BEAN_CAD_CACHE environment variable to the same cache root passed to vendor.py. The adapter requires the hash-checked bio27/vendor/WCP-1118.step and bio27/r32/cache/1118.brep. Rebuilding it after mechanical changes requires the original manufacturer STEP files and their checked Open CASCADE BREP cache. These external source files, cache paths and reference team assemblies are not bundled. vendor.py describes the local catalog layout, transformations and cuts. It emits a private vendor manifest and the public optimized display pack. The Python tools use NumPy, Open CASCADE via OCP and fast-simplification for display tessellation.

```sh
python src/lowline/vendor.py --root /path/to/cad-cache
node src/lowline/model.cjs --new-volumes
python src/lowline/mass.py dist/assets/lowline/summit-d.json
node src/lowline/model.cjs
python src/lowline/export.py dist/assets/lowline/summit-d.json Lowline-Summit-D.step /path/to/cad-cache/LowUpgrade/vendor.json
```

Check the definition validity list, assembly count and imported solid count before replacing the compressed release. Run the moving-pair and interface checks again whenever the solids change. Derive new test data when mass or contact surfaces change. The display mesh must never be used as a source for a supplier BREP.
