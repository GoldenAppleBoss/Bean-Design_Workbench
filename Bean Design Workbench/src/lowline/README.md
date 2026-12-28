# Lowline Summit H

The current Hero Heist Lowline project lives at #summit. #cad-summit opens the assembly, #summit-shot opens transport and #summit-climb opens the climb experiment. The G model and earlier STEP files and their pose-based demonstrations remain archival. The match simulator retains its own faster physics.

[Engineering review](../../dist/assets/lowline/Lowline-review-h.md) · [Transport decision and source studies](research.md) · [Climber assumptions](climb.md) · [Test data](../../dist/assets/lowline/results-h.json)

Fit the SDS MK5n with the long side across the robot. See [corner comparison and fit limits](../../dist/assets/lowline/Lowline-review-h.md), [lid cut list](hopper.md) and [1:1 DXF in mm](hopper-lid.dxf). The prototype has two open fabrication holds, motor casing interference and off-center pickup with oversized balls. The release check must report both until the geometry and evidence change.

Use **Open drivetrains** to inspect the internal belt routes and physical 96:1 drive. [Summit H engineering limits](../../dist/assets/lowline/Lowline-review-h.md) include the measured clearance at the kicker backing strip. The X60 uses two 4:1 cartridges and a 3:1 then 2:1 spur train.

## Rebuild and test

Run these commands from the Bean Design Workbench directory. They use the committed CAD data and viewer assets. No vendor login or online download is needed.

```sh
node src/lowline/model.cjs
node src/lowline/vendor-test.cjs
node src/lowline/corners.test.cjs
node src/lowline/hopper.test.cjs dist/assets/lowline/summit-h.json
node src/lowline/linkage.test.cjs
node src/lowline/inboard.test.cjs dist/assets/lowline/summit-h.json
node src/lowline/shield.test.cjs dist/assets/lowline/summit-h.json
node src/lowline/slapdown.test.cjs
node src/lowline/shooter.test.cjs
node src/lowline/balance.cjs dist/assets/lowline/summit-h.json dist/assets/lowline/balance-h.json
node src/lowline/arrest.cjs
node src/lowline/swing.cjs --strict
node src/lowline/climb.test.cjs dist/assets/lowline/summit-h.json ../lowline-traces
node src/lowline/transport.test.cjs ../lowline-traces/climb-results.json ../lowline-traces
node src/lowline/build.cjs --standalone --out=../lowline-traces
node src/lowline/verify.cjs ../lowline-traces/Lowline-Summit-H.html
node build.mjs
node test-navigation.mjs
```

The standalone file embeds the CAD, Three.js, part register, reduced physics models and review. The much larger STEP assembly is independent. Use the Workbench export button or decompress dist/assets/lowline/Lowline-Summit-H.step.gz with gzip. The raw STEP SHA-256 is 2cd8cce218870cf77493b4a0e7159a093ef167402c828a8a35be74e855f468fd.

[Guard and travel](guard.md) · [Historical Summit C supplier notes](stock.md)

## Data flow

- model.cjs reads the original 716-part master and the working roller coordinates from transport.js. It then applies the structural, drive, transfer and common-plate builders. Coordinates in the resulting part register use millimeters. Working pivots and ball solver coordinates use inches.
- vendor-view.js maps the supplier pack into Three.js, with cut lengths and separate rotating groups. The SHA-256 entries identify the original supplier sources. The MK5n A/B assemblies include X60 drive, X44 steering and two 0.127 mm face shims. Use the STEP for rail machining. The register lists one assembly per corner.
- The mass.py pass writes the material ledger and low-fabricated-h.js display data from the same solids as the STEP export. Rebuild both after geometry edits.
- The browser runs the same transport and lift integrations as the tests inside a Worker. Rendering, scrubbing, sectioning and CSV export only sample the returned trace. Forces and motor states remain independent of frame rate. Manual pose inspection doesn't run a solver.
- For transport tests, options override defaults in the results file. Event times are seconds, speeds in m/s, pitch angles in degrees, opening coordinates in inches, current in A, bus voltage in V, forces in N and contact deflection in mm. Contact arrays in CSV record surface name, normal force, overlap, normal relative speed, signed friction force and XYZ normal. The lift table records outcome, successful hold, time to hold in s, peak combined line pull in N, and height, drop and slip in inches. A deliberately failed grip, missed pad or interrupted climb should report a failed hold.

## Solid export

The STEP file is prebuilt. For CAD regeneration, set the BEAN_CAD_CACHE environment variable to the same cache root passed to vendor.py. Set the root to the parent of OnyxAudit, LowUpgrade and bio27. Provide OnyxAudit/SDS0.x_t and SDS1.x_t and matching .brep translations for the opposite hands. The comparison also needs SDS2.x_t and SDS2.brep for the MK5i. sds.py checks their digests and reads the motor BREP locations from LowUpgrade/vendor.json. The adapter requires the hash-checked bio27/vendor/WCP-1118.step and bio27/r32/cache/1118.brep. Rebuilding it after mechanical changes requires the original manufacturer STEP files and their checked Open CASCADE BREP cache. These external source files, cache paths and reference team assemblies are not bundled. vendor.py describes the local catalog layout, transformations and cuts. It emits a private vendor manifest and the public optimized display pack. The Python tools use NumPy, Open CASCADE via OCP and fast-simplification for display tessellation.

```sh
python src/lowline/vendor.py --root /path/to/cad-cache
python src/lowline/sds.py
node src/lowline/model.cjs --new-volumes
python src/lowline/mass.py dist/assets/lowline/summit-h.json
node src/lowline/model.cjs
python src/lowline/sds_fit.py dist/assets/lowline/summit-g.json dist/assets/lowline/drive-options-h.json
python src/lowline/sds_fit.py dist/assets/lowline/summit-h.json dist/assets/lowline/drive-fit-h.json --installed
python src/lowline/fold_fit.py dist/assets/lowline/summit-h.json /path/to/cad-cache/LowUpgrade/vendor.json
python src/lowline/export.py dist/assets/lowline/summit-h.json dist/assets/lowline/Lowline-Summit-H.step.gz /path/to/cad-cache/LowUpgrade/vendor.json
```

The two packaging screens use python-fcl. The H display catalog uses the baseline low-vendor.js for unchanged supplier items. Rebuild the lid drawing with the hopper test and --write-dxf after any profile or drilling change, then copy hopper-lid.dxf into dist/assets/lowline. Check the definition validity list, assembly count and imported solid count before replacing the compressed release. Run the moving-pair and interface checks again whenever the solids change. Derive new test data when mass or contact surfaces change. The display mesh must never be used as a source for a supplier BREP.

## Reproduce the Summit H review

The dual-support fold train lives in [fold.cjs](fold.cjs). The drive calculation rejects a missing cartridge, broken key engagement, unregistered tooth profile or missing belt contact. [inboard.cjs](inboard.cjs) fits all six loops between the plates. [shield.cjs](shield.cjs) sets the bash bar and plate relief. [transport.js](transport.js) uses moving contact surfaces and the X60 torque and speed estimates. Retain the failed low-strike case and reduced-ratio test.

The compressed export uses an in-memory STEP stream to avoid a second uncompressed file on disk. Retain the last JSON line from the exporter as dist/assets/lowline/readback-h.json. Use a fresh reviewer to measure the released STEP, check the evidence and run the geometry substitutions. In the Workbench root, with Python, NumPy, OCP, Shapely and Node available, run the following commands.

~~~sh
python src/lowline/review-g/audit.py dist/assets/lowline/Lowline-Summit-H.step.gz dist/assets/lowline/summit-h.json dist/assets/lowline/checks-h.json
python src/lowline/review-h/audit.py dist/assets/lowline/Lowline-Summit-H.step.gz dist/assets/lowline/summit-h.json dist/assets/lowline/checks-h-packaging.json
node src/lowline/verify.cjs
~~~

The regular verification validates evidence and reports open hardware issues. Running `node src/lowline/verify.cjs --release` additionally rejects any remaining fabrication holds. The [review](../../dist/assets/lowline/Lowline-review-h.md) describes the original team measurements, the transmission load path and remaining physical checks. Do not reuse an earlier review after changing the geometry, physical assumptions, speed limits or controller.
