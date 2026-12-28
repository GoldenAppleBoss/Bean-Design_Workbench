# BEAN sponsor panel installation review

The three models share the Onyx roster, with 12 white marks on each outward face. All artwork is a surface treatment. The stock BOM and original STEP are retained for each base robot. In the current BioBean and Summit H inspectors, **Sponsor kit STEP** downloads the supplemental solids. Insert each kit in millimetres at the original robot assembly origin, with no recentering. Keep the two sides independent. Artwork is in the viewers and cover renderings.

Use **Sponsors** in either current CAD inspector to frame a panel. Click again to switch sides. The downloads beside **Sponsor kit STEP** are outside views, one SVG per side in mm at 1:1. Hide the `substrate` group to isolate white artwork. Check the printed dimensions and the actual installed carrier before cutting. These are registration proofs. The STEP defines the contour and holes.

| Installed face | Overall X × Z | Reserved print area per side | Smallest mark box | Nominal kit mass per robot |
| --- | --- | --- | --- | --- |
| BioBean v6.7 | 620 × 326 mm | 119,656 mm² | 16.71 mm | 1.374 kg |
| Lowline Summit H | 344 × 406 mm | 81,638 mm² | 13.19 mm | 1.435 kg |
| Lowline lightweight match rig | 399 × 277 mm | 56,136 mm² | 12.33 mm | 0.934 kg |

The print fields are disjoint rectangles inside each profile. The smaller match-only layout fits an older launcher and is excluded from the full-size CAD kits. The boxes measure the entire logo or donor name. Fine lettering inside logos can be smaller.

## BioBean v6.7

Attach each 1/16 in black polycarbonate skin to the Barn cassette on its own truck. Left shield 7615 and right shield 7248 retain the five inboard screws. Fixture nine 0.22 in polycarbonate seats per side on solid lands, with 4,032 mm² of contact. Four 1/16 in bare aluminum backings support 0.22 in polycarbonate cores. Two 1/16 in end straps tie the rails together. Allow the modeled 0.25 mm film at each bond. Keep the split rail clear of the left X60 and the right service tool. Remove the cassette as a unit.

The estimated kit mass excludes 31.37 cm³ of adhesive and the graphics. Rigid sweep minima were 5.94 mm from supports to drive, 11.42 mm from skin to drive, 14.39 mm at the X60, 17.99 mm at the service pin and 38.37 mm to the arms. One adjacent co-moving cassette surface has only 1.00 mm nominal clearance. Verify its stack, adhesive compatibility, peel, shear, bow, moving mass and loaded climb on hardware. The check of 3 mm relative displacement applies to independently moving hardware.

## Lowline Summit H

Seat the 1/2 in square hollow posts at X −241 and −86 mm, Z 205.232 mm, on the exposed faces of stationary rails s158 and s183. Each of the four post ends meets 58.06 mm² of rail. Use opposed vertical seams. Check distortion and heat effects on the 1.27 mm tube and 1.30 mm rail walls. Align the 4.76 mm straps to put the bosses at X −241 and −96 mm and Z 194 and 568 mm. Install the 1/8 in skin with four #10-32 × 1/2 in button screws and wide washers per side. The threads use nominal diameters. Keep the 82 mm port clear for the X44 and connector.

The estimated dry weight including reserve is 98.72 lb before filler and vinyl. The loaded model reached hold at 37.98 in and 47.01 in. Minimum sampled separations were 5.61 mm at fixed hardware, 7.39 mm at the motor opening, 8.02 mm during intake deployment and 5.93 mm during climb. Under an assumed 3 g lateral case and 60% share per post the nominal post and seam stresses were 11.5 and 53.6 MPa. These estimates depend on two 12 mm vertical seams with 0.9 mm throat. Verify weld quality, flex, fastener fit, shock and fatigue physically.

The separate 716-body match chassis uses 3/8 in posts and a 92 mm service opening. Sampled minima were 4.67 mm fixed, 12.01 mm intake and 10.06 mm climber. Its smaller stepped face clears the older outboard launcher. Use the Summit H kit only on the Summit H assembly.

## Dumper F3

Use the existing 0.030 in sliding polycarbonate walls. Reverse print with white artwork and black backing. Mask the bond lands at the top and leading edge. The fixed flanks are black. Keep the moving guide edges and outside gauge unchanged. Each side has 5.7659 in² of contact at the bond. The artwork follows each wall through its 11.60 in travel. No extra hardware or STEP bodies are required.

The nominal gap to the co-moving guide lip is only 0.00375 in (0.095 mm). The nearest independently moving hardware is 0.01675 in away, the intake 0.0475 in and the belt 0.23725 in. Check stock flatness, coatings, peel and guide travel under load before use. The clearance checks cover rigid surfaces and do not establish margin against flex or impact.

## Reproduce the checks

From the Workbench folder run the commands below with its Play dependencies installed. The last command regenerates and reopens both STEP files with build123d 0.15. The geometric checks are separate from the discharge performance tests. The underlying F3 replay and fuel solver were unchanged.

```sh
node src/play/sponsor-proof.mjs --check
node --test src/play/sponsor-panels.test.mjs src/sponsor-biobean.test.mjs src/play/cad-finish.test.mjs
node src/lowline/panels.test.cjs
node src/dumper-f3/sponsor-check.cjs
node src/play/summit-c-checks.mjs
node src/play/study-review-checks.mjs
python src/sponsor-step.py
```

Run `node src/play/sponsor-proof.mjs` to regenerate SVGs. Pipe `node src/play/sponsor-proof.mjs --json` into the [BEAN sponsor panel checker](https://github.com/GoldenAppleBoss/bean-better-cad/blob/main/references/sponsor-panels.md) for the two full-size layouts. The checker covers printed geometry and mount distribution. The separate rigid motion tests cover installed hardware.
