# BioBean v6.7 · Off-center Seed support

The earlier intake check stopped at the front roller. A Seed could still drop beside the center index belt or either side of the rear meter. Both openings admitted a 127.32 mm disk in the v6.6 geometry. This is the nominal 147.32 mm minor diameter less the model's 20 mm compression allowance.

![Lower drive section from above. BioBean v6.6 on the left, v6.7 on the right.](floor.png)

The CAD view isolates the lower shafts and belts, with the launcher at the top. The left assembly is v6.6 and the right assembly is v6.7. The upper feed, front pickup and guards are hidden for this comparison.

| Lower assembly | v6.6 side slot | v6.7 side slot | Widest internal slot in v6.7 |
| --- | ---: | ---: | ---: |
| Magazine | 140.91 mm | 48.91 mm | 77 mm |
| Rear meter | 135.91 mm | 63.91 mm | 57 mm |

The restored magazine loops 5022 and 5028 run at ±92 mm on the existing lower drive and Door return shafts. Loops 6038 and 6047 run at ±95 mm and tilt with the launcher. All four use the corresponding pulley pairs from the v6.4 assembly. The upper pair remains unchanged on each stage. The lower deck now supports a displaced Seed independently of upper contact. It adds 0.496 kg and no motors. The complete model weighs an estimated 60.923 kg with battery and bumpers. Five of the eleven earlier belt reductions remain.

## Checks

- [Floor coverage](../../play/floor-checks.mjs) measures the actual installed triangles. It reproduces both side slots on v6.6 and tests v6.7 over 823 lateral offsets and 133 pitch angles from 4° to 37°. All 109,459 checks blocked a straight vertical drop of the modeled section. The projection uses a reduced radius to account for sampling. The largest longitudinal gap across the moving seam was 108.17 mm at full pitch.
- [Contact tests](../../play/slim-contact-checks.mjs) exercise left and right support and distinguish a lower-only reaction from a powered pinch. Nominal trials produced 1,235 pickups and 2,470 pocket checks. The full-match check conserved 60 Seeds. The intake clearance sweep passed all 101 sampled poses.
- The STEP download matched the manifest digest and all 1,831 BOM occurrence IDs. The assembly has 2,198 solids. The previous versions remain available in the archive.

This is a geometric retention check plus simulated feed trials. It does not establish loaded belt sag, grip, or resistance to a dynamic sideways ejection. Side support does not guarantee a badly skewed Seed will feed. Check tension and lateral tracking on hardware. The earlier size and low-grip limits still apply.

Rebuild with `python src/bio/slim.py --floor` from the Workbench directory using the v6.4 source assets. Run `node src/play/floor-checks.mjs` and `node src/play/biobean-step-check.mjs 6.7`. Run the remaining intake and match checks from `src/play` with `node test.mjs bio slim compact`.
