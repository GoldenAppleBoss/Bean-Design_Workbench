# Lowline intake R2

The [engineering review](../../../dist/play/2910/REVIEW.md) includes supplier hashes, clearance limits and the required guide sequence. Inspect the [STEP register](../../../dist/play/2910/lowline.csv) and [deployed STEP](../../../dist/play/2910/lowline.step.gz) alongside the installed host. Dimensions are in mm. Native CAD uses left, rear, up. Viewer coordinates use forward, left, up.

## Validation

Use Node 22 with the dependencies in src/play, Python 3.12 with NumPy, and a C++17 compiler. Run in a scratch directory with R2 set to the absolute path of this directory. The host dump writes a large sweep.bin to the working directory. The second pass reuses it. These are PowerShell examples.

```powershell
node "$R2/hopper-check.cjs"
node "$R2/../transport-2910.test.cjs" --sweep
node "$R2/../../play/intake-2910-checks.mjs"
python "$R2/hopper_sweep.py"
g++ -std=c++17 -O3 "$R2/sweep.cpp" -o sweep.exe
node "$R2/host.cjs"
node "$R2/screen.cjs"
./sweep.exe > fold.txt
node "$R2/screen.cjs" fold.txt
./sweep.exe guides > guides.txt
node "$R2/host.cjs" "$R2/../../../dist/play/2910/lowline.bin" drive
node "$R2/screen.cjs" drive
./sweep.exe > drive.txt
node "$R2/screen.cjs" drive.txt drive
```

- For the C++ reports use PowerShell 7.4 or newer to preserve the original stdout bytes. The host extractor uses the same Three.js objects and transforms as the viewer. The sweep tests 201 positions, excluding ordinary same-rigid-group pairs. It also checks static neighbors of the changed hardware. It does not exhaustively test static host parts against one another.
- Each contact report lists two mesh indices, the smallest triangle surface distance, the minimizing pose, the first and last poses below 0.005 mm and the number of such poses. The decoded JSON includes pairs within 2 mm of marked parts and 0.05 mm elsewhere. A zero gap can indicate mating faces, belt contact or a penetration. Use solid checks at the interfaces. The roller run conservatively assigns individual roller meshes distinct groups, so it reports persistent co-rotating contacts as well.
- The guides pass samples 0–56° at 1° intervals for each of the 201 folds against fixed host geometry. Its columns are guide index, fixed index, guide angle, fold index and distance under 5 mm. It intentionally returns 7 when the independent sweep detects forbidden configurations. It does not treat a jammed guide as safe. Check both the normal path and the jam test. The two guide sides are separated laterally.
- The [keeper sweep](hopper_sweep.py) adds conservative intersample and roller bounds specific to the new keeper material. The [hopper tests](hopper-check.cjs) exercise ordinary flow, jams, disturbances and upward seam impacts. [Retention results](retention.json) and [guide interface checks](guide-check.json) are from the R2 study. See the [motor](motor.md), [guide](servos.md) and [hopper](hopper.md) notes.

## Geometry sources

Use a separate working directory with Python 3.12.5, build123d 0.15.0 using nanocct, and NumPy 2.5.5. The source for the retained geometry is the public revision 2cb30daf7f7968b1241f36199efb0e2af6a0b41f. Supply that revision's three Lowline files (lowline.step.gz, lowline.bin and lowline.csv) under baseline/dist/play/2910. Put the vendor files WCP-0941.step and REV-41-3336.STEP in the working directory. The scripts verify their digests. The motor importer also accepts the matching, pinned 0941.brep cache.

Run guides.py to produce the R1 intermediate, guide_check.py for local servo interface tests, then assembly.py to create the R2 files in output. The timestamp in a new STEP can change its digest. Use each export's matching register. The engine's guide outline and mass constants derive from check.json and state.json. Re-evaluate those constants, lane paths, the keeper surfaces in the host and worker, and all tests if any inputs change. Production web builds read the checked-in geometry directly. They do not require the vendor source files.
