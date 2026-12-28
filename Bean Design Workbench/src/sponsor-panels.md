# BEAN sponsor panel installation review

The three models share the Onyx roster, with 12 white marks on each outward face. All artwork is a surface treatment. The stock BOM and original STEP are retained for each base robot. In the current BioBean and Summit H inspectors, **Sponsor kit STEP** downloads the supplemental solids. Insert each kit in millimetres at the original robot assembly origin, with no recentering. Keep the two sides independent. Artwork is in the viewers and cover renderings.

## BioBean v6.7

Fix each 1/16 in black polycarbonate sheet to the removable Barn shield on its own truck. The left and right shield IDs are 7615 and 7248. Match the five spacer lands on each shield. Each uses 0.22 in polycarbonate between two 0.25 mm bond lines. Each side has 4,144 mm² of bonded footprint. Keep the existing cassette screws and service slot accessible. The kit follows the truck during extension.

The estimated additional polycarbonate is 0.206 kg total before adhesive and vinyl. Rigid clearance checks gave 6.03 mm from backing pads to the drive, 7.78 mm from sheet to drive, 10 mm at the service tool and at least 37.92 mm to the pitch, lift and Barn arms. Verify bond compatibility, joint strength and sheet bow on the bench.

## Lowline Summit H

Seat two 1/2 in square hollow posts per side against stationary rails s158 and s183. The four root faces each meet 58.06 mm² of rail. Use the two vertical seams shown in the mount register. The nominal 1.27 mm post wall and 1.30 mm rail wall need a shop weld and distortion check before assembly. Each strap carries two #10-32 tapped bosses. Fit the 1/8 in black sheet using four 1/2 in long button screws and load washers per side. Threads are represented by nominal diameters. The 82 mm opening keeps the X44 and connector accessible.

The installed kit adds approximately 0.680 kg. Dry weight with reserve is estimated at 97.06 lb before weld filler and vinyl. The climb solver includes the accessory masses and their positions. The sampled minimum separations were 5.61 mm to other fixed parts, 9.16 mm to the intake and 11.65 mm to the climber. The separate 716-body match rig has different launcher geometry and takes the shorter panel with 7.28 mm sampled intake clearance. Use the Summit H kit only on the Summit H assembly.

## Dumper F3

Use the existing 0.030 in sliding polycarbonate walls. Reverse print with white artwork and black backing. Mask the bond lands at the top and leading edge. The fixed flanks are black. Keep the moving guide edges and outside gauge unchanged. Each side has 5.7659 in² of contact at the bond. The artwork follows each wall through its 11.60 in travel. No extra hardware or STEP bodies are required.

The nominal gap to the co-moving guide lip is only 0.00375 in (0.095 mm). The nearest independently moving hardware is 0.01675 in away, the intake 0.0475 in and the belt 0.23725 in. Check stock flatness, coatings, peel and guide travel under load before use. The clearance checks cover rigid surfaces and do not establish margin against flex or impact.

## Reproduce the checks

From the Workbench folder run the commands below with its Play dependencies installed. The last command regenerates and reopens both STEP files with build123d 0.15. The geometric checks are separate from the discharge performance tests. The underlying F3 replay and fuel solver were unchanged.

```sh
node --test src/play/sponsor-panels.test.mjs src/sponsor-biobean.test.mjs src/play/cad-finish.test.mjs
node src/lowline/panels.test.cjs
node src/dumper-f3/sponsor-check.cjs
node src/play/summit-c-checks.mjs
node src/play/study-review-checks.mjs
python src/sponsor-step.py
```
