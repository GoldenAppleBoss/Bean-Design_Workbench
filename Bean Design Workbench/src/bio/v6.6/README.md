# BioBean v6.6 intake coverage

The center-only lift in [v6.5](../v6.5/README.md) left two openings big enough to admit the narrow end of a Seed. A successful pickup sweep missed this failure mode. The 171 mm from the belt to the end of the roller increases to 176.41 mm at the inside face of the side plate. A nominal Seed is 147.32 mm across.

## Repair

The three 62 mm lift bands share the existing powered lead and elbow shafts at transverse centers of −115, 0 and 115 mm. The two outboard bands (4624 and 4626) run on new seats on 4602 and 4606. Each 63 mm seat allows 0.5 mm on either side of the web. At the elbow, 4 mm separates each outer band from the adjacent transfer band. The two transfer bands continue to drive the elbow. No additional motor or fixed guide crosses the moving intake.

| Measured on the deployed model | v6.5 | v6.6 |
| --- | ---: | ---: |
| Largest gap to the side plate | 176.41 mm | 61.41 mm |
| Gap between front belts | — | 53.00 mm |
| Intake, magazine and rear meter loops | 13 | 15 |
| Estimated running mass | 60.318 kg | 60.426 kg |

The new path retains nine of the eleven loop reductions relative to v6.4. It uses the same reduced indexer, rear meter and common drive. See the [knowledge tree records](../v6.5/precedents/lessons.json) for the team precedents and the limits of that comparison.

## Verification and limits

The aperture test intersects installed triangles with 161 planes at 1 mm intervals between the two roller wraps. Even subtracting the model's full 20 mm squeeze allowance, a 127.32 mm section exceeds the largest opening by 65.91 mm. This is a static geometric check. It assumes the belts stay seated.

The contact solver uses all three lift strips. It recorded 1,235 successful nominal entries and 2,470 seat checks. The longest time to the index was 0.898 s, compared with 0.828 s in v6.5. The selected intake clearance sweep found no intersections across 101 poses. The STEP download matched its SHA-256 and the 1,819 BOM occurrence IDs. The assembly has 2,170 solids.

The prior grip and Seed-size limits still apply. Peak contact demand was 0.561 N·m. The low-grip estimate of 0.448 N·m is insufficient. The model does not establish loaded belt tracking, belt stretch, acceleration torque, or jam recovery on hardware. Check all three bands under load and test offset, worn and oversize Seeds before fabrication approval.

## Reproduction

From the Workbench directory use `python src/bio/slim.py --coverage` with the v6.4 assets and the dependencies in the generator. Run the following checks from `src/play`.

```sh
node coverage-checks.mjs
node slim-checks.mjs
node slim-contact-checks.mjs
node biobean-step-check.mjs 6.6
node biobean-checks.mjs
node passive-checks.mjs
node biobean-physics-checks.mjs
node garage-checks.mjs
```
